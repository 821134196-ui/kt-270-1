import { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { assignmentApi, mediaApi } from '../api';

const RUBRIC_CATEGORIES = [
  { key: 'intonation', label: '音准' },
  { key: 'rhythm', label: '节奏' },
  { key: 'dynamics', label: '力度' },
  { key: 'expression', label: '表现力' },
];

export default function SubmissionReview() {
  const { id } = useParams<{ id: string }>();
  const [submission, setSubmission] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(180);
  const [newCommentTime, setNewCommentTime] = useState<number | null>(null);
  const [newComment, setNewComment] = useState('');
  const [overallComment, setOverallComment] = useState('');
  const [needsRedo, setNeedsRedo] = useState(false);
  const [scores, setScores] = useState<Record<string, number>>({
    intonation: 80, rhythm: 80, dynamics: 80, expression: 80,
  });
  const [anchorType, setAnchorType] = useState('TIMESTAMP');
  const timelineRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (id) {
      assignmentApi.getSubmission(id).then((res) => {
        setSubmission(res.data);
        if (res.data.mediaFiles?.[0]) {
          mediaApi.listComments({ mediaId: res.data.mediaFiles[0].id }).then((r) => {
            setComments(r.data);
          });
        }
      });
    }
  }, [id]);

  const handleTimelineClick = (e: React.MouseEvent) => {
    if (!timelineRef.current) return;
    const rect = timelineRef.current.getBoundingClientRect();
    const percent = (e.clientX - rect.left) / rect.width;
    const time = percent * duration;
    setCurrentTime(time);
    setNewCommentTime(time);
  };

  const handleAddComment = async () => {
    if (!submission?.mediaFiles?.[0] || newCommentTime === null) return;
    try {
      const res = await mediaApi.createComment({
        mediaId: submission.mediaFiles[0].id,
        teacherId: 'teacher-demo-id',
        anchorType,
        anchorData: {},
        timestampSeconds: anchorType === 'TIMESTAMP' || anchorType === 'RANGE' ? newCommentTime : undefined,
        content: newComment,
      });
      setComments([...comments, res.data]);
      setNewComment('');
      setNewCommentTime(null);
    } catch (err: any) {
      alert('评论失败: ' + err.message);
    }
  };

  const handleSubmitReview = async () => {
    try {
      await mediaApi.createReview({
        submissionId: id,
        teacherId: 'teacher-demo-id',
        overallComment,
        needsRedo,
        scores: RUBRIC_CATEGORIES.map((c) => ({
          category: c.key,
          score: scores[c.key],
          maxScore: 100,
        })),
      });
      alert('点评提交成功');
    } catch (err: any) {
      alert('提交失败: ' + err.message);
    }
  };

  if (!submission) return <div className="card">加载中...</div>;
  const media = submission.mediaFiles?.[0];

  return (
    <div>
      <div className="page-header">
        <h1>作业点评 - {submission.assignment?.title || '作业'}</h1>
      </div>

      <div className="timeline-player">
        <h3 style={{ marginBottom: 12 }}>
          {media?.name || '学生演奏视频'} · {submission.studentId?.slice(0, 8)}
        </h3>

        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn-secondary">▶ 播放</button>
          <span>
            {formatTime(currentTime)} / {formatTime(duration)}
          </span>
        </div>

        <div
          ref={timelineRef}
          className="timeline-bar"
          onClick={handleTimelineClick}
        >
          <div
            className="timeline-marker"
            style={{ left: `${(currentTime / duration) * 100}%` }}
          />
          {comments.map((c) =>
            c.timestampSeconds !== null && c.timestampSeconds !== undefined ? (
              <div
                key={c.id}
                className="timeline-comment-pin"
                style={{ left: `${(c.timestampSeconds / duration) * 100}%` }}
                title={c.content}
                onClick={(e) => {
                  e.stopPropagation();
                  setCurrentTime(c.timestampSeconds);
                }}
              />
            ) : null
          )}
        </div>

        {newCommentTime !== null && (
          <div className="card" style={{ marginTop: 16, background: '#2d3748' }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
              <span style={{ fontSize: 13, color: '#a0aec0' }}>
                在 {formatTime(newCommentTime)} 添加评论:
              </span>
              <select
                value={anchorType}
                onChange={(e) => setAnchorType(e.target.value)}
                style={{ background: '#4a5568', color: 'white', border: 'none', borderRadius: 4, padding: '4px 8px' }}
              >
                <option value="TIMESTAMP">时间点</option>
                <option value="RANGE">时间范围</option>
                <option value="MEASURE">小节号</option>
                <option value="NOTE">音符</option>
                <option value="SECTION">段落</option>
              </select>
            </div>
            <textarea
              rows={2}
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="输入点评内容..."
              style={{ width: '100%', padding: 8, borderRadius: 4, border: 'none', resize: 'vertical' }}
            />
            <div style={{ marginTop: 8, display: 'flex', gap: 8 }}>
              <button className="btn btn-primary" onClick={handleAddComment}>添加</button>
              <button className="btn btn-secondary" onClick={() => setNewCommentTime(null)}>取消</button>
            </div>
          </div>
        )}

        <div className="comment-list">
          <h4 style={{ marginBottom: 12 }}>时间轴评论 ({comments.length})</h4>
          {comments.length === 0 ? (
            <p style={{ color: '#a0aec0', fontSize: 13 }}>点击时间轴任意位置添加点评</p>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="comment-item">
                <div className="comment-time">
                  {c.anchorType} · {c.timestampSeconds !== undefined ? formatTime(c.timestampSeconds) : '-'}
                </div>
                <div style={{ marginTop: 4 }}>{c.content}</div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 24 }}>
        <h3 style={{ marginBottom: 16 }}>评分量规</h3>
        <div className="rubric-scores">
          {RUBRIC_CATEGORIES.map((c) => (
            <div key={c.key} className="rubric-item">
              <label>{c.label} ({scores[c.key]}/100)</label>
              <input
                type="range"
                min={0}
                max={100}
                value={scores[c.key]}
                onChange={(e) => setScores({ ...scores, [c.key]: Number(e.target.value) })}
                style={{ width: '100%' }}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="form-group">
          <label>整体评语</label>
          <textarea
            rows={4}
            value={overallComment}
            onChange={(e) => setOverallComment(e.target.value)}
            placeholder="请输入对本次作业的整体评价..."
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input
              type="checkbox"
              checked={needsRedo}
              onChange={(e) => setNeedsRedo(e.target.checked)}
            />
            需要学生重做
          </label>
        </div>
        <button className="btn btn-primary" onClick={handleSubmitReview}>提交点评</button>
      </div>
    </div>
  );
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}
