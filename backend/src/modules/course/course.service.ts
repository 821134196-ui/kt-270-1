import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { getPaginationParams } from '../../common/dto/pagination.dto';
import {
  CreateTeacherStudentRelationDto,
  UpdateTeacherStudentRelationDto,
  CreateRepertoireDto,
  UpdateRepertoireDto,
  CreateGradeLevelDto,
  CreateLessonDto,
  UpdateLessonDto,
} from './course.dto';

@Injectable()
export class CourseService {
  constructor(private readonly prisma: PrismaService) {}

  async createRelation(dto: CreateTeacherStudentRelationDto) {
    return this.prisma.teacherStudentRelation.create({
      data: dto,
      include: {
        teacher: { include: { user: true } },
        student: { include: { user: true } },
      },
    });
  }

  async listRelations(params: { teacherId?: string; studentId?: string; page?: number; pageSize?: number }) {
    const { skip, take } = getPaginationParams(params);
    const where: any = {};
    if (params.teacherId) where.teacherProfileId = params.teacherId;
    if (params.studentId) where.studentProfileId = params.studentId;
    const [items, total] = await Promise.all([
      this.prisma.teacherStudentRelation.findMany({
        where,
        skip,
        take,
        include: {
          teacher: { include: { user: true } },
          student: { include: { user: true } },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.teacherStudentRelation.count({ where }),
    ]);
    return { items, total, page: params.page || 1, pageSize: params.pageSize || 20 };
  }

  async getRelation(id: string) {
    const relation = await this.prisma.teacherStudentRelation.findUnique({
      where: { id },
      include: {
        teacher: { include: { user: true } },
        student: { include: { user: true } },
        assignments: true,
        lessons: true,
      },
    });
    if (!relation) throw new NotFoundException('Relation not found');
    return relation;
  }

  async updateRelation(id: string, dto: UpdateTeacherStudentRelationDto) {
    return this.prisma.teacherStudentRelation.update({
      where: { id },
      data: dto,
    });
  }

  async createRepertoire(dto: CreateRepertoireDto) {
    return this.prisma.repertoire.create({ data: dto as any });
  }

  async listRepertoires(params: {
    instrumentType?: string;
    difficulty?: string;
    gradeLevelId?: string;
    page?: number;
    pageSize?: number;
  }) {
    const { skip, take } = getPaginationParams(params);
    const where: any = {};
    if (params.instrumentType) where.instrumentType = params.instrumentType;
    if (params.difficulty) where.difficulty = params.difficulty;
    if (params.gradeLevelId) where.gradeLevelId = params.gradeLevelId;
    const [items, total] = await Promise.all([
      this.prisma.repertoire.findMany({ where, skip, take, include: { gradeLevel: true } }),
      this.prisma.repertoire.count({ where }),
    ]);
    return { items, total, page: params.page || 1, pageSize: params.pageSize || 20 };
  }

  async getRepertoire(id: string) {
    const repertoire = await this.prisma.repertoire.findUnique({
      where: { id },
      include: { gradeLevel: true },
    });
    if (!repertoire) throw new NotFoundException('Repertoire not found');
    return repertoire;
  }

  async updateRepertoire(id: string, dto: UpdateRepertoireDto) {
    return this.prisma.repertoire.update({
      where: { id },
      data: dto as any,
    });
  }

  async createGradeLevel(dto: CreateGradeLevelDto) {
    return this.prisma.gradeLevel.create({ data: dto as any });
  }

  async listGradeLevels(params: { instrumentType?: string; examBoard?: string }) {
    const where: any = {};
    if (params.instrumentType) where.instrumentType = params.instrumentType;
    if (params.examBoard) where.examBoard = params.examBoard;
    return this.prisma.gradeLevel.findMany({ where, orderBy: { level: 'asc' } });
  }

  async createLesson(dto: CreateLessonDto) {
    return this.prisma.lesson.create({ data: dto as any });
  }

  async listLessons(params: {
    relationId?: string;
    teacherId?: string;
    studentId?: string;
    page?: number;
    pageSize?: number;
  }) {
    const { skip, take } = getPaginationParams(params);
    const where: any = {};
    if (params.relationId) where.relationId = params.relationId;
    if (params.teacherId) {
      where.relation = { teacherProfileId: params.teacherId };
    }
    if (params.studentId) {
      where.relation = { ...where.relation, studentProfileId: params.studentId };
    }
    const [items, total] = await Promise.all([
      this.prisma.lesson.findMany({
        where,
        skip,
        take,
        include: { relation: { include: { teacher: true, student: true } } },
        orderBy: { scheduledAt: 'desc' },
      }),
      this.prisma.lesson.count({ where }),
    ]);
    return { items, total, page: params.page || 1, pageSize: params.pageSize || 20 };
  }

  async getLesson(id: string) {
    const lesson = await this.prisma.lesson.findUnique({
      where: { id },
      include: { relation: { include: { teacher: true, student: true } } },
    });
    if (!lesson) throw new NotFoundException('Lesson not found');
    return lesson;
  }

  async updateLesson(id: string, dto: UpdateLessonDto) {
    return this.prisma.lesson.update({ where: { id }, data: dto as any });
  }

  async bindParentStudent(body: { parentProfileId: string; studentProfileId: string; relation: string }) {
    return this.prisma.parentStudentRelation.create({ data: body });
  }

  async listParentChildren(parentProfileId: string) {
    return this.prisma.parentStudentRelation.findMany({
      where: { parentProfileId },
      include: { student: { include: { user: true } } },
    });
  }
}
