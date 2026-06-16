import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { assignmentApi } from '../api';

interface Props {
  studentProfileId: string;
}

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  PENDING: { label: '未开始', cls: 'badge-pending' },
  IN_PROGRESS: { label: '练习中', cls: 'badge-progress' },
  SUBMITTED: { label: '已提交', cls: 'badge-submitted' },
  REVIEWED: { label: '已点评', cls: 'badge-reviewed' },
  EXPIRED: { label: '已过期', cls: 'badge-expired' },
};

export default function AssignmentList({ studentProfileId }: Props) {
  const [filter, setFilter] = useState<string>('ALL');
  const [assignments, setAssignments] = useState<any[]>([]);

  useEffect(() => {
    if (!studentProfileId) return;
    const params: any = { limit: 50 };
    if (filter !== 'ALL') params.status = filter;
    assignmentApi.listStudentAssignments(studentProfileId, params).then((r) => setAssignments(r.data.items || []));
  }, [studentProfileId, filter]);

  return (
    <div>
      <div className="page-header">
        <h1>📚 作业情况</h1>
        <p>查看孩子的所有作业完成情况</p>
      </div>

      <div className="card">
        <div className="flex gap-2 mb-4">
          {['ALL', 'IN_PROGRESS', 'PENDING', 'SUBMITTED', 'REVIEWED'].map((s) => (
            <button
              key={s}
              className={`btn ${filter === s ? '' : 'btn-outline'} btn-sm`}
              style={filter === s ? { background: '#059669', color: 'white' } : {}}
              onClick={() => setFilter(s)}
            >
              {s === 'ALL' ? '全部' : STATUS_MAP[s]?.label || s}
            </button>
          ))}
        </div>

        <table>
          <thead>
            <tr>
              <th>作业标题</th>
              <th>曲目</th>
              <th>难度</th>
              <th>截止时间</th>
              <th>练习进度</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((a) => (
              <tr key={a.id}>
                <td className="font-bold">{a.title}</td>
                <td>{a.repertoire?.title || '-'}</td>
                <td>
                  <span className={`tag tag-difficulty-${a.difficulty?.toLowerCase()}`}>
                    {a.difficulty || '中级'}
                  </span>
                </td>
                <td>{new Date(a.deadline).toLocaleDateString()}</td>
                <td style={{ minWidth: 120 }}>
                  <div className="progress-bar">
                    <div className="progress-bar-fill" style={{ width: `${a.progressPercent || 0}%` }} />
                  </div>
                  <div className="text-sm text-muted mt-1">{a.progressPercent || 0}%</div>
                </td>
                <td>
                  <span className={`badge ${STATUS_MAP[a.status]?.cls || 'badge-pending'}`}>
                    {STATUS_MAP[a.status]?.label || a.status}
                  </span>
                </td>
                <td>
                  <Link to={`/assignments/${a.id}`} className="text-sm" style={{ color: '#059669', textDecoration: 'none' }}>查看详情</Link>
                </td>
              </tr>
            ))}
            {assignments.length === 0 && (
              <tr>
                <td colSpan={7}>
                  <div className="empty-state">
                    <div className="icon">📋</div>
                    <div>暂无作业记录</div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
