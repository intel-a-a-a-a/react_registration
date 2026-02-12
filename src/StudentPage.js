import React, { useState, useEffect } from 'react';
import axios from 'axios';

function StudentPage() {
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [selectedStudentId, setSelectedStudentId] = useState('');
    // 💡 proxy 설정으로 인해 상대 경로 사용 (package.json 참고)
    const API_URL = "";

    // 데이터 불러오기 (학생 목록, 강의 목록)
    useEffect(() => {
        const fetchData = async () => {
            try {
                const resStudents = await axios.get(`${API_URL}/students`);
                const resCourses = await axios.get(`${API_URL}/courses`);
                setStudents(resStudents.data);
                setCourses(resCourses.data);
            } catch (err) {
                console.error("데이터 로딩 실패:", err);
            }
        };
        fetchData();
    }, []);

    // 💡 수강 신청을 처리하는 함수를 아래 내용으로 완전히 교체하세요.
    const handleEnroll = async (courseId) => {
        // 1. 현재 선택된 학생이 있는지 확인
        if (!selectedStudentId) {
            alert("먼저 누구인지 선택해주세요!");
            return;
        }

        try {
            // 2. 백엔드에 보낼 데이터를 객체로 만듭니다.
            const requestData = {
                student_id: Number(selectedStudentId), // 숫자로 확실히 변환
                course_id: Number(courseId)
            };

            // 3. POST 요청 시 두 번째 인자로 데이터를 보냅니다.
            const response = await axios.post("/enroll", requestData);

            alert("✅ " + response.data.message);
        } catch (error) {
            // 4. [object Object] 방지를 위해 에러 메시지를 추출합니다.
            console.error("에러 상세:", error.response?.data);

            const errorMessage = error.response?.data?.detail || "신청에 실패했습니다.";
            alert("❌ 신청 실패: " + errorMessage);
        }
    };

    return (
        <div style={{ padding: '20px' }}>
            <h2>🎓 학생 모드: 수강 신청</h2>

            {/* 1. 신분 선택 (로그인 시뮬레이션) */}
            <div style={{ marginBottom: '30px', padding: '15px', border: '1px solid #ccc', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
                <label style={{ marginRight: '10px', fontWeight: 'bold' }}>👤 나는 누구인가요?</label>
                <select
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                    style={{ padding: '5px' }}
                >
                    <option value="">-- 학생 선택 --</option>
                    {students.map(s => (
                        <option key={s.id} value={s.id}>{s.name} ({s.email})</option>
                    ))}
                </select>
            </div>

            {/* 2. 강의 목록 및 신청 */}
            <h3>📚 강의 목록</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: '20px' }}>
                {courses.map(course => (
                    <div key={course.id} style={{ border: '1px solid #ddd', borderRadius: '10px', padding: '15px', boxShadow: '0 2px 5px rgba(0,0,0,0.1)' }}>
                        <h4 style={{ margin: '0 0 10px 0', color: '#333' }}>{course.title}</h4>
                        <p style={{ margin: '5px 0', color: '#666' }}>👨‍🏫 강사: {course.instructor}</p>
                        <p style={{ margin: '5px 0', color: '#666' }}>👥 정원: {course.max_students}명</p>
                        <button
                            onClick={() => handleEnroll(course.id)}
                            style={{ width: '100%', padding: '10px', marginTop: '10px', backgroundColor: '#4CAF50', color: 'white', border: 'none', borderRadius: '5px', cursor: 'pointer' }}
                        >
                            신청하기
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default StudentPage;