import React, { useState, useEffect } from 'react';
import axios from 'axios';

function AdminPage() {
    const [title, setTitle] = useState('');
    const [instructor, setInstructor] = useState('');
    const [maxStudents, setMaxStudents] = useState(0);
    const [studentName, setStudentName] = useState('');
    const [studentEmail, setStudentEmail] = useState('');

    const [students, setStudents] = useState([]);
    const [enrollments, setEnrollments] = useState([]);

    // 💡 proxy 설정으로 인해 상대 경로 사용 (package.json 참고)
    const API_URL = "";

    // 1. 데이터 새로고침 함수
    const loadData = async () => {
        try {
            // 학생 목록과 신청 현황을 동시에 가져옵니다.
            const [resStudents, resEnrollments] = await Promise.all([
                axios.get(`${API_URL}/students`),
                axios.get(`${API_URL}/enrollments/all`)
            ]);

            setStudents(resStudents.data);
            setEnrollments(resEnrollments.data);
            console.log("데이터 로드 완료:", { students: resStudents.data, enrollments: resEnrollments.data });
        } catch (err) {
            console.error("❌ 연결 에러 상세:", err);

            if (err.response) {
                alert(`서버 에러 (${err.response.status}): 백엔드 코드를 확인하세요.`);
            } else {
                alert("백엔드 서버가 꺼져있거나 주소가 틀립니다. 터미널을 확인하세요!");
            }
        }
    };

    // 페이지 접속 시 자동으로 한 번 불러오기
    useEffect(() => {
        loadData();
    }, []);

    // 2. 강의 개설 함수
    const createCourse = async () => {
        if (!title || !instructor) return alert("강의 정보를 입력하세요.");
        try {
            await axios.post(`${API_URL}/courses`, null, {
                params: { title, instructor, max_students: maxStudents }
            });
            alert('✅ 강의 개설 성공!');
            loadData();
        } catch (error) { alert('❌ 강의 개설 실패!'); }
    };

    // 3. 학생 등록 함수
    const registerStudent = async () => {
        if (!studentName || !studentEmail) return alert("학생 정보를 입력하세요.");
        try {
            const response = await axios.post(`${API_URL}/students`, null, {
                params: { name: studentName, email: studentEmail }
            });
            alert(`✅ 학생 등록 성공! (ID: ${response.data.student_id})`);
            loadData();
        } catch (error) {
            alert(error.response?.data?.detail || '❌ 학생 등록 실패!');
        }
    };

    // 4. 삭제 및 취소 함수
    const handleDeleteStudent = async (id) => {
        if (!window.confirm("정말 삭제하시겠습니까? 신청 내역도 사라질 수 있습니다.")) return;
        try {
            await axios.delete(`${API_URL}/students/${id}`);
            loadData();
        } catch (err) { alert("삭제 실패"); }
    };

    const handleDeleteEnroll = async (id) => {
        if (!window.confirm("수강 신청을 취소하시겠습니까?")) return;
        try {
            await axios.delete(`${API_URL}/enrollments/${id}`);
            loadData();
        } catch (err) { alert("취소 실패"); }
    };

    return (
        <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2>🛠 관리자 대시보드</h2>
                <button onClick={loadData} style={{ padding: '10px 20px', backgroundColor: '#2196F3', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}>
                    전체 현황 새로고침 🔄
                </button>
            </div>

            <hr />

            <div style={{ display: 'flex', gap: '40px' }}>
                {/* 왼쪽: 입력 섹션 */}
                <div style={{ flex: 1 }}>
                    <section style={{ marginBottom: '30px', padding: '15px', border: '1px solid #ddd', borderRadius: '8px' }}>
                        <h3>🔨 강의 개설</h3>
                        <input placeholder="강의명" style={{ display: 'block', marginBottom: '5px' }} onChange={(e) => setTitle(e.target.value)} />
                        <input placeholder="강사명" style={{ display: 'block', marginBottom: '5px' }} onChange={(e) => setInstructor(e.target.value)} />
                        <input type="number" placeholder="정원" style={{ display: 'block', marginBottom: '10px' }} onChange={(e) => setMaxStudents(e.target.value)} />
                        <button onClick={createCourse} style={{ width: '100%' }}>강의 만들기</button>
                    </section>

                    <section style={{ padding: '15px', border: '1px solid #ddd', borderRadius: '8px' }}>
                        <h3>👤 학생 등록</h3>
                        <input placeholder="이름" style={{ display: 'block', marginBottom: '5px' }} onChange={(e) => setStudentName(e.target.value)} />
                        <input placeholder="이메일" style={{ display: 'block', marginBottom: '10px' }} onChange={(e) => setStudentEmail(e.target.value)} />
                        <button onClick={registerStudent} style={{ width: '100%', backgroundColor: '#4CAF50', color: 'white', border: 'none', padding: '8px' }}>학생 등록하기</button>
                    </section>
                </div>

                {/* 오른쪽: 현황 테이블 섹션 */}
                <div style={{ flex: 2, display: 'flex', gap: '20px' }}>
                    <div style={{ flex: 1 }}>
                        <h4>👥 학생 목록</h4>
                        <table border="1" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center' }}>
                            <thead style={{ backgroundColor: '#f5f5f5' }}>
                                <tr><th>ID</th><th>이름</th><th>관리</th></tr>
                            </thead>
                            <tbody>
                                {students.length > 0 ? students.map(s => (
                                    <tr key={s.id}>
                                        <td>{s.id}</td><td>{s.name}</td>
                                        <td><button onClick={() => handleDeleteStudent(s.id)} style={{ color: 'red' }}>삭제</button></td>
                                    </tr>
                                )) : <tr><td colSpan="3">데이터가 없습니다.</td></tr>}
                            </tbody>
                        </table>
                    </div>

                    <div style={{ flex: 1 }}>
                        <h4>📜 신청 현황</h4>
                        <table border="1" style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'center' }}>
                            <thead style={{ backgroundColor: '#f5f5f5' }}>
                                <tr><th>학생명</th><th>강의명</th><th>관리</th></tr>
                            </thead>
                            <tbody>
                                {enrollments.length > 0 ? enrollments.map(e => (
                                    <tr key={e.id}>
                                        <td>{e.student_name}</td><td>{e.course_title}</td>
                                        <td><button onClick={() => handleDeleteEnroll(e.id)}>취소</button></td>
                                    </tr>
                                )) : <tr><td colSpan="3">신청 내역이 없습니다.</td></tr>}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default AdminPage;