import { useState, useEffect } from 'react';
import { courseApi } from '../api';

export default function RepertoireLibrary() {
  const [repertoires, setRepertoires] = useState<any[]>([]);
  const [filter, setFilter] = useState({ instrumentType: '', difficulty: '' });

  useEffect(() => {
    courseApi.listRepertoires(filter).then((res) => {
      setRepertoires(res.data.items || []);
    });
  }, [filter]);

  return (
    <div>
      <div className="page-header">
        <h1>曲目库</h1>
      </div>
      <div className="card">
        <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
          <select
            value={filter.instrumentType}
            onChange={(e) => setFilter({ ...filter, instrumentType: e.target.value })}
            style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e0' }}
          >
            <option value="">全部乐器</option>
            <option value="PIANO">钢琴</option>
            <option value="VIOLIN">小提琴</option>
            <option value="GUITAR">吉他</option>
            <option value="GUZHENG">古筝</option>
            <option value="ERHU">二胡</option>
          </select>
          <select
            value={filter.difficulty}
            onChange={(e) => setFilter({ ...filter, difficulty: e.target.value })}
            style={{ padding: '8px 12px', borderRadius: 6, border: '1px solid #cbd5e0' }}
          >
            <option value="">全部难度</option>
            <option value="BEGINNER">入门</option>
            <option value="ELEMENTARY">初级</option>
            <option value="INTERMEDIATE">中级</option>
            <option value="ADVANCED">高级</option>
          </select>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>曲目名称</th>
              <th>作曲家</th>
              <th>乐器</th>
              <th>难度</th>
              <th>考级等级</th>
              <th>时长</th>
            </tr>
          </thead>
          <tbody>
            {repertoires.map((r: any) => (
              <tr key={r.id}>
                <td>{r.title}</td>
                <td>{r.composer || '-'}</td>
                <td>{r.instrumentType}</td>
                <td>{r.difficulty}</td>
                <td>{r.gradeLevel?.displayName || '-'}</td>
                <td>{r.durationSeconds ? Math.floor(r.durationSeconds / 60) + '分' + (r.durationSeconds % 60) + '秒' : '-'}</td>
              </tr>
            ))}
            {repertoires.length === 0 && (
              <tr>
                <td colSpan={6} style={{ textAlign: 'center', padding: 24, color: '#a0aec0' }}>
                  暂无曲目
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
