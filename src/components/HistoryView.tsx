import { useState, useMemo, ChangeEvent } from 'react';
import {
  Search,
  Calendar,
  Clock,
  BookOpen,
  Users,
  Copy,
  Check,
  Trash2,
  Edit2,
  Eye,
  Download,
  Upload,
  Filter,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Cloud,
} from 'lucide-react';
import { LessonSession, ClassGroup } from '../types';
import { formatDateVN, formatFullSessionMessage } from '../utils/formatters';
import {
  exportBackupData,
  importBackupData,
  deleteSessionFromStorage,
} from '../utils/storage';

interface HistoryViewProps {
  sessions: LessonSession[];
  classes: ClassGroup[];
  onSelectSessionToEdit: (session: LessonSession) => void;
  onPreviewSession: (session: LessonSession) => void;
  onReloadSessions: () => void;
  onShowToast: (message: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  onOpenGoogleDrive?: () => void;
}

export function HistoryView({
  sessions,
  classes,
  onSelectSessionToEdit,
  onPreviewSession,
  onReloadSessions,
  onShowToast,
  onOpenGoogleDrive,
}: HistoryViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassFilter, setSelectedClassFilter] = useState('ALL');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const filteredSessions = useMemo(() => {
    return sessions.filter((s) => {
      // Filter by class
      if (selectedClassFilter !== 'ALL' && s.className !== selectedClassFilter) {
        return false;
      }

      // Filter by search query
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      const matchClass = s.className.toLowerCase().includes(q);
      const matchContent = s.lessonContent.toLowerCase().includes(q);
      const matchGeneral = s.generalFeedback.toLowerCase().includes(q);
      const matchStudent = s.students.some(
        (st) =>
          st.name.toLowerCase().includes(q) ||
          st.note.toLowerCase().includes(q)
      );

      return matchClass || matchContent || matchGeneral || matchStudent;
    });
  }, [sessions, searchTerm, selectedClassFilter]);

  const handleCopySession = async (session: LessonSession) => {
    try {
      const text = formatFullSessionMessage(session);
      await navigator.clipboard.writeText(text);
      setCopiedId(session.id);
      onShowToast(`Đã sao chép nhận xét buổi dạy lớp "${session.className}"!`, 'success');
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error(err);
      onShowToast('Không thể sao chép, vui lòng thử lại', 'error');
    }
  };

  const handleDelete = (id: string, className: string, date: string) => {
    if (
      window.confirm(
        `Bạn có chắc chắn muốn xóa bản ghi buổi dạy lớp "${className}" ngày ${formatDateVN(
          date
        )} không?`
      )
    ) {
      deleteSessionFromStorage(id);
      onReloadSessions();
      onShowToast('Đã xóa buổi dạy thành công', 'info');
    }
  };

