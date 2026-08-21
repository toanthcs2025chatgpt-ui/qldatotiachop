import { useState } from 'react';
import { X, Copy, Check, Share2, Printer, MessageSquare, User } from 'lucide-react';
import { LessonSession } from '../types';
import { formatFullSessionMessage, formatSingleStudentMessage } from '../utils/formatters';

interface MessagePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: LessonSession;
  onCopySuccess: (message: string) => void;
}

export function MessagePreviewModal({
  isOpen,
  onClose,
  session,
  onCopySuccess,
}: MessagePreviewModalProps) {
  const [activeTab, setActiveTab] = useState<'full' | 'student'>('full');
  const [selectedStudentId, setSelectedStudentId] = useState<string>(
    session.students[0]?.id || ''
  );
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const currentStudent = session.students.find((s) => s.id === selectedStudentId);

  const previewText =
    activeTab === 'full'
      ? formatFullSessionMessage(session)
      : currentStudent
      ? formatSingleStudentMessage(session, currentStudent)
      : 'Không tìm thấy học sinh';

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(previewText);
      setCopied(true);
      onCopySuccess(
        activeTab === 'full'
          ? 'Đã sao chép toàn bộ nhận xét buổi học!'
          : `Đã sao chép nhận xét của em ${currentStudent?.name || ''}!`
      );
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy', err);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      id="modal-message-preview"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 text-blue-700 border border-blue-200/60 rounded-xl flex items-center justify-center shadow-2xs">
              <MessageSquare className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight">
                Xem Trước & Sao Chép Báo Cáo
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Định dạng gọt giũa, tối ưu hiển thị trên Zalo, Messenger, SMS
              </p>
            </div>
          </div>
          <button
            id="btn-close-preview-modal"
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="px-6 pt-3 pb-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2.5 bg-slate-50/50">
          <div className="flex items-center gap-1.5 p-1 bg-slate-200/80 rounded-xl text-xs font-bold">
            <button
              id="tab-preview-full"
              type="button"
              onClick={() => setActiveTab('full')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'full'
                  ? 'bg-white text-blue-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              📢 Báo cáo cả lớp (Nhóm Zalo)
            </button>
            <button
              id="tab-preview-student"
              type="button"
              onClick={() => setActiveTab('student')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'student'
                  ? 'bg-white text-blue-700 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              👤 Tin nhắn riêng từng bạn
            </button>
          </div>

          {activeTab === 'student' && session.students.length > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-500 font-semibold">Chọn học sinh:</span>
              <select
                id="select-preview-student"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                className="text-xs bg-white border border-slate-300 hover:border-slate-400 rounded-xl px-3 py-1.5 font-semibold text-slate-800 focus:outline-none focus:border-blue-500 transition-colors"
              >
                {session.students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Content body */}
        <div className="p-6 overflow-y-auto flex-1">
          <div className="relative">
            <pre
              id="preview-message-content"
              className="p-5 bg-slate-900 text-slate-100 rounded-2xl text-xs sm:text-sm font-mono whitespace-pre-wrap leading-relaxed border border-slate-800 select-all overflow-x-auto shadow-inner"
            >
              {previewText}
            </pre>
          </div>
        </div>

        {/* Footer actions */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 bg-slate-100 rounded-xl transition-colors"
          >
            <Printer className="w-4 h-4 text-slate-500" />
            <span className="hidden sm:inline">In phiếu / Xuất PDF</span>
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 bg-slate-100 rounded-xl transition-colors"
            >
              Đóng
            </button>
            <button
              id="btn-copy-preview-text"
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-98 rounded-xl shadow-2xs transition-all"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-white" />
                  Đã sao chép!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Sao chép tin nhắn
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
