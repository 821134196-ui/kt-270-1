import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateProgressRecordDto } from './progress.dto';

@Injectable()
export class ProgressService {
  constructor(private readonly prisma: PrismaService) {}

  async createProgressRecord(dto: CreateProgressRecordDto) {
    return this.prisma.progressRecord.create({ data: dto as any });
  }

  async listProgressRecords(params: {
    studentProfileId: string;
    type?: string;
    repertoireId?: string;
    startDate?: string;
    endDate?: string;
  }) {
    const where: any = { studentId: params.studentProfileId };
    if (params.type) where.type = params.type;
    if (params.repertoireId) where.repertoireId = params.repertoireId;
    if (params.startDate) {
      where.recordedAt = where.recordedAt || {};
      where.recordedAt.gte = new Date(params.startDate);
    }
    if (params.endDate) {
      where.recordedAt = where.recordedAt || {};
      where.recordedAt.lte = new Date(params.endDate);
    }

    return this.prisma.progressRecord.findMany({
      where,
      include: { repertoire: true },
      orderBy: { recordedAt: 'desc' },
    });
  }

  async getPracticeCurve(studentProfileId: string, days: number = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const logs = await this.prisma.practiceLog.findMany({
      where: {
        studentId: studentProfileId,
        practiceDate: { gte: startDate },
      },
      orderBy: { practiceDate: 'asc' },
    });

    const dailyMap = new Map<string, number>();
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(d.getDate() - (days - 1 - i));
      dailyMap.set(d.toISOString().slice(0, 10), 0);
    }

    for (const log of logs) {
      const key = log.practiceDate.toISOString().slice(0, 10);
      dailyMap.set(key, (dailyMap.get(key) || 0) + log.durationMinutes);
    }

    const data = Array.from(dailyMap.entries()).map(([date, minutes]) => ({
      date,
      minutes,
    }));

    const totalMinutes = data.reduce((sum, d) => sum + d.minutes, 0);
    const avgMinutes = Math.round(totalMinutes / days);

    return { data, totalMinutes, avgMinutes, days };
  }

  async getRepertoireMastery(studentProfileId: string) {
    const submissions = await this.prisma.submission.findMany({
      where: {
        studentId: studentProfileId,
        status: 'ACCEPTED',
      },
      include: {
        assignment: { include: { repertoires: { include: { repertoire: true } } },
        reviews: { include: { scores: true } },
      },
    });

    const masteryMap = new Map<string, { repertoire: any; avgScore: number; practiceMinutes: number; submissions: number }>();

    for (const sub of submissions) {
      for (const item of sub.assignment.repertoires) {
        const rep = item.repertoire;
        const existing = masteryMap.get(rep.id) || {
          repertoire: rep,
          scores: [] as number[],
          practiceMinutes: 0,
          submissions: 0,
        };

        for (const review of sub.reviews) {
          const totalScore = review.scores.reduce((s, sc) => s + sc.score, 0);
          const maxScore = review.scores.reduce((s, sc) => s + sc.maxScore, 0) || 1;
          existing.scores.push((totalScore / maxScore) * 100);
        }
        existing.practiceMinutes += sub.totalPracticeMinutes;
        existing.submissions += 1;

        masteryMap.set(rep.id, existing as any);
      }
    }

    return Array.from(masteryMap.values()).map((m: any) => ({
      repertoire: m.repertoire,
      avgScore: m.scores.length > 0 ? Math.round(m.scores.reduce((a: number, b: number) => a + b, 0) / m.scores.length) : 0,
      practiceMinutes: m.practiceMinutes,
      submissionCount: m.submissions,
    }));
  }

  async getGradeProgress(studentProfileId: string) {
    const student = await this.prisma.studentProfile.findUnique({
      where: { id: studentProfileId },
      include: { gradeLevel: true },
    });
    if (!student) throw new NotFoundException('Student not found');

    const mastery = await this.getRepertoireMastery(studentProfileId);
    const currentGradeRepertoires = mastery.filter(
      (m) => m.repertoire.gradeLevelId === student.gradeLevelId,
    );

    const totalInGrade = await this.prisma.repertoire.count({
      where: { gradeLevelId: student.gradeLevelId },
    });

    const masteredCount = currentGradeRepertoires.filter((m) => m.avgScore >= 80).length;

    return {
      currentGrade: student.gradeLevel,
      totalInGrade,
      masteredCount,
      progressPercent: totalInGrade > 0 ? Math.round((masteredCount / totalInGrade) * 100) : 0,
      repertoires: currentGradeRepertoires,
    };
  }

  async listWeeklyReports(studentProfileId: string, limit: number = 12) {
    return this.prisma.weeklyReport.findMany({
      where: { studentId: studentProfileId },
      take: limit,
      orderBy: { weekStartDate: 'desc' },
    });
  }

  async generateWeeklyReport(studentProfileId: string) {
    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    weekStart.setHours(0, 0, 0, 0);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    const existing = await this.prisma.weeklyReport.findUnique({
      where: { studentId_weekStartDate: { studentId: studentProfileId, weekStartDate: weekStart } },
    });
    if (existing) return existing;

    const practiceLogs = await this.prisma.practiceLog.findMany({
      where: {
        studentId: studentProfileId,
        practiceDate: { gte: weekStart, lte: weekEnd },
      },
    });

    const submissions = await this.prisma.submission.findMany({
      where: {
        studentId: studentProfileId,
        updatedAt: { gte: weekStart, lte: weekEnd },
      },
    });

    const totalPracticeMinutes = practiceLogs.reduce((s, l) => s + l.durationMinutes, 0);
    const completed = submissions.filter((s) => s.status === 'ACCEPTED').length;
    const pending = submissions.filter((s) => s.status !== 'ACCEPTED').length;

    const mastery = await this.getRepertoireMastery(studentProfileId);
    const gradeProgress = await this.getGradeProgress(studentProfileId);

    return this.prisma.weeklyReport.create({
      data: {
        studentId: studentProfileId,
        weekStartDate: weekStart,
        weekEndDate: weekEnd,
        totalPracticeMinutes,
        assignmentsCompleted: completed,
        assignmentsPending: pending,
        repertoireMastery: mastery as any,
        gradeProgress: gradeProgress as any,
      },
    });
  }

  async getWeeklyReport(id: string) {
    const report = await this.prisma.weeklyReport.findUnique({ where: { id } });
    if (!report) throw new NotFoundException('Weekly report not found');
    return report;
  }

  async getDashboardData(studentProfileId: string) {
    const [practiceCurve, mastery, gradeProgress, weeklyReports, account] = await Promise.all([
      this.getPracticeCurve(studentProfileId, 7),
      this.getRepertoireMastery(studentProfileId),
      this.getGradeProgress(studentProfileId).catch(() => null),
      this.listWeeklyReports(studentProfileId, 4),
      this.prisma.lessonAccount.findUnique({
        where: { studentProfileId },
        include: { packages: true },
      }),
    ]);

    return {
      practiceCurve,
      repertoireMastery: mastery.slice(0, 5),
      gradeProgress,
      recentReports: weeklyReports,
      lessonAccount: account,
    };
  }
}
