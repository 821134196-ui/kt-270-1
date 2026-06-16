import { Controller, Get, Post, Put, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { MessageService } from './message.service';
import { SendMessageDto, CreatePracticeReminderDto, UpdatePracticeReminderDto } from './message.dto';

@Controller('message')
export class MessageController {
  constructor(private readonly messageService: MessageService) {}

  // ---------- 消息 ----------
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async sendMessage(@Body() dto: SendMessageDto) {
    return this.messageService.sendMessage(dto);
  }

  @Get()
  async listMessages(
    @Query('receiverId') receiverId: string,
    @Query('type') type?: string,
    @Query('isRead') isRead?: string,
    @Query('page') page?: number,
    @Query('pageSize') pageSize?: number,
  ) {
    return this.messageService.listMessages({
      receiverId,
      type,
      isRead: isRead === 'true',
      page,
      pageSize,
    });
  }

  @Get('unread-count')
  async getUnreadCount(@Query('receiverId') receiverId: string) {
    return this.messageService.getUnreadCount(receiverId);
  }

  @Put(':id/read')
  async markAsRead(@Param('id') id: string) {
    return this.messageService.markAsRead(id);
  }

  @Put('read-all')
  async markAllAsRead(@Body() body: { receiverId: string }) {
    return this.messageService.markAllAsRead(body.receiverId);
  }

  // ---------- 练习提醒 ----------
  @Post('practice-reminders')
  @HttpCode(HttpStatus.CREATED)
  async createPracticeReminder(@Body() dto: CreatePracticeReminderDto) {
    return this.messageService.createOrUpdateReminder(dto);
  }

  @Get('practice-reminders/:studentProfileId')
  async getPracticeReminder(@Param('studentProfileId') studentProfileId: string) {
    return this.messageService.getReminder(studentProfileId);
  }

  @Put('practice-reminders/:studentProfileId')
  async updatePracticeReminder(
    @Param('studentProfileId') studentProfileId: string,
    @Body() dto: UpdatePracticeReminderDto,
  ) {
    return this.messageService.updateReminder(studentProfileId, dto);
  }

  // ---------- 激励系统 ----------
  @Get('achievements')
  async getAchievements(@Query('studentProfileId') studentProfileId: string) {
    return this.messageService.getAchievements(studentProfileId);
  }
}
