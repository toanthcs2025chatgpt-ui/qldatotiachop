import { BookOpenCheck, History, PlusCircle, Settings, CheckCircle2, Cloud, Trophy, Calculator, ShieldCheck, LogIn } from 'lucide-react';
import { User } from 'firebase/auth';

interface HeaderProps {
  activeTab: 'editor' | 'points' | 'exams' | 'history';
  onTabChange: (tab: 'editor' | 'points' | 'exams' | 'history') => void;
  savedCount: number;
  onOpenClassManager: () => void;
  onNewSession: () => void;
  onOpenGoogleDrive: () => void;
  onOpenAdminAuth: () => void;
  currentUser: User | null;
  lastSavedDraftTime?: string | null;
}

export function Header({
  activeTab,
  onTabChange,
  savedCount,
  onOpenClassManager,
  onNewSession,
  onOpenGoogleDrive,
  onOpenAdminAuth,
  currentUser,
  lastSavedDraftTime,
}: HeaderProps) {
  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-30 shadow-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white flex items-center justify-center shadow-md shadow-blue-600/20 shrink-0">
            <BookOpenCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-lg sm:text-xl font-extrabold text-slate-900 tracking-tight leading-tight">
                Sổ Nhận Xét Buổi Dạy
              </h1>
              {lastSavedDraftTime && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200/60" title="Dữ liệu được tự động lưu vào bộ nhớ máy">
                  <CheckCircle2 className="w-3 h-3 text-emerald-500 shrink-0" />
                  <span>Đã lưu tự động {lastSavedDraftTime}</span>
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 font-medium">
              Đánh giá học sinh • Cộng điểm thi đua • Điểm thi & KSCL • Đồng bộ Google Drive
            </p>
          </div>
        </div>

        {/* Navigation & Main Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Tab buttons segment */}
          <div className="flex items-center bg-slate-100/90 p-1 rounded-xl text-xs font-semibold border border-slate-200/60 flex-wrap">
            <button
              id="nav-tab-editor"
              type="button"
              onClick={() => onTabChange('editor')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'editor'
                  ? 'bg-white text-blue-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <BookOpenCheck className="w-3.5 h-3.5 text-blue-600" />
              <span>Ghi nhận xét</span>
            </button>
            <button
              id="nav-tab-points"
              type="button"
              onClick={() => onTabChange('points')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'points'
                  ? 'bg-white text-amber-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Trophy className="w-3.5 h-3.5 text-amber-500" />
              <span>Cộng điểm & Vinh danh</span>
            </button>
            <button
              id="nav-tab-exams"
              type="button"
              onClick={() => onTabChange('exams')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'exams'
                  ? 'bg-white text-indigo-700 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Calculator className="w-3.5 h-3.5 text-indigo-600" />
              <span>Điểm thi</span>
            </button>
            <button
              id="nav-tab-history"
              type="button"
              onClick={() => onTabChange('history')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all ${
                activeTab === 'history'
                  ? 'bg-white text-slate-900 shadow-xs font-bold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <History className="w-3.5 h-3.5 text-slate-500" />
              <span>Lịch sử ({savedCount})</span>
            </button>
          </div>

          {/* Admin / Google Drive Login button */}
          <button
            id="btn-admin-auth"
            type="button"
            onClick={onOpenAdminAuth}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-all shadow-2xs ${
              currentUser
                ? 'bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-800 border border-blue-200/80 hover:bg-blue-100'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50 hover:border-blue-300'
            }`}
            title={currentUser ? `Đang đăng nhập: ${currentUser.displayName || currentUser.email}` : "Đăng nhập tài khoản Quản trị bằng Google"}
          >
            {currentUser?.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt=""
                referrerPolicy="no-referrer"
                className="w-4 h-4 rounded-full border border-blue-400/50"
              />
            ) : currentUser ? (
              <ShieldCheck className="w-3.5 h-3.5 text-blue-600" />
            ) : (
              <LogIn className="w-3.5 h-3.5 text-slate-600" />
            )}
            <span className="max-w-[110px] truncate">
              {currentUser ? (currentUser.displayName?.split(' ').slice(-1)[0] || 'Quản trị') : 'Đăng nhập'}
            </span>
          </button>

          {/* Google Drive button */}
          <button
            id="btn-open-google-drive"
            type="button"
            onClick={onOpenGoogleDrive}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-all shadow-2xs ${
              currentUser
                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80 hover:bg-emerald-100'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
            title="Đồng bộ và sao lưu Google Drive"
          >
            <Cloud className={`w-3.5 h-3.5 ${currentUser ? 'text-emerald-600' : 'text-slate-500'}`} />
            <span>Drive</span>
          </button>

          {/* Class Manager button */}
          <button
            id="btn-open-class-manager"
            type="button"
            onClick={onOpenClassManager}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:text-blue-700 bg-white hover:bg-blue-50/70 border border-slate-200 rounded-xl transition-all shadow-2xs"
          >
            <Settings className="w-3.5 h-3.5 text-slate-500" />
            <span className="hidden sm:inline">Quản lý lớp</span>
          </button>

          {/* New session button */}
          <button
            id="btn-create-new-session"
            type="button"
            onClick={onNewSession}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 active:scale-98 rounded-xl shadow-sm shadow-blue-600/20 transition-all"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Buổi mới</span>
          </button>
        </div>
      </div>
    </header>
  );
}
