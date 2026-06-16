import { Controller, Get, Post, Put, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { AssignmentService } from './assignment.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import {
  CreateAssignmentDto,
  UpdateAssignmentDto,
  CreateSubmissionDto,
  UpdateSubmissionDto,
  CreatePracticeLogDto,
  SubmitAssignmentDto,
} from './assignment.dto';

@Controller('assignment')
export class AssignmentController {
  constructor(private readonly assignmentService: AssignmentService) {}

  // ---------- 作业 ----------
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createAssignment(@Body() dto: CreateAssignmentDto) {
    return this.assignmentService.createAssignment(dto);
  }

  @Get()
  async listAssignments(
    @Query('teacherId') teacherId?: string,
    @Query('relationId') relationId?: string,
    @Query('studentId') studentId?: string,
    @Query('status') status?: string,
    @Query() pagination?: PaginationDto,
  ) {
    return this.assignmentService.listAssignments({ teacherId, relationId, studentId, status, ...pagination });
  }

  @Get(':id')
  async getAssignment(@Param('id') id: string) {
    return this.assignmentService.getAssignment(id);
  }

  @Put(':id')
  async updateAssignment(@Param('id') id: string, @Body() dto: UpdateAssignmentDto) {
    return this.assignmentService.updateAssignment(id, dto);
  }

  @Post(':id/publish')
  async publishAssignment(@Param('id') id: string) {
    return this.assignmentService.publishAssignment(id);
  }

  // ---------- 作业提交 ----------
  @Post('submissions')
  @HttpCode(HttpStatus.CREATED)
  async createSubmission(@Body() dto: CreateSubmissionDto) {
    return this.assignmentService.createOrGetSubmission(dto);
  }

  @Get('submissions')
  async listSubmissions(
    @Query('assignmentId') assignmentId?: string,
    @Query('studentId') studentId?: string,
    @Query('status') status?: string,
    @Query() pagination?: PaginationDto,
  ) {
    return this.assignmentService.listSubmissions({ assignmentId, studentId, status, ...pagination });
  }

  @Get('submissions/:id')
  async getSubmission(@Param('id') id: string) {
    return this.assignmentService.getSubmission(id);
  }

  @Put('submissions/:id')
  async updateSubmission(@Param('id') id: string, @Body() dto: UpdateSubmissionDto) {
    return this.assignmentService.updateSubmission(id, dto);
  }

  @Post('submissions/:id/submit')
  async submitAssignment(@Param('id') id: string, @Body() dto: SubmitAssignmentDto) {
    return this.assignmentService.submitAssignment(id, dto);
  }

  // ---------- 练习打卡 ----------
  @Post('practice-logs')
  @HttpCode(HttpStatus.CREATED)
  async createPracticeLog(@Body() dto: CreatePracticeLogDto) {
    return this.assignmentService.createPracticeLog(dto);
  }

  @Get('practice-logs')
  async listPracticeLogs(
    @Query('studentId') studentId: string,
    @Query('submissionId') submissionId?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.assignmentService.listPracticeLogs({ studentId, submissionId, startDate, endDate });
  }
}
