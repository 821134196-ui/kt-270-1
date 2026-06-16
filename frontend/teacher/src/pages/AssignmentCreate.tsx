import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { assignmentApi, courseApi } from '../api';

export default function AssignmentCreate() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '',
    description: '',
    relationId: '',
    deadline: '',
    difficulty: 'ELEMENTARY',
    practiceRequirement: '',
    metronomeConfig: { bpm: 80, beatsPerMeasure: 4 },
    tunerConfig: { note: 'A4', frequency: 440 },
    repertoires: [] as any[],
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await assignmentApi.create(form);
      alert('作业创建成功');
      navigate(`/assignments`);
    } catch (err: any) {
      alert('创建失败: ' + (err.response?.data?.message || err.message));
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>布置新作业</h1>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>作业标题</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              placeholder="如：C大调音阶与琶音练习"
              required
            />
          </div>

          <div className="form-group">
            <label>关联学生/班级</label>
            <input
              value={form.relationId}
              onChange={(e) => setForm({ ...form, relationId: e.target.value })}
              placeholder="输入师生关系ID"
              required
            />
          </div>

          <div className="form-group">
            <label>截止时间</label>
            <input
              type="datetime-local"
              value={form.deadline}
              onChange={(e) => setForm({ ...form, deadline: new Date(e.target.value).toISOString() })}
              required
            />
          </div>

          <div className="form-group">
            <label>难度级别</label>
            <select
              value={form.difficulty}
              onChange={(e) => setForm({ ...form, difficulty: e.target.value as any })}
            >
              <option value="BEGINNER">入门</option>
              <option value="ELEMENTARY">初级</option>
              <option value="INTERMEDIATE">中级</option>
              <option value="ADVANCED">高级</option>
              <option value="PROFESSIONAL">专业级</option>
            </select>
          </div>

          <div className="form-group">
            <label>练习要求</label>
            <textarea
              rows={4}
              value={form.practiceRequirement}
              onChange={(e) => setForm({ ...form, practiceRequirement: e.target.value })}
              placeholder="详细说明本周练习的重点和要求..."
              required
            />
          </div>

          <div className="form-group">
            <label>作业描述（可选）</label>
            <textarea
              rows={2}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            <div className="form-group">
              <label>节拍器 BPM</label>
              <input
                type="number"
                value={form.metronomeConfig.bpm}
                onChange={(e) =>
                  setForm({
                    ...form,
                    metronomeConfig: { ...form.metronomeConfig, bpm: Number(e.target.value) },
                  })
                }
              />
            </div>
            <div className="form-group">
              <label>调音参考音</label>
              <input
                value={form.tunerConfig.note}
                onChange={(e) =>
                  setForm({
                    ...form,
                    tunerConfig: { ...form.tunerConfig, note: e.target.value },
                  })
                }
              />
            </div>
          </div>

          <div style={{ marginTop: 24, display: 'flex', gap: 12 }}>
            <button type="submit" className="btn btn-primary">保存为草稿</button>
            <button type="button" className="btn btn-secondary" onClick={() => navigate('/assignments')}>
              取消
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
