import { Controller, Get, Post, Put, Delete, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { MediaService } from './media.service';
import {
  CreateMediaCommentDto,
  UpdateMediaCommentDto,
  CreateSubmissionReviewDto,
  UpdateSubmissionReviewDto,
} from './media.dto';

@Controller('media')
export class MediaController {
  constructor(private readonly mediaService: MediaService) {}

  // ============================================================
  // 时间轴评论 MediaComment (Media + Timestamp + Anchor)
  // ============================================================

  @Post('comments')
  @HttpCode(HttpStatus.CREATED)
  async createMediaComment(@Body() dto: CreateMediaCommentDto) {
    return this.mediaService.createMediaComment(dto);
  }

  @Get('comments')
  async listMediaComments(
    @Query('mediaId') mediaId?: string,
    @Query('anchorType') anchorType?: string,
    @Query('teacherId') teacherId?: string,
  ) {
    return this.mediaService.listMediaComments({ mediaId, anchorType, teacherId });
  }

  @Get('comments/:id')
  async getMediaComment(@Param('id') id: string) {
    return this.mediaService.getMediaComment(id);
  }

  @Put('comments/:id')
  async updateMediaComment(@Param('id') id: string, @Body() dto: UpdateMediaCommentDto) {
    return this.mediaService.updateMediaComment(id, dto);
  }

  @Delete('comments/:id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteMediaComment(@Param('id') id: string) {
    return this.mediaService.deleteMediaComment(id);
  }

  @Put('comments/:id/resolve')
  async resolveMediaComment(@Param('id') id: string) {
    return this.mediaService.resolveMediaComment(id);
  }

  // ============================================================
  // 教师点评 SubmissionReview + 评分量规 RubricScore
  // ============================================================

  @Post('reviews')
  @HttpCode(HttpStatus.CREATED)
  async createReview(@Body() dto: CreateSubmissionReviewDto) {
    return this.mediaService.createReview(dto);
  }

  @Get('reviews')
  async listReviews(
    @Query('submissionId') submissionId?: string,
    @Query('teacherId') teacherId?: string,
  ) {
    return this.mediaService.listReviews({ submissionId, teacherId });
  }

  @Get('reviews/:id')
  async getReview(@Param('id') id: string) {
    return this.mediaService.getReview(id);
  }

  @Put('reviews/:id')
  async updateReview(@Param('id') id: string, @Body() dto: UpdateSubmissionReviewDto) {
    return this.mediaService.updateReview(id, dto);
  }
}
