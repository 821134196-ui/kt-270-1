import { useState, useEffect } from 'react';
import { progressApi } from '../api';

interface Props {
  studentProfileId: string;
}

export default function ProgressView({ studentProfileId }: Props) {
  const [curve, setCurve] = useState<any[]>([]);
  const [mastery, setMastery] = useState<any[]>([]);
  const [gradeProgress, setGradeProgress] = useState<any>(null);
  const [reports, setReports] = useState<any[]>([]);

  useEffect(() => {
    if (!studentProfileId) return;
    progressApi.getPracticeCurve(studentProfileId, 30).then((r) => setCurve(r.data || []));
    progressApi.getRepertoireMastery(studentProfileId).then((r) => setMastery(r.data || []));
    progressApi.getGradeProgress(studentProfileId).then((r) => setGradeProgress(r.data));
    progressApi.listWeeklyReports(studentProfileId, 4).then((r) => setReports(r.data.items || []));
  }, [studentProfileId]);

  const maxMin = Math.max(...curve.map((d) => d.minutes || 0), 60);

  return (
    <div>
      <div className="page-header">
        <h1>📊 学习进度</h1>
        <p>查看孩子的练琴数据和成长轨迹</p>
      </div>

      <div className="grid grid-3 mb-4">
        <div className="stat-card">
          <div className="label">累计练习时长</div>
          <div className="value">{curve.reduce((s, d) => s + (d.minutes || 0), 0)}<span style={{ fontSize: 16, fontWeight: 400 }}> 分钟</span></div>
          <div className="trend">最近30天</div>
        </div>
        <div className="stat-card">
          <div className="label">已掌握曲目</div>
          <div className="value">{mastery.filter((m) => (m.masteryPercent || 0) >= 80).length}</div>
          <div className="trend">共 {mastery.length} 首曲目</div>
        </div>
        <div className="stat-card">
          <div className="label">考级进度</div>
          <div className="value">{gradeProgress?.currentLevel || '-'}</div>
          <div className="trend">
            {gradeProgress?.nextLevel ? `下一级: ${gradeProgress.nextLevel}` : '已达最高级'}
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <h2>📈 练习时长曲线（最近30天）</h2>
        <div style={{ height: 220, display: 'flex', alignItems: 'flex-end', gap: 3, padding: 10 }}>
          {curve.map((d, i) => (
            <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div
                style={{
                  width: '100%',
                  background: 'linear-gradient(180deg, #059669 0%, #10b981 100%)',
                  borderRadius: '4px 4px 0 0',
                  height: `${Math.max(4, ((d.minutes || 0) / maxMin) * 180)}px`,
                  minHeight: 4,
                }}
                title={`${d.date}: ${d.minutes || 0}分钟`}
              />
              {i % 5 === 0 && <div className="text-sm text-muted" style={{ fontSize: 10 }}>{(d.date || '').slice(5)}</div>}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2>🎼 曲目掌握度</h2>
          {mastery.length === 0 ? (
            <div className="empty-state"><div className="icon">🎵</div><div>暂无数据</div></div>
          ) : (
            mastery.map((m) => (
              <div key={m.id} style={{ padding: '12px 0', borderBottom: '1px solid #e5e7eb' }}>
                <div className="flex justify-between items-center mb-2">
                  <div className="font-bold">{m.title}</div>
                  <div className="text-sm" style={{ color: m.masteryPercent >= 80 ? '#059669' : '#059669', fontWeight: 'bold' }}>
                    {m.masteryPercent || 0}%
                  </div>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-bar-fill"
                    style={{
                      width: `${m.masteryPercent || 0}%`,
                    }}
                  />
                </div>
                <div className="text-sm text-muted mt-1">
                  练习 {m.practiceCount || 0} 次 · {m.totalMinutes || 0} 分钟
                </div>
              </div>
            ))
          )}
        </div>

        <div className="card">
          <h2>📋 学习周报</h2>
          {reports.length === 0 ? (
            <div className="empty-state"><div className="icon">📝</div><div>暂无周报</div></div>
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

      {gradeProgress && (
        <div className="card mt-4">
          <h2>🏆 考级进度</h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 0' }}>
            {gradeProgress.levels?.map((l: any, i: number) => (
              <>
                <div
                  key={l}
                  style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    background: i < (gradeProgress.currentIndex || 0) ? '#059669' : i === (gradeProgress.currentIndex || 0) ? '#059669' : '#e5e7eb',
                    color: i <= (gradeProgress.currentIndex || 0) ? 'white' : '#9ca3af',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    fontSize: 14,
                  }}
                  title={l}
                >
                  {i < (gradeProgress.currentIndex || 0) ? '✓' : l.replace(/[^0-9]/g, '')}
                </div>
                {i < (gradeProgress.levels?.length || 0) - 1 && (
                  <div style={{ flex: 1, height: 3, background: i < (gradeProgress.currentIndex || 0) ? '#059669' : '#e5e7eb', borderRadius: 2 }} />
                )}
              </>
            ))}
          </div>
          <div className="text-sm text-muted mt-2">
            当前级别: <strong>{gradeProgress.currentLevel}</strong> · 距离下一级还需完成 {gradeProgress.requirementsRemaining || 0} 项要求
          </div>
        </div>
      )}
    </div>
  );
}
