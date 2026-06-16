import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { assignmentApi } from '../api';

export default function PracticeSession() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState<any>(null);
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [practiceLogId, setPracticeLogId] = useState<string | null>(null);
  const [bpm, setBpm] = useState(80);
  const [beatIdx, setBeatIdx] = useState(0);
  const [note, setNote] = useState('A');
  const intervalRef = useRef<any>(null);
  const beatRef = useRef<any>(null);

  useEffect(() => {
    if (!id) return;
    assignmentApi.getAssignment(id).then((r) => {
      setAssignment(r.data);
      if (r.data?.metronomeConfig?.bpm) setBpm(r.data.metronomeConfig.bpm);
      if (r.data?.tunerConfig?.note) setNote(r.data.tunerConfig.note);
    });
  }, [id]);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isRunning]);

  useEffect(() => {
    if (isRunning) {
      beatRef.current = setInterval(() => {
        setBeatIdx((b) => (b + 1) % 4);
      }, (60 / bpm) * 1000);
    } else {
      clearInterval(beatRef.current);
    }
    return () => clearInterval(beatRef.current);
  }, [isRunning, bpm]);

  const startPractice = async () => {
    if (!id) return;
    const r = await assignmentApi.startPractice(id, { bpm, tunerNote: note });
    setPracticeLogId(r.data?.id || null);
    setIsRunning(true);
  };

  const stopPractice = async () => {
    setIsRunning(false);
    if (practiceLogId) {
      await assignmentApi.endPractice(practiceLogId, {
        durationSeconds: seconds,
        bpm,
        tunerNote: note,
        notes: '练习完成',
      });
    }
  };

  const fmt = (s: number) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  };

  if (!assignment) return <div className="empty-state">加载中...</div>;

  return (
    <div>
      <div className="page-header">
        <h1>🎯 练习中 - {assignment.title}</h1>
        <p>专注练琴，加油！</p>
      </div>

      <div className="card">
        <div className="practice-timer">
          <div className="time-display">{fmt(seconds)}</div>
          <div className="flex gap-2" style={{ justifyContent: 'center' }}>
            {!isRunning ? (
              <button className="btn btn-success" onClick={startPractice}>▶️ 开始练习</button>
            ) : (
              <button className="btn btn-warning" onClick={stopPractice}>⏸ 暂停并保存</button>
            )}
            <button className="btn btn-outline" onClick={() => navigate(`/assignments/${id}`)}>返回作业</button>
          </div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="metronome-panel">
          <div className="metronome-display">
            <div className="metronome-bpm" style={{ fontSize: 72 }}>
              {bpm}
              <span style={{ fontSize: 20, marginLeft: 8 }}>BPM</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginTop: 16 }}>
              {[0, 1, 2, 3].map((i) => (
                <div
                  key={i}
                  style={{
                    width: 20,
                    height: 20,
                    borderRadius: '50%',
                    background: beatIdx === i && isRunning ? '#ffd93d' : 'rgba(255,255,255,0.3)',
                    transition: 'all 0.1s',
                  }}
                />
              ))}
            </div>
          </div>
          <div className="metronome-controls">
            <button onClick={() => setBpm(Math.max(40, bpm - 10))}>-10</button>
            <button onClick={() => setBpm(Math.max(40, bpm - 5))}>-5</button>
            <button onClick={() => setBpm(Math.min(200, bpm + 5))}>+5</button>
            <button onClick={() => setBpm(Math.min(200, bpm + 10))}>+10</button>
          </div>
          <input
            type="range"
            min={40}
            max={200}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            style={{ width: '100%' }}
          />
        </div>

        <div className="tuner-panel">
          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div style={{ fontSize: 80, fontWeight: 'bold', letterSpacing: 4 }}>{note}</div>
            <div style={{ opacity: 0.8 }}>🎵 调音参考</div>
          </div>
          <div className="grid grid-4" style={{ gap: 8 }}>
            {['C', 'D', 'E', 'F', 'G', 'A', 'B', '#'].map((n) => (
              <button
                key={n}
                onClick={() => setNote(n)}
                style={{
                  padding: '12px 8px',
                  border: 'none',
                  borderRadius: 8,
                  background: note === n ? 'white' : 'rgba(255,255,255,0.2)',
                  color: note === n ? '#f5576c' : 'white',
                  fontWeight: 'bold',
                  cursor: 'pointer',
                  fontSize: 18,
                }}
              >
                {n}
              </button>
            ))}
          </div>
          <div className="text-sm mt-4" style={{ opacity: 0.9, textAlign: 'center' }}>
            A = 440Hz 标准音
          </div>
        </div>
      </div>

      <div className="card mt-4">
        <h2>📝 练习要点</h2>
        <p style={{ lineHeight: 1.7, color: '#374151' }}>{assignment.requirements || '按照老师要求认真练习'}</p>
        {assignment.repeatPlan && (
          <div className="mt-4" style={{ background: '#fef3c7', padding: 12, borderRadius: 8 }}>
            <div className="text-sm font-bold" style={{ color: '#92400e' }}>📅 练习计划</div>
            <div className="text-sm" style={{ color: '#78350f', marginTop: 4 }}>{assignment.repeatPlan}</div>
          </div>
        )}
      </div>
    </div>
  );
}
