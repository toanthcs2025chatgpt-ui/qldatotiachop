import { useState, useMemo, MouseEvent } from 'react';
import {
  Trophy,
  Medal,
  PlusCircle,
  MinusCircle,
  Presentation,
  Flame,
  MessagesSquare,
  Lightbulb,
  AlarmClockOff,
  FileX,
  VolumeX,
  EyeOff,
  PenTool,
  Calculator,
  Search,
  Sparkles,
  TrendingUp,
  RotateCcw,
  Users,
  ChevronRight,
  GraduationCap,
  Crown,
  History,
  AlertCircle,
  Camera,
  Check,
  ArrowDownAZ,
  Calendar,
  Undo2,
  Trash2,
  Plus,
  Star,
  Award,
  Heart,
  Zap,
  Target,
  ShieldAlert,
  AlertTriangle,
} from 'lucide-react';
import {
  POSITIVE_CRITERIA,
  NEGATIVE_CRITERIA,
  CriteriaConfig,
  getSavedCustomCriteria,
  deleteCustomCriterion,
} from '../utils/pointCriteria';
import { StudentPointRecord, ClassGroup } from '../types';
import { addPointEvent, resetPointsForClass, revokePointEvent } from '../utils/pointStorage';
import {
  PRESET_AVATARS,
  getSavedStudentAvatars,
  getDefaultAvatarForStudent,
} from '../utils/avatarHelper';
import { sortNamesByVietnameseAlphabet } from '../utils/sortingHelper';
import { StudentAvatarModal } from './StudentAvatarModal';
import { CreateCriteriaModal } from './CreateCriteriaModal';

interface PointScoringTabProps {
  currentClassName: string;
  classes: ClassGroup[];
  currentStudents: { id: string; name: string }[];
  pointRecords: StudentPointRecord[];
  onRecordsChange: (records: StudentPointRecord[]) => void;
  onToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error') => void;
  onSelectClass?: (className: string) => void;
}

