# 乐器私教作业与陪练平台

围绕「布置→提交演奏→点评→跟踪」教学闭环的全栈应用。

## 项目结构

```
kt-270-1/
├── backend/                    # 后端服务
│   ├── src/
│   │   ├── modules/
│   │   │   ├── course/        # 课程师生模块
│   │   │   ├── assignment/    # 作业模块
│   │   │   ├── media/         # 媒体点评模块
│   │   │   ├── account/       # 课时账户模块
│   │   │   ├── progress/      # 进度跟踪模块
│   │   │   └── message/       # 消息模块
│   │   ├── common/            # 公共模块
│   │   └── main.ts
│   ├── prisma/                # 数据库Schema
│   └── docs/                  # API契约文档
├── frontend/
│   ├── teacher/               # 教师端
│   ├── student/               # 学生端
│   └── parent/                # 家长旁听端
└── docs/                      # 项目文档
```

## 后端模块

| 模块 | 职责 |
|------|------|
| course | 师生关系、班级、曲目库、考级体系 |
| assignment | 作业布置、练习计划、提交与自评 |
| media | 音视频时间轴打点评论、评分量规 |
| account | 课时包、幂等扣减、续费提醒 |
| progress | 练习曲线、曲目掌握度、考级进度周报 |
| message | 消息通知、练习提醒、激励系统 |

## 前端应用

| 端 | 角色 | 主要功能 |
|----|------|----------|
| teacher | 教师 | 作业布置、时间轴点评、评分、课时管理 |
| student | 学生 | 提交演奏、练习打卡、节拍器调音、查看反馈 |
| parent | 家长 | 只读查看进度、作业、点评、课时情况 |

## 启动方式

```bash
# 后端
cd backend && npm run start:dev

# 教师端
cd frontend/teacher && npm run dev

# 学生端
cd frontend/student && npm run dev

# 家长端
cd frontend/parent && npm run dev
```
