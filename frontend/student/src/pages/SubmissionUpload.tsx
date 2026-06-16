import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { assignmentApi, mediaApi } from '../api';

export default function SubmissionUpload() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [file, setFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [mediaId, setMediaId] = useState<string | null>(null);
  const [selfScores, setSelfScores] = useState({
    intonation: 80,
    rhythm: 80,
    dynamics: 80,
    expression: 80,
  });
  const [selfNote, setSelfNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  const doUpload = async () => {
    if (!file) return;
    setIsUploading(true);
    try {
      const r = await mediaApi.uploadMedia(file, setUploadProgress);
      setMediaId(r.data?.id || r.data?.mediaId);
    } finally {
      setIsUploading(false);
    }
  };

  const doSubmit = async () => {
    if (!id || !mediaId) return;
    setSubmitting(true);
    const idemKey = `submit-${id}-${Date.now()}`;
    const overallScore = Math.round(
      (selfScores.intonation + selfScores.rhythm + selfScores.dynamics + selfScores.expression) / 4
    );
    await assignmentApi.submitPerformance(
      id,
      {
        mediaId,
        selfScore: overallScore,
        selfScores,
        selfNote,
      },
      idemKey
    );
    setSubmitting(false);
    navigate(`/assignments/${id}`);
  };

  return (
    <div>
      <div className="page-header">
        <h1>📤 提交演奏</h1>
        <p>上传你的演奏音视频并进行自评</p>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <h2>🎬 上传音视频</h2>
          <div
            style={{
              border: '2px dashed #d1d5db',
              borderRadius: 12,
              padding: '48px 20px',
              textAlign: 'center',
              cursor: 'pointer',
            }}
            onClick={() => document.getElementById('file-input')?.click()}
          >
            <div style={{ fontSize: 48 }}>{file ? '📹' : '📁'}</div>
            <div className="mt-2 font-bold">{file ? file.name : '点击选择音视频文件'}</div>
            <div className="text-sm text-muted mt-1">{file ? `${(file.size / 1024 / 1024).toFixed(2)} MB` : '支持 MP4、MOV、MP3、WAV 格式'}</div>
            <input id="file-input" type="file" accept="video/*,audio/*" style={{ display: 'none' }} onChange={handleFileChange} />
          </div>

          {file && !mediaId && (
            <div className="mt-4">
              <button className="btn btn-primary btn-block" onClick={doUpload} disabled={isUploading}>
                {isUploading ? `上传中 ${uploadProgress}%` : '🚀 开始上传'}
              </button>
              {isUploading && (
                <div className="progress-bar mt-2">
                  <div className="progress-bar-fill" style={{ width: `${uploadProgress}%` }} />
                </div>
              )}
            </div>
          )}

          {mediaId && (
            <div className="mt-4" style={{ background: '#d1fae5', padding: 12, borderRadius: 8, color: '#065f46', textAlign: 'center' }}>
              ✅ 上传成功！
            </div>
          )}
        </div>

        <div className="card">
          <h2>🎯 自评打分</h2>

          {(['intonation', 'rhythm', 'dynamics', 'expression'] as const).map((dim) => {
            const labels: Record<string, string> = {
              intonation: '音准',
              rhythm: '节奏',
              dynamics: '力度',
              expression: '表现力',
            };
            return (
              <div key={dim} className="rating-dim">
                <label>{labels[dim]}</label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={selfScores[dim]}
                  onChange={(e) => setSelfScores({ ...selfScores, [dim]: Number(e.target.value) })}
                />
                <span className="val">{selfScores[dim]}</span>
              </div>
            );
          })}

          <div className="form-group mt-4">
            <label>练习备注（可选）</label>
            <textarea
              placeholder="说说这次练习的感受、遇到的难点..."
              value={selfNote}
              onChange={(e) => setSelfNote(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button className="btn btn-outline" onClick={() => navigate(-1)}>取消</button>
        <button
          className="btn btn-primary"
          onClick={doSubmit}
          disabled={!mediaId || submitting}
        >
          {submitting ? '提交中...' : '✅ 确认提交'}
        </button>
      </div>
    </div>
  );
}