export function PointScoringTab({
  currentClassName,
  classes,
  currentStudents,
  pointRecords,
  onRecordsChange,
  onToast,
  onSelectClass,
}: PointScoringTabProps) {
  const [selectedClass, setSelectedClass] = useState<string>(currentClassName || (classes[0]?.name ?? ''));
  const [selectedStudentName, setSelectedStudentName] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showHistoryModal, setShowHistoryModal] = useState<StudentPointRecord | null>(null);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [avatarModalStudent, setAvatarModalStudent] = useState<string | null>(null);
  const [avatarRefreshTrigger, setAvatarRefreshTrigger] = useState(0);
  const [studentSortMode, setStudentSortMode] = useState<'alpha' | 'default'>('alpha');

  // Custom Criteria Modal State & Trigger
  const [criteriaModalType, setCriteriaModalType] = useState<'positive' | 'negative' | null>(null);
  const [criteriaRefreshKey, setCriteriaRefreshKey] = useState(0);

  // Map icon name to Lucide component
  const renderIcon = (iconName: string, className = 'w-4 h-4') => {
    switch (iconName) {
      case 'Presentation':
        return <Presentation className={className} />;
      case 'Flame':
        return <Flame className={className} />;
      case 'MessageSquareQuestion':
      case 'MessagesSquare':
        return <MessagesSquare className={className} />;
      case 'Lightbulb':
        return <Lightbulb className={className} />;
      case 'Award':
        return <Award className={className} />;
      case 'Star':
        return <Star className={className} />;
      case 'Heart':
        return <Heart className={className} />;
      case 'Zap':
        return <Zap className={className} />;
      case 'Target':
        return <Target className={className} />;
      case 'AlarmClockOff':
        return <AlarmClockOff className={className} />;
      case 'FileX':
        return <FileX className={className} />;
      case 'VolumeX':
        return <VolumeX className={className} />;
      case 'EyeOff':
        return <EyeOff className={className} />;
      case 'PenTool':
        return <PenTool className={className} />;
      case 'Calculator':
        return <Calculator className={className} />;
      case 'ShieldAlert':
        return <ShieldAlert className={className} />;
      case 'AlertTriangle':
        return <AlertTriangle className={className} />;
      default:
        return <Sparkles className={className} />;
    }
  };

  // Merge default and custom criteria
  const positiveCriteriaList = useMemo(() => {
    const custom = getSavedCustomCriteria().filter((c) => c.type === 'positive');
    return [...POSITIVE_CRITERIA, ...custom];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [criteriaRefreshKey]);

  const negativeCriteriaList = useMemo(() => {
    const custom = getSavedCustomCriteria().filter((c) => c.type === 'negative');
    return [...NEGATIVE_CRITERIA, ...custom];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [criteriaRefreshKey]);

  const handleDeleteCustom = (id: string, e: MouseEvent) => {
    e.stopPropagation();
    deleteCustomCriterion(id);
    setCriteriaRefreshKey((prev) => prev + 1);
    onToast('Đã xóa tiêu chí tùy chỉnh', 'info');
  };


  // List of students in the currently selected class
  const classStudentsList = useMemo(() => {
    let rawNames: string[] = [];
    if (selectedClass.toLowerCase() === (currentClassName || '').toLowerCase() && currentStudents.length > 0) {
      rawNames = currentStudents.map((s) => s.name);
    } else {
      const found = classes.find((c) => c.name.toLowerCase() === selectedClass.toLowerCase());
      if (found) {
        rawNames = found.studentNames;
      } else {
        const fromRecords = pointRecords
          .filter((r) => r.className.toLowerCase() === selectedClass.toLowerCase())
          .map((r) => r.studentName);
        rawNames = Array.from(new Set(fromRecords));
      }
    }

    if (studentSortMode === 'alpha') {
      return sortNamesByVietnameseAlphabet(rawNames);
    }
    return rawNames;
  }, [classes, currentClassName, currentStudents, pointRecords, selectedClass, studentSortMode]);

  // Filtered by search
  const filteredStudentNames = useMemo(() => {
    if (!searchTerm.trim()) return classStudentsList;
    return classStudentsList.filter((name) =>
      name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [classStudentsList, searchTerm]);

  // Saved student avatars lookup map
  const avatarsMap = useMemo(() => {
    return getSavedStudentAvatars();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [avatarRefreshTrigger]);

  // Helper to render avatar for a student
  const getStudentAvatarVisual = (studentName: string, sizeClass = 'w-14 h-14', textClass = 'text-3xl') => {
    const key = studentName.toLowerCase().trim();
    const data = avatarsMap[key];

    if (data?.avatarType === 'custom' && data.customUrl) {
      return (
        <img
          src={data.customUrl}
          alt={studentName}
          referrerPolicy="no-referrer"
          className={`${sizeClass} rounded-2xl object-cover border-2 border-white shadow-sm shrink-0`}
        />
      );
    }

    if (data?.presetId) {
      const preset = PRESET_AVATARS.find((a) => a.id === data.presetId) || PRESET_AVATARS[0];
      return (
        <div
          className={`${sizeClass} rounded-2xl bg-gradient-to-br ${preset.bgGradient} flex items-center justify-center ${textClass} border-2 border-white shadow-sm shrink-0`}
        >
          {preset.icon}
        </div>
      );
    }

    // Default by name
    const def = getDefaultAvatarForStudent(studentName);
    return (
      <div
        className={`${sizeClass} rounded-2xl bg-gradient-to-br ${def.bgGradient} flex items-center justify-center ${textClass} border-2 border-white shadow-sm shrink-0`}
      >
        {def.icon}
      </div>
    );
  };

  // Leaderboard ranking for the selected class
  const classLeaderboard = useMemo(() => {
    const recordsMap = new Map<string, StudentPointRecord>();
    pointRecords
      .filter((r) => r.className.toLowerCase() === selectedClass.toLowerCase())
      .forEach((r) => recordsMap.set(r.studentName.toLowerCase(), r));

    const combined = classStudentsList.map((name) => {
      const record = recordsMap.get(name.toLowerCase());
      return {
        name,
        className: selectedClass,
        totalPoints: record ? record.totalPoints : 0,
        positivePoints: record ? record.positivePoints : 0,
        negativePoints: record ? record.negativePoints : 0,
        record: record || null,
      };
    });

    return combined.sort((a, b) => b.totalPoints - a.totalPoints);
  }, [classStudentsList, pointRecords, selectedClass]);

  // Top 3 Podium
  const top1 = classLeaderboard[0] || null;
  const top2 = classLeaderboard[1] || null;
  const top3 = classLeaderboard[2] || null;

  // Active target student for scoring
  const activeStudentName = selectedStudentName || filteredStudentNames[0] || null;
  const activeStudentRecord = pointRecords.find(
    (r) =>
      r.studentName.toLowerCase() === (activeStudentName || '').toLowerCase() &&
      r.className.toLowerCase() === selectedClass.toLowerCase()
  );

  const handleApplyCriteria = (criterion: CriteriaConfig, targetStudentName?: string) => {
    const student = targetStudentName || activeStudentName;
    if (!student) {
      onToast('Vui lòng chọn học sinh cần cộng/trừ điểm', 'warning');
      return;
    }
    if (!selectedClass) {
      onToast('Vui lòng chọn lớp học', 'warning');
      return;
    }

    const updated = addPointEvent(
      student,
      selectedClass,
      criterion.id,
      criterion.name,
      criterion.points,
      criterion.type
    );
    onRecordsChange(updated);

    if (criterion.points > 0) {
      onToast(
        `+${criterion.points}đ cho "${student}": ${criterion.name}! 🎉`,
        'success'
      );
    } else {
      onToast(
        `${criterion.points}đ đối với "${student}": ${criterion.name}`,
        'warning'
      );
    }
  };

  const handleRevokePointHistoryItem = (historyEventId: string, criteriaName: string, points: number) => {
    if (!showHistoryModal) return;

    const updated = revokePointEvent(
      showHistoryModal.studentName,
      showHistoryModal.className,
      historyEventId
    );
    onRecordsChange(updated);

    // Update the currently viewed student record in modal
    const updatedStudentRecord = updated.find(
      (r) =>
        r.studentName.toLowerCase() === showHistoryModal.studentName.toLowerCase() &&
        r.className.toLowerCase() === showHistoryModal.className.toLowerCase()
    );

    if (updatedStudentRecord) {
      setShowHistoryModal(updatedStudentRecord);
    } else {
      setShowHistoryModal(null);
    }

    const sign = points > 0 ? `+${points}đ` : `${points}đ`;
    onToast(`Đã thu hồi điểm "${criteriaName}" (${sign}) của ${showHistoryModal.studentName}`, 'info');
  };

  const handleResetClassPoints = () => {
    const updated = resetPointsForClass(selectedClass);
    onRecordsChange(updated);
    setConfirmResetOpen(false);
    onToast(`Đã đặt lại điểm thi đua của lớp ${selectedClass}`, 'info');
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Header Bar of Point Tab */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
            <Trophy className="w-5 h-5 text-amber-950" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight leading-tight">
              Bảng Chấm Điểm & Vinh Danh Thi Đua
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              Chấm điểm tích cực (+10đ), nhắc nhở (-5đ), quản lý lịch sử & thu hồi điểm cộng nhầm
            </p>
          </div>
        </div>

        {/* Class Switcher */}
        <div className="flex items-center gap-2">
          <GraduationCap className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-bold text-slate-600">Đang chọn lớp:</span>
          <select
            id="select-scoring-class"
            value={selectedClass}
            onChange={(e) => {
              setSelectedClass(e.target.value);
              setSelectedStudentName(null);
              if (onSelectClass) onSelectClass(e.target.value);
            }}
            className="text-xs font-bold bg-slate-100 text-slate-800 border border-slate-300 rounded-xl px-3 py-1.5 focus:bg-white focus:border-blue-500 focus:outline-none"
          >
            {classes.map((cls) => (
              <option key={cls.id} value={cls.name}>
                {cls.name} ({cls.studentNames.length} HS)
              </option>
            ))}
            {currentClassName && !classes.some((c) => c.name === currentClassName) && (
              <option value={currentClassName}>
                {currentClassName} (Hiện tại)
              </option>
            )}
          </select>
        </div>
      </div>

      {/* Main Action Grid: Left (Students & Scoring Pad) - Right (Live Summary / Podium) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Column: Student Selection & Quick Criteria (7 cols) */}
        <div className="lg:col-span-7 space-y-5">
          {/* Card: Student Picker with 3-COLUMN SQUARE BOXES (Height gấp 3) */}
          <div className="bg-white rounded-2xl p-4.5 sm:p-5 border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between gap-2 flex-wrap pb-1 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-600" />
                <h3 className="font-extrabold text-slate-900 text-sm tracking-tight">
                  1. Chọn Học Sinh Cần Chấm Điểm ({classStudentsList.length})
                </h3>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {/* Sort selector for point tab */}
                <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setStudentSortMode('alpha');
                      onToast('Đã xếp danh sách học sinh theo Tên A-Z', 'info');
                    }}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold transition-all ${
                      studentSortMode === 'alpha'
                        ? 'bg-white text-blue-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Sắp xếp theo thứ tự bảng chữ cái A-Z của Tên"
                  >
                    <ArrowDownAZ className="w-3 h-3 text-blue-600" />
                    <span>Tên A-Z</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStudentSortMode('default');
                      onToast('Đã xếp danh sách học sinh theo thứ tự gốc / ngày tạo', 'info');
                    }}
                    className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-bold transition-all ${
                      studentSortMode === 'default'
                        ? 'bg-white text-blue-700 shadow-2xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                    title="Sắp xếp theo thứ tự gốc hoặc ngày tạo"
                  >
                    <Calendar className="w-3 h-3 text-purple-600" />
                    <span>Thứ tự gốc</span>
                  </button>
                </div>

                {/* Search box */}
                <div className="relative w-36 sm:w-44">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Tìm tên..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Students 3-COLUMN SQUARE CARDS (Tall Cards - Height gấp 3 lần) */}
            {filteredStudentNames.length === 0 ? (
              <div className="p-8 bg-slate-50 border border-dashed border-slate-200 rounded-2xl text-center text-xs text-slate-500">
                Chưa có học sinh nào trong lớp <strong>{selectedClass}</strong>. Hãy vào tab "Ghi nhận xét" để thêm hoặc nạp danh sách học sinh từ Excel.
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] text-slate-500 px-1 font-semibold">
                  <span>3 cột khung vuông cao • Bấm chọn chấm điểm • Icon 📷 đổi avatar</span>
                  <span className="text-blue-600 font-bold">{filteredStudentNames.length} học sinh</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 max-h-[560px] overflow-y-auto p-1.5 scrollbar-thin">
                  {filteredStudentNames.map((name) => {
                    const isSelected = (activeStudentName || '').toLowerCase() === name.toLowerCase();
                    const rec = pointRecords.find(
                      (r) =>
                        r.studentName.toLowerCase() === name.toLowerCase() &&
                        r.className.toLowerCase() === selectedClass.toLowerCase()
                    );
                    const pts = rec ? rec.totalPoints : 0;
                    const posCount = rec?.positivePoints || 0;
                    const negCount = rec?.negativePoints || 0;

                    return (
                      <div
                        key={name}
                        onClick={() => setSelectedStudentName(name)}
                        className={`group relative flex flex-col items-center justify-between p-4 rounded-2xl cursor-pointer transition-all border text-center min-h-[160px] aspect-square sm:aspect-auto ${
                          isSelected
                            ? 'bg-gradient-to-b from-blue-50/95 via-indigo-50/80 to-blue-100/70 border-blue-500 shadow-md ring-2 ring-blue-400/50 scale-[1.03] z-10'
                            : 'bg-white hover:bg-slate-50/90 hover:border-slate-300 border-slate-200/90 shadow-2xs hover:shadow-sm'
                        }`}
                      >
                        {/* Top action/status bar inside card */}
                        <div className="w-full flex items-center justify-between gap-1 mb-1">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setAvatarModalStudent(name);
                            }}
                            className="p-1 rounded-lg bg-slate-100/90 hover:bg-blue-100 text-slate-500 hover:text-blue-700 transition-colors shadow-2xs"
                            title={`Đổi avatar hoặc tải ảnh cho em ${name}`}
                          >
                            <Camera className="w-3 h-3" />
                          </button>

                          {isSelected ? (
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-extrabold shadow-2xs">
                              <Check className="w-2.5 h-2.5" />
                              <span>Đang chọn</span>
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-slate-400">
                              {posCount > 0 || negCount > 0 ? `+${posCount}/-${negCount}` : ''}
                            </span>
                          )}
                        </div>

                        {/* Center: Big Cute/Cool Avatar */}
                        <div className="relative my-auto py-1">
                          {getStudentAvatarVisual(name, 'w-16 h-16 sm:w-18 sm:h-18', 'text-4xl sm:text-5xl')}
                        </div>

                        {/* Bottom: Student Name & Point Badge */}
                        <div className="w-full pt-1">
                          <span
                            className={`text-xs font-black truncate block leading-tight px-1 ${
                              isSelected ? 'text-blue-950 font-black' : 'text-slate-800'
                            }`}
                            title={name}
                          >
                            {name}
                          </span>

                          <div className="mt-1.5 flex items-center justify-center">
                            <span
                              className={`text-[11px] px-2.5 py-0.5 rounded-lg font-mono font-extrabold inline-flex items-center shadow-2xs ${
                                pts > 0
                                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300/80'
                                  : pts < 0
                                  ? 'bg-rose-100 text-rose-800 border border-rose-300/80'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200'
                              }`}
                            >
                              {pts > 0 ? `+${pts}` : pts} điểm
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Selected student status bar */}
            {activeStudentName && (
              <div className="flex items-center justify-between p-3.5 bg-gradient-to-r from-blue-50/90 via-indigo-50/80 to-purple-50/90 border border-blue-200 rounded-2xl text-xs shadow-2xs">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    {getStudentAvatarVisual(activeStudentName, 'w-13 h-13', 'text-2xl')}
                    <button
                      type="button"
                      onClick={() => setAvatarModalStudent(activeStudentName)}
                      className="absolute -bottom-1 -right-1 p-1 bg-white rounded-full shadow-xs border border-slate-200 text-blue-600 hover:scale-110 transition-transform"
                      title="Đổi avatar hoặc tải ảnh"
                    >
                      <Camera className="w-3 h-3" />
                    </button>
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-black text-slate-900 text-sm">{activeStudentName}</span>
                      <button
                        type="button"
                        onClick={() => setAvatarModalStudent(activeStudentName)}
                        className="text-[10px] font-bold text-blue-700 hover:underline bg-white/80 px-2 py-0.5 rounded-full border border-blue-200 shadow-2xs"
                      >
                        Đổi avatar
                      </button>
                    </div>
                    <p className="text-[11px] text-slate-500 font-medium">
                      Lớp: <strong className="text-slate-700">{selectedClass}</strong>
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">Tổng điểm hiện tại</span>
                    <span
                      className={`font-mono font-black text-base ${
                        (activeStudentRecord?.totalPoints || 0) > 0
                          ? 'text-emerald-600'
                          : (activeStudentRecord?.totalPoints || 0) < 0
                          ? 'text-rose-600'
                          : 'text-slate-700'
                      }`}
                    >
                      {(activeStudentRecord?.totalPoints || 0) > 0
                        ? `+${activeStudentRecord?.totalPoints}`
                        : activeStudentRecord?.totalPoints || 0}{' '}
                      điểm
                    </span>
                  </div>

                  {activeStudentRecord && activeStudentRecord.history?.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setShowHistoryModal(activeStudentRecord)}
                      className="p-2 text-blue-700 bg-white hover:bg-blue-50 border border-blue-200 rounded-xl transition-all shadow-2xs inline-flex items-center gap-1 font-bold text-xs"
                      title="Xem lịch sử và thu hồi điểm đã cộng/trừ"
                    >
                      <History className="w-4 h-4" />
                      <span className="hidden sm:inline">Lịch sử ({activeStudentRecord.history.length})</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Section: POSITIVE CRITERIA (+10đ) */}
          <div className="bg-white rounded-2xl p-4.5 sm:p-5 border border-emerald-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center">
                  <PlusCircle className="w-4 h-4" />
                </div>
                <h3 className="font-extrabold text-emerald-950 text-sm tracking-tight">
                  Tiêu Chí Tích Cực (+10 Điểm)
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block text-[11px] font-bold text-emerald-800 bg-emerald-100/80 px-2.5 py-0.5 rounded-full">
                  Mỗi lần +10đ
                </span>
                <button
                  type="button"
                  id="btn-add-positive-criteria"
                  onClick={() => setCriteriaModalType('positive')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-extrabold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-xl transition-all shadow-2xs hover:scale-102 active:scale-98"
                  title="Thêm tiêu chí tích cực mới"
                >
                  <Plus className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Tạo thêm tiêu chí</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {positiveCriteriaList.map((crit) => {
                const isCustom = crit.id.startsWith('custom_');
                return (
                  <div
                    key={crit.id}
                    id={`btn-point-${crit.id}`}
                    onClick={() => handleApplyCriteria(crit)}
                    className={`relative flex items-center justify-between p-3 rounded-xl border text-left transition-all active:scale-98 shadow-2xs group cursor-pointer ${crit.bgColor} ${crit.borderColor}`}
                  >
                    <div className="flex items-center gap-2.5 pr-2">
                      <div
                        className={`w-8 h-8 rounded-lg bg-white shadow-2xs flex items-center justify-center ${crit.color} group-hover:scale-110 transition-transform shrink-0`}
                      >
                        {renderIcon(crit.icon, 'w-4 h-4')}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-800 block leading-tight">
                            {crit.name}
                          </span>
                          {isCustom && (
                            <span className="text-[9px] font-bold bg-teal-200/80 text-teal-900 px-1.5 py-0.2 rounded-sm shrink-0">
                              Tùy chọn
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-emerald-700 font-semibold">
                          {activeStudentRecord?.positiveDetails?.[crit.id]
                            ? `Đã đạt: ${activeStudentRecord.positiveDetails[crit.id]} lần`
                            : 'Chưa tính lần nào'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-2 py-1 bg-emerald-600 text-white rounded-lg text-xs font-extrabold font-mono shadow-2xs">
                        +{crit.points > 0 ? crit.points : 10}đ
                      </span>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={(e) => handleDeleteCustom(crit.id, e)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Xóa tiêu chí tự tạo này"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Section: NEGATIVE CRITERIA (-5đ) */}
          <div className="bg-white rounded-2xl p-4.5 sm:p-5 border border-rose-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center">
                  <MinusCircle className="w-4 h-4" />
                </div>
                <h3 className="font-extrabold text-rose-950 text-sm tracking-tight">
                  Tiêu Chí Nhắc Nhở / Tiêu Cực (-5 Điểm)
                </h3>
              </div>
              <div className="flex items-center gap-2">
                <span className="hidden sm:inline-block text-[11px] font-bold text-rose-800 bg-rose-100/80 px-2.5 py-0.5 rounded-full">
                  Mỗi lần -5đ
                </span>
                <button
                  type="button"
                  id="btn-add-negative-criteria"
                  onClick={() => setCriteriaModalType('negative')}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-extrabold text-rose-800 bg-rose-50 hover:bg-rose-100 border border-rose-300 rounded-xl transition-all shadow-2xs hover:scale-102 active:scale-98"
                  title="Thêm tiêu chí nhắc nhở mới"
                >
                  <Plus className="w-3.5 h-3.5 text-rose-700" />
                  <span>Tạo thêm tiêu chí</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {negativeCriteriaList.map((crit) => {
                const isCustom = crit.id.startsWith('custom_');
                return (
                  <div
                    key={crit.id}
                    id={`btn-point-${crit.id}`}
                    onClick={() => handleApplyCriteria(crit)}
                    className={`relative flex items-center justify-between p-3 rounded-xl border text-left transition-all active:scale-98 shadow-2xs group cursor-pointer ${crit.bgColor} ${crit.borderColor}`}
                  >
                    <div className="flex items-center gap-2.5 pr-2">
                      <div
                        className={`w-8 h-8 rounded-lg bg-white shadow-2xs flex items-center justify-center ${crit.color} group-hover:scale-110 transition-transform shrink-0`}
                      >
                        {renderIcon(crit.icon, 'w-4 h-4')}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-slate-800 block leading-tight">
                            {crit.name}
                          </span>
                          {isCustom && (
                            <span className="text-[9px] font-bold bg-pink-200/80 text-pink-900 px-1.5 py-0.2 rounded-sm shrink-0">
                              Tùy chọn
                            </span>
                          )}
                        </div>
                        <span className="text-[10px] text-rose-700 font-semibold">
                          {activeStudentRecord?.negativeDetails?.[crit.id]
                            ? `Đã nhắc: ${activeStudentRecord.negativeDetails[crit.id]} lần`
                            : 'Chưa nhắc'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <span className="px-2 py-1 bg-rose-600 text-white rounded-lg text-xs font-extrabold font-mono shadow-2xs">
                        {crit.points < 0 ? crit.points : -crit.points}đ
                      </span>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={(e) => handleDeleteCustom(crit.id, e)}
                          className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                          title="Xóa tiêu chí tự tạo này"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: TOP 3 PODIUM & FULL LEADERBOARD (5 cols) */}
        <div className="lg:col-span-5 space-y-5">
          {/* Card: PODIUM TOP 1, 2, 3 */}
          <div className="bg-gradient-to-b from-amber-500/10 via-amber-500/5 to-white rounded-2xl p-5 border-2 border-amber-300 shadow-sm relative overflow-hidden space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Crown className="w-5 h-5 text-amber-600" />
                <h3 className="font-extrabold text-amber-950 text-base tracking-tight">
                  Bảng Vinh Danh Top 3
                </h3>
              </div>
              <span className="text-[11px] font-bold text-amber-900 bg-amber-200/80 px-2.5 py-0.5 rounded-full border border-amber-300">
                {selectedClass}
              </span>
            </div>

            {/* Podium Visual */}
            <div className="grid grid-cols-3 gap-2 pt-2 items-end">
              {/* TOP 2 */}
              <div className="flex flex-col items-center">
                {top2 ? (
                  <>
                    <div className="relative mb-1.5 cursor-pointer" onClick={() => setSelectedStudentName(top2.name)}>
                      {getStudentAvatarVisual(top2.name, 'w-13 h-13', 'text-2xl')}
                      <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-slate-400 text-white font-extrabold text-[10px] flex items-center justify-center ring-2 ring-white">
                        2
                      </span>
                    </div>
                    <span className="text-xs font-extrabold text-slate-800 text-center truncate max-w-[90px] block">
                      {top2.name}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-slate-600">
                      {top2.totalPoints > 0 ? `+${top2.totalPoints}` : top2.totalPoints}đ
                    </span>
                    <div className="w-full h-16 bg-slate-200/90 rounded-t-xl mt-2 flex items-center justify-center font-extrabold text-slate-500 text-sm shadow-inner">
                      #2
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6 text-[11px] text-slate-400">Trống</div>
                )}
              </div>

              {/* TOP 1 - CENTER & HIGHEST */}
              <div className="flex flex-col items-center -mt-3">
                {top1 ? (
                  <>
                    <div className="relative mb-1.5 animate-bounce-short cursor-pointer" onClick={() => setSelectedStudentName(top1.name)}>
                      {getStudentAvatarVisual(top1.name, 'w-16 h-16', 'text-3xl')}
                      <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-amber-500 text-white font-extrabold text-xs flex items-center justify-center ring-2 ring-white shadow-2xs">
                        👑
                      </span>
                    </div>
                    <span className="text-xs font-black text-amber-950 text-center truncate max-w-[100px] block">
                      {top1.name}
                    </span>
                    <span className="text-xs font-mono font-extrabold text-amber-700">
                      {top1.totalPoints > 0 ? `+${top1.totalPoints}` : top1.totalPoints}đ
                    </span>
                    <div className="w-full h-24 bg-gradient-to-b from-amber-300 to-amber-400 rounded-t-xl mt-2 flex flex-col items-center justify-center font-black text-amber-950 text-base shadow-inner">
                      <span>#1</span>
                      <span className="text-[10px] font-bold text-amber-900 uppercase">Quán Quân</span>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6 text-[11px] text-slate-400">Trống</div>
                )}
              </div>

              {/* TOP 3 */}
              <div className="flex flex-col items-center">
                {top3 ? (
                  <>
                    <div className="relative mb-1.5 cursor-pointer" onClick={() => setSelectedStudentName(top3.name)}>
                      {getStudentAvatarVisual(top3.name, 'w-13 h-13', 'text-2xl')}
                      <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-amber-700 text-white font-extrabold text-[10px] flex items-center justify-center ring-2 ring-white">
                        3
                      </span>
                    </div>
                    <span className="text-xs font-extrabold text-slate-800 text-center truncate max-w-[90px] block">
                      {top3.name}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-amber-800">
                      {top3.totalPoints > 0 ? `+${top3.totalPoints}` : top3.totalPoints}đ
                    </span>
                    <div className="w-full h-12 bg-amber-200/80 rounded-t-xl mt-2 flex items-center justify-center font-extrabold text-amber-800 text-sm shadow-inner">
                      #3
                    </div>
                  </>
                ) : (
                  <div className="text-center py-6 text-[11px] text-slate-400">Trống</div>
                )}
              </div>
            </div>
          </div>

          {/* Card: FULL CLASS LEADERBOARD TABLE */}
          <div className="bg-white rounded-2xl p-4.5 sm:p-5 border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-blue-600" />
                <h3 className="font-extrabold text-slate-900 text-sm tracking-tight">
                  Bảng Xếp Hạng Toàn Lớp
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-500 hover:text-rose-600 p-1 rounded-lg hover:bg-rose-50 transition-colors"
                title="Đặt lại điểm lớp này"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset điểm</span>
              </button>
            </div>

            <div className="overflow-hidden border border-slate-200/80 rounded-xl">
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {classLeaderboard.length === 0 ? (
                  <div className="p-4 text-center text-xs text-slate-500">
                    Chưa có dữ liệu thi đua của lớp này.
                  </div>
                ) : (
                  classLeaderboard.map((item, index) => {
                    const isTop1 = index === 0;
                    const isTop2 = index === 1;
                    const isTop3 = index === 2;

                    return (
                      <div
                        key={item.name}
                        onClick={() => setSelectedStudentName(item.name)}
                        className={`flex items-center justify-between p-2.5 text-xs cursor-pointer hover:bg-slate-50 transition-colors ${
                          (selectedStudentName || '').toLowerCase() === item.name.toLowerCase()
                            ? 'bg-blue-50/70 font-bold'
                            : ''
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center font-extrabold text-[11px] shrink-0 ${
                              isTop1
                                ? 'bg-amber-400 text-amber-950 ring-2 ring-amber-200'
                                : isTop2
                                ? 'bg-slate-300 text-slate-800'
                                : isTop3
                                ? 'bg-amber-700 text-amber-100'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {index + 1}
                          </span>

                          {getStudentAvatarVisual(item.name, 'w-8 h-8', 'text-base')}

                          <div>
                            <span className="font-bold text-slate-900 block">{item.name}</span>
                            <span className="text-[10px] text-slate-500">
                              +{item.positivePoints}đ thưởng • -{item.negativePoints}đ nhắc
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`font-mono font-extrabold text-sm ${
                              item.totalPoints > 0
                                ? 'text-emerald-600'
                                : item.totalPoints < 0
                                ? 'text-rose-600'
                                : 'text-slate-700'
                            }`}
                          >
                            {item.totalPoints > 0 ? `+${item.totalPoints}` : item.totalPoints}đ
                          </span>
                          <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Change Avatar */}
      {avatarModalStudent && (
        <StudentAvatarModal
          isOpen={!!avatarModalStudent}
          onClose={() => setAvatarModalStudent(null)}
          studentName={avatarModalStudent}
          className={selectedClass}
          onAvatarUpdated={() => {
            setAvatarRefreshTrigger((prev) => prev + 1);
            onToast(`Đã cập nhật ảnh đại diện cho em ${avatarModalStudent}`, 'success');
          }}
        />
      )}

      {/* Modal: View Point History with REVOKE (THU HỒI) Button */}
      {showHistoryModal && (
        <div
          id="modal-point-history"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn"
        >
          <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full overflow-hidden border border-slate-200 animate-scaleUp">
            <div className="px-5 py-4 border-b border-slate-100 bg-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shadow-2xs">
                  <History className="w-4.5 h-4.5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-slate-900 text-sm">
                    Lịch Sử Điểm: {showHistoryModal.studentName}
                  </h4>
                  <p className="text-xs text-slate-500 font-medium">
                    Lớp {showHistoryModal.className} • Tổng điểm: <strong className={showHistoryModal.totalPoints > 0 ? 'text-emerald-700' : showHistoryModal.totalPoints < 0 ? 'text-rose-700' : 'text-slate-800'}>{showHistoryModal.totalPoints > 0 ? `+${showHistoryModal.totalPoints}` : showHistoryModal.totalPoints}đ</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowHistoryModal(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
              >
                ✕
              </button>
            </div>

            <div className="p-5 max-h-96 overflow-y-auto space-y-2.5">
              {!showHistoryModal.history || showHistoryModal.history.length === 0 ? (
                <div className="text-center py-8 px-4 text-xs text-slate-400 border border-dashed border-slate-200 rounded-xl bg-slate-50/50">
                  <p>Chưa có lịch sử cộng trừ điểm nào hoặc tất cả điểm đã được thu hồi.</p>
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 px-1 font-semibold">
                    <span>Danh sách lần chấm ({showHistoryModal.history.length} lần)</span>
                    <span className="text-slate-400">Bấm nút "Thu hồi" để hủy điểm cộng sai</span>
                  </div>

                  {showHistoryModal.history.map((h) => (
                    <div
                      key={h.id}
                      className={`flex items-center justify-between p-3 rounded-xl border text-xs gap-2 transition-all hover:shadow-2xs ${
                        h.type === 'positive'
                          ? 'bg-emerald-50/60 border-emerald-200/90 text-emerald-950'
                          : 'bg-rose-50/60 border-rose-200/90 text-rose-950'
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-slate-900 truncate">{h.criteriaName}</span>
                          <span
                            className={`font-mono font-extrabold text-[11px] px-1.5 py-0.2 rounded-md ${
                              h.type === 'positive'
                                ? 'bg-emerald-200/90 text-emerald-900'
                                : 'bg-rose-200/90 text-rose-900'
                            }`}
                          >
                            {h.points > 0 ? `+${h.points}` : h.points}đ
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-500 font-medium block mt-0.5">
                          {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}{' '}
                          • {new Date(h.timestamp).toLocaleDateString('vi-VN')}
                        </span>
                      </div>

                      {/* REVOKE (THU HỒI) BUTTON */}
                      <button
                        type="button"
                        onClick={() => handleRevokePointHistoryItem(h.id, h.criteriaName, h.points)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold text-rose-700 bg-white hover:bg-rose-600 hover:text-white border border-rose-200 hover:border-rose-600 transition-all shadow-2xs shrink-0 group active:scale-95"
                        title="Thu hồi lần cộng/trừ điểm này"
                      >
                        <Undo2 className="w-3.5 h-3.5 group-hover:-rotate-45 transition-transform" />
                        <span>Thu hồi</span>
                      </button>
                    </div>
                  ))}
                </>
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-slate-100 bg-slate-50 flex items-center justify-between">
              <span className="text-[11px] text-slate-500 font-medium">
                Điểm sẽ tự động tính lại ngay sau khi bấm Thu hồi
              </span>
              <button
                type="button"
                onClick={() => setShowHistoryModal(null)}
                className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-200 hover:bg-slate-300 rounded-xl transition-colors"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Dialog for Resetting Points */}
      {confirmResetOpen && (
        <div className="fixed inset-0 z-60 flex items-center justify-center p-4 bg-slate-900/70 backdrop-blur-xs animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-5 border border-slate-200 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mx-auto">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-extrabold text-slate-900 text-base">Đặt Lại Điểm Thi Đua</h4>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                Bạn có chắc chắn muốn đặt lại toàn bộ điểm thi đua của lớp{' '}
                <strong className="text-slate-900">"{selectedClass}"</strong> về 0?
              </p>
            </div>
            <div className="flex gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="flex-1 px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleResetClassPoints}
                className="flex-1 px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-2xs"
              >
                Xác nhận Reset
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create Custom Criteria */}
      {criteriaModalType && (
        <CreateCriteriaModal
          isOpen={!!criteriaModalType}
          type={criteriaModalType}
          onClose={() => setCriteriaModalType(null)}
          onSuccess={(newName, pts) => {
            setCriteriaRefreshKey((prev) => prev + 1);
            onToast(
              `Đã tạo tiêu chí mới "${newName}" (${pts > 0 ? `+${pts}` : pts}đ)`,
              'success'
            );
          }}
          onToast={onToast}
        />
      )}
    </div>
  );
}
