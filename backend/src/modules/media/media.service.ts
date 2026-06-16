import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import {
  CreateMediaCommentDto,
  UpdateMediaCommentDto,
  CreateSubmissionReviewDto,
  UpdateSubmissionReviewDto,
} from './media.dto';

@Injectable()
export class MediaService {
  constructor(private readonly prisma: PrismaService) {}

  // ============================================================
  // 时间轴评论: Media + Timestamp + Anchor
  // 支持多种锚点类型: TIMESTAMP, RANGE, MEASURE, NOTE, SECTION
  // ============================================================

  async createMediaComment(dto: CreateMediaCommentDto) {
    const { anchorType, anchorData, ...baseData } = dto;

    const comment = await this.prisma.mediaComment.create({
      data: {
        ...baseData,
        anchorType,
        anchorData: anchorData || {},
        timestampSeconds: baseData.timestampSeconds,
        endTimestampSeconds: baseData.endTimestampSeconds,
        measureNumber: baseData.measureNumber,
        noteIndex: baseData.noteIndex,
        sectionName: baseData.sectionName,
      },
    });

    return comment;
  }

  async listMediaComments(params: { mediaId?: string; anchorType?: string; teacherId?: string }) {
    const where: any = {};
    if (params.mediaId) where.mediaId = params.mediaId;
    if (params.anchorType) where.anchorType = params.anchorType;
    if (params.teacherId) where.teacherId = params.teacherId;

    return this.prisma.mediaComment.findMany({
      where,
      orderBy: { timestampSeconds: 'asc' },
    });
  }

  async getMediaComment(id: string) {
    const comment = await this.prisma.mediaComment.findUnique({
      where: { id },
      include: { media: true },
    });
    if (!comment) throw new NotFoundException('Media comment not found');
    return comment;
  }

  async updateMediaComment(id: string, dto: UpdateMediaCommentDto) {
    const { anchorData, ...data } = dto;
    const updateData: any = { ...data };
    if (anchorData !== undefined) updateData.anchorData = anchorData;

    return this.prisma.mediaComment.update({
      where: { id },
      data: updateData,
    });
  }

  async deleteMediaComment(id: string) {
    await this.prisma.mediaComment.delete({ where: { id } });
  }

  async resolveMediaComment(id: string) {
    return this.prisma.mediaComment.update({
      where: { id },
      data: { resolved: true },
    });
  }

  // ============================================================
  // 教师点评 SubmissionReview + 评分量规 RubricScore
  // 评分量规维度: intonation(音准), rhythm(节奏), dynamics(力度), expression(表现力)
  // ============================================================

  async createReview(dto: CreateSubmissionReviewDto) {
    const { scores, ...reviewData } = dto;

    return this.prisma.$transaction(async (tx) => {
      const review = await tx.submissionReview.create({
        data: reviewData,
      });

      if (scores && scores.length > 0) {
        await tx.rubricScore.createMany({
          data: scores.map((s) => ({
            ...s,
            reviewId: review.id,
          })),
        });
      }

      if (dto.needsRedo) {
        await tx.submission.update({
          where: { id: dto.submissionId },
          data: { status: 'RETURNED' },
        });
      } else {
        await tx.submission.update({
          where: { id: dto.submissionId },
          data: { status: 'ACCEPTED' },
        });
      }

      return tx.submissionReview.findUnique({
        where: { id: review.id },
        include: { scores: true },
      });
    });
  }

  async listReviews(params: { submissionId?: string; teacherId?: string }) {
    const where: any = {};
    if (params.submissionId) where.submissionId = params.submissionId;
    if (params.teacherId) where.teacherId = params.teacherId;

    return this.prisma.submissionReview.findMany({
      where,
      include: { scores: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getReview(id: string) {
    const review = await this.prisma.submissionReview.findUnique({
      where: { id },
      include: {
        scores: true,
        submission: {
          include: {
            mediaFiles: { include: { comments: true } },
            assignment: true,
          },
        },
      },
    });
    if (!review) throw new NotFoundException('Review not found');
    return review;
  }

  async updateReview(id: string, dto: UpdateSubmissionReviewDto) {
    const { scores, ...data } = dto;

    return this.prisma.$transaction(async (tx) => {
      const review = await tx.submissionReview.update({
        where: { id },
        data,
      });

      if (scores) {
        await tx.rubricScore.deleteMany({ where: { reviewId: id } });
        await tx.rubricScore.createMany({
          data: scores.map((s) => ({ ...s, reviewId: id })),
        });
      }

      return tx.submissionReview.findUnique({
        where: { id },
        include: { scores: true },
      });
    });
  }
}
