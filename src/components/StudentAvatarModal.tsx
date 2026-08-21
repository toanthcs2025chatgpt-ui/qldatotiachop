import React, { useState, useEffect } from 'react';
import { Camera, Sparkles, Check, Upload, RefreshCw } from 'lucide-react';
import {
  PRESET_AVATARS,
  PresetAvatar,
  StudentAvatarData,
  getSavedStudentAvatars,
  saveStudentAvatar,
  getDefaultAvatarForStudent,
} from '../utils/avatarHelper';

interface StudentAvatarModalProps {
  isOpen: boolean;
  onClose: () => void;
  studentName: string;
  className: string;
  onAvatarUpdated: () => void;
}

export function StudentAvatarModal({
  isOpen,
  onClose,
  studentName,
  className,
  onAvatarUpdated,
}: StudentAvatarModalProps) {
  const [activeGenderTab, setActiveGenderTab] = useState<'all' | 'boy' | 'girl' | 'fun'>('all');
  const [selectedAvatarId, setSelectedAvatarId] = useState<string>('');
  const [customImageData, setCustomImageData] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !studentName) return;

    const savedMap = getSavedStudentAvatars();
    const current = savedMap[studentName.toLowerCase().trim()];

    if (current) {
      if (current.avatarType === 'custom' && current.customUrl) {
        setCustomImageData(current.customUrl);
        setSelectedAvatarId('');
      } else if (current.presetId) {
        setSelectedAvatarId(current.presetId);
        setCustomImageData(null);
      }
    } else {
      // Default based on student name
      const def = getDefaultAvatarForStudent(studentName);
      setSelectedAvatarId(def.id);
      setCustomImageData(null);
    }
  }, [isOpen, studentName]);

  if (!isOpen) return null;

  const filteredPresets = PRESET_AVATARS.filter(
    (a) => activeGenderTab === 'all' || a.gender === activeGenderTab
  );

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setUploadError('Vui lòng chọn tệp hình ảnh (PNG, JPG, WebP, GIF)');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setUploadError('Kích thước ảnh không quá 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      setCustomImageData(result);
      setSelectedAvatarId('');
    };
    reader.onerror = () => {
      setUploadError('Không thể đọc tệp ảnh');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (customImageData) {
      const data: StudentAvatarData = {
        studentName,
        avatarType: 'custom',
        customUrl: customImageData,
      };
      saveStudentAvatar(data);
    } else if (selectedAvatarId) {
      const preset = PRESET_AVATARS.find((a) => a.id === selectedAvatarId);
      const data: StudentAvatarData = {
        studentName,
        avatarType: 'preset',
        presetId: selectedAvatarId,
        gender: preset?.gender || 'boy',
      };
      saveStudentAvatar(data);
    }
    onAvatarUpdated();
    onClose();
  };

  const handleResetToDefault = () => {
    const def = getDefaultAvatarForStudent(studentName);
    setSelectedAvatarId(def.id);
    setCustomImageData(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-5 animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-pink-500 text-white flex items-center justify-center shadow-md shadow-pink-500/20">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 leading-tight">
                Đổi Ảnh Đại Diện Cho Em
              </h3>
              <p className="text-xs font-bold text-blue-600">
                {studentName} • Lớp {className}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center text-sm font-bold transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Current Preview */}
        <div className="flex items-center gap-4 p-4 bg-gradient-to-r from-blue-50/70 via-indigo-50/50 to-purple-50/70 rounded-2xl border border-blue-100">
          <div className="relative">
            {customImageData ? (
              <img
                src={customImageData}
                alt={studentName}
                referrerPolicy="no-referrer"
                className="w-16 h-16 rounded-2xl object-cover border-2 border-white shadow-md"
              />
            ) : (
              (() => {
                const preset = PRESET_AVATARS.find((a) => a.id === selectedAvatarId) || PRESET_AVATARS[0];
                return (
                  <div
                    className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${preset.bgGradient} flex items-center justify-center text-3xl shadow-md border-2 border-white`}
                  >
                    {preset.icon}
                  </div>
                );
              })()
            )}
            <span className="absolute -bottom-1 -right-1 p-1 bg-white rounded-full shadow-xs text-amber-500">
              <Sparkles className="w-3.5 h-3.5" />
            </span>
          </div>
          <div className="flex-1">
            <span className="text-xs font-bold text-slate-800 block">
              {studentName}
            </span>
            <p className="text-[11px] text-slate-500">
              {customImageData
                ? 'Ảnh tự tải lên từ thiết bị'
                : `Ảnh đại diện: ${
                    PRESET_AVATARS.find((a) => a.id === selectedAvatarId)?.name || 'Mặc định'
                  }`}
            </p>
            <div className="mt-1 flex items-center gap-2">
              <label
                htmlFor="avatar-upload-input"
                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 rounded-lg cursor-pointer shadow-2xs transition-all"
              >
                <Upload className="w-3 h-3 text-blue-600" />
                <span>Tự tải ảnh lên</span>
              </label>
              <input
                id="avatar-upload-input"
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />

              <button
                type="button"
                onClick={handleResetToDefault}
                className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 hover:text-slate-900 bg-white/60 hover:bg-white border border-slate-200 rounded-lg transition-all"
                title="Tự động chọn lại theo tên"
              >
                <RefreshCw className="w-3 h-3 text-slate-500" />
                <span>Gợi ý theo tên</span>
              </button>
            </div>
          </div>
        </div>

        {uploadError && (
          <p className="text-xs font-bold text-rose-600 bg-rose-50 p-2.5 rounded-xl border border-rose-200">
            {uploadError}
          </p>
        )}

        {/* Preset Selector */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">
              Hoặc chọn avatar dễ thương & vui nhộn:
            </span>
            {/* Category tabs */}
            <div className="flex items-center bg-slate-100 p-0.5 rounded-xl text-[11px] font-bold">
              <button
                type="button"
                onClick={() => setActiveGenderTab('all')}
                className={`px-2 py-1 rounded-lg transition-all ${
                  activeGenderTab === 'all' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-500'
                }`}
              >
                Tất cả
              </button>
              <button
                type="button"
                onClick={() => setActiveGenderTab('boy')}
                className={`px-2 py-1 rounded-lg transition-all ${
                  activeGenderTab === 'boy' ? 'bg-white text-blue-600 shadow-2xs' : 'text-slate-500'
                }`}
              >
                👦 Bé trai
              </button>
              <button
                type="button"
                onClick={() => setActiveGenderTab('girl')}
                className={`px-2 py-1 rounded-lg transition-all ${
                  activeGenderTab === 'girl' ? 'bg-white text-pink-600 shadow-2xs' : 'text-slate-500'
                }`}
              >
                👧 Bé gái
              </button>
              <button
                type="button"
                onClick={() => setActiveGenderTab('fun')}
                className={`px-2 py-1 rounded-lg transition-all ${
                  activeGenderTab === 'fun' ? 'bg-white text-amber-600 shadow-2xs' : 'text-slate-500'
                }`}
              >
                🐼 Vui nhộn
              </button>
            </div>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2.5 max-h-56 overflow-y-auto p-1.5 bg-slate-50/70 rounded-2xl border border-slate-200/80">
            {filteredPresets.map((preset) => {
              const isSelected = !customImageData && selectedAvatarId === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setSelectedAvatarId(preset.id);
                    setCustomImageData(null);
                  }}
                  className={`group relative flex flex-col items-center p-2 rounded-xl transition-all ${
                    isSelected
                      ? 'bg-white ring-2 ring-blue-500 shadow-md scale-105'
                      : 'bg-white/80 hover:bg-white hover:shadow-xs border border-slate-200/60'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl bg-gradient-to-br ${preset.bgGradient} flex items-center justify-center text-xl shadow-2xs group-hover:scale-105 transition-transform`}
                  >
                    {preset.icon}
                  </div>
                  <span className="text-[10px] font-bold text-slate-700 mt-1.5 truncate max-w-full text-center leading-tight">
                    {preset.name}
                  </span>
                  {isSelected && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-blue-600 text-white flex items-center justify-center text-[9px] shadow-xs">
                      <Check className="w-2.5 h-2.5" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="px-5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-sm shadow-blue-600/20 active:scale-98 transition-all"
          >
            Lưu ảnh đại diện
          </button>
        </div>
      </div>
    </div>
  );
}
