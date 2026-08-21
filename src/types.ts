export interface StudentEvaluation {
  id: string;
  name: string;
  attended: boolean;              // Đi học đầy đủ
  homeworkCompleted: boolean;     // Hoàn thành BTVN
  activelyParticipating: boolean; // Hăng hái phát biểu / xây dựng bài
  focused?: boolean;              // Tập trung nghe giảng / chú ý
  selfDisciplined?: boolean;      // Tự giác luyện tập / làm bài
  distracted?: boolean;           // Nói chuyện riêng / mất tập trung
  needsSupport: boolean;          // Cần phụ đạo thêm / lưu ý
  goodProgress?: boolean;         // Tiếp thu tốt / có tiến bộ
  note: string;                   // Nhận xét riêng
  // Điểm tích lũy / thưởng phạt
  points?: number;
  positiveCounts?: Record<string, number>;
  negativeCounts?: Record<string, number>;
}

export interface StudentPointRecord {
  id: string;
  studentName: string;
  className: string;
  totalPoints: number;
  positivePoints: number;
  negativePoints: number;
  positiveDetails: Record<string, number>;
  negativeDetails: Record<string, number>;
  history: {
    id: string;
    criteriaId: string;
    criteriaName: string;
    points: number;
    timestamp: string;
    type: 'positive' | 'negative';
  }[];
}

export interface PointCriterion {
  id: string;
  name: string;
  points: number; // +10 or -5
  type: 'positive' | 'negative';
  icon: string; // Lucide icon name or emoji
  description?: string;
}

export interface ClassGroup {
  id: string;
  name: string;
  subject?: string;
  studentNames: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface LessonSession {
  id: string;
  className: string;
  date: string;               // YYYY-MM-DD
  time: string;               // HH:mm
  lessonContent: string;      // Nội dung bài học
  homeworkAssigned?: string;  // Bài tập về nhà
  students: StudentEvaluation[];
  generalFeedback: string;    // Nhận xét chung cả lớp
  createdAt: string;
  updatedAt?: string;
}

export interface ExamScoreRecord {
  id: string;
  studentName: string;
  className: string;
  // 4 Kỳ thi chính khóa
  gk1?: number | null; // Giữa kỳ 1
  hk1?: number | null; // Học kỳ 1
  gk2?: number | null; // Giữa kỳ 2
  hk2?: number | null; // Học kỳ 2
  // 7 Lần khảo sát chất lượng (KSCL)
  kscl1?: number | null;
  kscl2?: number | null;
  kscl3?: number | null;
  kscl4?: number | null;
  kscl5?: number | null;
  kscl6?: number | null;
  kscl7?: number | null;
  updatedAt?: string;
}

export interface ClassExamStorage {
  className: string;
  records: ExamScoreRecord[];
  updatedAt: string;
}

export interface ToastNotification {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  message: string;
  description?: string;
}
