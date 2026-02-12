import React from 'react';
import { Link } from 'react-router-dom';

function Home() {
    return (
        <div style={{ textAlign: 'center', marginTop: '50px' }}>
            <h1>🎓 수강 신청 시스템</h1>
            <p>원하시는 모드를 선택해주세요.</p>
            <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'center', gap: '20px' }}>
                <Link to="/admin">
                    <button style={{ padding: '20px 40px', fontSize: '18px', cursor: 'pointer', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '10px' }}>
                        🛠 관리자 모드
                    </button>
                </Link>
                <Link to="/student">
                    <button style={{ padding: '20px 40px', fontSize: '18px', cursor: 'pointer', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '10px' }}>
                        👨‍🎓 학생 모드
                    </button>
                </Link>
            </div>
        </div>
    );
}

export default Home;
