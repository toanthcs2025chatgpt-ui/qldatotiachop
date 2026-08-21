import { useState, useEffect } from 'react';
import {
  Cloud,
  CloudUpload,
  CloudDownload,
  FolderOpen,
  Trash2,
  ExternalLink,
  RefreshCw,
  LogOut,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Database,
  X,
  Lock,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { googleSignIn, logout, getAccessToken } from '../services/googleAuth';
import {
  backupAllDataToDrive,
  listAppFilesFromDrive,
  downloadFileContentFromDrive,
  deleteFileFromDrive,
  DriveFileItem,
} from '../services/googleDrive';
import { ClassGroup, LessonSession } from '../types';
import { getSavedExamScores, saveExamScores } from '../utils/examScoreStorage';

interface GoogleDriveModalProps {
  isOpen: boolean;
  onClose: () => void;
  classes: ClassGroup[];
  sessions: LessonSession[];
  onRestoreData: (classes: ClassGroup[], sessions: LessonSession[]) => void;
  currentUser: User | null;
  onAuthChange: (user: User | null) => void;
  onToast: (
    message: string,
    type?: 'success' | 'info' | 'warning' | 'error',
    description?: string
  ) => void;
}

export function GoogleDriveModal({
  isOpen,
  onClose,
  classes,
  sessions,
  onRestoreData,
  currentUser,
  onAuthChange,
  onToast,
}: GoogleDriveModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [files, setFiles] = useState<DriveFileItem[]>([]);
  const [hasToken, setHasToken] = useState(false);

  // Confirmation state for deleting or restoring
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    title: string;
    description: string;
    actionType: 'delete' | 'restore';
    targetFileId?: string;
    targetFileName?: string;
  }>({
    isOpen: false,
    title: '',
    description: '',
    actionType: 'delete',
  });

  useEffect(() => {
    if (isOpen) {
      checkAuthAndLoad();
    }
  }, [isOpen, currentUser]);

  const checkAuthAndLoad = async () => {
    const token = await getAccessToken();
    if (token && currentUser) {
      setHasToken(true);
      fetchFiles();
    } else {
      setHasToken(false);
    }
  };

  const handleSignIn = async () => {
    setIsLoggingIn(true);
    try {
      const res = await googleSignIn();
      if (res) {
        onAuthChange(res.user);
        setHasToken(true);
        onToast('Đăng nhập Google thành công!', 'success', `Đã liên kết với ${res.user.email}`);
        await fetchFiles();
      }
    } catch (err: any) {
      onToast(
        'Đăng nhập Google không thành công',
        'error',
        err?.message || 'Vui lòng cấp quyền truy cập Google Drive'
      );
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await logout();
      onAuthChange(null);
      setHasToken(false);
      setFiles([]);
      onToast('Đã đăng xuất tài khoản Google', 'info');
    } catch (err: any) {
      onToast('Lỗi khi đăng xuất', 'error', err?.message);
    }
  };

  const fetchFiles = async () => {
    setIsLoading(true);
    try {
      const fileList = await listAppFilesFromDrive();
      setFiles(fileList);
    } catch (err: any) {
      console.error(err);
      onToast('Không thể tải file từ Drive', 'error', err?.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleBackupNow = async () => {
    setIsLoading(true);
    try {
      const file = await backupAllDataToDrive(classes, sessions);
      onToast(
        'Sao lưu lên Google Drive thành công!',
        'success',
        `File: ${file.name} đã được lưu an toàn trong thư mục "Sổ Nhận Xét Buổi Dạy"`
      );
      await fetchFiles();
    } catch (err: any) {
      onToast('Lỗi khi sao lưu', 'error', err?.message);
    } finally {
      setIsLoading(false);
    }
  };

  const requestRestoreConfirmation = (file: DriveFileItem) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Xác nhận khôi phục dữ liệu từ Google Drive?',
      description: `Bạn sắp khôi phục từ bản sao lưu "${file.name}". Việc này sẽ thay thế danh sách lớp và các buổi dạy hiện tại bằng dữ liệu từ bản sao lưu này.`,
      actionType: 'restore',
      targetFileId: file.id,
      targetFileName: file.name,
    });
  };

  const requestDeleteConfirmation = (file: DriveFileItem) => {
    setConfirmDialog({
      isOpen: true,
      title: 'Xác nhận xóa file trên Google Drive?',
      description: `Bạn có chắc chắn muốn xóa vĩnh viễn file "${file.name}" khỏi thư mục Google Drive của bạn không? Hành động này không thể hoàn tác.`,
      actionType: 'delete',
      targetFileId: file.id,
      targetFileName: file.name,
    });
  };

  const handleExecuteConfirmedAction = async () => {
    if (!confirmDialog.targetFileId) return;
    const fileId = confirmDialog.targetFileId;
    const action = confirmDialog.actionType;

    // Close dialog
    setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
    setIsLoading(true);

    try {
      if (action === 'delete') {
        await deleteFileFromDrive(fileId);
        onToast('Đã xóa file khỏi Google Drive', 'info');
        await fetchFiles();
      } else if (action === 'restore') {
        const rawContent = await downloadFileContentFromDrive(fileId);
        const parsed = JSON.parse(rawContent);
        if (parsed.dataType === 'CLASS_EXAM_SCORES' && Array.isArray(parsed.records)) {
          // Restore / merge exam scores
          const currentScores = getSavedExamScores();
          const targetClass = (parsed.className || '').toLowerCase().trim();
          // Filter out existing records for this class and merge new ones
          const otherScores = currentScores.filter(
            (s) => (s.className || '').toLowerCase().trim() !== targetClass
          );
          const combined = [...otherScores, ...parsed.records];
          saveExamScores(combined);
          onToast(
            'Khôi phục điểm thi thành công!',
            'success',
            `Đã nạp ${parsed.records.length} bản ghi điểm thi cho lớp "${parsed.className}".`
          );
          onClose();
        } else if (parsed.classes && parsed.sessions) {
          onRestoreData(parsed.classes, parsed.sessions);
          onToast(
            'Khôi phục thành công!',
            'success',
            `Đã khôi phục ${parsed.classes.length} lớp học và ${parsed.sessions.length} buổi dạy từ Drive.`
          );
          onClose();
        } else {
          throw new Error('File không đúng định dạng sao lưu của ứng dụng');
        }
      }
    } catch (err: any) {
      onToast('Thao tác không thành công', 'error', err?.message);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div
      id="modal-google-drive"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 text-emerald-700 border border-emerald-200/60 rounded-xl flex items-center justify-center shadow-2xs">
              <Cloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg tracking-tight flex items-center gap-2">
                <span>Đồng Bộ Google Drive</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
                  Chính Thức
                </span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Tự động lưu trữ báo cáo, sao lưu lớp học & khôi phục dữ liệu an toàn trên Drive
              </p>
            </div>
          </div>
          <button
            id="btn-close-drive-modal"
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* Auth Card */}
          <div className="p-4.5 rounded-2xl border border-slate-200 bg-slate-50/70">
            {currentUser && hasToken ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  {currentUser.photoURL ? (
                    <img
                      src={currentUser.photoURL}
                      alt={currentUser.displayName || 'User'}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full border-2 border-white shadow-xs"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-base shadow-xs">
                      {currentUser.displayName?.[0] || currentUser.email?.[0] || 'U'}
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="font-bold text-slate-900 text-sm">
                        {currentUser.displayName || 'Tài khoản Google'}
                      </h4>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                    </div>
                    <p className="text-xs text-slate-500 font-medium">{currentUser.email}</p>
                    <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
                      Đã kết nối với thư mục "Sổ Nhận Xét Buổi Dạy" trên Google Drive
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="btn-backup-to-drive"
                    type="button"
                    onClick={handleBackupNow}
                    disabled={isLoading}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 active:scale-98 disabled:opacity-50 rounded-xl shadow-2xs transition-all"
                  >
                    <CloudUpload className="w-4 h-4" />
                    <span>Sao lưu ngay</span>
                  </button>
                  <button
                    id="btn-drive-signout"
                    type="button"
                    onClick={handleSignOut}
                    className="p-2 text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 rounded-xl transition-colors"
                    title="Đăng xuất Google"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h4 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                    <Lock className="w-4 h-4 text-slate-500" />
                    <span>Chưa liên kết tài khoản Google Drive</span>
                  </h4>
                  <p className="text-xs text-slate-500 font-medium max-w-md">
                    Đăng nhập để tự động sao lưu danh sách học sinh, lịch sử buổi dạy và lưu trữ các
                    phiếu nhận xét trực tiếp vào Google Drive cá nhân của bạn.
                  </p>
                </div>

                {/* Official Sign in with Google Button */}
                <button
                  id="btn-drive-signin"
                  type="button"
                  onClick={handleSignIn}
                  disabled={isLoggingIn}
                  className="inline-flex items-center justify-center gap-3 px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 active:bg-slate-100 text-slate-700 font-semibold text-xs rounded-xl shadow-2xs transition-all shrink-0 cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-4 h-4" viewBox="0 0 48 48">
                    <path
                      fill="#EA4335"
                      d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
                    />
                    <path
                      fill="#34A853"
                      d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
                    />
                  </svg>
                  <span>{isLoggingIn ? 'Đang kết nối...' : 'Đăng nhập bằng Google'}</span>
                </button>
              </div>
            )}
          </div>

          {/* Drive Files List */}
          {currentUser && hasToken && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-slate-800 text-sm flex items-center gap-2">
                  <FolderOpen className="w-4 h-4 text-blue-600" />
                  <span>Các file trong thư mục "Sổ Nhận Xét Buổi Dạy"</span>
                </h4>
                <button
                  type="button"
                  onClick={fetchFiles}
                  disabled={isLoading}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>Làm mới</span>
                </button>
              </div>

              {files.length === 0 ? (
                <div className="p-8 text-center border border-dashed border-slate-200 rounded-2xl bg-slate-50/50">
                  <Cloud className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-slate-700">Chưa có file nào trên Drive</p>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Bấm <strong>"Sao lưu ngay"</strong> hoặc dùng nút <strong>"Lưu lên Drive"</strong>{' '}
                    trong trang soạn thảo để lưu báo cáo.
                  </p>
                </div>
              ) : (
                <div className="border border-slate-200 rounded-2xl overflow-hidden divide-y divide-slate-100 bg-white">
                  {files.map((file) => {
                    const isJsonBackup = file.name.endsWith('.json');
                    const formattedDate = new Date(file.modifiedTime).toLocaleString('vi-VN', {
                      year: 'numeric',
                      month: '2-digit',
                      day: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    });

                    return (
                      <div
                        key={file.id}
                        className="p-3.5 flex items-center justify-between gap-3 hover:bg-slate-50/80 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                              isJsonBackup
                                ? 'bg-purple-50 text-purple-700 border border-purple-200/60'
                                : 'bg-blue-50 text-blue-700 border border-blue-200/60'
                            }`}
                          >
                            {isJsonBackup ? (
                              <Database className="w-4 h-4" />
                            ) : (
                              <FileText className="w-4 h-4" />
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-bold text-slate-900 truncate">
                              {file.name}
                            </p>
                            <p className="text-[11px] text-slate-500 font-medium">
                              Cập nhật lúc: {formattedDate}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {isJsonBackup && (
                            <button
                              type="button"
                              onClick={() => requestRestoreConfirmation(file)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200/60 rounded-lg transition-colors"
                              title="Khôi phục dữ liệu từ bản sao lưu này"
                            >
                              <CloudDownload className="w-3.5 h-3.5" />
                              <span className="hidden sm:inline">Khôi phục</span>
                            </button>
                          )}

                          {file.webViewLink && (
                            <a
                              href={file.webViewLink}
                              target="_blank"
                              rel="noreferrer"
                              className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                              title="Mở trong Google Drive"
                            >
                              <ExternalLink className="w-4 h-4" />
                            </a>
                          )}

                          <button
                            type="button"
                            onClick={() => requestDeleteConfirmation(file)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors"
                            title="Xóa file khỏi Drive"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
          <div className="text-[11px] text-slate-500 font-medium">
            🔒 Toàn bộ dữ liệu được lưu trực tiếp trên Google Drive cá nhân của bạn
          </div>
          <button
            id="btn-close-drive-footer"
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-200 bg-slate-100 rounded-xl transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>

      {/* Confirmation Modal (MANDATORY for Mutating / Destructive actions) */}
      {confirmDialog.isOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 border border-slate-200 space-y-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                  confirmDialog.actionType === 'delete'
                    ? 'bg-rose-50 text-rose-600 border border-rose-200'
                    : 'bg-amber-50 text-amber-600 border border-amber-200'
                }`}
              >
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-slate-900 text-base">{confirmDialog.title}</h4>
              </div>
            </div>

            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              {confirmDialog.description}
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDialog((prev) => ({ ...prev, isOpen: false }))}
                className="px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 bg-slate-50 border border-slate-200 rounded-xl transition-colors"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={handleExecuteConfirmedAction}
                className={`px-4.5 py-2 text-xs font-bold text-white rounded-xl shadow-2xs transition-all active:scale-98 ${
                  confirmDialog.actionType === 'delete'
                    ? 'bg-rose-600 hover:bg-rose-700'
                    : 'bg-purple-600 hover:bg-purple-700'
                }`}
              >
                {confirmDialog.actionType === 'delete'
                  ? 'Xác nhận xóa vĩnh viễn'
                  : 'Xác nhận khôi phục'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
