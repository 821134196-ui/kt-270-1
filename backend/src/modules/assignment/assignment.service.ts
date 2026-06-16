import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { getPaginationParams } from '../../common/dto/pagination.dto';
import {
  CreateAssignmentDto,
  UpdateAssignmentDto,
  CreateSubmissionDto,
  UpdateSubmissionDto,
  CreatePracticeLogDto,
  SubmitAssignmentDto,
} from './assignment.dto';

@Injectable()
export class AssignmentService {
  constructor(private readonly prisma: PrismaService) {}

  async createAssignment(dto: CreateAssignmentDto) {
    const { repertoires, attachments, ...assignmentData } = dto;
    return this.prisma.assignment.create({
      data: {
        ...assignmentData,
        repertoires: repertoires
          ? {
              create: repertoires.map((r, idx) => ({
                repertoireId: r.repertoireId,
                orderIndex: idx,
                practiceNote: r.practiceNote,
                targetTempoBpm: r.targetTempoBpm,
                targetMeasures: r.targetMeasures,
              })),
            }
          : undefined,
        attachments: attachments
          ? { create: attachments.map((a) => ({ ...a })) }
          : undefined,
      },
      include: {
        repertoires: { include: { repertoire: true } },
        attachments: true,
        relation: true,
      },
    });
  }

  async listAssignments(params: {
    teacherId?: string;
    relationId?: string;
    studentId?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  }) {
    const { skip, take } = getPaginationParams(params);
    const where: any = {};
    if (params.teacherId) where.teacherId = params.teacherId;
    if (params.relationId) where.relationId = params.relationId;
    if (params.studentId) {
      where.relation = { studentProfileId: params.studentId };
    }
    if (params.status) where.status = params.status;
    const [items, total] = await Promise.all([
      this.prisma.assignment.findMany({
        where,
        skip,
        take,
        include: {
          repertoires: { include: { repertoire: true } },
          attachments: true,
          relation: { include: { teacher: { include: { user: true } }, student: { include: { user: true } } } },
          submissions: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.assignment.count({ where }),
    ]);
    return { items, total, page: params.page || 1, pageSize: params.pageSize || 20 };
  }

  async getAssignment(id: string) {
    const assignment = await this.prisma.assignment.findUnique({
      where: { id },
      include: {
        repertoires: { include: { repertoire: true } },
        attachments: true,
        submissions: { include: { mediaFiles: true, practiceLogs: true } },
        relation: { include: { teacher: { include: { user: true } }, student: { include: { user: true } } } },
      },
    });
    if (!assignment) throw new NotFoundException('Assignment not found');
    return assignment;
  }

  async updateAssignment(id: string, dto: UpdateAssignmentDto) {
    return this.prisma.assignment.update({ where: { id }, data: dto as any });
  }

  async publishAssignment(id: string) {
    return this.prisma.assignment.update({
      where: { id },
      data: { status: 'PUBLISHED', publishedAt: new Date() },
    });
  }

  async createOrGetSubmission(dto: CreateSubmissionDto) {
    const existing = await this.prisma.submission.findUnique({
      where: { assignmentId_studentId: { assignmentId: dto.assignmentId, studentId: dto.studentId } },
    });
    if (existing) return existing;
    return this.prisma.submission.create({
      data: dto as any,
      include: { mediaFiles: true, practiceLogs: true },
    });
  }

  async listSubmissions(params: {
    assignmentId?: string;
    studentId?: string;
    status?: string;
    page?: number;
    pageSize?: number;
  }) {
    const { skip, take } = getPaginationParams(params);
    const where: any = {};
    if (params.assignmentId) where.assignmentId = params.assignmentId;
    if (params.studentId) where.studentId = params.studentId;
    if (params.status) where.status = params.status;
    const [items, total] = await Promise.all([
      this.prisma.submission.findMany({
        where,
        skip,
        take,
        include: {
          mediaFiles: true,
          practiceLogs: true,
          reviews: { include: { scores: true } },
          assignment: true,
        },
        orderBy: { updatedAt: 'desc' },
      }),
      this.prisma.submission.count({ where }),
    ]);
    return { items, total, page: params.page || 1, pageSize: params.pageSize || 20 };
  }

  async getSubmission(id: string) {
    const submission = await this.prisma.submission.findUnique({
      where: { id },
      include: {
        mediaFiles: true,
        practiceLogs: true,
        reviews: { include: { scores: true } },
        assignment: { include: { repertoires: { include: { repertoire: true } }, attachments: true } },
      },
    });
    if (!submission) throw new NotFoundException('Submission not found');
    return submission;
  }

  async updateSubmission(id: string, dto: UpdateSubmissionDto) {
    const { mediaFiles, ...data } = dto;
    if (mediaFiles) {
      await this.prisma.submissionMedia.createMany({
        data: mediaFiles.map((m) => ({ ...m, submissionId: id })),
      });
    }
    return this.prisma.submission.update({ where: { id }, data });
  }

  async submitAssignment(id: string, dto: SubmitAssignmentDto) {
    const submission = await this.prisma.submission.findUnique({ where: { id } });
    if (!submission) throw new NotFoundException('Submission not found');
    return this.prisma.submission.update({
      where: { id },
      data: {
        ...dto,
        status: 'SUBMITTED',
        submittedAt: new Date(),
      },
    });
  }

  async createPracticeLog(dto: CreatePracticeLogDto) {
    return this.prisma.$transaction(async (tx) => {
      const log = await tx.practiceLog.create({ data: dto as any });
      await tx.submission.update({
        where: { id: dto.submissionId },
        data: {
          totalPracticeMinutes: { increment: dto.durationMinutes },
        },
      });
      return log;
    });
  }

  async listPracticeLogs(params: {
    studentId: string;
    submissionId?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const where: any = { studentId: params.studentId };
    if (params.submissionId) where.submissionId = params.submissionId;
    if (params.startDate) {
      where.practiceDate = where.practiceDate || {};
      where.practiceDate.gte = new Date(params.startDate);
    }
    if (params.endDate) {
      where.practiceDate = where.practiceDate || {};
      where.practiceDate.lte = new Date(params.endDate);
    }
    return this.prisma.practiceLog.findMany({
      where,
      orderBy: { practiceDate: 'desc' },
    });
  }
}
