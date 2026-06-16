import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ProgressService } from './progress.service';
import { CreateProgressRecordDto } from './progress.dto';

@Controller('progress')
export class ProgressController {
  constructor(private readonly progressService: ProgressService) {}

  // ---------- 进度记录 ----------
  @Post('records')
  async createProgressRecord(@Body() dto: CreateProgressRecordDto) {
    return this.progressService.createProgressRecord(dto);
  }

  @Get('records/student/:studentProfileId')
  async listProgressRecords(
    @Param('studentProfileId') studentProfileId: string,
    @Query('type') type?: string,
    @Query('repertoireId') repertoireId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.progressService.listProgressRecords({
      studentProfileId,
      type,
      repertoireId,
      startDate,
      endDate,
    });
  }

  // ---------- 练习时长曲线 ----------
  @Get('practice-curve')
  async getPracticeCurve(
    @Query('studentProfileId') studentProfileId: string,
    @Query('days') days: number = 30,
  ) {
    return this.progressService.getPracticeCurve(studentProfileId, days);
  }

  // ---------- 曲目掌握度 ----------
  @Get('repertoire-mastery')
  async getRepertoireMastery(@Query('studentProfileId') studentProfileId: string) {
    return this.progressService.getRepertoireMastery(studentProfileId);
  }

  // ---------- 考级进度 ----------
  @Get('grade-progress')
  async getGradeProgress(@Query('studentProfileId') studentProfileId: string) {
    return this.progressService.getGradeProgress(studentProfileId);
  }

  // ---------- 周报 ----------
  @Get('weekly-reports')
  async listWeeklyReports(
    @Query('studentProfileId') studentProfileId: string,
    @Query('limit') limit: number = 12,
  ) {
    return this.progressService.listWeeklyReports(studentProfileId, limit);
  }

  @Get('weekly-reports/generate')
  async generateWeeklyReport(@Query('studentProfileId') studentProfileId: string) {
    return this.progressService.generateWeeklyReport(studentProfileId);
  }

  @Get('weekly-reports/:id')
  async getWeeklyReport(@Param('id') id: string) {
    return this.progressService.getWeeklyReport(id);
  }

  // ---------- 综合仪表盘数据 ----------
  @Get('dashboard')
  async getDashboardData(@Query('studentProfileId') studentProfileId: string) {
    return this.progressService.getDashboardData(studentProfileId);
  }
}
