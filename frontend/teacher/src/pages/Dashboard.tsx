import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { assignmentApi, messageApi } from '../api';

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalStudents: 24,
    pendingSubmissions: 8,
    todayLessons: 3,
    unreadMessages: 5,
  });
  const [recentSubmissions, setRecentSubmissions] = useState<any[]>([]);

  useEffect(() => {
    assignmentApi.listSubmissions({ status: 'SUBMITTED', pageSize: 5 }).then((res) => {
      setRecentSubmissions(res.data.items || []);
    });
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>教师仪表盘</h1>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="label">学生总数</div>
          <div className="value">{stats.totalStudents}</div>
        </div>
        <div className="stat-card">
          <div className="label">待批改作业</div>
          <div className="value" style={{ color: '#e53e3e' }}>{stats.pendingSubmissions}</div>
        </div>
        <div className="stat-card">
          <div className="label">今日课时</div>
          <div className="value">{stats.todayLessons}</div>
        </div>
        <div className="stat-card">
          <div className="label">未读消息</div>
          <div className="value" style={{ color: '#dd6b20' }}>{stats.unreadMessages}</div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <h3 style={{ marginBottom: 16 }}>待批改的作业</h3>
        <table className="table">
          <thead>
            <tr>
              <th>学生</th>
              <th>作业名称</th>
              <th>提交时间</th>
              <th>练习时长</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {recentSubmissions.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign: 'center', padding: 24, color: '#a0aec0' }}>暂无待批改作业</td></tr>
            ) : recentSubmissions.map((s: any) => (
              <tr key={s.id}>
                <td>学生 - {s.studentId?.slice(0, 8)}</td>
                <td>{s.assignment?.title || '作业'}</td>
                <td>{s.submittedAt ? new Date(s.submittedAt).toLocaleString() : '-'}</td>
                <td>{s.totalPracticeMinutes} 分钟</td>
                <td>
                  <Link to={`/submissions/${s.id}/review`} className="btn btn-primary">
                    去点评
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
