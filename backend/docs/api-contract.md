# 乐器私教作业与陪练平台 - API 契约文档

> 基础路径: `/api`
> 所有响应均为 JSON 格式

---

## 1. Course 模块 - 师生关系/曲目库/考级体系/课时

### 1.1 师生关系

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/course/relations` | 创建师生关系 |
| GET | `/course/relations` | 列表查询（支持teacherId/studentId过滤） |
| GET | `/course/relations/:id` | 获取详情 |
| PUT | `/course/relations/:id` | 更新关系 |

**POST /course/relations Request**
```json
{
  "teacherProfileId": "uuid",
  "studentProfileId": "uuid",
  "type": "ONE_ON_ONE | CLASS_GROUP",
  "className": "钢琴基础班",
  "instrumentType": "PIANO",
  "currentGradeLevelId": "uuid",
  "startDate": "2025-01-01T00:00:00Z",
  "isActive": true
}
```

### 1.2 曲目库

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/course/repertoires` | 创建曲目 |
| GET | `/course/repertoires` | 列表（支持instrumentType/difficulty/gradeLevelId过滤） |
| GET | `/course/repertoires/:id` | 获取详情 |
| PUT | `/course/repertoires/:id` | 更新曲目 |

### 1.3 考级体系

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/course/grade-levels` | 创建考级等级 |
| GET | `/course/grade-levels` | 列表（支持instrumentType/examBoard过滤） |

**GET /course/grade-levels Response**
```json
[
  {
    "id": "uuid",
    "examBoard": "ABRSM",
    "instrumentType": "PIANO",
    "level": 1,
    "displayName": "钢琴一级",
    "description": "ABRSM钢琴一级考试内容"
  }
]
```

### 1.4 课时安排

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/course/lessons` | 创建课时 |
| GET | `/course/lessons` | 课时列表 |
| GET | `/course/lessons/:id` | 课时详情 |
| PUT | `/course/lessons/:id` | 更新课时 |

### 1.5 家长绑定

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/course/parent-student-relations` | 绑定家长与学生 |
| GET | `/course/parent-student-relations` | 家长的孩子列表 |

---

## 2. Assignment 模块 - 作业/提交/练习打卡

### 2.1 作业

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/assignment` | 创建作业 |
| GET | `/assignment` | 作业列表 |
| GET | `/assignment/:id` | 作业详情 |
| PUT | `/assignment/:id` | 更新作业 |
| POST | `/assignment/:id/publish` | 发布作业 |

**POST /assignment Request**
```json
{
  "title": "C大调音阶练习",
  "description": "本周作业重点",
  "teacherId": "uuid",
  "relationId": "uuid",
  "status": "DRAFT",
  "deadline": "2025-06-20T23:59:59Z",
  "difficulty": "ELEMENTARY",
  "practiceRequirement": "每天练习30分钟，注意手指姿势",
  "repeatSchedule": { "frequency": "DAILY", "timesPerWeek": 7 },
  "metronomeConfig": { "bpm": 80, "beatsPerMeasure": 4 },
  "tunerConfig": { "note": "A4", "frequency": 440 },
  "repertoires": [
    { "repertoireId": "uuid", "practiceNote": "慢速练习", "targetTempoBpm": 60 }
  ],
  "attachments": [
    { "type": "SCORE_IMAGE", "name": "谱面1.jpg", "url": "https://..." }
  ]
}
```

### 2.2 作业提交

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/assignment/submissions` | 创建或获取提交记录 |
| GET | `/assignment/submissions` | 提交列表 |
| GET | `/assignment/submissions/:id` | 提交详情 |
| PUT | `/assignment/submissions/:id` | 更新提交（上传音视频等） |
| POST | `/assignment/submissions/:id/submit` | 正式提交作业 |

**POST /assignment/submissions/:id/submit Request**
```json
{
  "selfEvaluation": "本周练习比较认真，感觉节奏有所进步",
  "selfScore": 85
}
```

### 2.3 练习打卡

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/assignment/practice-logs` | 创建练习记录 |
| GET | `/assignment/practice-logs` | 练习日志列表 |

**POST /assignment/practice-logs Request**
```json
{
  "submissionId": "uuid",
  "studentId": "uuid",
  "durationMinutes": 45,
  "metronomeConfig": { "bpm": 80, "beatsPerMeasure": 4, "used": true },
  "tunerConfig": { "note": "A4", "used": true },
  "practiceDate": "2025-06-15T10:00:00Z",
  "notes": "今天重点练习了第8-16小节"
}
```

