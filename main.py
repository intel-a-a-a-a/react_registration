from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from database import get_db, engine
import models
from pydantic import BaseModel

# 데이터베이스 테이블 생성
models.Base.metadata.create_all(bind=engine)

app = FastAPI()

# 💡 리액트(3000포트)와의 통신을 허용하는 CORS 설정
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], 
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- [1. 강의 관련 API] ---

@app.get("/courses")
def get_courses(db: Session = Depends(get_db)):
    """모든 강의 목록을 가져옵니다."""
    return db.query(models.Course).all()

@app.post("/courses")
def create_course(title: str, instructor: str, max_students: int, db: Session = Depends(get_db)):
    """새로운 강의를 개설합니다."""
    new_course = models.Course(title=title, instructor=instructor, max_students=max_students)
    db.add(new_course)
    db.commit()
    db.refresh(new_course)
    return {"message": "강의 개설 완료!"}


# --- [2. 학생 관련 API] ---

@app.get("/students")
def get_all_students(db: Session = Depends(get_db)):
    """등록된 모든 학생 목록을 가져옵니다."""
    return db.query(models.Student).all()

@app.post("/students")
def create_student(name: str, email: str, db: Session = Depends(get_db)):
    """신규 학생을 등록합니다."""
    existing_student = db.query(models.Student).filter(models.Student.email == email).first()
    if existing_student:
        raise HTTPException(status_code=400, detail="이미 등록된 이메일입니다.")
    
    new_student = models.Student(name=name, email=email)
    db.add(new_student)
    db.commit()
    db.refresh(new_student)
    return {"message": "학생 등록 완료!", "student_id": new_student.id}

@app.delete("/students/{student_id}")
def delete_student(student_id: int, db: Session = Depends(get_db)):
    """특정 학생을 삭제합니다."""
    student = db.query(models.Student).filter(models.Student.id == student_id).first()
    if not student:
        raise HTTPException(status_code=404, detail="학생을 찾을 수 없습니다.")
    db.delete(student)
    db.commit()
    return {"message": "학생 삭제 완료"}


# --- [3. 수강 신청 관련 API] ---

@app.get("/enrollments/all")
def get_all_enrollments(db: Session = Depends(get_db)):
    """전체 수강 신청 현황을 학생명과 강의명을 포함하여 가져옵니다."""
    # outerjoin을 사용하여 연결된 데이터가 삭제되어도 목록이 유지되도록 합니다.
    results = db.query(
        models.Enrollment.id,
        models.Student.name.label("student_name"),
        models.Course.title.label("course_title")
    ).outerjoin(models.Student, models.Enrollment.student_id == models.Student.id)\
     .outerjoin(models.Course, models.Enrollment.course_id == models.Course.id).all()
    
    # Row 객체를 딕셔너리로 변환하여 JSON 직렬화 가능하게 합니다.
    return [{"id": r.id, "student_name": r.student_name, "course_title": r.course_title} for r in results]

# 💡 1. 수강 신청 정보를 담을 바구니(모델)를 만듭니다.
class EnrollmentCreate(BaseModel):
    student_id: int
    course_id: int

# 💡 2. 수강 신청 API를 아래와 같이 수정합니다.
@app.post("/enroll")
def enroll_course(enroll_data: EnrollmentCreate, db: Session = Depends(get_db)):
    # 데이터를 객체 형태로 받습니다 (enroll_data.student_id)
    student_id = enroll_data.student_id
    course_id = enroll_data.course_id

    # 중복 신청 확인 로직
    already_enrolled = db.query(models.Enrollment).filter(
        models.Enrollment.student_id == student_id,
        models.Enrollment.course_id == course_id
    ).first()
    
    if already_enrolled:
        raise HTTPException(status_code=400, detail="이미 신청한 강의입니다.")
    
    new_enroll = models.Enrollment(student_id=student_id, course_id=course_id)
    db.add(new_enroll)
    db.commit()
    return {"message": "수강 신청 성공!"}

@app.delete("/enrollments/{enrollment_id}")
def delete_enrollment(enrollment_id: int, db: Session = Depends(get_db)):
    """수강 신청 내역을 삭제(취소)합니다."""
    target = db.query(models.Enrollment).filter(models.Enrollment.id == enrollment_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="신청 내역을 찾을 수 없습니다.")
    db.delete(target)
    db.commit()
    return {"message": "수강 신청 취소 완료"}

if __name__ == "__main__":
    import uvicorn
    # 0.0.0.0은 외부 접속 허용, 127.0.0.1은 내부 접속만 허용
    uvicorn.run("main:app", host="127.0.0.1", port=8000, reload=True)