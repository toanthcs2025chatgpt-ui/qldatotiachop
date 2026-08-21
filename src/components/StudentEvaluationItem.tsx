import { useState } from 'react';
import {
  Check,
  X,
  Sparkles,
  Copy,
  Trash2,
  BookOpen,
  UserCheck,
  HelpCircle,
  CheckSquare,
  Square,
  Trophy,
  Camera,
} from 'lucide-react';
import { StudentEvaluation, LessonSession } from '../types';
import { STUDENT_QUICK_TAGS } from '../utils/quickPhrases';
import { formatSingleStudentMessage } from '../utils/formatters';
import {
  PRESET_AVATARS,
  getSavedStudentAvatars,
  getDefaultAvatarForStudent,
} from '../utils/avatarHelper';
import { StudentAvatarModal } from './StudentAvatarModal';

export interface StudentEvaluationItemProps {
  key?: string;
  student: StudentEvaluation;
  index: number;
  sessionInfo: LessonSession;
  onChange: (updated: StudentEvaluation) => void;
  onRemove: (id: string) => void;
  onCopySingle: (text: string, studentName: string) => void;
  onOpenPointTab?: (studentName: string) => void;
  onAvatarUpdated?: () => void;
}

export function StudentEvaluationItem({
  student,
  index,
  sessionInfo,
  onChange,
  onRemove,
  onCopySingle,
  onOpenPointTab,
  onAvatarUpdated,
}: StudentEvaluationItemProps) {
  const [showQuickTags, setShowQuickTags] = useState(false);
  const [isAvatarModalOpen, setIsAvatarModalOpen] = useState(false);

  const toggleAttended = () => {
    onChange({ ...student, attended: !student.attended });
  };

  const toggleHomework = () => {
    onChange({ ...student, homeworkCompleted: !student.homeworkCompleted });
  };

  const toggleFocused = () => {
    onChange({ ...student, focused: !student.focused });
  };

  const toggleSelfDisciplined = () => {
    onChange({ ...student, selfDisciplined: !student.selfDisciplined });
  };

  const toggleActive = () => {
    onChange({ ...student, activelyParticipating: !student.activelyParticipating });
  };

  const toggleGoodProgress = () => {
    onChange({ ...student, goodProgress: !student.goodProgress });
  };

  const toggleDistracted = () => {
    onChange({ ...student, distracted: !student.distracted });
  };

  const toggleSupport = () => {
    onChange({ ...student, needsSupport: !student.needsSupport });
  };

  const handleAddQuickTag = (tag: string) => {
    const current = student.note ? student.note.trim() : '';
    if (!current) {
      onChange({ ...student, note: tag });
    } else if (!current.includes(tag)) {
      onChange({ ...student, note: `${current}; ${tag}` });
    }
  };

  const handleCopyStudent = () => {
    const text = formatSingleStudentMessage(sessionInfo, student);
    onCopySingle(text, student.name);
  };

  // Compute status badge color
  const initials = student.name
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0]?.toUpperCase())
    .join('') || `${index + 1}`;

  // Compute student avatar visual
  const avatarsMap = getSavedStudentAvatars();
  const avatarData = avatarsMap[student.name.toLowerCase().trim()];

  const renderStudentAvatar = () => {
    if (avatarData?.avatarType === 'custom' && avatarData.customUrl) {
      return (
        <img
          src={avatarData.customUrl}
          alt={student.name}
          referrerPolicy="no-referrer"
          className="w-10 h-10 rounded-xl object-cover border-2 border-white shadow-2xs shrink-0"
        />
      );
    }
    if (avatarData?.presetId) {
      const preset = PRESET_AVATARS.find((a) => a.id === avatarData.presetId) || PRESET_AVATARS[0];
      return (
        <div
          className={`w-10 h-10 rounded-xl bg-gradient-to-br ${preset.bgGradient} flex items-center justify-center text-xl border-2 border-white shadow-2xs shrink-0`}
        >
          {preset.icon}
        </div>
      );
    }
    const def = getDefaultAvatarForStudent(student.name);
    return (
      <div
        className={`w-10 h-10 rounded-xl bg-gradient-to-br ${def.bgGradient} flex items-center justify-center text-xl border-2 border-white shadow-2xs shrink-0`}
      >
        {def.icon}
      </div>
    );
  };

  return (
    <div
      id={`student-card-${student.id}`}
      className={`rounded-xl border transition-all duration-200 p-4 sm:p-4.5 ${
        student.attended
          ? 'bg-white border-slate-200 hover:border-blue-300 hover:shadow-sm'
          : 'bg-rose-50/30 border-rose-200/90 shadow-2xs'
      }`}
    >
      {/* Top row: Avatar, Index, Name, Attendance Badge, Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-3">
          <div className="relative group/avatar cursor-pointer" onClick={() => setIsAvatarModalOpen(true)}>
            {renderStudentAvatar()}
            <span
              className="absolute -bottom-1 -right-1 w-4 h-4 bg-white rounded-full shadow-2xs border border-slate-200 flex items-center justify-center text-slate-500 hover:text-blue-600 transition-colors"
              title="Đổi ảnh đại diện"
            >
              <Camera className="w-2.5 h-2.5" />
            </span>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <span className="font-bold text-slate-900 text-base leading-tight">
                {student.name}
              </span>
              {!student.attended ? (
                <span className="text-[10px] font-bold px-2 py-0.5 bg-rose-100 text-rose-700 rounded-full border border-rose-200 uppercase tracking-wider">
                  Vắng mặt
                </span>
              ) : (
                <span className="text-[10px] font-bold px-1.5 py-0.5 bg-emerald-50 text-emerald-700 rounded-md border border-emerald-200/60 uppercase tracking-wider">
                  Có mặt
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-slate-600 font-medium">Học sinh #{index + 1}</span>
              <button
                type="button"
                onClick={() => setIsAvatarModalOpen(true)}
                className="text-[10px] text-blue-600 hover:underline font-semibold"
              >
                Đổi avatar
              </button>
            </div>
          </div>
        </div>

        {/* Action buttons on card header */}
        <div className="flex items-center gap-1.5 ml-auto">
          {onOpenPointTab && (
            <button
              id={`btn-point-shortcut-${student.id}`}
              type="button"
              onClick={() => onOpenPointTab(student.name)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 rounded-lg transition-all shadow-2xs"
              title="Mở bảng cộng điểm thi đua cho học sinh này"
            >
              <Trophy className="w-3.5 h-3.5 text-amber-600" />
              <span className="hidden sm:inline">Cộng điểm</span>
            </button>
          )}
          <button
            id={`btn-copy-student-${student.id}`}
            type="button"
            onClick={handleCopyStudent}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700 hover:bg-blue-50 bg-slate-50 border border-slate-200/80 rounded-lg transition-all"
            title="Sao chép tin nhắn gửi riêng cho phụ huynh em này"
          >
            <Copy className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Sao chép nhận xét</span>
          </button>
          <button
            id={`btn-remove-student-${student.id}`}
            type="button"
            onClick={() => onRemove(student.id)}
            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
            title="Xóa học sinh này khỏi buổi học"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Quick Checkboxes Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-3">
        {/* Checkbox 1: Đi học đầy đủ */}
        <button
          id={`chk-attended-${student.id}`}
          type="button"
          onClick={toggleAttended}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all text-left ${
            student.attended
              ? 'bg-emerald-50/90 border-emerald-400 text-emerald-950 shadow-2xs ring-1 ring-emerald-400/30'
              : 'bg-slate-50/80 border-slate-200 text-slate-500 hover:bg-slate-100'
          }`}
        >
          {student.attended ? (
            <CheckSquare className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <Square className="w-4 h-4 text-slate-400 shrink-0" />
          )}
          <span className="truncate">Đi học đầy đủ</span>
        </button>

        {/* Checkbox 2: Hoàn thành BTVN */}
        <button
          id={`chk-hw-${student.id}`}
          type="button"
          onClick={toggleHomework}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all text-left ${
            student.homeworkCompleted
              ? 'bg-blue-50/90 border-blue-400 text-blue-950 shadow-2xs ring-1 ring-blue-400/30'
              : 'bg-slate-50/80 border-slate-200 text-slate-500 hover:bg-slate-100'
          }`}
        >
          {student.homeworkCompleted ? (
            <CheckSquare className="w-4 h-4 text-blue-600 shrink-0" />
          ) : (
            <Square className="w-4 h-4 text-slate-400 shrink-0" />
          )}
          <span className="truncate">Hoàn thành BTVN</span>
        </button>

        {/* Checkbox 3: Tập trung nghe giảng */}
        <button
          id={`chk-focused-${student.id}`}
          type="button"
          onClick={toggleFocused}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all text-left ${
            student.focused
              ? 'bg-cyan-50/90 border-cyan-400 text-cyan-950 shadow-2xs ring-1 ring-cyan-400/30'
              : 'bg-slate-50/80 border-slate-200 text-slate-500 hover:bg-slate-100'
          }`}
        >
          {student.focused ? (
            <CheckSquare className="w-4 h-4 text-cyan-600 shrink-0" />
          ) : (
            <Square className="w-4 h-4 text-slate-400 shrink-0" />
          )}
          <span className="truncate">Tập trung nghe giảng</span>
        </button>

        {/* Checkbox 4: Tự giác luyện tập */}
        <button
          id={`chk-selfdisciplined-${student.id}`}
          type="button"
          onClick={toggleSelfDisciplined}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all text-left ${
            student.selfDisciplined
              ? 'bg-indigo-50/90 border-indigo-400 text-indigo-950 shadow-2xs ring-1 ring-indigo-400/30'
              : 'bg-slate-50/80 border-slate-200 text-slate-500 hover:bg-slate-100'
          }`}
        >
          {student.selfDisciplined ? (
            <CheckSquare className="w-4 h-4 text-indigo-600 shrink-0" />
          ) : (
            <Square className="w-4 h-4 text-slate-400 shrink-0" />
          )}
          <span className="truncate">Tự giác luyện tập</span>
        </button>

        {/* Checkbox 5: Hăng hái phát biểu */}
        <button
          id={`chk-active-${student.id}`}
          type="button"
          onClick={toggleActive}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all text-left ${
            student.activelyParticipating
              ? 'bg-purple-50/90 border-purple-400 text-purple-950 shadow-2xs ring-1 ring-purple-400/30'
              : 'bg-slate-50/80 border-slate-200 text-slate-500 hover:bg-slate-100'
          }`}
        >
          {student.activelyParticipating ? (
            <CheckSquare className="w-4 h-4 text-purple-600 shrink-0" />
          ) : (
            <Square className="w-4 h-4 text-slate-400 shrink-0" />
          )}
          <span className="truncate">Hăng hái phát biểu</span>
        </button>

        {/* Checkbox 6: Tiếp thu tốt / Tiến bộ */}
        <button
          id={`chk-progress-${student.id}`}
          type="button"
          onClick={toggleGoodProgress}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all text-left ${
            student.goodProgress
              ? 'bg-teal-50/90 border-teal-400 text-teal-950 shadow-2xs ring-1 ring-teal-400/30'
              : 'bg-slate-50/80 border-slate-200 text-slate-500 hover:bg-slate-100'
          }`}
        >
          {student.goodProgress ? (
            <CheckSquare className="w-4 h-4 text-teal-600 shrink-0" />
          ) : (
            <Square className="w-4 h-4 text-slate-400 shrink-0" />
          )}
          <span className="truncate">Hiểu bài / Tiến bộ</span>
        </button>

        {/* Checkbox 7: Nói chuyện riêng / Mất tập trung */}
        <button
          id={`chk-distracted-${student.id}`}
          type="button"
          onClick={toggleDistracted}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all text-left ${
            student.distracted
              ? 'bg-amber-50/90 border-amber-400 text-amber-950 shadow-2xs ring-1 ring-amber-400/30'
              : 'bg-slate-50/80 border-slate-200 text-slate-500 hover:bg-slate-100'
          }`}
        >
          {student.distracted ? (
            <CheckSquare className="w-4 h-4 text-amber-600 shrink-0" />
          ) : (
            <Square className="w-4 h-4 text-slate-400 shrink-0" />
          )}
          <span className="truncate">Nói chuyện / Việc riêng</span>
        </button>

        {/* Checkbox 8: Cần phụ đạo thêm */}
        <button
          id={`chk-support-${student.id}`}
          type="button"
          onClick={toggleSupport}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold border transition-all text-left ${
            student.needsSupport
              ? 'bg-rose-50/90 border-rose-400 text-rose-950 shadow-2xs ring-1 ring-rose-400/30'
              : 'bg-slate-50/80 border-slate-200 text-slate-500 hover:bg-slate-100'
          }`}
        >
          {student.needsSupport ? (
            <CheckSquare className="w-4 h-4 text-rose-600 shrink-0" />
          ) : (
            <Square className="w-4 h-4 text-slate-400 shrink-0" />
          )}
          <span className="truncate">Cần phụ đạo thêm</span>
        </button>
      </div>

      {/* Individual note input with quick phrases toggle */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between text-xs">
          <label
            htmlFor={`note-input-${student.id}`}
            className="font-bold text-slate-700 flex items-center gap-1 uppercase tracking-wider text-[10px]"
          >
            <span>Nhận xét riêng của giáo viên:</span>
          </label>
          <button
            id={`btn-toggle-quicktags-${student.id}`}
            type="button"
            onClick={() => setShowQuickTags(!showQuickTags)}
            className="text-xs text-blue-600 hover:text-blue-800 flex items-center gap-1 font-semibold transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {showQuickTags ? 'Đóng gợi ý' : 'Gợi ý nhận xét'}
          </button>
        </div>

        <input
          id={`note-input-${student.id}`}
          type="text"
          value={student.note}
          onChange={(e) => onChange({ ...student, note: e.target.value })}
          placeholder="VD: Tính toán cẩn thận; hiểu bài nhanh; cần làm thêm bài tập tương tự..."
          className="w-full px-3.5 py-2 text-sm bg-slate-50/70 hover:bg-white focus:bg-white border border-slate-200 focus:border-blue-500 rounded-xl transition-all outline-none text-slate-900 placeholder:text-slate-500 font-medium"
        />

        {/* Quick Tag Chips Dropdown/Panel */}
        {showQuickTags && (
          <div
            id={`quick-tags-panel-${student.id}`}
            className="p-3 bg-slate-50/90 border border-slate-200 rounded-xl flex flex-wrap gap-1.5 mt-1.5 animate-fadeIn"
          >
            <span className="w-full text-[10px] font-bold text-slate-600 uppercase tracking-wider mb-0.5">
              Bấm chọn nhanh câu nhận xét:
            </span>
            {STUDENT_QUICK_TAGS.map((tag, idx) => (
              <button
                key={idx}
                id={`btn-tag-${student.id}-${idx}`}
                type="button"
                onClick={() => handleAddQuickTag(tag)}
                className="text-xs px-2.5 py-1 bg-white hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 hover:border-blue-300 rounded-lg transition-colors font-medium shadow-2xs"
              >
                + {tag}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Synchronized Avatar Modal for this student */}
      {isAvatarModalOpen && (
        <StudentAvatarModal
          isOpen={isAvatarModalOpen}
          onClose={() => setIsAvatarModalOpen(false)}
          studentName={student.name}
          className={sessionInfo.className}
          onAvatarUpdated={() => {
            if (onAvatarUpdated) onAvatarUpdated();
          }}
        />
      )}
    </div>
  );
}
