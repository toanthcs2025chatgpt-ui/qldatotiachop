import React, { useState, useEffect, FormEvent } from 'react';
import {
  Calendar,
  Clock,
  BookOpen,
  Users,
  Plus,
  Save,
  Copy,
  Eye,
  CheckCircle2,
  ListPlus,
  Sparkles,
  RefreshCw,
  FileCheck,
  CheckSquare,
  GraduationCap,
  ChevronDown,
  Info,
  Cloud,
  CloudUpload,
  FileSpreadsheet,
  Download,
  ArrowDownAZ,
  ArrowUpDown,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { ClassGroup, LessonSession, StudentEvaluation, ToastNotification } from './types';
import { sortStudentsByVietnameseAlphabet } from './utils/sortingHelper';
import {
  getSavedClasses,
  saveClasses,
  getSavedSessions,
  saveSessionToStorage,
  getCurrentDraft,
  saveCurrentDraft,
  clearCurrentDraft,
} from './utils/storage';
import {
  LESSON_CONTENT_SUGGESTIONS,
  GENERAL_FEEDBACK_CATEGORIES,
  GENERAL_FEEDBACK_TEMPLATES,
} from './utils/quickPhrases';
import { formatFullSessionMessage } from './utils/formatters';
import { downloadExcelTemplate } from './utils/excelHelper';
import { initAuth } from './services/googleAuth';
import { saveSessionReportToDrive } from './services/googleDrive';
import { Header } from './components/Header';
import { StudentEvaluationItem } from './components/StudentEvaluationItem';
import { ClassManagerModal } from './components/ClassManagerModal';
import { BatchAddStudentsModal } from './components/BatchAddStudentsModal';
import { MessagePreviewModal } from './components/MessagePreviewModal';
import { HistoryView } from './components/HistoryView';
import { PointScoringTab } from './components/PointScoringTab';
import { ExamScoresTab } from './components/ExamScoresTab';
import { GoogleDriveModal } from './components/GoogleDriveModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import { ToastContainer } from './components/Toast';
import { GeneralFeedbackCriteriaSelector } from './components/GeneralFeedbackCriteriaSelector';
import { getSavedPointRecords } from './utils/pointStorage';
import { StudentPointRecord } from './types';

export default function App() {
  // State: Classes & Saved sessions
  const [classes, setClasses] = useState<ClassGroup[]>([]);
  const [savedSessions, setSavedSessions] = useState<LessonSession[]>([]);
  const [pointRecords, setPointRecords] = useState<StudentPointRecord[]>([]);
  const [activeTab, setActiveTab] = useState<'editor' | 'points' | 'exams' | 'history'>('editor');

  // Modals & Popups
  const [isClassManagerOpen, setIsClassManagerOpen] = useState(false);
  const [isBatchStudentsOpen, setIsBatchStudentsOpen] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [previewSessionData, setPreviewSessionData] = useState<LessonSession | null>(null);
  const [isGoogleDriveOpen, setIsGoogleDriveOpen] = useState(false);
  const [isAdminAuthOpen, setIsAdminAuthOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isSavingToDrive, setIsSavingToDrive] = useState(false);

  // Notifications
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  // Current Active Session State
  const getCurrentDate = () => new Date().toISOString().split('T')[0];
  const getCurrentTime = () => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  };

  const [currentSessionId, setCurrentSessionId] = useState<string>(`session-${Date.now()}`);
  const [className, setClassName] = useState<string>('Lớp Toán 9A - Ôn thi vào 10');
  const [date, setDate] = useState<string>(getCurrentDate());
  const [time, setTime] = useState<string>(getCurrentTime());
  const [lessonContent, setLessonContent] = useState<string>('Ôn tập phương trình bậc 2');
  const [homeworkAssigned, setHomeworkAssigned] = useState<string>('');
  const [students, setStudents] = useState<StudentEvaluation[]>([]);
  const [generalFeedback, setGeneralFeedback] = useState<string>('');
  const [newStudentNameInput, setNewStudentNameInput] = useState<string>('');
  const [avatarUpdateTick, setAvatarUpdateTick] = useState(0);

  // Flag to know when initial load is completed before saving
  const [isHydrated, setIsHydrated] = useState(false);
  const [lastSavedDraftTime, setLastSavedDraftTime] = useState<string | null>(null);

  // Suggestions toggle
  const [showContentSuggestions, setShowContentSuggestions] = useState(false);
  const [showFeedbackTemplates, setShowFeedbackTemplates] = useState(false);
  const [selectedFeedbackCategory, setSelectedFeedbackCategory] = useState<string>('encouragement');

  // Initialize data on mount
  useEffect(() => {
    const loadedClasses = getSavedClasses();
    const loadedSessions = getSavedSessions();
    const savedDraft = getCurrentDraft();
    const loadedPoints = getSavedPointRecords();

    setClasses(loadedClasses);
    setSavedSessions(loadedSessions);
    setPointRecords(loadedPoints);

    if (savedDraft && savedDraft.className) {
      // Restore previous draft work
      setCurrentSessionId(savedDraft.id || `session-${Date.now()}`);
      setClassName(savedDraft.className);
      setDate(savedDraft.date || getCurrentDate());
      setTime(savedDraft.time || getCurrentTime());
      setLessonContent(savedDraft.lessonContent || '');
      setHomeworkAssigned(savedDraft.homeworkAssigned || '');
      setStudents(savedDraft.students || []);
      setGeneralFeedback(savedDraft.generalFeedback || '');
      const now = new Date();
      setLastSavedDraftTime(
        now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
      );
    } else if (loadedClasses.length > 0) {
      // Setup initial class
      const defaultClass = loadedClasses[0];
      setClassName(defaultClass.name);
      setStudents(
        defaultClass.studentNames.map((name, index) => ({
          id: `st-${Date.now()}-${index}`,
          name,
          attended: true,
          homeworkCompleted: true,
          activelyParticipating: false,
          needsSupport: false,
          note: '',
        }))
      );
    }

    setIsHydrated(true);

    // Auth listener for Google Drive integration
    const unsubscribeAuth = initAuth(
      (user) => setCurrentUser(user),
      () => setCurrentUser(null)
    );

    return () => {
      if (typeof unsubscribeAuth === 'function') {
        unsubscribeAuth();
      }
    };
  }, []);

  // Reactive Auto-Save Draft whenever anything changes
  useEffect(() => {
    if (!isHydrated) return;

    const draftToSave: LessonSession = {
      id: currentSessionId,
      className: className.trim(),
      date,
      time,
      lessonContent: lessonContent.trim(),
      homeworkAssigned: homeworkAssigned.trim() || undefined,
      students,
      generalFeedback: generalFeedback.trim(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    saveCurrentDraft(draftToSave);
    const now = new Date();
    setLastSavedDraftTime(
      now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    );
  }, [
    isHydrated,
    currentSessionId,
    className,
    date,
    time,
    lessonContent,
    homeworkAssigned,
    students,
    generalFeedback,
  ]);

  const showToast = (
    message: string,
    type: 'success' | 'info' | 'warning' | 'error' = 'success',
    description?: string
  ) => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    const newToast: ToastNotification = { id, message, type, description };
    setToasts((prev) => [...prev, newToast]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Switch class selection
  const handleSelectClass = (selectedName: string) => {
    setClassName(selectedName);
    const foundClass = classes.find((c) => c.name === selectedName);
    if (foundClass && foundClass.studentNames.length > 0) {
      const newStudents: StudentEvaluation[] = foundClass.studentNames.map((name, idx) => ({
        id: `st-${Date.now()}-${idx}`,
        name,
        attended: true,
        homeworkCompleted: true,
        focused: true,
        selfDisciplined: true,
        activelyParticipating: false,
        goodProgress: false,
        distracted: false,
        needsSupport: false,
        note: '',
      }));
      setStudents(newStudents);
      showToast(`Đã nạp ${newStudents.length} học sinh từ lớp "${selectedName}"`, 'info');
    }
  };

  // Reset to new session
  const handleNewSession = () => {
    const newId = `session-${Date.now()}`;
    setCurrentSessionId(newId);
    setDate(getCurrentDate());
    setTime(getCurrentTime());
    setLessonContent('');
    setHomeworkAssigned('');
    setGeneralFeedback('');

    const foundClass = classes.find((c) => c.name === className) || classes[0];
    let initialStudents: StudentEvaluation[] = [];
    if (foundClass) {
      initialStudents = foundClass.studentNames.map((name, idx) => ({
        id: `st-${Date.now()}-${idx}`,
        name,
        attended: true,
        homeworkCompleted: true,
        focused: true,
        selfDisciplined: true,
        activelyParticipating: false,
        goodProgress: false,
        distracted: false,
        needsSupport: false,
        note: '',
      }));
    }
    setStudents(initialStudents);

    // Save blank draft
    saveCurrentDraft({
      id: newId,
      className: foundClass?.name || '',
      date: getCurrentDate(),
      time: getCurrentTime(),
      lessonContent: '',
      students: initialStudents,
      generalFeedback: '',
      createdAt: new Date().toISOString(),
    });

    setActiveTab('editor');
    showToast('Đã bắt đầu buổi dạy mới!', 'info');
  };

  // Add individual student
  const handleAddSingleStudent = (e?: FormEvent) => {
    if (e) e.preventDefault();
    if (!newStudentNameInput.trim()) return;

    const newStudent: StudentEvaluation = {
      id: `st-${Date.now()}`,
      name: newStudentNameInput.trim(),
      attended: true,
      homeworkCompleted: true,
      focused: true,
      selfDisciplined: true,
      activelyParticipating: false,
      goodProgress: false,
      distracted: false,
      needsSupport: false,
      note: '',
    };
    setStudents((prev) => [...prev, newStudent]);
    setNewStudentNameInput('');
    showToast(`Đã thêm học sinh "${newStudent.name}"`, 'success');
  };

  // Batch add students from names list
  const handleBatchAddStudents = (names: string[]) => {
    const newItems: StudentEvaluation[] = names.map((name, idx) => ({
      id: `st-${Date.now()}-${idx}`,
      name,
      attended: true,
      homeworkCompleted: true,
      focused: true,
      selfDisciplined: true,
      activelyParticipating: false,
      goodProgress: false,
      distracted: false,
      needsSupport: false,
      note: '',
    }));
    setStudents((prev) => [...prev, ...newItems]);
    showToast(`Đã thêm ${newItems.length} học sinh vào buổi dạy`, 'success');
  };

  // Batch add students with pre-filled evaluations from Excel
  const handleBatchAddFullStudents = (newStudents: StudentEvaluation[]) => {
    setStudents((prev) => [...prev, ...newStudents]);
    showToast(`Đã nạp ${newStudents.length} học sinh và đánh giá từ file Excel!`, 'success');
  };

  // Update student evaluation
  const handleUpdateStudent = (updated: StudentEvaluation) => {
    setStudents((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };

  // Remove student
  const handleRemoveStudent = (id: string) => {
    setStudents((prev) => prev.filter((s) => s.id !== id));
  };

  // Batch quick toggles for all students
  const handleMarkAllAttended = (status: boolean) => {
    setStudents((prev) => prev.map((s) => ({ ...s, attended: status })));
    showToast(status ? 'Đã đánh dấu tất cả có mặt' : 'Đã bỏ đánh dấu có mặt', 'info');
  };

  // Sort current session students by Vietnamese alphabetical order of Given Name (Tên chính)
  const handleSortStudentsAlphabetical = () => {
    if (students.length <= 1) return;
    const sorted = sortStudentsByVietnameseAlphabet(students);
    setStudents(sorted);
    showToast('Đã sắp xếp danh sách học sinh theo thứ tự A-Z (theo Tên chính)!', 'success');
  };

  // Sort current session students by original creation order / ID
  const handleSortStudentsCreationDate = () => {
    if (students.length <= 1) return;
    const sorted = [...students].sort((a, b) => a.id.localeCompare(b.id));
    setStudents(sorted);
    showToast('Đã sắp xếp danh sách học sinh theo thứ tự thêm vào / ngày tạo!', 'info');
  };

  const handleMarkAllHomework = (status: boolean) => {
    setStudents((prev) => prev.map((s) => ({ ...s, homeworkCompleted: status })));
    showToast(
      status ? 'Đã đánh dấu tất cả hoàn thành BTVN' : 'Đã bỏ đánh dấu hoàn thành BTVN',
      'info'
    );
  };

  const handleMarkAllFocused = (status: boolean) => {
    setStudents((prev) => prev.map((s) => ({ ...s, focused: status })));
    showToast(
      status ? 'Đã đánh dấu tất cả tập trung nghe giảng' : 'Đã bỏ đánh dấu tập trung',
      'info'
    );
  };

  // Construct current session object
  const currentSessionObject: LessonSession = {
    id: currentSessionId,
    className: className.trim() || 'Lớp học',
    date,
    time,
    lessonContent: lessonContent.trim(),
    homeworkAssigned: homeworkAssigned.trim() || undefined,
    students,
    generalFeedback: generalFeedback.trim(),
    createdAt: new Date().toISOString(),
  };

  // Save session to LocalStorage
  const handleSaveSession = () => {
    if (!className.trim()) {
      showToast('Vui lòng nhập tên lớp học', 'warning');
      return;
    }
    if (!lessonContent.trim()) {
      showToast('Vui lòng nhập nội dung bài học', 'warning');
      return;
    }

    saveSessionToStorage(currentSessionObject);
    const updatedSessions = getSavedSessions();
    setSavedSessions(updatedSessions);

    showToast(
      'Lưu nhận xét thành công!',
      'success',
      `Đã ghi nhận dữ liệu buổi học ngày ${date} vào bộ nhớ máy.`
    );
  };

  // Quick Copy entire session message
  const handleCopyFullReport = async () => {
    try {
      const text = formatFullSessionMessage(currentSessionObject);
      await navigator.clipboard.writeText(text);
      showToast('Đã sao chép toàn bộ nhận xét vào bộ nhớ tạm!', 'success', 'Sẵn sàng dán vào Zalo/SMS.');
    } catch (err) {
      console.error('Copy failed', err);
      showToast('Không thể tự động sao chép, hãy mở xem trước để sao chép', 'warning');
      setPreviewSessionData(currentSessionObject);
      setIsPreviewOpen(true);
    }
  };

  // Save current session to Google Drive
  const handleSaveCurrentSessionToDrive = async () => {
    if (!currentUser) {
      setIsGoogleDriveOpen(true);
      showToast('Vui lòng kết nối Google Drive để lưu trữ đám mây', 'info');
      return;
    }

    setIsSavingToDrive(true);
    try {
      const text = formatFullSessionMessage(currentSessionObject);
      const file = await saveSessionReportToDrive(currentSessionObject, text);
      showToast(
        'Đã lưu nhận xét lên Google Drive!',
        'success',
        `File "${file.name}" đã được lưu vào thư mục "Sổ Nhận Xét Buổi Dạy".`
      );
    } catch (err: any) {
      showToast('Không thể lưu lên Google Drive', 'error', err?.message);
    } finally {
      setIsSavingToDrive(false);
    }
  };

  // Restore data from Google Drive
  const handleRestoreFromDrive = (newClasses: ClassGroup[], newSessions: LessonSession[]) => {
    setClasses(newClasses);
    saveClasses(newClasses);
    setSavedSessions(newSessions);
    localStorage.setItem('teacher_saved_sessions_v1', JSON.stringify(newSessions));
  };

  // Open Preview Modal
  const handleOpenPreview = () => {
    setPreviewSessionData(currentSessionObject);
    setIsPreviewOpen(true);
  };

  // Load an existing session into editor from History
  const handleSelectSessionToEdit = (session: LessonSession) => {
    setCurrentSessionId(session.id);
    setClassName(session.className);
    setDate(session.date);
    setTime(session.time);
    setLessonContent(session.lessonContent);
    setHomeworkAssigned(session.homeworkAssigned || '');
    setStudents(session.students);
    setGeneralFeedback(session.generalFeedback || '');
    setActiveTab('editor');
    showToast(`Đã nạp buổi dạy lớp "${session.className}" vào trình soạn thảo`, 'info');
  };

  // Calculate statistics
  const totalStudents = students.length;
  const attendedCount = students.filter((s) => s.attended).length;
  const homeworkDoneCount = students.filter((s) => s.homeworkCompleted).length;
  const focusedCount = students.filter((s) => s.focused).length;
  const selfDisciplinedCount = students.filter((s) => s.selfDisciplined).length;
  const activeCount = students.filter((s) => s.activelyParticipating).length;
  const goodProgressCount = students.filter((s) => s.goodProgress).length;
  const distractedCount = students.filter((s) => s.distracted).length;
  const needsHelpCount = students.filter((s) => s.needsSupport).length;

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col font-sans pb-16 text-slate-800 antialiased">
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        savedCount={savedSessions.length}
        onOpenClassManager={() => setIsClassManagerOpen(true)}
        onNewSession={handleNewSession}
        onOpenGoogleDrive={() => setIsGoogleDriveOpen(true)}
        onOpenAdminAuth={() => setIsAdminAuthOpen(true)}
        currentUser={currentUser}
        lastSavedDraftTime={lastSavedDraftTime}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5">
        {activeTab === 'history' ? (
          /* History & Logs View */
          <HistoryView
            sessions={savedSessions}
            classes={classes}
            onSelectSessionToEdit={handleSelectSessionToEdit}
            onPreviewSession={(s) => {
              setPreviewSessionData(s);
              setIsPreviewOpen(true);
            }}
            onReloadSessions={() => setSavedSessions(getSavedSessions())}
            onShowToast={showToast}
            onOpenGoogleDrive={() => setIsGoogleDriveOpen(true)}
          />
        ) : activeTab === 'points' ? (
          /* Point Scoring & Leaderboard View */
          <PointScoringTab
            currentClassName={className}
            classes={classes}
            currentStudents={students}
            pointRecords={pointRecords}
            onRecordsChange={(newRecords) => setPointRecords(newRecords)}
            onToast={showToast}
            onSelectClass={(clsName) => {
              // Optionally sync
            }}
          />
        ) : activeTab === 'exams' ? (
          /* Exam Scores & 11-column Gradebook View */
          <ExamScoresTab
            classes={classes}
            currentClassName={className}
            currentStudents={students}
            onToast={showToast}
            currentUser={currentUser}
            onOpenGoogleDrive={() => setIsGoogleDriveOpen(true)}
          />
        ) : (
          /* Active Lesson Editor View */
          <div className="space-y-5">
            {/* Auto-save & Status Banner */}
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-emerald-50/80 border border-emerald-200/70 rounded-xl text-xs text-emerald-800 font-medium shadow-2xs">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>
                  <strong>Tự động lưu nháp:</strong> Mọi thao tác nhập nhận xét, điểm danh và đánh giá đều được lưu tức thì vào máy
                  {lastSavedDraftTime ? ` (Lần lưu gần nhất: ${lastSavedDraftTime})` : ''}.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('history')}
                  className="font-bold underline hover:text-emerald-950 transition-colors"
                >
                  Xem lịch sử các buổi đã lưu ({savedSessions.length})
                </button>
              </div>
            </div>

            {/* Section 1: Quản lý Lớp & Buổi học */}
            <section
              id="section-class-lesson-info"
              className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs transition-all"
            >
              <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 border border-blue-200/60 flex items-center justify-center font-extrabold text-xs shadow-2xs">
                    1
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                      Thông Tin Lớp & Buổi Học
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">
                      Chọn lớp, thời gian và nhập nội dung trọng tâm bài học
                    </p>
                  </div>
                </div>

                <button
                  id="btn-quick-manage-classes"
                  type="button"
                  onClick={() => setIsClassManagerOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50/80 hover:bg-blue-100/80 border border-blue-200/60 rounded-xl transition-all shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Thêm / Quản lý lớp</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                {/* Tên lớp học */}
                <div className="md:col-span-1 space-y-1.5">
                  <label
                    htmlFor="input-class-name"
                    className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider"
                  >
                    Tên lớp học <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      id="input-class-name"
                      type="text"
                      list="classes-datalist"
                      value={className}
                      onChange={(e) => setClassName(e.target.value)}
                      placeholder="VD: Lớp Toán 9A, Luyện thi vào 10..."
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50/70 border border-slate-200 hover:border-slate-300 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-none transition-all font-semibold text-slate-800"
                    />
                    <datalist id="classes-datalist">
                      {classes.map((c) => (
                        <option key={c.id} value={c.name} />
                      ))}
                    </datalist>
                  </div>
                  {classes.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Chọn nhanh:</span>
                      {classes.slice(0, 3).map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => handleSelectClass(c.name)}
                          className="text-[11px] px-2.5 py-0.5 bg-slate-100/80 hover:bg-blue-50 hover:text-blue-700 text-slate-700 rounded-lg transition-colors font-medium border border-slate-200/60"
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Ngày học */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="input-session-date"
                    className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider"
                  >
                    Ngày học
                  </label>
                  <div className="relative">
                    <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="input-session-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50/70 border border-slate-200 hover:border-slate-300 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-none transition-all font-medium text-slate-800"
                    />
                  </div>
                </div>

                {/* Giờ học */}
                <div className="space-y-1.5">
                  <label
                    htmlFor="input-session-time"
                    className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider"
                  >
                    Giờ học
                  </label>
                  <div className="relative">
                    <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="input-session-time"
                      type="time"
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50/70 border border-slate-200 hover:border-slate-300 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-none transition-all font-medium text-slate-800"
                    />
                  </div>
                </div>
              </div>

              {/* Nội dung bài học */}
              <div className="space-y-1.5 mb-3.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="input-lesson-content"
                    className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider"
                  >
                    Nội dung bài học <span className="text-rose-500">*</span>
                  </label>
                  <button
                    id="btn-toggle-content-suggestions"
                    type="button"
                    onClick={() => setShowContentSuggestions(!showContentSuggestions)}
                    className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-semibold transition-colors"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Gợi ý chủ đề nhanh</span>
                  </button>
                </div>

                <div className="relative">
                  <BookOpen className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    id="input-lesson-content"
                    type="text"
                    value={lessonContent}
                    onChange={(e) => setLessonContent(e.target.value)}
                    placeholder="VD: Ôn tập phương trình bậc 2 & Hệ thức Vi-ét; Rèn kỹ năng viết đoạn văn..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/70 border border-slate-200 hover:border-slate-300 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-none transition-all text-slate-900 font-medium"
                  />
                </div>

                {showContentSuggestions && (
                  <div
                    id="panel-content-suggestions"
                    className="p-3.5 bg-blue-50/70 border border-blue-200/80 rounded-xl flex flex-wrap gap-1.5 animate-fadeIn mt-2 shadow-2xs"
                  >
                    <span className="w-full text-[10px] font-bold text-blue-900 uppercase tracking-wider">
                      Bấm để chọn chủ đề mẫu:
                    </span>
                    {LESSON_CONTENT_SUGGESTIONS.map((item, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => {
                          setLessonContent(item);
                          setShowContentSuggestions(false);
                        }}
                        className="text-xs px-2.5 py-1 bg-white hover:bg-blue-600 hover:text-white text-slate-700 border border-blue-200/80 rounded-lg transition-colors text-left font-medium shadow-2xs"
                      >
                        {item}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Bài tập về nhà giao (Homework assigned) */}
              <div className="space-y-1.5">
                <label
                  htmlFor="input-homework-assigned"
                  className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider"
                >
                  Bài tập về nhà giao cho buổi sau (tùy chọn)
                </label>
                <input
                  id="input-homework-assigned"
                  type="text"
                  value={homeworkAssigned}
                  onChange={(e) => setHomeworkAssigned(e.target.value)}
                  placeholder="VD: Làm bài 1 đến 5 trang 42 SGK + xem trước bài mới..."
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50/70 border border-slate-200 hover:border-slate-300 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-none transition-all text-slate-900 font-medium"
                />
              </div>
            </section>

            {/* Section 2: Khu vực Đánh giá Học sinh */}
            <section
              id="section-student-evaluations"
              className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 border border-blue-200/60 flex items-center justify-center font-extrabold text-xs shadow-2xs">
                    2
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight flex items-center gap-2">
                      <span>Đánh Giá Chi Tiết Học Sinh</span>
                      <span className="text-xs font-bold px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200/60 rounded-full">
                        {totalStudents} bạn
                      </span>
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">
                      Tích chọn chuyên cần, BTVN, phát biểu và ghi nhận xét riêng
                    </p>
                  </div>
                </div>

                {/* Batch Action Buttons & Sorting Controls */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* Sorting Buttons Group */}
                  <div className="inline-flex items-center p-0.5 bg-slate-100/90 rounded-xl border border-slate-200 shadow-2xs">
                    <button
                      id="btn-sort-students-alpha"
                      type="button"
                      onClick={handleSortStudentsAlphabetical}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:text-blue-700 hover:bg-white rounded-lg transition-all"
                      title="Sắp xếp danh sách học sinh theo thứ tự bảng chữ cái A-Z theo Tên (bỏ qua họ)"
                    >
                      <ArrowDownAZ className="w-3.5 h-3.5 text-blue-600" />
                      <span>Xếp Tên A-Z</span>
                    </button>
                    <button
                      id="btn-sort-students-date"
                      type="button"
                      onClick={handleSortStudentsCreationDate}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:text-blue-700 hover:bg-white rounded-lg transition-all"
                      title="Sắp xếp theo thứ tự thêm vào / ngày tạo ban đầu"
                    >
                      <Calendar className="w-3.5 h-3.5 text-purple-600" />
                      <span>Theo ngày tạo</span>
                    </button>
                  </div>

                  <button
                    id="btn-mark-all-attended"
                    type="button"
                    onClick={() => handleMarkAllAttended(true)}
                    className="px-3 py-1.5 text-xs font-semibold text-emerald-800 bg-emerald-50/90 hover:bg-emerald-100 border border-emerald-200/70 rounded-xl transition-all shadow-2xs"
                  >
                    ✓ Có mặt
                  </button>
                  <button
                    id="btn-mark-all-homework"
                    type="button"
                    onClick={() => handleMarkAllHomework(true)}
                    className="px-3 py-1.5 text-xs font-semibold text-blue-800 bg-blue-50/90 hover:bg-blue-100 border border-blue-200/70 rounded-xl transition-all shadow-2xs"
                  >
                    ✓ Xong BTVN
                  </button>
                  <button
                    id="btn-mark-all-focused"
                    type="button"
                    onClick={() => handleMarkAllFocused(true)}
                    className="px-3 py-1.5 text-xs font-semibold text-cyan-800 bg-cyan-50/90 hover:bg-cyan-100 border border-cyan-200/70 rounded-xl transition-all shadow-2xs"
                  >
                    ✓ Tập trung
                  </button>
                  <button
                    id="btn-download-excel-tpl-toolbar"
                    type="button"
                    onClick={() => downloadExcelTemplate('Mau_Danh_Sach_Lop_Khai_Bao.xlsx')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-emerald-700 bg-emerald-50/90 hover:bg-emerald-100 border border-emerald-200/70 rounded-xl transition-all shadow-2xs"
                    title="Tải file Excel mẫu với các cột tiêu chí"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Tải Excel mẫu</span>
                  </button>
                  <button
                    id="btn-open-batch-students"
                    type="button"
                    onClick={() => setIsBatchStudentsOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-blue-700 bg-blue-50/90 hover:bg-blue-100 border border-blue-200/70 rounded-xl transition-all shadow-2xs"
                    title="Upload file Excel hoặc dán danh sách học sinh"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-blue-600" />
                    <span>Nhập Excel / Dán DS</span>
                  </button>
                </div>
              </div>

              {/* Statistics overview bar */}
              {totalStudents > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 p-3.5 bg-slate-50/80 rounded-xl border border-slate-200/80 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-200 shrink-0"></div>
                    <span className="text-slate-600 font-medium truncate">
                      Có mặt: <strong className="text-slate-900">{attendedCount}/{totalStudents}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-blue-500 ring-2 ring-blue-200 shrink-0"></div>
                    <span className="text-slate-600 font-medium truncate">
                      Xong BTVN: <strong className="text-slate-900">{homeworkDoneCount}/{totalStudents}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-cyan-500 ring-2 ring-cyan-200 shrink-0"></div>
                    <span className="text-slate-600 font-medium truncate">
                      Tập trung: <strong className="text-slate-900">{focusedCount}/{totalStudents}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 ring-2 ring-indigo-200 shrink-0"></div>
                    <span className="text-slate-600 font-medium truncate">
                      Tự giác: <strong className="text-slate-900">{selfDisciplinedCount}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-purple-500 ring-2 ring-purple-200 shrink-0"></div>
                    <span className="text-slate-600 font-medium truncate">
                      Phát biểu: <strong className="text-slate-900">{activeCount}</strong>
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-500 ring-2 ring-amber-200 shrink-0"></div>
                    <span className="text-slate-600 font-medium truncate">
                      Cần lưu ý: <strong className="text-slate-900">{distractedCount + needsHelpCount}</strong>
                    </span>
                  </div>
                </div>
              )}

              {/* Add single student input */}
              <form onSubmit={handleAddSingleStudent} className="flex gap-2">
                <div className="relative flex-1">
                  <Users className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="input-single-student-name"
                    type="text"
                    value={newStudentNameInput}
                    onChange={(e) => setNewStudentNameInput(e.target.value)}
                    placeholder="Nhập tên học sinh mới..."
                    className="w-full pl-10 pr-3.5 py-2.5 text-sm bg-slate-50/70 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-none transition-all font-medium text-slate-800 placeholder:text-slate-400"
                  />
                </div>
                <button
                  id="btn-add-single-student"
                  type="submit"
                  disabled={!newStudentNameInput.trim()}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 active:scale-98 rounded-xl shadow-sm shadow-blue-600/20 transition-all shrink-0"
                >
                  <Plus className="w-4 h-4" />
                  <span>Thêm học sinh</span>
                </button>
              </form>

              {/* Student items list */}
              {students.length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-slate-200/90 rounded-2xl p-6 bg-slate-50/50">
                  <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 border border-blue-100">
                    <Users className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-bold text-slate-800">Chưa có học sinh nào trong buổi học</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto font-medium leading-relaxed">
                    Hãy nhập tên học sinh vào ô bên trên hoặc bấm nút <strong>"Dán danh sách"</strong> để thêm hàng loạt từ Excel/Word.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {students.map((student, idx) => (
                    <StudentEvaluationItem
                      key={`${student.id}-${avatarUpdateTick}`}
                      student={student}
                      index={idx}
                      sessionInfo={currentSessionObject}
                      onChange={handleUpdateStudent}
                      onRemove={handleRemoveStudent}
                      onCopySingle={(text, name) => {
                        navigator.clipboard.writeText(text);
                        showToast(`Đã sao chép nhận xét của em ${name}!`, 'success');
                      }}
                      onOpenPointTab={(studentName) => {
                        setActiveTab('points');
                      }}
                      onAvatarUpdated={() => {
                        setAvatarUpdateTick((t) => t + 1);
                        showToast(`Đã đồng bộ ảnh đại diện cho em ${student.name}!`, 'success');
                      }}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Section 3: Ghi nhận xét chung & Lưu trữ */}
            <section
              id="section-general-feedback"
              className="bg-white rounded-2xl border border-slate-200/90 p-5 sm:p-6 shadow-xs space-y-4"
            >
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 border border-blue-200/60 flex items-center justify-center font-extrabold text-xs shadow-2xs">
                    3
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
                      Nhận Xét Chung Ca Dạy & Xuất Báo Cáo
                    </h2>
                    <p className="text-xs text-slate-500 font-medium">
                      Tích chọn tiêu chí nhận xét chung hoặc chọn mẫu câu truyền cảm hứng cho cả lớp
                    </p>
                  </div>
                </div>

                <button
                  id="btn-toggle-feedback-templates"
                  type="button"
                  onClick={() => setShowFeedbackTemplates(!showFeedbackTemplates)}
                  className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-semibold transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Mẫu câu nhận xét mẫu</span>
                </button>
              </div>

              {/* TÍCH CHỌN TIÊU CHÍ TỔNG HỢP NHẬN XÉT CẢ LỚP */}
              <GeneralFeedbackCriteriaSelector
                currentFeedback={generalFeedback}
                onApplyFeedback={(text) => {
                  setGeneralFeedback(text);
                }}
                onToast={showToast}
              />

              {/* Feedback Templates Panel */}
              {showFeedbackTemplates && (
                <div
                  id="panel-feedback-templates"
                  className="p-4 bg-gradient-to-br from-blue-50/90 via-indigo-50/70 to-purple-50/60 border border-blue-200 rounded-2xl space-y-3.5 animate-fadeIn shadow-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                      <span>Chọn nhanh mẫu nhận xét ca dạy (Theo chủ đề):</span>
                    </span>
                    <span className="text-[11px] text-slate-500 font-medium italic">
                      Bấm vào mẫu để tự động điền hoặc sửa tiếp
                    </span>
                  </div>

                  {/* Category Pills */}
                  <div className="flex flex-wrap gap-1.5 pb-1 border-b border-blue-100">
                    {GENERAL_FEEDBACK_CATEGORIES.map((cat) => (
                      <button
                        key={cat.id}
                        id={`btn-feedback-cat-${cat.id}`}
                        type="button"
                        onClick={() => setSelectedFeedbackCategory(cat.id)}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                          selectedFeedbackCategory === cat.id
                            ? 'bg-blue-600 text-white shadow-2xs shadow-blue-500/20'
                            : 'bg-white/80 text-slate-700 hover:bg-white border border-slate-200/80 hover:border-blue-300'
                        }`}
                      >
                        <span>{cat.emoji}</span>
                        <span>{cat.name}</span>
                      </button>
                    ))}
                  </div>

                  {/* Template cards in selected category */}
                  <div className="grid grid-cols-1 gap-2.5 max-h-72 overflow-y-auto pr-1">
                    {GENERAL_FEEDBACK_CATEGORIES.find(
                      (c) => c.id === selectedFeedbackCategory
                    )?.templates.map((tmpl, idx) => (
                      <button
                        key={idx}
                        id={`btn-apply-feedback-tmpl-${idx}`}
                        type="button"
                        onClick={() => {
                          setGeneralFeedback(tmpl);
                          setShowFeedbackTemplates(false);
                          showToast('Đã chọn mẫu nhận xét ca dạy!', 'info');
                        }}
                        className="group text-xs text-left p-3.5 bg-white hover:bg-blue-50/70 text-slate-700 hover:text-blue-950 border border-slate-200/90 hover:border-blue-300 rounded-xl transition-all leading-relaxed font-medium shadow-2xs hover:shadow-xs flex items-start gap-2.5"
                      >
                        <span className="shrink-0 w-5 h-5 rounded-full bg-blue-100/70 text-blue-700 group-hover:bg-blue-600 group-hover:text-white flex items-center justify-center text-[10px] font-bold transition-colors mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="flex-1 italic leading-relaxed text-slate-800">
                          "{tmpl}"
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Large Textarea for general feedback */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="textarea-general-feedback"
                    className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider"
                  >
                    Nội dung nhận xét chung cho cả lớp / ca dạy (Sau khi tổng hợp):
                  </label>
                  {generalFeedback && (
                    <button
                      type="button"
                      onClick={() => {
                        setGeneralFeedback('');
                        showToast('Đã xóa nội dung nhận xét chung', 'info');
                      }}
                      className="text-[11px] text-slate-400 hover:text-rose-600 font-medium transition-colors"
                    >
                      Xóa trắng ô nhận xét
                    </button>
                  )}
                </div>
                <textarea
                  id="textarea-general-feedback"
                  rows={5}
                  value={generalFeedback}
                  onChange={(e) => setGeneralFeedback(e.target.value)}
                  placeholder="VD: Hôm nay lớp học tập nghiêm túc, hiểu bài nhanh và tương tác tích cực. Đa số các em nắm chắc phương pháp giải, một số bạn cần rèn thêm kỹ năng tính toán..."
                  className="w-full p-4 text-sm bg-slate-50/70 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-none transition-all text-slate-900 font-medium leading-relaxed resize-y placeholder:text-slate-400"
                />
              </div>

              {/* Action Buttons Bar */}
              <div className="pt-4 border-t border-slate-100 flex flex-col lg:flex-row items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                  <button
                    id="btn-preview-message"
                    type="button"
                    onClick={handleOpenPreview}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200/70 rounded-xl transition-all shadow-2xs"
                  >
                    <Eye className="w-4 h-4 text-slate-500" />
                    <span>Xem trước tin</span>
                  </button>
                  <button
                    id="btn-copy-full-message"
                    type="button"
                    onClick={handleCopyFullReport}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200/80 rounded-xl transition-all shadow-2xs"
                  >
                    <Copy className="w-4 h-4 text-blue-600" />
                    <span>Copy Zalo</span>
                  </button>
                  <button
                    id="btn-save-to-drive"
                    type="button"
                    onClick={handleSaveCurrentSessionToDrive}
                    disabled={isSavingToDrive}
                    className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 rounded-xl transition-all shadow-2xs disabled:opacity-50"
                  >
                    <CloudUpload className="w-4 h-4 text-emerald-600" />
                    <span>{isSavingToDrive ? 'Đang lưu Drive...' : 'Lưu lên Drive'}</span>
                  </button>
                </div>

                <button
                  id="btn-save-session"
                  type="button"
                  onClick={handleSaveSession}
                  className="w-full lg:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-bold text-white bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-98 rounded-xl shadow-md shadow-blue-600/20 transition-all"
                >
                  <Save className="w-4 h-4" />
                  <span>Lưu Nhận Xét Buổi Học</span>
                </button>
              </div>
            </section>
          </div>
        )}
      </main>

      {/* Google Drive Sync Modal */}
      <GoogleDriveModal
        isOpen={isGoogleDriveOpen}
        onClose={() => setIsGoogleDriveOpen(false)}
        classes={classes}
        sessions={savedSessions}
        onRestoreData={handleRestoreFromDrive}
        currentUser={currentUser}
        onAuthChange={setCurrentUser}
        onToast={showToast}
      />

      {/* Admin Google Auth Modal */}
      <AdminAuthModal
        isOpen={isAdminAuthOpen}
        onClose={() => setIsAdminAuthOpen(false)}
        currentUser={currentUser}
        onAuthChange={setCurrentUser}
        onOpenGoogleDrive={() => setIsGoogleDriveOpen(true)}
        onToast={showToast}
      />

      {/* Class Manager Modal */}
      <ClassManagerModal
        isOpen={isClassManagerOpen}
        onClose={() => setIsClassManagerOpen(false)}
        classes={classes}
        onSaveClasses={(newClasses) => {
          setClasses(newClasses);
          saveClasses(newClasses);
          showToast('Đã cập nhật danh sách lớp học!', 'success');
        }}
        onSelectClassToUse={(cls) => {
          handleSelectClass(cls.name);
        }}
      />

      {/* Batch Add Students Modal */}
      <BatchAddStudentsModal
        isOpen={isBatchStudentsOpen}
        onClose={() => setIsBatchStudentsOpen(false)}
        onAddStudents={handleBatchAddStudents}
        onAddFullStudents={handleBatchAddFullStudents}
      />

      {/* Message Preview & Copy Modal */}
      {previewSessionData && (
        <MessagePreviewModal
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
          session={previewSessionData}
          onCopySuccess={(msg) => showToast(msg, 'success')}
        />
      )}

      {/* Toast Notification Container */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