---

## 3. Media 模块 - 时间轴评论/评分

### 3.1 媒体时间轴评论 (Media + Timestamp + Anchor)

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/media/comments` | 创建时间轴评论 |
| GET | `/media/comments` | 评论列表（按mediaId/anchorType过滤） |
| GET | `/media/comments/:id` | 评论详情 |
| PUT | `/media/comments/:id` | 更新评论 |
| DELETE | `/media/comments/:id` | 删除评论 |
| PUT | `/media/comments/:id/resolve` | 标记评论已解决 |

**POST /media/comments Request** - 核心数据模型
```json
{
  "mediaId": "uuid",
  "teacherId": "uuid",
  "anchorType": "TIMESTAMP | RANGE | MEASURE | NOTE | SECTION",
  "anchorData": { "customField": "扩展锚点数据" },
  "timestampSeconds": 45.5,
  "endTimestampSeconds": 52.0,
  "measureNumber": 8,
  "noteIndex": 3,
  "sectionName": "第二主题",
  "content": "这里的节奏需要再稳一些，注意第8小节的切分音",
  "resolved": false
}
```

**锚点类型字段对应表:**
| anchorType | 必填字段 | 说明 |
|------------|----------|------|
| `TIMESTAMP` | `timestampSeconds` | 单点时间戳（秒） |
| `RANGE` | `timestampSeconds`, `endTimestampSeconds` | 时间范围（开始秒~结束秒） |
| `MEASURE` | `measureNumber` | 小节号 |
| `NOTE` | `measureNumber`, `noteIndex` | 小节内第n个音符 |
| `SECTION` | `sectionName` | 段落名称 |

### 3.2 教师点评 + 评分量规

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/media/reviews` | 创建点评（含评分量规） |
| GET | `/media/reviews` | 点评列表 |
| GET | `/media/reviews/:id` | 点评详情 |
| PUT | `/media/reviews/:id` | 更新点评 |

**POST /media/reviews Request**
```json
{
  "submissionId": "uuid",
  "teacherId": "uuid",
  "overallComment": "整体表现不错，音准和节奏都有明显进步。注意力度变化的处理。",
  "needsRedo": false,
  "scores": [
    { "category": "intonation", "score": 85, "maxScore": 100, "comment": "音准整体良好" },
    { "category": "rhythm", "score": 80, "maxScore": 100, "comment": "切分音部分节奏不太稳定" },
    { "category": "dynamics", "score": 75, "maxScore": 100, "comment": "力度变化可以更明显" },
    { "category": "expression", "score": 82, "maxScore": 100, "comment": "音乐表现力不错" }
  ]
}
```

**评分量规维度:**
- `intonation` - 音准
- `rhythm` - 节奏
- `dynamics` - 力度
- `expression` - 表现力

---

## 4. Account 模块 - 课时账户/幂等扣减

> **幂等设计**: 所有写操作必须在请求头携带 `x-idempotency-key`，服务端通过SHA256哈希后存储唯一索引保证幂等。

### 4.1 课时账户

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/account` | 创建课时账户 |
| GET | `/account/student/:studentProfileId` | 获取学生账户详情 |
| PUT | `/account/student/:studentProfileId/threshold` | 设置余额低阈值 |

### 4.2 课时包

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/account/packages` | 购买课时包（幂等） |
| GET | `/account/packages/student/:studentProfileId` | 学生课时包列表 |
| GET | `/account/packages/:id` | 课时包详情 |

**POST /account/packages Request Headers**
```
x-idempotency-key: purchase-20250615-student001-001
```

**POST /account/packages Request**
```json
{
  "studentProfileId": "uuid",
  "name": "20课时标准包",
  "totalLessons": 20,
  "price": "3600.00",
  "validityDays": 365,
  "operatorId": "uuid"
}
```

