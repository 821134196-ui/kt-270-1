import { Controller, Get, Post, Put, Delete, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { CourseService } from './course.service';
import { PaginationDto } from '../../common/dto/pagination.dto';
import {
  CreateTeacherStudentRelationDto,
  UpdateTeacherStudentRelationDto,
  CreateRepertoireDto,
  UpdateRepertoireDto,
  CreateGradeLevelDto,
  CreateLessonDto,
  UpdateLessonDto,
} from './course.dto';

@Controller('course')
export class CourseController {
  constructor(private readonly courseService: CourseService) {}

  // ---------- 师生关系 ----------
  @Post('relations')
  @HttpCode(HttpStatus.CREATED)
  async createRelation(@Body() dto: CreateTeacherStudentRelationDto) {
    return this.courseService.createRelation(dto);
  }

  @Get('relations')
  async listRelations(
    @Query('teacherId') teacherId?: string,
    @Query('studentId') studentId?: string,
    @Query() pagination?: PaginationDto,
  ) {
    return this.courseService.listRelations({ teacherId, studentId, ...pagination });
  }

  @Get('relations/:id')
  async getRelation(@Param('id') id: string) {
    return this.courseService.getRelation(id);
  }

  @Put('relations/:id')
  async updateRelation(@Param('id') id: string, @Body() dto: UpdateTeacherStudentRelationDto) {
    return this.courseService.updateRelation(id, dto);
  }

  // ---------- 曲目库 ----------
  @Post('repertoires')
  @HttpCode(HttpStatus.CREATED)
  async createRepertoire(@Body() dto: CreateRepertoireDto) {
    return this.courseService.createRepertoire(dto);
  }

  @Get('repertoires')
  async listRepertoires(
    @Query('instrumentType') instrumentType?: string,
    @Query('difficulty') difficulty?: string,
    @Query('gradeLevelId') gradeLevelId?: string,
    @Query() pagination?: PaginationDto,
  ) {
    return this.courseService.listRepertoires({ instrumentType, difficulty, gradeLevelId, ...pagination });
  }

  @Get('repertoires/:id')
  async getRepertoire(@Param('id') id: string) {
    return this.courseService.getRepertoire(id);
  }

  @Put('repertoires/:id')
  async updateRepertoire(@Param('id') id: string, @Body() dto: UpdateRepertoireDto) {
    return this.courseService.updateRepertoire(id, dto);
  }

  // ---------- 考级体系 ----------
  @Post('grade-levels')
  @HttpCode(HttpStatus.CREATED)
  async createGradeLevel(@Body() dto: CreateGradeLevelDto) {
    return this.courseService.createGradeLevel(dto);
  }

  @Get('grade-levels')
  async listGradeLevels(
    @Query('instrumentType') instrumentType?: string,
    @Query('examBoard') examBoard?: string,
  ) {
    return this.courseService.listGradeLevels({ instrumentType, examBoard });
  }

  // ---------- 课时安排 ----------
  @Post('lessons')
  @HttpCode(HttpStatus.CREATED)
  async createLesson(@Body() dto: CreateLessonDto) {
    return this.courseService.createLesson(dto);
  }

  @Get('lessons')
  async listLessons(
    @Query('relationId') relationId?: string,
    @Query('teacherId') teacherId?: string,
    @Query('studentId') studentId?: string,
    @Query() pagination?: PaginationDto,
  ) {
    return this.courseService.listLessons({ relationId, teacherId, studentId, ...pagination });
  }

  @Get('lessons/:id')
  async getLesson(@Param('id') id: string) {
    return this.courseService.getLesson(id);
  }

  @Put('lessons/:id')
  async updateLesson(@Param('id') id: string, @Body() dto: UpdateLessonDto) {
    return this.courseService.updateLesson(id, dto);
  }

  // ---------- 家长绑定 ----------
  @Post('parent-student-relations')
  async bindParentStudent(
    @Body() body: { parentProfileId: string; studentProfileId: string; relation: string },
  ) {
    return this.courseService.bindParentStudent(body);
  }

  @Get('parent-student-relations')
  async listParentChildren(@Query('parentProfileId') parentProfileId: string) {
    return this.courseService.listParentChildren(parentProfileId);
  }
}
