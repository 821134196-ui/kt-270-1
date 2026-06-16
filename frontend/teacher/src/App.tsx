import { Routes, Route, NavLink } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import StudentList from './pages/StudentList';
import AssignmentList from './pages/AssignmentList';
import AssignmentCreate from './pages/AssignmentCreate';
import SubmissionReview from './pages/SubmissionReview';
import LessonSchedule from './pages/LessonSchedule';
import RepertoireLibrary from './pages/RepertoireLibrary';

export default function App() {
  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="logo">🎹 教师工作台</div>
        <nav>
          <NavLink to="/" end>仪表盘</NavLink>
          <NavLink to="/students">学生管理</NavLink>
          <NavLink to="/assignments">作业中心</NavLink>
          <NavLink to="/assignments/create">布置作业</NavLink>
          <NavLink to="/lessons">课时安排</NavLink>
          <NavLink to="/repertoire">曲目库</NavLink>
        </nav>
      </aside>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/students" element={<StudentList />} />
          <Route path="/assignments" element={<AssignmentList />} />
          <Route path="/assignments/create" element={<AssignmentCreate />} />
          <Route path="/submissions/:id/review" element={<SubmissionReview />} />
          <Route path="/lessons" element={<LessonSchedule />} />
          <Route path="/repertoire" element={<RepertoireLibrary />} />
        </Routes>
      </main>
    </div>
  );
}
