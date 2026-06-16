import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { assignmentApi, mediaApi } from '../api';

export default function AssignmentDetail() {
  const { id } = useParams<{ id: string }>();
  const [assignment, setAssignment] = useState<any>(null);
  const [submission, setSubmission] = useState<any>(null);
  const [review, setReview] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);

  useEffect(() => {
    if (!id) return;
    assignmentApi.getAssignment(id).then((r) => setAssignment(r.data));
    assignmentApi.getMySubmissions({ assignmentId: id, limit: 1 }).then((r) => {
      const subs = r.data.items || [];
      if (subs.length > 0) {
        setSubmission(subs[0]);
        mediaApi.getReview(subs[0].id).then((rr) => setReview(rr.data));
        if (subs[0].mediaId) {
          mediaApi.listComments(subs[0].mediaId).then((cr) => setComments(cr.data.items || []));
        }
      }
    });
  }, [id]);

  if (!assignment) {
    return <div className="empty-state"><div className="icon">⏳</div><div>加载中...</div></div>;
  }

  const metronome = assignment.metronomeConfig || {};
  const tuner = assignment.tunerConfig || {};

  return (
    <div>
      <div className="page-header flex justify-between items-center">
        <div>
          <h1>{assignment.title}</h1>
          <p>
            {assignment.repertoire?.title || ''} · 难度 <span className={`tag tag-difficulty-${assignment.difficulty?.toLowerCase()}`}>{assignment.difficulty}</span>
            · 截止 {new Date(assignment.deadline).toLocaleDateString()}
          </p>
        </div>
        <div className="flex gap-2">
          <Link to={`/assignments/${id}/practice`} className="btn btn-success">🎯 开始练习</Link>
          <Link to={`/assignments/${id}/submit`} className="btn btn-primary">📤 提交演奏</Link>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2>📝 练习要求</h2>
          <p style={{ lineHeight: 1.7, color: '#374151' }}>{assignment.requirements || '暂无详细要求'}</p>
          {assignment.repeatPlan && (
            <div className="mt-4" style={{ background: '#fef3c7', padding: 12, borderRadius: 8 }}>
              <div className="text-sm font-bold" style={{ color: '#92400e' }}>📅 重复练习计划</div>
              <div className="text-sm" style={{ color: '#78350f', marginTop: 4 }}>{assignment.repeatPlan}</div>
            </div>
          )}
        </div>

        <div className="card">
          <h2>🎼 谱面附件</h2>
          {assignment.sheetAttachments?.length > 0 ? (
            assignment.sheetAttachments.map((f: any, i: number) => (
              <div key={i} className="flex justify-between items-center" style={{ padding: '10px 0', borderBottom: '1px solid #e5e7eb' }}>
                <div>
                  <div className="font-bold">📄 {f.name}</div>
                  <div className="text-sm text-muted">{f.size || ''}</div>
                </div>
                <button className="btn btn-outline btn-sm">查看</button>
              </div>
            ))
          ) : (
            <div className="text-muted">暂无谱面</div>
          )}
        </div>

        <div className="card">
          <h2>🎬 参考音视频</h2>
          {assignment.referenceMedia?.length > 0 ? (
            assignment.referenceMedia.map((m: any, i: number) => (
              <div key={i} className="flex justify-between items-center" style={{ padding: '10px 0', borderBottom: '1px solid #e5e7eb' }}>
                <div>
                  <div className="font-bold">▶️ {m.title || `参考视频 ${i + 1}`}</div>
                  <div className="text-sm text-muted">{m.type || '视频'}</div>
                </div>
                <button className="btn btn-outline btn-sm">播放</button>
              </div>
            ))
          ) : (
            <div className="text-muted">暂无参考资料</div>
          )}
        </div>

        <div className="grid grid-2" style={{ gap: 20 }}>
          <div className="metronome-panel">
            <div className="metronome-display">
              <div className="metronome-bpm">{metronome.bpm || 80}</div>
              <div className="metronome-label">BPM · 节拍器配置</div>
            </div>
            <div className="text-sm" style={{ opacity: 0.9 }}>
              拍号: {metronome.timeSignature || '4/4'} · 重音: {metronome.accent || '每小节第一拍'}
            </div>
          </div>

          <div className="tuner-panel">
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 48, fontWeight: 'bold' }}>{tuner.note || 'A = 440Hz'}</div>
              <div style={{ opacity: 0.8, fontSize: 14 }}>🎵 调音配置</div>
            </div>
            <div className="text-sm" style={{ opacity: 0.9 }}>
              标准音: {tuner.standardPitch || 440}Hz · 调式: {tuner.mode || 'C大调'}
            </div>
          </div>
        </div>
      </div>

      {submission && (
        <div className="card mt-4">
          <h2>✅ 我的提交</h2>
          <div className="grid grid-2" style={{ gap: 20 }}>
            <div>
              <div className="text-sm text-muted mb-2">提交时间: {new Date(submission.createdAt).toLocaleString()}</div>
              <div className="mb-2">自评分数: <strong>{submission.selfScore || '-'}/100</strong></div>
              <div className="text-sm text-muted">自评备注: {submission.selfNote || '无'}</div>
            </div>
            {review && (
              <div style={{ background: '#f8fafc', padding: 16, borderRadius: 8 }}>
                <div className="font-bold mb-2">📊 教师评分</div>
                <div className="grid grid-2" style={{ gap: 8 }}>
                  <div>音准: {review.intonation}/100</div>
                  <div>节奏: {review.rhythm}/100</div>
                  <div>力度: {review.dynamics}/100</div>
                  <div>表现力: {review.expression}/100</div>
                </div>
                <div className="mt-2 text-sm" style={{ color: '#374151' }}>
                  <strong>总分: {review.overallScore}/100</strong>
                </div>
                {review.overallComment && (
                  <div className="mt-2 text-sm" style={{ color: '#4b5563', fontStyle: 'italic' }}>
                    评语: {review.overallComment}
                  </div>
                )}
                {review.needsRedo && (
                  <div className="mt-2" style={{ color: '#dc2626', fontWeight: 'bold' }}>⚠️ 教师要求重做</div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {comments.length > 0 && (
        <div className="card">
          <h2>💬 时间轴点评 ({comments.length}条)</h2>
          {comments.map((c) => (
            <div key={c.id} className="comment-thread">
              <div className="time-tag">
                ⏱ {c.timestampSeconds != null ? `${Math.floor(c.timestampSeconds / 60)}:${String(Math.floor(c.timestampSeconds % 60)).padStart(2, '0')}` : ''}
                {c.anchorType && ` · ${c.anchorType}`}
                {c.measureNumber && ` · 第${c.measureNumber}小节`}
              </div>
              <div className="author">老师</div>
              <div className="content">{c.content}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
