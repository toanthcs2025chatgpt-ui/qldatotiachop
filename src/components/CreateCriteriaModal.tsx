import React, { useState } from 'react';
import {
  PlusCircle,
  MinusCircle,
  X,
  Sparkles,
  Presentation,
  Flame,
  MessagesSquare,
  Lightbulb,
  Award,
  Heart,
  Star,
  Zap,
  Bookmark,
  Target,
  AlarmClockOff,
  FileX,
  VolumeX,
  EyeOff,
  PenTool,
  Calculator,
  ShieldAlert,
  AlertTriangle,
  HelpCircle,
} from 'lucide-react';
import { addCustomCriterion } from '../utils/pointCriteria';

interface CreateCriteriaModalProps {
  isOpen: boolean;
  type: 'positive' | 'negative';
  onClose: () => void;
  onSuccess: (newCriteriaName: string, points: number) => void;
  onToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
}

const POSITIVE_ICONS = [
  { name: 'Sparkles', icon: <Sparkles className="w-4 h-4" /> },
  { name: 'Star', icon: <Star className="w-4 h-4" /> },
  { name: 'Award', icon: <Award className="w-4 h-4" /> },
  { name: 'Flame', icon: <Flame className="w-4 h-4" /> },
  { name: 'Lightbulb', icon: <Lightbulb className="w-4 h-4" /> },
  { name: 'Presentation', icon: <Presentation className="w-4 h-4" /> },
  { name: 'MessagesSquare', icon: <MessagesSquare className="w-4 h-4" /> },
  { name: 'Heart', icon: <Heart className="w-4 h-4" /> },
  { name: 'Zap', icon: <Zap className="w-4 h-4" /> },
  { name: 'Target', icon: <Target className="w-4 h-4" /> },
];

const NEGATIVE_ICONS = [
  { name: 'AlarmClockOff', icon: <AlarmClockOff className="w-4 h-4" /> },
  { name: 'FileX', icon: <FileX className="w-4 h-4" /> },
  { name: 'VolumeX', icon: <VolumeX className="w-4 h-4" /> },
  { name: 'EyeOff', icon: <EyeOff className="w-4 h-4" /> },
  { name: 'PenTool', icon: <PenTool className="w-4 h-4" /> },
  { name: 'Calculator', icon: <Calculator className="w-4 h-4" /> },
  { name: 'ShieldAlert', icon: <ShieldAlert className="w-4 h-4" /> },
  { name: 'AlertTriangle', icon: <AlertTriangle className="w-4 h-4" /> },
];

