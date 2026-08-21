import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  Sparkles,
  RefreshCw,
  Wand2,
  CheckCircle2,
  ListChecks,
  AlertCircle,
  HelpCircle,
  Clock,
  BookOpen,
  Zap,
  ShieldCheck,
  Flame,
  ThumbsUp,
} from 'lucide-react';
import {
  CLASS_FEEDBACK_CHECKLIST,
  GeneralFeedbackCriterion,
  generateGeneralFeedbackFromCriteria,
} from '../utils/feedbackCriteriaHelper';

interface GeneralFeedbackCriteriaSelectorProps {
  onApplyFeedback: (feedbackText: string) => void;
  onToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  currentFeedback: string;
}

export function GeneralFeedbackCriteriaSelector({
  onApplyFeedback,
  onToast,
  currentFeedback,
}: GeneralFeedbackCriteriaSelectorProps) {
  // Default selected criteria: punctual, full homework, hardworking, orderly, active interaction
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'punctual_all',
    'homework_full',
    'hardworking',
    'orderly',
    'active_interaction',
  ]);

  const toggleCriterion = (id: string) => {
    setSelectedIds((prev) => {
      // If clicking opposite pair, handle mutually exclusive or let both be selected
      let next = [...prev];
      if (next.includes(id)) {
        next = next.filter((item) => item !== id);
      } else {
        // Automatically de-select contradictory pair for better UX
        if (id === 'punctual_all') next = next.filter((i) => i !== 'late_some');
        if (id === 'late_some') next = next.filter((i) => i !== 'punctual_all');
        if (id === 'homework_full') next = next.filter((i) => i !== 'homework_missing');
        if (id === 'homework_missing') next = next.filter((i) => i !== 'homework_full');
        if (id === 'active_interaction') next = next.filter((i) => i !== 'quiet_class');
        if (id === 'quiet_class') next = next.filter((i) => i !== 'active_interaction');

        next.push(id);
      }
      return next;
    });
  };

  const handleSelectAllPositive = () => {
    const positiveIds = CLASS_FEEDBACK_CHECKLIST.filter((c) => c.type === 'positive').map((c) => c.id);
    setSelectedIds(positiveIds);
    onToast('Đã tích chọn nhanh các tiêu chí khen ngợi & tích cực', 'info');
  };

  const handleClearAll = () => {
    setSelectedIds([]);
    onToast('Đã bỏ chọn toàn bộ tiêu chí', 'info');
  };

  const handleGenerateAndApply = () => {
    if (selectedIds.length === 0) {
      onToast('Vui lòng tích chọn ít nhất 1 tiêu chí', 'warning');
      return;
    }

    const generated = generateGeneralFeedbackFromCriteria(selectedIds);
    onApplyFeedback(generated);
    onToast('Đã tổng hợp nhận xét ca dạy từ các tiêu chí đã chọn! 🎉', 'success');
  };

  // Group criteria by logical category
  const categories = [
    {
      title: 'Chuyên cần & Nề nếp đầu giờ',
      icon: <Clock className="w-4 h-4 text-blue-600" />,
      items: CLASS_FEEDBACK_CHECKLIST.filter((c) => c.category === 'attendance'),
    },
    {
      title: 'Bài tập về nhà (BTVN)',
      icon: <BookOpen className="w-4 h-4 text-emerald-600" />,
      items: CLASS_FEEDBACK_CHECKLIST.filter((c) => c.category === 'homework'),
    },
    {
      title: 'Tinh thần học tập & Thái độ làm bài',
      icon: <Flame className="w-4 h-4 text-amber-600" />,
      items: CLASS_FEEDBACK_CHECKLIST.filter((c) => c.category === 'focus'),
    },
    {
      title: 'Giữ gìn trật tự & Tập trung nghe giảng',
      icon: <ShieldCheck className="w-4 h-4 text-indigo-600" />,
      items: CLASS_FEEDBACK_CHECKLIST.filter((c) => c.category === 'discipline'),
    },
    {
      title: 'Tương tác & Không khí lớp học',
      icon: <Zap className="w-4 h-4 text-purple-600" />,
      items: CLASS_FEEDBACK_CHECKLIST.filter((c) => c.category === 'interaction'),
    },
    {
      title: 'Kỹ năng tính toán & Trình bày',
      icon: <ThumbsUp className="w-4 h-4 text-cyan-600" />,
      items: CLASS_FEEDBACK_CHECKLIST.filter((c) => c.category === 'learning_skills'),
    },
  ];

  return (
    <div className="bg-gradient-to-br from-blue-50/95 via-indigo-50/70 to-purple-50/70 border-2 border-blue-200/90 rounded-2xl p-4.5 sm:p-5 space-y-4 shadow-sm animate-fadeIn">
      {/* Header & Quick Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-blue-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-2xs">
            <ListChecks className="w-4.5 h-4.5" />
          </div>
          <div>
            <h4 className="text-xs sm:text-sm font-extrabold text-blue-950 flex items-center gap-1.5">
              <span>Tích Chọn Tiêu Chí Để Tạo Nhận Xét Chung Cả Lớp</span>
              <span className="px-2 py-0.5 bg-blue-600 text-white text-[10px] font-black rounded-full shadow-2xs">
                {selectedIds.length}/{CLASS_FEEDBACK_CHECKLIST.length} tiêu chí
              </span>
            </h4>
            <p className="text-[11px] text-blue-800/80 font-medium">
              Tích chọn các đặc điểm buổi học, hệ thống tự động ghép thành văn phong thân thiện, truyền cảm hứng
            </p>
          </div>
        </div>

        {/* Quick select buttons */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={handleSelectAllPositive}
            className="px-2.5 py-1 text-[11px] font-bold text-emerald-800 bg-emerald-100 hover:bg-emerald-200 rounded-lg transition-colors border border-emerald-200"
            title="Tích nhanh các tiêu chí khen ngợi & tích cực"
          >
            ✓ Chọn tất cả khen
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            className="px-2.5 py-1 text-[11px] font-bold text-slate-600 bg-white/80 hover:bg-white rounded-lg transition-colors border border-slate-200"
          >
            Bỏ chọn hết
          </button>
        </div>
      </div>

      {/* Checklist Grouped in Responsive 2-Column Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {categories.map((cat, catIdx) => (
          <div
            key={catIdx}
            className="bg-white/95 rounded-xl p-3.5 border border-slate-200/90 shadow-2xs space-y-2"
          >
            <div className="flex items-center gap-1.5 pb-1 border-b border-slate-100">
              {cat.icon}
              <span className="text-[11px] font-bold text-slate-800 uppercase tracking-wider">
                {cat.title}
              </span>
            </div>

            <div className="space-y-1.5">
              {cat.items.map((criterion) => {
                const isSelected = selectedIds.includes(criterion.id);
                return (
                  <label
                    key={criterion.id}
                    onClick={() => toggleCriterion(criterion.id)}
                    className={`flex items-start gap-2.5 p-2 rounded-xl cursor-pointer transition-all text-xs select-none border ${
                      isSelected
                        ? criterion.type === 'positive'
                          ? 'bg-emerald-50/90 border-emerald-300 text-emerald-950 font-bold shadow-2xs ring-1 ring-emerald-300/40'
                          : 'bg-amber-50/90 border-amber-300 text-amber-950 font-bold shadow-2xs ring-1 ring-amber-300/40'
                        : 'bg-slate-50/60 hover:bg-slate-100/80 border-slate-200/70 text-slate-700 font-medium'
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      {isSelected ? (
                        <CheckSquare
                          className={`w-4 h-4 ${
                            criterion.type === 'positive' ? 'text-emerald-600' : 'text-amber-600'
                          }`}
                        />
                      ) : (
                        <Square className="w-4 h-4 text-slate-300 group-hover:text-slate-400" />
                      )}
                    </div>
                    <span className="leading-snug flex-1">{criterion.label}</span>
                    {criterion.type === 'positive' ? (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-emerald-100 text-emerald-800 font-bold shrink-0">
                        Khen
                      </span>
                    ) : (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold shrink-0">
                        Lưu ý
                      </span>
                    )}
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Action: Big Generate Button */}
      <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white/80 p-3 rounded-xl border border-blue-100">
        <div className="flex items-center gap-2 text-xs text-slate-600">
          <Sparkles className="w-4 h-4 text-amber-500 shrink-0" />
          <span>
            Đã chọn <strong>{selectedIds.length}</strong> tiêu chí. Bấm nút để tạo đoạn văn nhận xét hoàn chỉnh cho cả lớp:
          </span>
        </div>

        <button
          id="btn-generate-feedback-from-criteria"
          type="button"
          onClick={handleGenerateAndApply}
          disabled={selectedIds.length === 0}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-40 disabled:pointer-events-none active:scale-98 rounded-xl shadow-md shadow-blue-600/20 transition-all shrink-0"
        >
          <Wand2 className="w-4 h-4" />
          <span>Tổng Hợp & Điền Nhận Xét Chung</span>
        </button>
      </div>
    </div>
  );
}
