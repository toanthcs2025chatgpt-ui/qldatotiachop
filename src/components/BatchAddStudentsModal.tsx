import React, { useState, useRef } from 'react';
import {
  X,
  UserPlus,
  FileSpreadsheet,
  Download,
  Upload,
  FileText,
  AlertCircle,
  CheckCircle2,
  ListPlus,
  ArrowDownAZ,
} from 'lucide-react';
import { downloadExcelTemplate, parseExcelFile } from '../utils/excelHelper';
import { sortNamesByVietnameseAlphabet } from '../utils/sortingHelper';
import { StudentEvaluation } from '../types';

interface BatchAddStudentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAddStudents: (names: string[]) => void;
  onAddFullStudents?: (students: StudentEvaluation[]) => void;
}

export function BatchAddStudentsModal({
  isOpen,
  onClose,
  onAddStudents,
  onAddFullStudents,
}: BatchAddStudentsModalProps) {
  const [activeTab, setActiveTab] = useState<'excel' | 'paste'>('excel');
  const [text, setText] = useState('');
  const [isLoadingFile, setIsLoadingFile] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<{
    students: Partial<StudentEvaluation>[];
    names: string[];
    fileName: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleDownloadTemplate = () => {
    try {
      downloadExcelTemplate('Mau_Danh_Sach_Lop_Khai_Bao.xlsx');
    } catch (err: any) {
      setErrorMessage('Không thể tải file mẫu: ' + (err?.message || 'Lỗi không xác định'));
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    setIsLoadingFile(true);
    setErrorMessage(null);

    try {
      const result = await parseExcelFile(file);
      if (result.errors.length > 0) {
        setErrorMessage(result.errors.join('. '));
        setParsedPreview(null);
      } else if (result.names.length === 0) {
        setErrorMessage('Không tìm thấy danh sách học sinh nào trong file.');
        setParsedPreview(null);
      } else {
        setParsedPreview({
          students: result.students,
          names: result.names,
          fileName: file.name,
        });
      }
    } catch (err: any) {
      setErrorMessage('Lỗi đọc file Excel: ' + (err?.message || 'Vui lòng kiểm tra lại định dạng file .xlsx/.xls'));
      setParsedPreview(null);
    } finally {
      setIsLoadingFile(false);
      // Reset input value so same file can be chosen again if needed
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleConfirmExcel = () => {
    if (!parsedPreview || parsedPreview.names.length === 0) return;

    if (onAddFullStudents && parsedPreview.students.length > 0) {
      const fullStudents: StudentEvaluation[] = parsedPreview.students.map((s, idx) => ({
        id: s.id || `student-${Date.now()}-${idx}`,
        name: s.name || `Học sinh ${idx + 1}`,
        attended: s.attended !== undefined ? s.attended : true,
        homeworkCompleted: s.homeworkCompleted !== undefined ? s.homeworkCompleted : true,
        focused: s.focused !== undefined ? s.focused : true,
        selfDisciplined: s.selfDisciplined !== undefined ? s.selfDisciplined : true,
        activelyParticipating: s.activelyParticipating !== undefined ? s.activelyParticipating : false,
        goodProgress: s.goodProgress !== undefined ? s.goodProgress : false,
        distracted: s.distracted !== undefined ? s.distracted : false,
        needsSupport: s.needsSupport !== undefined ? s.needsSupport : false,
        note: s.note || '',
      }));
      onAddFullStudents(fullStudents);
    } else {
      onAddStudents(parsedPreview.names);
    }

    setParsedPreview(null);
    onClose();
  };

  const handleConfirmPaste = () => {
    const names = text
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    if (names.length > 0) {
      onAddStudents(names);
      setText('');
      onClose();
    }
  };

  return (
    <div
      id="modal-batch-add-students"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-700 border border-emerald-200/60 rounded-xl flex items-center justify-center shadow-2xs">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base tracking-tight">
                Nhập Danh Sách Học Sinh
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Tải file Excel mẫu, upload danh sách hoặc dán trực tiếp
              </p>
            </div>
          </div>
          <button
            id="btn-close-batch-modal"
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-100 bg-slate-50/50 px-6 pt-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('excel')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'excel'
                ? 'border-emerald-600 text-emerald-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Tải / Nhập từ Excel (.xlsx)</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('paste')}
            className={`pb-2.5 px-3 text-xs font-bold border-b-2 flex items-center gap-2 transition-all ${
              activeTab === 'paste'
                ? 'border-blue-600 text-blue-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <ListPlus className="w-4 h-4" />
            <span>Dán danh sách văn bản</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl flex items-start gap-2.5 text-xs text-rose-800 animate-fadeIn">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {activeTab === 'excel' ? (
            <div className="space-y-4">
              {/* Step 1: Download Template */}
              <div className="p-4 bg-emerald-50/70 border border-emerald-200/80 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h4 className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                    <span>1. File Excel mẫu chuẩn</span>
                  </h4>
                  <p className="text-[11px] text-emerald-800/90 mt-0.5">
                    Bao gồm các cột tiêu chí: Họ tên, Chuyên cần, BTVN, Tập trung, Tự giác, Nhận xét...
                  </p>
                </div>
                <button
                  id="btn-download-excel-template"
                  type="button"
                  onClick={handleDownloadTemplate}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-98 rounded-xl shadow-2xs transition-all shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>Tải File Mẫu</span>
                </button>
              </div>

              {/* Step 2: Upload Excel File */}
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="input-excel-file-upload"
                />

                <label
                  htmlFor="input-excel-file-upload"
                  className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 hover:border-emerald-500 bg-slate-50/60 hover:bg-emerald-50/30 rounded-2xl cursor-pointer transition-all text-center group"
                >
                  <div className="w-12 h-12 bg-white rounded-full shadow-2xs border border-slate-200/80 flex items-center justify-center text-slate-500 group-hover:text-emerald-600 group-hover:scale-110 transition-all mb-2">
                    <Upload className="w-6 h-6" />
                  </div>
                  <span className="text-xs font-bold text-slate-800 group-hover:text-emerald-900">
                    {isLoadingFile ? 'Đang đọc dữ liệu...' : 'Bấm để chọn hoặc kéo thả file Excel vào đây'}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-1">
                    Hỗ trợ định dạng .xlsx, .xls hoặc .csv
                  </span>
                </label>
              </div>

              {/* Preview parsed result */}
              {parsedPreview && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-2 animate-fadeIn">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-800 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span>Đã tìm thấy: <strong className="text-emerald-700">{parsedPreview.names.length}</strong> học sinh</span>
                    </span>
                    <span className="text-[11px] text-slate-500 truncate max-w-[160px]">
                      {parsedPreview.fileName}
                    </span>
                  </div>

                  <div className="max-h-28 overflow-y-auto p-2 bg-white rounded-lg border border-slate-200 text-xs text-slate-700 space-y-1">
                    {parsedPreview.names.map((name, i) => (
                      <div key={i} className="flex items-center gap-2">
                        <span className="text-slate-400 font-mono text-[10px] w-5 text-right">{i + 1}.</span>
                        <span className="font-medium text-slate-800">{name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <label className="block text-[11px] font-bold text-slate-700 uppercase tracking-wider">
                  Dán danh sách học sinh (Mỗi bạn một dòng):
                </label>
                <button
                  type="button"
                  onClick={() => {
                    const lines = text
                      .split('\n')
                      .map((s) => s.trim())
                      .filter((s) => s.length > 0);
                    if (lines.length > 1) {
                      const sorted = sortNamesByVietnameseAlphabet(lines);
                      setText(sorted.join('\n'));
                    }
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 px-2.5 py-1 rounded-lg border border-blue-200 shadow-2xs transition-colors"
                  title="Sắp xếp danh sách tên theo thứ tự bảng chữ cái A-Z (theo Tên chính)"
                >
                  <ArrowDownAZ className="w-3.5 h-3.5" />
                  <span>Sắp xếp A-Z theo tên</span>
                </button>
              </div>
              <textarea
                id="textarea-batch-names"
                rows={6}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Nguyễn Văn An&#10;Trần Thị Bích&#10;Lê Hoàng Long&#10;Phạm Minh Đức..."
                className="w-full p-3.5 text-sm bg-slate-50/70 border border-slate-200 hover:border-slate-300 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-none transition-all resize-none font-sans font-medium text-slate-900 leading-relaxed"
              />
              <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                <FileText className="w-3.5 h-3.5 text-slate-400" />
                <span>Tự động loại bỏ dòng trống và khoảng trắng thừa</span>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200 bg-slate-100 rounded-xl transition-colors"
          >
            Hủy
          </button>

          {activeTab === 'excel' ? (
            <button
              id="btn-confirm-excel-students"
              type="button"
              onClick={handleConfirmExcel}
              disabled={!parsedPreview || parsedPreview.names.length === 0}
              className="inline-flex items-center gap-1.5 px-4.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:pointer-events-none active:scale-98 rounded-xl shadow-2xs transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>Thêm {parsedPreview ? `${parsedPreview.names.length} học sinh` : ''} vào buổi học</span>
            </button>
          ) : (
            <button
              id="btn-confirm-batch-students"
              type="button"
              onClick={handleConfirmPaste}
              disabled={!text.trim()}
              className="inline-flex items-center gap-1.5 px-4.5 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-40 disabled:pointer-events-none active:scale-98 rounded-xl shadow-2xs transition-all"
            >
              <UserPlus className="w-4 h-4" />
              <span>Thêm vào buổi học</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
