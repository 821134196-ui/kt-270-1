import { useState, useEffect } from 'react';
import { courseApi, progressApi, accountApi } from '../api';

export default function StudentList() {
  const [relations, setRelations] = useState<any[]>([]);

  useEffect(() => {
    courseApi.listRelations({}).then((res) => {
      setRelations(res.data.items || []);
    });
  }, []);

  return (
    <div>
      <div className="page-header">
        <h1>学生管理</h1>
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>学生姓名</th>
              <th>乐器</th>
              <th>类型</th>
              <th>剩余课时</th>
              <th>本周练习</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {relations.map((r: any) => (
              <tr key={r.id}>
                <td>{r.student?.user?.displayName || '学生 ' + r.studentProfileId?.slice(0, 6)}</td>
                <td>{r.instrumentType}</td>
                <td>
                  <span className={'badge ' + (r.type === 'ONE_ON_ONE' ? 'badge-info' : 'badge-success')}>
                    {r.type === 'ONE_ON_ONE' ? '一对一' : '班级'}
                  </span>
                </td>
                <td>-</td>
                <td>- 分钟</td>
                <td>
                  <button className="btn btn-secondary" style={{ marginRight: 8 }}>查看进度</button>
                  <button className="btn btn-secondary">布置作业</button>
                </td>
              </tr>
            ))}
            {relations.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: '#a0aec0' }}>
                  暂无学生数据，请先创建师生关系
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
