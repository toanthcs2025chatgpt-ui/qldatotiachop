import React, { useState } from 'react';
import {
  ShieldCheck,
  LogOut,
  User as UserIcon,
  Mail,
  CheckCircle2,
  Lock,
  Cloud,
  X,
  Sparkles,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { googleSignIn, logout } from '../services/googleAuth';

interface AdminAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: User | null;
  onAuthChange: (user: User | null) => void;
  onOpenGoogleDrive: () => void;
  onToast: (
    message: string,
    type?: 'success' | 'info' | 'warning' | 'error',
    description?: string
  ) => void;
}

export function AdminAuthModal({
  isOpen,
  onClose,
  currentUser,
  onAuthChange,
  onOpenGoogleDrive,
  onToast,
}: AdminAuthModalProps) {
  const [isLoading, setIsLoading] = useState(false);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setIsLoading(true);
    try {
      const res = await googleSignIn();
      if (res) {
        onAuthChange(res.user);
        onToast(
          'Đăng nhập tài khoản Quản trị thành công!',
          'success',
          `Chào mừng Thầy/Cô: ${res.user.displayName || res.user.email}`
        );
        onClose();
      }
    } catch (err: any) {
      onToast(
        'Đăng nhập không thành công',
        'error',
        err?.message || 'Vui lòng cấp quyền truy cập tài khoản Google'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignOut = async () => {
    setIsLoading(true);
    try {
      await logout();
      onAuthChange(null);
      onToast('Đã đăng xuất tài khoản quản trị', 'info');
      onClose();
    } catch (err: any) {
      onToast('Lỗi khi đăng xuất', 'error', err?.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      id="modal-admin-auth"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn"
    >
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full overflow-hidden border border-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-gradient-to-r from-blue-50/80 to-indigo-50/80">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-600 text-white rounded-xl flex items-center justify-center shadow-md shadow-blue-600/20">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base tracking-tight flex items-center gap-1.5">
                <span>Tài Khoản Quản Trị</span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                  Google Admin
                </span>
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                Xác thực giáo viên & quản lý đồng bộ dữ liệu
              </p>
            </div>
          </div>
          <button
            id="btn-close-admin-auth-modal"
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {currentUser ? (
            /* Logged in state */
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-blue-50/50 border border-slate-200 flex items-center gap-4">
                {currentUser.photoURL ? (
                  <img
                    src={currentUser.photoURL}
                    alt={currentUser.displayName || 'Admin'}
                    referrerPolicy="no-referrer"
                    className="w-14 h-14 rounded-full border-2 border-white shadow-md"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xl shadow-md">
                    {currentUser.displayName?.[0] || currentUser.email?.[0] || 'A'}
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <h4 className="font-bold text-slate-900 text-sm truncate">
                      {currentUser.displayName || 'Giáo viên Quản trị'}
                    </h4>
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  </div>
                  <p className="text-xs text-slate-500 font-medium truncate flex items-center gap-1 mt-0.5">
                    <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                    <span className="truncate">{currentUser.email}</span>
                  </p>
                  <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100/80 text-emerald-800 text-[10px] font-bold mt-2">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Đã cấp quyền Quản trị & Drive</span>
                  </div>
                </div>
              </div>

              {/* Admin Privileges Info */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 space-y-2">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>Quyền hạn tài khoản quản trị:</span>
                </p>
                <ul className="space-y-1 pl-4 list-disc text-slate-500">
                  <li>Lưu & sao lưu dữ liệu lớp học lên Google Drive cá nhân.</li>
                  <li>Tự động sao lưu lịch sử buổi dạy, sổ điểm thi 11 cột.</li>
                  <li>Toàn quyền chỉnh sửa danh sách học sinh và điểm thi đua.</li>
                </ul>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 pt-2">
                <button
                  id="btn-admin-manage-drive"
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenGoogleDrive();
                  }}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 active:scale-98 text-white font-bold text-xs rounded-xl shadow-2xs transition-all"
                >
                  <Cloud className="w-4 h-4" />
                  <span>Mở kho Google Drive</span>
                </button>
                <button
                  id="btn-admin-signout"
                  type="button"
                  onClick={handleSignOut}
                  disabled={isLoading}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-600 border border-slate-200 hover:border-rose-200 font-bold text-xs rounded-xl transition-all"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </div>
          ) : (
            /* Logged out state */
            <div className="space-y-4 text-center">
              <div className="w-16 h-16 bg-blue-50 text-blue-600 border border-blue-200/70 rounded-2xl flex items-center justify-center mx-auto shadow-inner">
                <Lock className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-slate-900 text-base">Đăng Nhập Quản Trị Viên</h4>
                <p className="text-xs text-slate-500 font-medium max-w-sm mx-auto leading-relaxed">
                  Đăng nhập bằng tài khoản Google để kích hoạt tính năng sao lưu đa thiết bị, đồng bộ
                  phiếu nhận xét và sổ điểm 11 cột lên Google Drive.
                </p>
              </div>

              {/* Official Google Sign In Button */}
              <div className="pt-2">
                <button
                  id="btn-google-admin-signin"
                  type="button"
                  onClick={handleSignIn}
                  disabled={isLoading}
                  className="w-full inline-flex items-center justify-center gap-3 px-5 py-3 bg-white border border-slate-300 hover:bg-slate-50 active:bg-slate-100 text-slate-700 font-bold text-sm rounded-xl shadow-2xs hover:shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-5 h-5 shrink-0" viewBox="0 0 48 48">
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
                  <span>{isLoading ? 'Đang xác thực...' : 'Đăng nhập Quản trị bằng Google'}</span>
                </button>
              </div>

              <div className="text-[11px] text-slate-400 font-medium">
                🔒 Đăng nhập bảo mật thông qua Google Authentication
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