### 4.3 课时交易（幂等）

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/account/transactions/deduct` | 扣减课时（幂等，核心） |
| POST | `/account/transactions/refund` | 退还课时（幂等） |
| POST | `/account/transactions/adjust` | 调整余额（幂等） |
| GET | `/account/transactions` | 交易记录列表 |

**POST /account/transactions/deduct Request Headers**
```
x-idempotency-key: deduct-lesson-12345
```

**POST /account/transactions/deduct Request**
```json
{
  "studentProfileId": "uuid",
  "amount": 1,
  "lessonId": "uuid",
  "description": "2025-06-15 钢琴一对一课时",
  "operatorId": "uuid"
}
```

**扣减逻辑:**
1. 检查幂等key是否已存在 → 存在则直接返回历史记录
2. 检查账户余额是否充足
3. 按课时包到期时间升序（FIFO）优先使用即将过期的课时包
4. 更新账户余额 + 课时包剩余量
5. 创建交易记录
6. 全部在数据库事务中完成，保证原子性

### 4.4 续费/到期提醒

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/account/alerts/low-balance` | 检查余额是否低于阈值 |
| GET | `/account/alerts/expiring-packages` | 检查即将到期的课时包（默认7天内） |

---

## 5. Progress 模块 - 进度跟踪

### 5.1 进度记录

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/progress/records` | 创建进度记录 |
| GET | `/progress/records/student/:studentProfileId` | 进度记录列表 |

### 5.2 数据分析

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/progress/practice-curve` | 练习时长曲线（默认30天） |
| GET | `/progress/repertoire-mastery` | 曲目掌握度 |
| GET | `/progress/grade-progress` | 考级进度 |
| GET | `/progress/dashboard` | 综合仪表盘数据 |

**GET /progress/practice-curve Response**
```json
{
  "data": [
    { "date": "2025-06-01", "minutes": 45 },
    { "date": "2025-06-02", "minutes": 60 }
  ],
  "totalMinutes": 1250,
  "avgMinutes": 42,
  "days": 30
}
```

### 5.3 周报

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/progress/weekly-reports` | 周报列表 |
| GET | `/progress/weekly-reports/generate` | 生成本周周报 |
| GET | `/progress/weekly-reports/:id` | 周报详情 |

---

## 6. Message 模块 - 消息/提醒/激励

### 6.1 消息

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/message` | 发送消息 |
| GET | `/message` | 消息列表 |
| GET | `/message/unread-count` | 未读消息数 |
| PUT | `/message/:id/read` | 标记单条已读 |
| PUT | `/message/read-all` | 全部标记已读 |

**MessageType 枚举:**
- `ASSIGNMENT_CREATED` - 新作业布置
- `ASSIGNMENT_SUBMITTED` - 作业已提交
- `COMMENT_ADDED` - 新增评论
- `REVIEW_COMPLETED` - 点评完成
- `LESSON_LOW` - 课时不足提醒
- `LESSON_EXPIRING` - 课时即将到期
- `PRACTICE_REMINDER` - 练习提醒
- `ACHIEVEMENT` - 成就解锁
- `SYSTEM` - 系统消息

### 6.2 练习提醒

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/message/practice-reminders` | 创建/更新练习提醒 |
| GET | `/message/practice-reminders/:studentProfileId` | 获取提醒配置 |
| PUT | `/message/practice-reminders/:studentProfileId` | 更新提醒配置 |

### 6.3 激励成就

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/message/achievements` | 获取学生成就列表 |

---

## 附录: 通用数据结构

### 分页响应
```json
{
  "items": [],
  "total": 100,
  "page": 1,
  "pageSize": 20
}
```

### 枚举列表

**UserRole:** `TEACHER`, `STUDENT`, `PARENT`, `ADMIN`

**InstrumentType:** `PIANO`, `VIOLIN`, `GUITAR`, `FLUTE`, `ERHU`, `GUZHENG`, `DRUM`, `VOCAL`, `OTHER`

**ExamBoard:** `ABRSM`, `TRINITY`, `CENTRAL_CONSERVATORY`, `SHANGHAI_CONSERVATORY`, `LOCAL`, `OTHER`

**DifficultyLevel:** `BEGINNER`, `ELEMENTARY`, `INTERMEDIATE`, `ADVANCED`, `PROFESSIONAL`

**AssignmentStatus:** `DRAFT`, `PUBLISHED`, `IN_PROGRESS`, `SUBMITTED`, `REVIEWED`, `NEEDS_REDO`, `COMPLETED`

**SubmissionStatus:** `NOT_STARTED`, `IN_PROGRESS`, `SUBMITTED`, `RETURNED`, `ACCEPTED`

**CommentAnchorType:** `TIMESTAMP`, `RANGE`, `MEASURE`, `NOTE`, `SECTION`

**LessonTransactionType:** `PURCHASE`, `DEDUCTION`, `REFUND`, `ADJUSTMENT`
