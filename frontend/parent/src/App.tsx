import { useState, useEffect } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import ProgressView from './pages/ProgressView';
import AssignmentList from './pages/AssignmentList';
import AssignmentDetail from './pages/AssignmentDetail';
import AccountView from './pages/AccountView';
import { parentApi } from './api';

export default function App() {
  const [children, setChildren] = useState<any[]>([]);
  const [selectedChild, setSelectedChild] = useState<string>('');

  useEffect(() => {
    parentApi.listMyChildren().then((r) => {
      const list = r.data || [];
      setChildren(list);
      if (list.length > 0 && !selectedChild) setSelectedChild(list[0].id);
    });
  }, []);

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="logo">👨‍👩‍👧 家长旁听</div>
        <nav>
          <NavLink to="/" end>学习总览</NavLink>
          <NavLink to="/progress">学习进度</NavLink>
          <NavLink to="/assignments">作业情况</NavLink>
          <NavLink to="/account">课时账户</NavLink>
        </nav>
      </aside>
      <main className="main-content">
        <div className="readonly-banner">
          <span>👁️</span>
          <span>您正在以家长身份旁听，所有内容为只读视图</span>
        </div>

        {children.length > 1 && (
          <div className="child-selector">
            {children.map((c) => (
              <button
                key={c.id}
                className={selectedChild === c.id ? 'active' : ''}
                onClick={() => setSelectedChild(c.id)}
              >
                {c.name}
              </button>
            ))}
          </div>
        )}

        <Routes>
          <Route path="/" element={<Dashboard studentProfileId={selectedChild} />} />
          <Route path="/progress" element={<ProgressView studentProfileId={selectedChild} />} />
          <Route path="/assignments" element={<AssignmentList studentProfileId={selectedChild} />} />
          <Route path="/assignments/:id" element={<AssignmentDetail />} />
          <Route path="/account" element={<AccountView studentProfileId={selectedChild} />} />
        </Routes>
      </main>
    </div>
  );
}
