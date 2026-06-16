import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { assignmentApi } from '../api';

const STATUS_MAP: Record<string, { label: string; cls: string }> = {
  DRAFT: { label: '草稿', cls: 'badge-info' },
  PUBLISHED: { label: '已发布', cls: 'badge-success' },
  SUBMITTED: { label: '已提交', cls: 'badge-warning' },
  REVIEWED: { label: '已点评', cls: 'badge-success' },
  NEEDS_REDO: { label: '待重做', cls: 'badge-danger' },
  COMPLETED: { label: '已完成', cls: 'badge-success' },
};

export default function AssignmentList() {
  const [assignments, setAssignments] = useState<any[]>([]);

  useEffect(() => {
    assignmentApi.list({}).then((res) => {
      setAssignments(res.data.items || []);
    });
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>作业中心</h1>
        <Link to="/assignments/create" className="btn btn-primary">+ 布置新作业</Link>
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>作业名称</th>
              <th>学生</th>
              <th>难度</th>
              <th>截止时间</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {assignments.map((a: any) => (
              <tr key={a.id}>
                <td>{a.title}</td>
                <td>{a.relation?.student?.user?.displayName || '-'}</td>
                <td>{a.difficulty}</td>
                <td>{new Date(a.deadline).toLocaleDateString()}</td>
                <td>
                  <span className={'badge ' + (STATUS_MAP[a.status]?.cls || 'badge-info')}>
                    {STATUS_MAP[a.status]?.label || a.status}
                  </span>
                </td>
                <td>
                  {a.submissions?.[0] && (
                    <Link to={`/submissions/${a.submissions[0].id}/review`} className="btn btn-primary">
                      点评
                    </Link>
                  )}
                </td>
              </tr>
            ))}
            {assignments.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: '#a0aec0' }}>
                  暂无作业
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
