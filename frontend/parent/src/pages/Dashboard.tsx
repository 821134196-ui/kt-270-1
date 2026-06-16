import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { progressApi, assignmentApi } from '../api';

interface Props {
  studentProfileId: string;
}

export default function Dashboard({ studentProfileId }: Props) {
  const [stats, setStats] = useState({
    todayMinutes: 0,
    weekMinutes: 0,
    pendingAssignments: 0,
    streak: 0,
  });
  const [recentAssignments, setRecentAssignments] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [practiceCurve, setPracticeCurve] = useState<number[]>([]);

  useEffect(() => {
    if (!studentProfileId) return;
    progressApi.getStudentDashboard(studentProfileId).then((r) => setStats(r.data.stats || stats));
    assignmentApi.listStudentAssignments(studentProfileId, { limit: 5 }).then((r) =>
      setRecentAssignments(r.data.items || [])
    );
    progressApi.listWeeklyReports(studentProfileId, 2).then((r) => setReports(r.data.items || []));
    progressApi.getPracticeCurve(studentProfileId, 7).then((r) => {
      const data = r.data || [];
      setPracticeCurve(data.map((d: any) => Math.min(100, (d.minutes / 120) * 100)));
    });
  }, [studentProfileId]);

  const STATUS_MAP: Record<string, { label: string; cls: string }> = {
    PENDING: { label: '未开始', cls: 'badge-pending' },
    IN_PROGRESS: { label: '练习中', cls: 'badge-progress' },
    SUBMITTED: { label: '已提交', cls: 'badge-submitted' },
    REVIEWED: { label: '已点评', cls: 'badge-reviewed' },
    EXPIRED: { label: '已过期', cls: 'badge-expired' },
  };

  return (
    <div>
      <div className="page-header">
        <h1>👨‍👩‍👧 学习总览</h1>
        <p>了解孩子的练琴情况和学习进度</p>
      </div>

      <div className="grid grid-4 mb-4">
        <div className="stat-card">
          <div className="label">今日练习</div>
          <div className="value">{stats.todayMinutes}<span className="text-sm text-muted" style={{ fontSize: 16, fontWeight: 400 }}> 分钟</span></div>
          <div className="trend">目标 60 分钟</div>
        </div>
        <div className="stat-card">
          <div className="label">本周累计</div>
          <div className="value">{stats.weekMinutes}<span className="text-sm text-muted" style={{ fontSize: 16, fontWeight: 400 }}> 分钟</span></div>
          <div className="trend">连续打卡 {stats.streak} 天 🔥</div>
        </div>
        <div className="stat-card">
          <div className="label">待完成作业</div>
          <div className="value">{stats.pendingAssignments}</div>
          <div className="trend">点击「作业情况」查看</div>
        </div>
        <div className="stat-card">
          <div className="label">近7天练习</div>
          <div className="mini-chart">
            {practiceCurve.map((h, i) => (
              <div key={i} className="bar" style={{ height: `${h || 5}%` }} />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 style={{ margin: 0 }}>📚 最近作业</h2>
            <Link to="/assignments" className="text-sm text-muted">查看全部 →</Link>
          </div>
          {recentAssignments.length === 0 ? (
            <div className="empty-state">
              <div className="icon">📋</div>
              <div>暂无作业记录</div>
            </div>
          ) : (
            recentAssignments.map((a) => (
              <div key={a.id} className="flex justify-between items-center" style={{ padding: '12px 0', borderBottom: '1px solid #e5e7eb' }}>
                <div>
                  <div className="font-bold">{a.title}</div>
                  <div className="text-sm text-muted mt-1">
                    截止: {new Date(a.deadline).toLocaleDateString()} · {a.repertoire?.title || ''}
                  </div>
                </div>
                <div className="flex gap-2 items-center">
                  <span className={`badge ${STATUS_MAP[a.status]?.cls || 'badge-pending'}`}>
                    {STATUS_MAP[a.status]?.label || a.status}
                  </span>
                  <Link to={`/assignments/${a.id}`} className="text-sm" style={{ color: '#059669' }}>详情</Link>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <h2>📋 学习周报</h2>
          {reports.length === 0 ? (
            <div className="empty-state">
              <div className="icon">📝</div>
              <div>暂无周报</div>
            </div>
          ) : (
            reports.map((r) => (
              <div key={r.id} style={{ padding: '14px 0', borderBottom: '1px solid #e5e7eb' }}>
                <div className="flex justify-between items-center">
                  <div className="font-bold">第 {r.weekNumber} 周</div>
                  <span className="text-sm text-muted">{r.weekRange}</span>
                </div>
                <div className="grid grid-3 mt-2" style={{ gap: 8 }}>
                  <div className="text-sm">
                    <span className="text-muted">练习时长</span>
                    <div className="font-bold" style={{ color: '#059669' }}>{r.totalMinutes} 分钟</div>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted">练习天数</span>
                    <div className="font-bold" style={{ color: '#059669' }}>{r.daysCount} 天</div>
                  </div>
                  <div className="text-sm">
                    <span className="text-muted">完成作业</span>
                    <div className="font-bold" style={{ color: '#059669' }}>{r.assignmentsDone} 个</div>
                  </div>
                </div>
                {r.summary && (
                  <div className="text-sm mt-2" style={{ color: '#4b5563', fontStyle: 'italic' }}>
                    {r.summary}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