  const handleExportBackup = () => {
    const json = exportBackupData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `teacher_log_backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onShowToast('Đã xuất file sao lưu dữ liệu thành công!', 'success');
  };

  const handleImportBackup = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content && importBackupData(content)) {
        onReloadSessions();
        onShowToast('Khôi phục dữ liệu sao lưu thành công!', 'success');
      } else {
        onShowToast('File sao lưu không hợp lệ!', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div id="history-view-container" className="space-y-6">
      {/* Top action & Filter bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/90 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2.5 tracking-tight">
              <span>Lịch Sử Các Buổi Dạy Đã Lưu</span>
              <span className="text-xs px-2.5 py-0.5 bg-blue-50 text-blue-700 font-bold rounded-full border border-blue-200/60">
                {sessions.length} buổi
              </span>
            </h2>
            <p className="text-xs text-slate-500 font-medium mt-0.5">
              Dễ dàng tra cứu, sao chép báo cáo gửi phụ huynh hoặc tải lại để chỉnh sửa
            </p>
          </div>

          {/* Backup & Restore buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {onOpenGoogleDrive && (
              <button
                id="btn-history-google-drive"
                type="button"
                onClick={onOpenGoogleDrive}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 rounded-xl transition-all shadow-2xs"
                title="Đồng bộ & Sao lưu Google Drive"
              >
                <Cloud className="w-3.5 h-3.5 text-emerald-600" />
                <span>Google Drive</span>
              </button>
            )}
            <button
              id="btn-export-backup"
              type="button"
              onClick={handleExportBackup}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700 bg-slate-50 hover:bg-blue-50 border border-slate-200/80 rounded-xl transition-all shadow-2xs"
              title="Tải về file JSON sao lưu"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Xuất JSON</span>
            </button>
            <label
              id="label-import-backup"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700 bg-slate-50 hover:bg-blue-50 border border-slate-200/80 rounded-xl transition-all shadow-2xs cursor-pointer"
              title="Nạp dữ liệu từ file JSON"
            >
              <Upload className="w-3.5 h-3.5 text-slate-500" />
              <span>Nạp JSON</span>
              <input
                type="file"
                accept=".json"
                onChange={handleImportBackup}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Search & Class filter inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100">
          <div className="sm:col-span-2 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="search-history-input"
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm theo tên lớp, nội dung bài học, tên học sinh, nhận xét..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50/70 border border-slate-200 hover:border-slate-300 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-none transition-all font-medium text-slate-800 placeholder:text-slate-400"
            />
          </div>

          <div className="relative">
            <Filter className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              id="filter-class-select"
              value={selectedClassFilter}
              onChange={(e) => setSelectedClassFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50/70 border border-slate-200 hover:border-slate-300 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-none transition-all font-semibold text-slate-700"
            >
              <option value="ALL">Tất cả lớp học</option>
              {classes.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* List of cards */}
      {filteredSessions.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-12 text-center shadow-xs">
          <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 border border-blue-100">
            <BookOpen className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-800">
            {searchTerm || selectedClassFilter !== 'ALL'
              ? 'Không tìm thấy buổi dạy nào phù hợp với bộ lọc'
              : 'Chưa có buổi dạy nào được lưu'}
          </h3>
          <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto font-medium leading-relaxed">
            {searchTerm || selectedClassFilter !== 'ALL'
              ? 'Hãy thử tìm kiếm với từ khóa khác hoặc chuyển bộ lọc về "Tất cả lớp học".'
              : 'Chuyển sang tab "Ghi nhận xét" để bắt đầu ghi chép và lưu trữ dữ liệu buổi dạy đầu tiên của bạn.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredSessions.map((session) => {
            const total = session.students.length;
            const attended = session.students.filter((s) => s.attended).length;
            const hwDone = session.students.filter((s) => s.homeworkCompleted).length;
            const needsHelp = session.students.filter((s) => s.needsSupport).length;
            const isCopied = copiedId === session.id;

            return (
              <div
                key={session.id}
                id={`session-card-${session.id}`}
                className="bg-white rounded-2xl border border-slate-200/90 hover:border-blue-300 hover:shadow-sm transition-all duration-200 p-5 flex flex-col justify-between"
              >
                <div>
                  {/* Card Header: Class name, Date, Time */}
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div>
                      <h3 className="font-bold text-slate-900 text-base leading-snug">
                        {session.className}
                      </h3>
                      <div className="flex items-center gap-3 text-xs text-slate-500 mt-1 font-medium">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {formatDateVN(session.date)}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {session.time}
                        </span>
                      </div>
                    </div>

                    <span className="shrink-0 px-2.5 py-1 bg-blue-50 text-blue-700 text-xs font-bold rounded-lg border border-blue-200/60">
                      {attended}/{total} có mặt
                    </span>
                  </div>

                  {/* Lesson content */}
                  <div className="mb-3 p-3 bg-slate-50/80 rounded-xl text-xs space-y-1.5 border border-slate-100 font-medium">
                    <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <BookOpen className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      <span className="line-clamp-1">{session.lessonContent || '(Chưa ghi)'}</span>
                    </div>
                    {session.homeworkAssigned && (
                      <div className="text-slate-500 line-clamp-1 text-[11px]">
                        📝 BTVN: {session.homeworkAssigned}
                      </div>
                    )}
                  </div>

                  {/* Quick stats pills */}
                  <div className="flex flex-wrap gap-1.5 mb-3 text-[11px]">
                    <span className="px-2 py-0.5 bg-emerald-50 text-emerald-800 font-semibold rounded-md border border-emerald-200/60">
                      ✓ BTVN: {hwDone}/{total}
                    </span>
                    {needsHelp > 0 && (
                      <span className="px-2 py-0.5 bg-amber-50 text-amber-800 font-semibold rounded-md border border-amber-200/60">
                        ! Cần phụ đạo: {needsHelp}
                      </span>
                    )}
                    {session.generalFeedback && (
                      <span className="px-2 py-0.5 bg-slate-100 text-slate-700 font-medium rounded-md truncate max-w-[160px] border border-slate-200/60">
                        💬 Có nhận xét chung
                      </span>
                    )}
                  </div>
                </div>

                {/* Card footer actions */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5">
                    <button
                      id={`btn-copy-history-${session.id}`}
                      type="button"
                      onClick={() => handleCopySession(session)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-98 rounded-lg shadow-2xs transition-all"
                      title="Sao chép nhanh toàn bộ nhận xét để gửi phụ huynh"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Đã chép!</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <button
                      id={`btn-preview-history-${session.id}`}
                      type="button"
                      onClick={() => onPreviewSession(session)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700 bg-slate-100 hover:bg-blue-50 border border-slate-200/60 rounded-lg transition-colors"
                      title="Xem trước định dạng tin nhắn Zalo"
                    >
                      <Eye className="w-3.5 h-3.5 text-slate-500" />
                      <span className="hidden sm:inline">Xem mẫu</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      id={`btn-edit-history-${session.id}`}
                      type="button"
                      onClick={() => onSelectSessionToEdit(session)}
                      className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="Nạp vào trình soạn thảo để sửa"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      id={`btn-delete-history-${session.id}`}
                      type="button"
                      onClick={() => handleDelete(session.id, session.className, session.date)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Xóa buổi dạy này"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
