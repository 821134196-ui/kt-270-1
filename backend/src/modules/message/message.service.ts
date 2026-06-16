import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { getPaginationParams } from '../../common/dto/pagination.dto';
import { SendMessageDto, CreatePracticeReminderDto, UpdatePracticeReminderDto } from './message.dto';
import { MessageType } from '@prisma/client';

@Injectable()
export class MessageService {
  constructor(private readonly prisma: PrismaService) {}

  async sendMessage(dto: SendMessageDto) {
    return this.prisma.message.create({ data: dto as any });
  }

  async listMessages(params: {
    receiverId: string;
    type?: string;
    isRead?: boolean;
    page?: number;
    pageSize?: number;
  }) {
    const { skip, take } = getPaginationParams(params);
    const where: any = { receiverId: params.receiverId };
    if (params.type) where.type = params.type;
    if (params.isRead !== undefined) where.isRead = params.isRead;

    const [items, total] = await Promise.all([
      this.prisma.message.findMany({
        where,
        skip,
        take,
        include: { sender: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.message.count({ where }),
    ]);

    return { items, total, page: params.page || 1, pageSize: params.pageSize || 20 };
  }

  async getUnreadCount(receiverId: string) {
    const count = await this.prisma.message.count({
      where: { receiverId, isRead: false },
    });
    return { receiverId, unreadCount: count };
  }

  async markAsRead(id: string) {
    return this.prisma.message.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllAsRead(receiverId: string) {
    const result = await this.prisma.message.updateMany({
      where: { receiverId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
    return { updated: result.count };
  }

  async createOrUpdateReminder(dto: CreatePracticeReminderDto) {
    const existing = await this.prisma.practiceReminder.findUnique({
      where: { studentId: dto.studentProfileId },
    });
    if (existing) {
      return this.prisma.practiceReminder.update({
        where: { studentId: dto.studentProfileId },
        data: dto,
      });
    }
    return this.prisma.practiceReminder.create({ data: dto as any });
  }

  async getReminder(studentProfileId: string) {
    const reminder = await this.prisma.practiceReminder.findUnique({
      where: { studentId: studentProfileId },
    });
    if (!reminder) return null;
    return reminder;
  }

  async updateReminder(studentProfileId: string, dto: UpdatePracticeReminderDto) {
    return this.prisma.practiceReminder.update({
      where: { studentId: studentProfileId },
      data: dto,
    });
  }

  async getAchievements(studentProfileId: string) {
    const [totalPracticeLogs, acceptedSubmissions, totalPracticeMinutes, weeklyReports] =
      await Promise.all([
        this.prisma.practiceLog.count({ where: { studentId: studentProfileId } }),
        this.prisma.submission.count({
          where: { studentId: studentProfileId, status: 'ACCEPTED' },
        }),
        this.prisma.practiceLog.aggregate({
          where: { studentId: studentProfileId },
          _sum: { durationMinutes: true },
        }),
        this.prisma.weeklyReport.findMany({
          where: { studentId: studentProfileId },
          take: 12,
        }),
      ]);

    const totalMinutes = totalPracticeMinutes._sum.durationMinutes || 0;
    const consecutiveWeeks = weeklyReports.filter(
      (r) => r.totalPracticeMinutes > 0,
    ).length;

    const achievements = [];

    if (totalPracticeLogs > 0) achievements.push({ id: 'first_practice', name: '初次练习', description: '完成第一次练习打卡', unlocked: true });
    if (totalPracticeLogs >= 7) achievements.push({ id: 'week_streak', name: '周打卡达人', description: '累计7天练习打卡', unlocked: true });
    if (totalPracticeLogs >= 30) achievements.push({ id: 'month_streak', name: '月度坚持', description: '累计30天练习打卡', unlocked: true });
    if (acceptedSubmissions > 0) achievements.push({ id: 'first_approved', name: '初次通过', description: '第一份作业获得通过', unlocked: true });
    if (acceptedSubmissions >= 10) achievements.push({ id: 'ten_approved', name: '进步之星', description: '10份作业获得通过', unlocked: true });
    if (totalMinutes >= 600) achievements.push({ id: 'practice_10h', name: '10小时达人', description: '累计练习时长达到10小时', unlocked: true });
    if (totalMinutes >= 6000) achievements.push({ id: 'practice_100h', name: '百日磨剑', description: '累计练习时长达到100小时', unlocked: true });
    if (consecutiveWeeks >= 4) achievements.push({ id: 'monthly_active', name: '月度活跃', description: '连续4周有练习记录', unlocked: true });

    return {
      achievements,
      stats: {
        totalPracticeDays: totalPracticeLogs,
        acceptedSubmissions,
        totalPracticeMinutes: totalMinutes,
        activeWeeks: consecutiveWeeks,
      },
    };
  }
}
