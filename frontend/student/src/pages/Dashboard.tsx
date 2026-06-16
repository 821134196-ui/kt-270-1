import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { assignmentApi, progressApi, messageApi } from '../api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    todayMinutes: 0,
    weekMinutes: 0,
    pendingAssignments: 0,
    streak: 0,
  });
  const [todayAssignments, setTodayAssignments] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [practiceCurve, setPracticeCurve] = useState<number[]>([]);

  useEffect(() => {
    progressApi.getMyDashboard().then((r) => setStats(r.data.stats || stats));
    assignmentApi.listMyAssignments({ status: 'IN_PROGRESS', limit: 3 }).then((r) =>
      setTodayAssignments(r.data.items || [])
    );
    messageApi.listAchievements().then((r) => setAchievements(r.data.items?.slice(0, 3) || []));
    progressApi.getPracticeCurve(7).then((r) => {
      const data = r.data || [];
      setPracticeCurve(data.map((d: any) => Math.min(100, (d.minutes / 120) * 100)));
    });
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>你好，同学 👋</h1>
        <p>今天也要加油练琴哦！</p>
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
          <div className="trend">点击查看</div>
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
            <h2 style={{ margin: 0 }}>📚 今日作业</h2>
            <Link to="/assignments" className="text-sm text-muted">查看全部 →</Link>
          </div>
          {todayAssignments.length === 0 ? (
            <div className="empty-state">
              <div className="icon">🎉</div>
              <div>太棒了！暂无待完成作业</div>
            </div>
          ) : (
            todayAssignments.map((a) => (
              <div key={a.id} className="flex justify-between items-center" style={{ padding: '14px 0', borderBottom: '1px solid #e5e7eb' }}>
                <div>
                  <div className="font-bold">{a.title}</div>
                  <div className="text-sm text-muted mt-1">
                    截止: {new Date(a.deadline).toLocaleDateString()} · 难度: {a.difficulty}
                  </div>
                </div>
                <Link to={`/assignments/${a.id}`} className="btn btn-primary btn-sm">开始练习</Link>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 style={{ margin: 0 }}>🏆 最新成就</h2>
          </div>
          {achievements.length === 0 ? (
            <div className="empty-state">
              <div className="icon">🎯</div>
              <div>完成更多练习解锁成就</div>
            </div>
          ) : (
            achievements.map((a) => (
              <div key={a.id} className="achievement-item">
                <div className="icon">{a.icon || '⭐'}</div>
                <div className="info">
                  <h4>{a.title}</h4>
                  <p>{a.description}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
