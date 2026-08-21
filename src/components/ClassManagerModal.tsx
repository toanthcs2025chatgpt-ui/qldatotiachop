import React, { useState, useRef, useMemo } from 'react';
import {
  X,
  Plus,
  Trash2,
  Edit3,
  Check,
  Users,
  GraduationCap,
  AlertTriangle,
  FileSpreadsheet,
  Download,
  Upload,
  ArrowDownAZ,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { ClassGroup } from '../types';
import { downloadExcelTemplate, parseExcelFile } from '../utils/excelHelper';
import { sortNamesByVietnameseAlphabet } from '../utils/sortingHelper';

interface ClassManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  classes: ClassGroup[];
  onSaveClasses: (classes: ClassGroup[]) => void;
  onSelectClassToUse: (cls: ClassGroup) => void;
}

export function ClassManagerModal({
  isOpen,
  onClose,
  classes,
  onSaveClasses,
  onSelectClassToUse,
}: ClassManagerModalProps) {
  const [editingClassId, setEditingClassId] = useState<string | null>(null);
  const [classNameInput, setClassNameInput] = useState('');
  const [subjectInput, setSubjectInput] = useState('');
  const [studentsTextInput, setStudentsTextInput] = useState('');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [classToDelete, setClassToDelete] = useState<{ id: string; name: string } | null>(null);
  const [excelError, setExcelError] = useState<string | null>(null);
  const [isParsingExcel, setIsParsingExcel] = useState(false);
  const [classSortMode, setClassSortMode] = useState<'alpha' | 'date' | 'default'>('default');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Sort classes according to selected mode
  const displayedClasses = useMemo(() => {
    const list = [...classes];
    if (classSortMode === 'alpha') {
      return list.sort((a, b) => a.name.localeCompare(b.name, 'vi', { sensitivity: 'base' }));
    }
    if (classSortMode === 'date') {
      return list.sort((a, b) => {
        const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return timeB - timeA; // Mới nhất lên đầu
      });
    }
    return list;
  }, [classes, classSortMode]);

  if (!isOpen) return null;

  const handleStartAddNew = () => {
    setIsAddingNew(true);
    setEditingClassId(null);
    setClassNameInput('');
    setSubjectInput('');
    setStudentsTextInput('');
    setExcelError(null);
  };

  const handleStartEdit = (cls: ClassGroup) => {
    setIsAddingNew(false);
    setEditingClassId(cls.id);
    setClassNameInput(cls.name);
    setSubjectInput(cls.subject || '');
    setStudentsTextInput(cls.studentNames.join('\n'));
    setExcelError(null);
  };

  const handleSortStudentsInFormAlpha = () => {
    const names = studentsTextInput
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);
    const sorted = sortNamesByVietnameseAlphabet(names);
    setStudentsTextInput(sorted.join('\n'));
  };

  const handleSaveCurrent = () => {
    if (!classNameInput.trim()) return;

    const names = studentsTextInput
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (editingClassId) {
      // Update existing
      const updated = classes.map((c) => {
        if (c.id === editingClassId) {
          return {
            ...c,
            name: classNameInput.trim(),
            subject: subjectInput.trim() || undefined,
            studentNames: names,
            updatedAt: new Date().toISOString(),
          };
        }
        return c;
      });
      onSaveClasses(updated);
      setEditingClassId(null);
    } else {
      // Create new
      const newClass: ClassGroup = {
        id: `class-${Date.now()}`,
        name: classNameInput.trim(),
        subject: subjectInput.trim() || undefined,
        studentNames: names,
        createdAt: new Date().toISOString(),
      };
      onSaveClasses([...classes, newClass]);
      setIsAddingNew(false);
    }

    setClassNameInput('');
    setSubjectInput('');
    setStudentsTextInput('');
  };

  const confirmDeleteClass = () => {
    if (!classToDelete) return;
    const updated = classes.filter((c) => c.id !== classToDelete.id);
    onSaveClasses(updated);
    if (editingClassId === classToDelete.id) {
      setEditingClassId(null);
    }
    setClassToDelete(null);
  };

  const handleDownloadTemplate = () => {
    downloadExcelTemplate('Mau_Danh_Sach_Lop_Khai_Bao.xlsx');
  };

  const handleImportExcelForClass = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    setIsParsingExcel(true);
    setExcelError(null);

    try {
      const result = await parseExcelFile(file);
      if (result.errors.length > 0) {
        setExcelError(result.errors.join('. '));
      } else if (result.names.length === 0) {
        setExcelError('Không tìm thấy danh sách tên học sinh trong file Excel.');
      } else {
        const existingNames = studentsTextInput
          .split('\n')
          .map((s) => s.trim())
          .filter((s) => s.length > 0);

        const merged = Array.from(new Set([...existingNames, ...result.names]));
        setStudentsTextInput(merged.join('\n'));
      }
    } catch (err: any) {
      setExcelError('Lỗi đọc file: ' + (err?.message || 'Vui lòng kiểm tra định dạng file'));
    } finally {
      setIsParsingExcel(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Sort student names directly within a class
  const handleSortClassStudentsAlpha = (cls: ClassGroup) => {
    const sortedNames = sortNamesByVietnameseAlphabet(cls.studentNames);
    const updated = classes.map((c) => {
      if (c.id === cls.id) {
        return {
          ...c,
          studentNames: sortedNames,
          updatedAt: new Date().toISOString(),
        };
      }
      return c;
    });
    onSaveClasses(updated);
  };

  return (
    <div
      id="modal-class-manager"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-50 text-blue-700 border border-blue-200/60 rounded-xl flex items-center justify-center shadow-2xs">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg tracking-tight">Quản Lý Danh Sách Lớp Học</h3>
              <p className="text-xs text-slate-500 font-medium">
                Thêm, sửa, xóa, sắp xếp lớp học và nạp nhanh học sinh từ Excel
              </p>
            </div>
          </div>
          <button
            id="btn-close-class-manager"
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Add / Edit Form */}
          {(isAddingNew || editingClassId) && (
            <div className="p-4.5 bg-blue-50/70 border border-blue-200/80 rounded-xl space-y-3.5 animate-fadeIn shadow-2xs">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-blue-900 text-sm flex items-center gap-2">
                  <span>{isAddingNew ? 'Thêm Lớp Học Mới' : 'Chỉnh Sửa Lớp Học'}</span>
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingNew(false);
                    setEditingClassId(null);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Hủy
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Tên lớp học <span className="text-rose-500">*</span>
                  </label>
                  <input
                    id="input-class-name-modal"
                    type="text"
                    value={classNameInput}
                    onChange={(e) => setClassNameInput(e.target.value)}
                    placeholder="VD: Lớp Toán 9A, Luyện thi vào 10..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 hover:border-slate-400 rounded-xl focus:border-blue-500 focus:outline-none transition-all font-medium text-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Môn học (tùy chọn)
                  </label>
                  <input
                    id="input-class-subject-modal"
                    type="text"
                    value={subjectInput}
                    onChange={(e) => setSubjectInput(e.target.value)}
                    placeholder="VD: Toán, Tiếng Anh, Vật Lý..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 hover:border-slate-400 rounded-xl focus:border-blue-500 focus:outline-none transition-all font-medium text-slate-800"
                  />
                </div>
              </div>

              {/* Excel upload tools bar for class */}
              <div className="p-3 bg-white/90 border border-blue-200/80 rounded-xl space-y-2">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                    <span>Nạp học sinh từ file Excel (.xlsx):</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      id="btn-download-tpl-in-class"
                      type="button"
                      onClick={handleDownloadTemplate}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                    >
                      <Download className="w-3 h-3" />
                      <span>Tải file Excel mẫu</span>
                    </button>

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".xlsx,.xls"
                      onChange={handleImportExcelForClass}
                      className="hidden"
                    />
                    <button
                      id="btn-import-excel-in-class"
                      type="button"
                      disabled={isParsingExcel}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1 px-3 py-1 text-[11px] font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 rounded-lg shadow-2xs transition-all"
                    >
                      <Upload className="w-3 h-3" />
                      <span>{isParsingExcel ? 'Đang nạp...' : 'Tải lên Excel'}</span>
                    </button>
                  </div>
                </div>

                {excelError && (
                  <div className="p-2 bg-rose-50 border border-rose-200 rounded-lg text-xs text-rose-700 font-medium">
                    {excelError}
                  </div>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                    Danh sách học sinh (mỗi dòng một tên)
                  </label>
                  <button
                    type="button"
                    onClick={handleSortStudentsInFormAlpha}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-white hover:bg-blue-50 px-2 py-0.5 rounded-md border border-blue-200 shadow-2xs transition-colors"
                    title="Sắp xếp danh sách học sinh theo thứ tự bảng chữ cái ABC của tên"
                  >
                    <ArrowDownAZ className="w-3.5 h-3.5" />
                    <span>Sắp xếp A-Z theo tên</span>
                  </button>
                </div>
                <textarea
                  id="textarea-students-modal"
                  rows={5}
                  value={studentsTextInput}
                  onChange={(e) => setStudentsTextInput(e.target.value)}
                  placeholder="Nguyễn Văn An&#10;Trần Thị Bình&#10;Lê Hoàng Cường..."
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 hover:border-slate-400 rounded-xl focus:border-blue-500 focus:outline-none transition-all font-mono leading-relaxed"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingNew(false);
                    setEditingClassId(null);
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl transition-colors shadow-2xs"
                >
                  Hủy bỏ
                </button>
                <button
                  id="btn-save-class-form"
                  type="button"
                  onClick={handleSaveCurrent}
                  disabled={!classNameInput.trim()}
                  className="inline-flex items-center gap-1.5 px-4.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 active:scale-98 rounded-xl shadow-2xs transition-all"
                >
                  <Check className="w-3.5 h-3.5" />
                  Lưu thông tin lớp
                </button>
              </div>
            </div>
          )}

          {/* Action button & Sorting Bar */}
          {!isAddingNew && !editingClassId && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-1 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                  Danh sách lớp ({classes.length})
                </span>

                {/* Sắp xếp danh sách lớp */}
                <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
                  <button
                    type="button"
                    onClick={() => setClassSortMode('alpha')}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold transition-all ${
                      classSortMode === 'alpha'
                        ? 'bg-white text-blue-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Sắp xếp lớp theo thứ tự chữ cái A-Z"
                  >
                    <ArrowDownAZ className="w-3 h-3" />
                    <span>Lớp A-Z</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setClassSortMode('date')}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold transition-all ${
                      classSortMode === 'date'
                        ? 'bg-white text-blue-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Sắp xếp lớp theo ngày tạo mới nhất"
                  >
                    <Calendar className="w-3 h-3" />
                    <span>Ngày tạo</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  id="btn-download-template-main"
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 rounded-xl transition-all shadow-2xs"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Tải Excel mẫu</span>
                </button>
                <button
                  id="btn-add-new-class-trigger"
                  type="button"
                  onClick={handleStartAddNew}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-98 rounded-xl shadow-2xs transition-all"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Thêm lớp học mới
                </button>
              </div>
            </div>
          )}

          {/* Class List */}
          <div className="space-y-3">
            {displayedClasses.length === 0 ? (
              <div className="text-center py-10 px-4 border-2 border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                <p className="text-sm font-bold text-slate-700">Chưa có lớp học nào trong danh sách</p>
                <p className="text-xs text-slate-500 mt-1">
                  Bấm nút <span className="font-semibold text-blue-600">"Thêm lớp học mới"</span> ở góc trên để tạo lớp đầu tiên.
                </p>
              </div>
            ) : (
              displayedClasses.map((cls) => (
                <div
                  key={cls.id}
                  className="p-4 border border-slate-200/90 rounded-xl bg-white hover:border-slate-300 hover:shadow-2xs transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-slate-900 text-base">{cls.name}</h4>
                      {cls.subject && (
                        <span className="text-[11px] font-bold px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200/60 rounded-md">
                          {cls.subject}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium flex-wrap">
                      <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span>{cls.studentNames.length} học sinh</span>
                      {cls.studentNames.length > 0 && (
                        <span className="text-slate-400">
                          ({cls.studentNames.slice(0, 3).join(', ')}
                          {cls.studentNames.length > 3 ? '...' : ''})
                        </span>
                      )}
                    </div>
                    {cls.createdAt && (
                      <div className="text-[10px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        <span>Tạo ngày: {new Date(cls.createdAt).toLocaleDateString('vi-VN')}</span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                    <button
                      type="button"
                      onClick={() => handleSortClassStudentsAlpha(cls)}
                      className="px-2.5 py-1.5 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 border border-slate-200 rounded-lg transition-colors inline-flex items-center gap-1"
                      title="Sắp xếp danh sách học sinh của lớp này theo tên A-Z"
                    >
                      <ArrowDownAZ className="w-3.5 h-3.5 text-blue-600" />
                      <span className="hidden sm:inline">Xếp HS A-Z</span>
                    </button>
                    <button
                      id={`btn-use-class-${cls.id}`}
                      type="button"
                      onClick={() => {
                        onSelectClassToUse(cls);
                        onClose();
                      }}
                      className="px-3 py-1.5 text-xs font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200/60 rounded-lg transition-colors"
                      title="Nạp học sinh của lớp này vào buổi dạy hiện tại"
                    >
                      Chọn vào buổi dạy
                    </button>
                    <button
                      id={`btn-edit-class-${cls.id}`}
                      type="button"
                      onClick={() => handleStartEdit(cls)}
                      className="p-2 text-slate-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg border border-slate-200 hover:border-blue-200 transition-colors"
                      title="Chỉnh sửa thông tin lớp hoặc danh sách học sinh"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      id={`btn-delete-class-${cls.id}`}
                      type="button"
                      onClick={() => setClassToDelete({ id: cls.id, name: cls.name })}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg border border-slate-200 hover:border-rose-200 transition-colors"
                      title="Xóa lớp học này"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50/80 flex justify-end">
          <button
            id="btn-close-class-manager-footer"
            type="button"
            onClick={onClose}
            className="px-5 py-2 text-xs font-bold text-slate-700 bg-slate-200 hover:bg-slate-300 rounded-xl transition-colors"
          >
            Đóng cửa sổ
          </button>
        </div>
      </div>

      {/* Delete confirmation modal */}
      {classToDelete && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-5 border border-slate-200 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-50 text-rose-600 border border-rose-200 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-slate-900 text-base">Xóa Lớp Học</h4>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Bạn có chắc chắn muốn xóa lớp <strong className="text-slate-900">"{classToDelete.name}"</strong>? Hành động này không thể hoàn tác.
              </p>
            </div>
            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setClassToDelete(null)}
                className="flex-1 px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={confirmDeleteClass}
                className="flex-1 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-2xs"
              >
                Xóa ngay
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
