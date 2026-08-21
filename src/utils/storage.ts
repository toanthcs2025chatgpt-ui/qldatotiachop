import { ClassGroup, LessonSession } from '../types';

const STORAGE_KEY_CLASSES = 'teacher_log_classes_v1';
const STORAGE_KEY_SESSIONS = 'teacher_log_sessions_v1';
const STORAGE_KEY_CURRENT_DRAFT = 'teacher_log_current_draft_v1';

export const DEFAULT_CLASSES: ClassGroup[] = [
  {
    id: 'class-1',
    name: 'Lớp Toán 9A - Ôn thi vào 10',
    subject: 'Toán học',
    studentNames: [
      'Nguyễn Văn An',
      'Trần Thị Bích',
      'Lê Hoàng Long',
      'Phạm Minh Đức',
      'Đỗ Mai Phương',
      'Vũ Quang Huy',
    ],
  },
  {
    id: 'class-2',
    name: 'Lớp Tiếng Anh 10 - Nâng cao',
    subject: 'Tiếng Anh',
    studentNames: [
      'Hoàng Thảo My',
      'Ngô Gia Bảo',
      'Bùi Tuấn Kiệt',
      'Dương Khánh Linh',
      'Đinh Tiến Dũng',
    ],
  },
];

export const DEFAULT_SAMPLES: LessonSession[] = [
  {
    id: 'sample-session-1',
    className: 'Lớp Toán 9A - Ôn thi vào 10',
    date: new Date().toISOString().split('T')[0],
    time: '18:00',
    lessonContent: 'Ôn tập phương trình bậc 2 & Hệ thức Vi-ét nâng cao',
    homeworkAssigned: 'Bài tập 4, 5, 6 trang 45 SGK + 2 đề trắc nghiệm tổng hợp',
    generalFeedback: 'Hôm nay cả lớp học tập nghiêm túc, hiểu bài nhanh và làm tốt các bài tập áp dụng định lý Vi-ét. Một số bạn cần chú ý bước giải phương trình chứa tham số.',
    createdAt: new Date().toISOString(),
    students: [
      {
        id: 's1',
        name: 'Nguyễn Văn An',
        attended: true,
        homeworkCompleted: true,
        activelyParticipating: true,
        needsSupport: false,
        note: 'Giải toán nhanh, có nhiều cách tiếp cận sáng tạo.',
      },
      {
        id: 's2',
        name: 'Trần Thị Bích',
        attended: true,
        homeworkCompleted: true,
        activelyParticipating: false,
        needsSupport: false,
        note: 'Tiếp thu bài tốt, chữ viết cẩn thận, cần tự tin phát biểu hơn.',
      },
      {
        id: 's3',
        name: 'Lê Hoàng Long',
        attended: true,
        homeworkCompleted: false,
        activelyParticipating: true,
        needsSupport: true,
        note: 'Chưa làm BTVN về nhà, tính toán dấu còn nhầm lẫn khi áp dụng Vi-ét.',
      },
      {
        id: 's4',
        name: 'Phạm Minh Đức',
        attended: true,
        homeworkCompleted: true,
        activelyParticipating: true,
        needsSupport: false,
        note: 'Nắm vững kiến thức, hăng hái trả lời các câu hỏi khó.',
      },
      {
        id: 's5',
        name: 'Đỗ Mai Phương',
        attended: false,
        homeworkCompleted: true,
        activelyParticipating: false,
        needsSupport: true,
        note: 'Nghỉ học có phép (bị ốm), cần mượn vở bạn chép bài và xem lại clip giảng.',
      },
      {
        id: 's6',
        name: 'Vũ Quang Huy',
        attended: true,
        homeworkCompleted: true,
        activelyParticipating: false,
        needsSupport: false,
        note: 'Làm bài khá đều tay, cần đẩy nhanh tốc độ trình bày.',
      },
    ],
  },
];

export function getSavedClasses(): ClassGroup[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CLASSES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_CLASSES, JSON.stringify(DEFAULT_CLASSES));
      return DEFAULT_CLASSES;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.error('Failed to load classes from LocalStorage', error);
    return DEFAULT_CLASSES;
  }
}

export function saveClasses(classes: ClassGroup[]): void {
  try {
    localStorage.setItem(STORAGE_KEY_CLASSES, JSON.stringify(classes));
  } catch (error) {
    console.error('Failed to save classes to LocalStorage', error);
  }
}

export function getSavedSessions(): LessonSession[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SESSIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(DEFAULT_SAMPLES));
      return DEFAULT_SAMPLES;
    }
    return JSON.parse(raw);
  } catch (error) {
    console.error('Failed to load sessions from LocalStorage', error);
    return DEFAULT_SAMPLES;
  }
}

export function saveSessionToStorage(session: LessonSession): void {
  try {
    const sessions = getSavedSessions();
    const existingIndex = sessions.findIndex((s) => s.id === session.id);
    if (existingIndex >= 0) {
      sessions[existingIndex] = {
        ...session,
        updatedAt: new Date().toISOString(),
      };
    } else {
      sessions.unshift(session);
    }
    localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
  } catch (error) {
    console.error('Failed to save session to LocalStorage', error);
  }
}

export function deleteSessionFromStorage(sessionId: string): LessonSession[] {
  try {
    const sessions = getSavedSessions().filter((s) => s.id !== sessionId);
    localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(sessions));
    return sessions;
  } catch (error) {
    console.error('Failed to delete session from LocalStorage', error);
    return [];
  }
}

export function getCurrentDraft(): LessonSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_CURRENT_DRAFT);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch (error) {
    console.error('Failed to load current draft from LocalStorage', error);
    return null;
  }
}

export function saveCurrentDraft(draft: LessonSession): void {
  try {
    localStorage.setItem(STORAGE_KEY_CURRENT_DRAFT, JSON.stringify(draft));
  } catch (error) {
    console.error('Failed to save current draft to LocalStorage', error);
  }
}

export function clearCurrentDraft(): void {
  try {
    localStorage.removeItem(STORAGE_KEY_CURRENT_DRAFT);
  } catch (error) {
    console.error('Failed to clear current draft from LocalStorage', error);
  }
}

export function exportBackupData(): string {
  const data = {
    classes: getSavedClasses(),
    sessions: getSavedSessions(),
    exportedAt: new Date().toISOString(),
    version: '1.0',
  };
  return JSON.stringify(data, null, 2);
}

export function importBackupData(jsonString: string): boolean {
  try {
    const parsed = JSON.parse(jsonString);
    if (Array.isArray(parsed.classes)) {
      saveClasses(parsed.classes);
    }
    if (Array.isArray(parsed.sessions)) {
      localStorage.setItem(STORAGE_KEY_SESSIONS, JSON.stringify(parsed.sessions));
    }
    return true;
  } catch (error) {
    console.error('Failed to parse import data', error);
    return false;
  }
}
