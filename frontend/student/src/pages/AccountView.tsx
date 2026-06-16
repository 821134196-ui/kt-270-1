import { useState, useEffect } from 'react';
import { accountApi } from '../api';

export default function AccountView() {
  const [account, setAccount] = useState<any>(null);
  const [packages, setPackages] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [expiringAlert, setExpiringAlert] = useState<any>(null);

  useEffect(() => {
    accountApi.getMyAccount().then((r) => setAccount(r.data));
    accountApi.listMyPackages().then((r) => setPackages(r.data || []));
    accountApi.listMyTransactions({ limit: 20 }).then((r) => setTransactions(r.data.items || []));
    accountApi.getExpiringAlert().then((r) => setExpiringAlert(r.data));
  }, []);

  const TX_TYPE_MAP: Record<string, { label: string; cls: string; sign: string }> = {
    PURCHASE: { label: '购买课时包', cls: '#10b981', sign: '+' },
    DEDUCT: { label: '课时扣减', cls: '#ef4444', sign: '-' },
    REFUND: { label: '退款', cls: '#3b82f6', sign: '+' },
    ADJUST: { label: '调整', cls: '#f59e0b', sign: '±' },
  };

  return (
    <div>
      <div className="page-header">
        <h1>💰 课时账户</h1>
        <p>查看你的课时余额和消费记录</p>
      </div>

      {expiringAlert && expiringAlert.count > 0 && (
        <div className="card mb-4" style={{ background: '#fef3c7', border: '1px solid #fcd34d' }}>
          <div className="flex justify-between items-center">
            <div>
              <div className="font-bold" style={{ color: '#92400e' }}>⚠️ 课时即将到期提醒</div>
              <div className="text-sm mt-1" style={{ color: '#78350f' }}>
                你有 {expiringAlert.count} 个课时包将在 {expiringAlert.days} 天内到期，共 {expiringAlert.totalLessons} 课时，请尽快使用！
              </div>
            </div>
            <button className="btn btn-warning btn-sm">去续费</button>
          </div>
        </div>
      )}

      <div className="grid grid-3 mb-4">
        <div className="stat-card" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <div className="label" style={{ color: 'rgba(255,255,255,0.85)' }}>剩余课时</div>
          <div className="value" style={{ color: 'white' }}>{account?.balance || 0}</div>
          <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginTop: 4 }}>
            共 {account?.totalPurchased || 0} 课时 · 已用 {account?.totalUsed || 0} 课时
          </div>
        </div>
        <div className="stat-card">
          <div className="label">有效课时包</div>
          <div className="value">{packages.filter((p) => p.remaining > 0).length}</div>
          <div className="trend">共 {packages.length} 个课时包</div>
        </div>
        <div className="stat-card">
          <div className="label">本月消耗</div>
          <div className="value">{transactions.filter((t) => t.type === 'DEDUCT').reduce((s, t) => s + t.amount, 0)}</div>
          <div className="trend">课时</div>
        </div>
      </div>

      <div className="grid grid-2">
        <div className="card">
          <div className="flex justify-between items-center mb-4">
            <h2 style={{ margin: 0 }}>📦 课时包</h2>
            <button className="btn btn-primary btn-sm">➕ 购买课时包</button>
          </div>
          {packages.length === 0 ? (
            <div className="empty-state"><div className="icon">🎁</div><div>暂无课时包</div></div>
          ) : (
            packages.map((p) => {
              const percent = Math.round(((p.total - p.remaining) / p.total) * 100);
              const daysLeft = Math.ceil((new Date(p.expireAt).getTime() - Date.now()) / 86400000);
              const isExpiring = daysLeft <= 15 && daysLeft > 0;
              const isExpired = daysLeft <= 0;
              return (
                <div
                  key={p.id}
                  style={{
                    padding: 16,
                    borderRadius: 12,
                    border: `1px solid ${isExpired ? '#fee2e2' : isExpiring ? '#fef3c7' : '#e5e7eb'}`,
                    background: isExpired ? '#fef2f2' : isExpiring ? '#fffbeb' : 'white',
                    marginBottom: 12,
                  }}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <div className="font-bold">{p.name || '标准课时包'}</div>
                      <div className="text-sm text-muted">
                        购买: {new Date(p.purchasedAt).toLocaleDateString()} · 到期: {new Date(p.expireAt).toLocaleDateString()}
                      </div>
                    </div>
                    <span className={`badge ${isExpired ? 'badge-expired' : isExpiring ? 'badge-pending' : 'badge-reviewed'}`}>
                      {isExpired ? '已过期' : isExpiring ? `${daysLeft}天后到期` : '有效'}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-sm mb-1">
                    <span className="text-muted">剩余 {p.remaining}/{p.total} 课时</span>
                    <span className="font-bold" style={{ color: isExpired ? '#ef4444' : '#4a6cf7' }}>{percent}%</span>
                  </div>
                  <div className="progress-bar">
                    <div
                      className="progress-bar-fill"
                      style={{
                        width: `${percent}%`,
                        background: isExpired
                          ? 'linear-gradient(90deg, #ef4444, #dc2626)'
                          : isExpiring
                          ? 'linear-gradient(90deg, #f59e0b, #d97706)'
                          : undefined,
                      }}
                    />
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="card">
          <h2>📜 交易明细</h2>
          {transactions.length === 0 ? (
            <div className="empty-state"><div className="icon">📄</div><div>暂无交易记录</div></div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>时间</th>
                  <th>类型</th>
                  <th>金额</th>
                  <th>余额</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((t) => {
                  const info = TX_TYPE_MAP[t.type] || { label: t.type, cls: '#6b7280', sign: '' };
                  return (
                    <tr key={t.idempotencyKey || t.id}>
                      <td className="text-sm">{new Date(t.createdAt || t.timestamp).toLocaleString()}</td>
                      <td>
                        <span style={{ color: info.cls, fontWeight: 500 }}>{info.label}</span>
                      </td>
                      <td style={{ color: info.cls, fontWeight: 'bold' }}>
                        {info.sign}{t.amount}
                      </td>
                      <td>{t.balanceAfter}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}

          <div className="mt-4 p-3" style={{ background: '#f8fafc', borderRadius: 8 }}>
            <div className="text-sm text-muted">
              🔐 幂等保证：每笔交易都通过唯一的 <code>idempotencyKey</code> 确保不会重复扣减
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
