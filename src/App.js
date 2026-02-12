import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import AdminPage from './AdminPage';
import StudentPage from './StudentPage';
import Home from './Home';

function App() {
  return (
    <Router>
      <div style={{ padding: '20px' }}>
        {/* 상단 네비게이션 (모든 페이지에서 보임) */}
        <nav style={{ marginBottom: '20px', paddingBottom: '10px', borderBottom: '1px solid #eee' }}>
          <Link to="/" style={{ marginRight: '10px', textDecoration: 'none', color: '#333', fontWeight: 'bold' }}>🏠 홈으로</Link>
          <Link to="/admin" style={{ marginRight: '10px', textDecoration: 'none', color: '#2196F3' }}>관리자 모드</Link>
          <Link to="/student" style={{ textDecoration: 'none', color: '#4CAF50' }}>학생 모드</Link>
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/student" element={<StudentPage />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;