export function CreateCriteriaModal({
  isOpen,
  type,
  onClose,
  onSuccess,
  onToast,
}: CreateCriteriaModalProps) {
  const [name, setName] = useState('');
  const [points, setPoints] = useState<number>(type === 'positive' ? 10 : -5);
  const [selectedIcon, setSelectedIcon] = useState<string>(
    type === 'positive' ? 'Sparkles' : 'VolumeX'
  );

  if (!isOpen) return null;

  const isPositive = type === 'positive';
  const iconsList = isPositive ? POSITIVE_ICONS : NEGATIVE_ICONS;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      onToast('Vui lòng nhập tên tiêu chí', 'warning');
      return;
    }

    const finalPoints = typeof points === 'number' && !isNaN(points)
      ? points
      : isPositive ? 10 : -5;

    addCustomCriterion(cleanName, type, finalPoints, selectedIcon);
    onSuccess(cleanName, finalPoints);
    setName('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div
        className="bg-white w-full max-w-md rounded-2xl shadow-xl border border-slate-200 overflow-hidden animate-scaleUp"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className={`p-4 border-b flex items-center justify-between ${
            isPositive
              ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200'
              : 'bg-gradient-to-r from-rose-50 to-pink-50 border-rose-200'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-xs ${
                isPositive ? 'bg-emerald-600' : 'bg-rose-600'
              }`}
            >
              {isPositive ? <PlusCircle className="w-5 h-5" /> : <MinusCircle className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-extrabold text-slate-900">
                {isPositive ? 'Tạo Thêm Tiêu Chí Tích Cực' : 'Tạo Thêm Tiêu Chí Nhắc Nhở'}
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                {isPositive ? 'Cộng điểm thi đua khen thưởng' : 'Trừ điểm nề nếp nhắc nhở'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white/80 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Criterion Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">
              Tên tiêu chí <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              autoFocus
              placeholder={
                isPositive
                  ? 'VD: Hỗ trợ giảng giải cho bạn, Làm thêm bài nâng cao...'
                  : 'VD: Quên mang sách vở, Đi lại tự do trong lớp...'
              }
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-none transition-all"
            />
          </div>

          {/* Points value */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700 flex items-center justify-between">
              <span>Số điểm áp dụng cho mỗi lần</span>
              <span className="text-[11px] text-slate-400 font-normal">
                {isPositive ? 'Thường là +10 điểm' : 'Thường là -5 điểm'}
              </span>
            </label>
            <div className="flex items-center gap-2">
              <input
                type="number"
                value={points}
                onChange={(e) => setPoints(parseInt(e.target.value) || 0)}
                className={`w-28 px-3 py-2 text-xs font-mono font-bold rounded-xl border text-center focus:outline-none ${
                  isPositive
                    ? 'bg-emerald-50 border-emerald-300 text-emerald-900 focus:bg-white focus:border-emerald-500'
                    : 'bg-rose-50 border-rose-300 text-rose-900 focus:bg-white focus:border-rose-500'
                }`}
              />
              <span className="text-xs font-bold text-slate-600">điểm / lần tích</span>
              {/* Quick point chips */}
              <div className="flex items-center gap-1 ml-auto">
                {isPositive ? (
                  <>
                    <button
                      type="button"
                      onClick={() => setPoints(5)}
                      className={`px-2 py-1 text-[10px] font-bold rounded-lg border transition-all ${
                        points === 5 ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      +5đ
                    </button>
                    <button
                      type="button"
                      onClick={() => setPoints(10)}
                      className={`px-2 py-1 text-[10px] font-bold rounded-lg border transition-all ${
                        points === 10 ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      +10đ
                    </button>
                    <button
                      type="button"
                      onClick={() => setPoints(20)}
                      className={`px-2 py-1 text-[10px] font-bold rounded-lg border transition-all ${
                        points === 20 ? 'bg-emerald-600 text-white border-emerald-600' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      +20đ
                    </button>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => setPoints(-2)}
                      className={`px-2 py-1 text-[10px] font-bold rounded-lg border transition-all ${
                        points === -2 ? 'bg-rose-600 text-white border-rose-600' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      -2đ
                    </button>
                    <button
                      type="button"
                      onClick={() => setPoints(-5)}
                      className={`px-2 py-1 text-[10px] font-bold rounded-lg border transition-all ${
                        points === -5 ? 'bg-rose-600 text-white border-rose-600' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      -5đ
                    </button>
                    <button
                      type="button"
                      onClick={() => setPoints(-10)}
                      className={`px-2 py-1 text-[10px] font-bold rounded-lg border transition-all ${
                        points === -10 ? 'bg-rose-600 text-white border-rose-600' : 'bg-slate-50 text-slate-600 border-slate-200'
                      }`}
                    >
                      -10đ
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Select Icon */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-slate-700">Biểu tượng / Icon đại diện</label>
            <div className="grid grid-cols-5 gap-2 p-2 bg-slate-50 border border-slate-200 rounded-xl">
              {iconsList.map((item) => {
                const isSelected = selectedIcon === item.name;
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() => setSelectedIcon(item.name)}
                    className={`flex items-center justify-center p-2 rounded-lg border transition-all ${
                      isSelected
                        ? isPositive
                          ? 'bg-emerald-100 border-emerald-400 text-emerald-800 shadow-2xs scale-105'
                          : 'bg-rose-100 border-rose-400 text-rose-800 shadow-2xs scale-105'
                        : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                    }`}
                  >
                    {item.icon}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Action buttons */}
          <div className="pt-2 flex items-center justify-end gap-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className={`px-4 py-2 text-xs font-extrabold text-white rounded-xl shadow-xs transition-all active:scale-98 ${
                isPositive
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              Tạo Tiêu Chí Ngay
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
