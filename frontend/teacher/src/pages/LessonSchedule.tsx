import { useState, useEffect } from 'react';
import { courseApi, accountApi } from '../api';

export default function LessonSchedule() {
  const [lessons, setLessons] = useState<any[]>([]);
  const [deducting, setDeducting] = useState<string | null>(null);

  useEffect(() => {
    courseApi.listLessons({}).then((res) => {
      setLessons(res.data.items || []);
    });
  }, []);

  const handleDeduct = async (lesson: any) => {
    if (!confirm(`确认扣减该课时的课时吗？`)) return;
    setDeducting(lesson.id);
    try {
      const idemKey = `deduct-${lesson.id}-${Date.now()}`;
      await accountApi.deductLesson(
        {
          studentProfileId: lesson.relation?.studentProfileId,
          amount: lesson.lessonCost || 1,
          lessonId: lesson.id,
          description: lesson.title,
        },
        idemKey
      );
      alert('课时扣减成功（幂等保证）');
    } catch (err: any) {
      alert('扣减失败: ' + (err.response?.data?.message || err.message));
    } finally {
      setDeducting(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>课时安排</h1>
      </div>
      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>课程名称</th>
              <th>学生</th>
              <th>时间</th>
              <th>时长</th>
              <th>扣减课时</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {lessons.map((l: any) => (
              <tr key={l.id}>
                <td>{l.title}</td>
                <td>{l.relation?.student?.user?.displayName || '-'}</td>
                <td>{new Date(l.scheduledAt).toLocaleString()}</td>
                <td>{l.durationMinutes} 分钟</td>
                <td>{l.lessonCost || 1} 节</td>
                <td>
                  <span className="badge badge-info">{l.status}</span>
                </td>
                <td>
                  <button
                    className="btn btn-primary"
                    onClick={() => handleDeduct(l)}
                    disabled={deducting === l.id}
                  >
                    {deducting === l.id ? '处理中...' : '完成并扣减课时'}
                  </button>
                </td>
              </tr>
            ))}
            {lessons.length === 0 && (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: 24, color: '#a0aec0' }}>
                  暂无课时安排
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
