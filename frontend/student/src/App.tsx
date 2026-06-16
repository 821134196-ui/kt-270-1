import { Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import AssignmentList from './pages/AssignmentList';
import AssignmentDetail from './pages/AssignmentDetail';
import PracticeSession from './pages/PracticeSession';
import SubmissionUpload from './pages/SubmissionUpload';
import ProgressView from './pages/ProgressView';
import AccountView from './pages/AccountView';

export default function App() {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="logo">🎵 我的练琴</div>
        <nav>
          <NavLink to="/" end>仪表盘</NavLink>
          <NavLink to="/assignments">作业列表</NavLink>
          <NavLink to="/progress">学习进度</NavLink>
          <NavLink to="/account">课时账户</NavLink>
        </nav>
      </aside>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/assignments" element={<AssignmentList />} />
          <Route path="/assignments/:id" element={<AssignmentDetail />} />
          <Route path="/assignments/:id/practice" element={<PracticeSession />} />
          <Route path="/assignments/:id/submit" element={<SubmissionUpload />} />
          <Route path="/progress" element={<ProgressView />} />
          <Route path="/account" element={<AccountView />} />
        </Routes>
      </main>
    </div>
  );
}
