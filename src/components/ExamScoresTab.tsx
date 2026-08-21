import React, { useState, useMemo, useEffect } from 'react';
import {
  GraduationCap,
  Trophy,
  Crown,
  Medal,
  Award,
  ArrowUpDown,
  ArrowDownAZ,
  Cloud,
  CloudUpload,
  Search,
  CheckCircle2,
  FileSpreadsheet,
  Download,
  Upload,
  Info,
  Sparkles,
  User,
  Calculator,
  RotateCcw,
  Check,
  ExternalLink,
} from 'lucide-react';
import { User as FirebaseUser } from 'firebase/auth';
import { ClassGroup } from '../types';
import {
  EXAM_COLUMNS,
  ExamColumnKey,
  getSavedExamScores,
  getOrCreateClassExamRecords,
  updateStudentScore,
  calculateStudentAverage,
  formatClassExamDataForDrive,
} from '../utils/examScoreStorage';
import { sortNamesByVietnameseAlphabet } from '../utils/sortingHelper';
import {
  PRESET_AVATARS,
  getSavedStudentAvatars,
  getDefaultAvatarForStudent,
} from '../utils/avatarHelper';
import { saveClassExamScoresToDrive } from '../services/googleDrive';
import { getAccessToken } from '../services/googleAuth';

interface ExamScoresTabProps {
  classes: ClassGroup[];
  currentClassName: string;
  currentStudents: { id: string; name: string }[];
  onToast: (msg: string, type?: 'success' | 'info' | 'warning' | 'error', desc?: string) => void;
  currentUser: FirebaseUser | null;
  onOpenGoogleDrive: () => void;
}

export function ExamScoresTab({
  classes,
  currentClassName,
  currentStudents,
  onToast,
  currentUser,
  onOpenGoogleDrive,
}: ExamScoresTabProps) {
  const [selectedClass, setSelectedClass] = useState<string>(
    currentClassName || (classes[0]?.name ?? 'Lớp 9A')
  );
  const [searchTerm, setSearchTerm] = useState('');
  const [sortCriteria, setSortCriteria] = useState<ExamColumnKey | 'average' | 'alpha'>('average');
  const [sortDirection, setSortDirection] = useState<'desc' | 'asc'>('desc');
  const [isSyncingDrive, setIsSyncingDrive] = useState(false);
  const [lastSyncTime, setLastSyncTime] = useState<string | null>(null);

  // Podium Ranking Selection: 'all_year' (Cả năm / ĐTB) or specific exam column key (gk1, hk1, kscl1, etc.)
  const [podiumPeriod, setPodiumPeriod] = useState<ExamColumnKey | 'all_year'>('all_year');

  // Local state to trigger re-renders on score updates
  const [scoreUpdateTick, setScoreUpdateTick] = useState(0);

  // Get student list for selected class
  const classStudentNames = useMemo(() => {
    if (
      selectedClass.toLowerCase() === (currentClassName || '').toLowerCase() &&
      currentStudents.length > 0
    ) {
      return currentStudents.map((s) => s.name);
    }
    const found = classes.find((c) => c.name.toLowerCase() === selectedClass.toLowerCase());
    if (found && found.studentNames.length > 0) {
      return found.studentNames;
    }
    return [];
  }, [classes, currentClassName, currentStudents, selectedClass]);

  // Load / initialize records for this class
  const classRecords = useMemo(() => {
    return getOrCreateClassExamRecords(selectedClass, classStudentNames);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedClass, classStudentNames, scoreUpdateTick]);

  // Avatars mapping
  const avatarsMap = useMemo(() => {
    return getSavedStudentAvatars();
  }, []);

  const getStudentAvatarVisual = (studentName: string, sizeClass = 'w-9 h-9', textClass = 'text-lg') => {
    const key = studentName.toLowerCase().trim();
    const data = avatarsMap[key];

    if (data?.avatarType === 'custom' && data.customUrl) {
      return (
        <img
          src={data.customUrl}
          alt={studentName}
          referrerPolicy="no-referrer"
          className={`${sizeClass} rounded-xl object-cover border border-white shadow-2xs shrink-0`}
        />
      );
    }

    if (data?.presetId) {
      const preset = PRESET_AVATARS.find((a) => a.id === data.presetId) || PRESET_AVATARS[0];
      return (
        <div
          className={`${sizeClass} rounded-xl bg-gradient-to-br ${preset.bgGradient} flex items-center justify-center ${textClass} border border-white shadow-2xs shrink-0`}
        >
          {preset.icon}
        </div>
      );
    }

    const def = getDefaultAvatarForStudent(studentName);
    return (
      <div
        className={`${sizeClass} rounded-xl bg-gradient-to-br ${def.bgGradient} flex items-center justify-center ${textClass} border border-white shadow-2xs shrink-0`}
      >
        {def.icon}
      </div>
    );
  };

  // Handle cell score input change
  const handleScoreChange = (
    studentName: string,
    key: ExamColumnKey,
    rawVal: string
  ) => {
    let scoreNum: number | null = null;
    const cleanStr = rawVal.trim().replace(',', '.');

    if (cleanStr !== '') {
      const parsed = parseFloat(cleanStr);
      if (isNaN(parsed) || parsed < 0 || parsed > 10) {
        onToast('Điểm số phải từ 0 đến 10', 'warning');
        return;
      }
      scoreNum = Math.round(parsed * 100) / 100;
    }

    updateStudentScore(selectedClass, studentName, key, scoreNum);
    setScoreUpdateTick((prev) => prev + 1);
  };

  // Filter and Sort students for table
  const processedStudents = useMemo(() => {
    let list = classRecords.map((rec) => {
      const { average, count, maxScore } = calculateStudentAverage(rec);
      return {
        rec,
        name: rec.studentName,
        average,
        count,
        maxScore,
      };
    });

    // Filter by search
    if (searchTerm.trim()) {
      list = list.filter((item) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase().trim())
      );
    }

    // Sort list
    list.sort((a, b) => {
      if (sortCriteria === 'alpha') {
        // Sort by Vietnamese given name
        const names = [a.name, b.name];
        const sorted = sortNamesByVietnameseAlphabet(names);
        const diff = sorted[0] === a.name ? -1 : 1;
        return sortDirection === 'asc' ? diff : -diff;
      } else if (sortCriteria === 'average') {
        const valA = a.average ?? -1;
        const valB = b.average ?? -1;
        if (valA !== valB) {
          return sortDirection === 'desc' ? valB - valA : valA - valB;
        }
        // tie-breaker: name alpha
        return a.name.localeCompare(b.name, 'vi');
      } else {
        const valA = (a.rec[sortCriteria] as number) ?? -1;
        const valB = (b.rec[sortCriteria] as number) ?? -1;
        if (valA !== valB) {
          return sortDirection === 'desc' ? valB - valA : valA - valB;
        }
        return (b.average ?? -1) - (a.average ?? -1);
      }
    });

    return list;
  }, [classRecords, searchTerm, sortCriteria, sortDirection]);

  // Compute Top 5 Podium for selected class (1 Gold, 2 Silver, 2 Bronze)
  // Support both 'all_year' (Cả năm - Điểm TB) and individual exam periods (GK1, HK1, GK2, HK2, KSCL 1-7)
  const top5Podium = useMemo(() => {
    let list = classRecords.map((rec) => {
      const { average, count, maxScore } = calculateStudentAverage(rec);
      let targetScore: number | null = null;
      let displayLabel = '';

      if (podiumPeriod === 'all_year') {
        targetScore = average;
        displayLabel = average !== null ? `ĐTB Cả năm: ${average.toFixed(1)}đ` : 'Chưa có điểm';
      } else {
        const colVal = rec[podiumPeriod] as number | undefined;
        targetScore = typeof colVal === 'number' && !isNaN(colVal) ? colVal : null;
        const colDef = EXAM_COLUMNS.find((c) => c.key === podiumPeriod);
        const colName = colDef?.shortLabel || podiumPeriod.toUpperCase();
        displayLabel = targetScore !== null ? `${colName}: ${targetScore}đ` : 'Chưa có điểm';
      }

      return {
        studentName: rec.studentName,
        record: rec,
        score: targetScore,
        average,
        count,
        maxScore,
        displayLabel,
      };
    });

    // Only include students who have a score in the selected period
    const scoredList = list.filter((s) => s.score !== null);

    scoredList.sort((a, b) => {
      if ((b.score ?? 0) !== (a.score ?? 0)) {
        return (b.score ?? 0) - (a.score ?? 0);
      }
      // Tie breaker 1: overall average
      if ((b.average ?? 0) !== (a.average ?? 0)) {
        return (b.average ?? 0) - (a.average ?? 0);
      }
      // Tie breaker 2: name alpha
      return a.studentName.localeCompare(b.studentName, 'vi');
    });

    const activeColDef = podiumPeriod === 'all_year' ? null : EXAM_COLUMNS.find((c) => c.key === podiumPeriod);
    const periodTitle = podiumPeriod === 'all_year' ? 'Cả Năm (Điểm Trung Bình)' : `Đợt thi: ${activeColDef?.label || activeColDef?.shortLabel || podiumPeriod.toUpperCase()}`;

    return {
      gold1: scoredList[0] || null,        // 1 Hạng Vàng (Quán Quân)
      silver1: scoredList[1] || null,      // 1st Hạng Bạc
      silver2: scoredList[2] || null,      // 2nd Hạng Bạc
      bronze1: scoredList[3] || null,      // 1st Hạng Đồng
      bronze2: scoredList[4] || null,      // 2nd Hạng Đồng
      totalScored: scoredList.length,
      periodTitle,
      isAllYear: podiumPeriod === 'all_year',
    };
  }, [classRecords, podiumPeriod]);

  // Handle Sync to Google Drive
  const handleSaveToDrive = async () => {
    setIsSyncingDrive(true);
    try {
      const token = await getAccessToken();
      if (!token || !currentUser) {
        onOpenGoogleDrive();
        onToast('Vui lòng đăng nhập Google Drive để lưu trữ điểm thi theo lớp', 'info');
        setIsSyncingDrive(false);
        return;
      }

      const jsonString = formatClassExamDataForDrive(selectedClass, classRecords);
      const res = await saveClassExamScoresToDrive(selectedClass, jsonString);

      const timeStr = new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      setLastSyncTime(timeStr);
      onToast(
        `Đã lưu điểm thi lớp "${selectedClass}" lên Google Drive!`,
        'success',
        `File: ${res.name}`
      );
    } catch (err: any) {
      onToast(
        'Lỗi khi lưu lên Google Drive: ' + (err?.message || 'Vui lòng kiểm tra lại kết nối'),
        'error'
      );
    } finally {
      setIsSyncingDrive(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-16">
      {/* Top Banner / Navigation Bar */}
      <div className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-blue-600 to-cyan-500 text-white flex items-center justify-center shadow-md shadow-indigo-500/20">
            <Calculator className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-slate-900 tracking-tight leading-tight flex items-center gap-2">
              <span>Sổ Quản Lý Điểm Thi & Khảo Sát Chất Lượng</span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 border border-blue-200">
                11 Cột Điểm
              </span>
            </h2>
            <p className="text-xs text-slate-500 font-medium">
              4 kỳ thi (GK1, HK1, GK2, HK2) & 7 lần KSCL • Tự động tính TB • Sắp xếp điểm • Lưu trữ Google Drive
            </p>
          </div>
        </div>

        {/* Right Actions: Class Selector & Google Drive Sync Button */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Class Picker */}
          <div className="flex items-center gap-1.5 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200">
            <GraduationCap className="w-4 h-4 text-slate-500" />
            <span className="text-xs font-bold text-slate-700">Lớp:</span>
            <select
              id="select-exam-class"
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setSearchTerm('');
              }}
              className="text-xs font-black bg-transparent text-slate-900 focus:outline-none cursor-pointer"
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

          {/* Google Drive Sync Button */}
          <button
            id="btn-sync-exam-drive"
            type="button"
            onClick={handleSaveToDrive}
            disabled={isSyncingDrive}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 active:scale-98 rounded-xl shadow-xs transition-all disabled:opacity-50"
            title="Lưu bảng điểm lớp này vào thư mục Google Drive"
          >
            <CloudUpload className={`w-4 h-4 ${isSyncingDrive ? 'animate-bounce' : ''}`} />
            <span>{isSyncingDrive ? 'Đang lưu Drive...' : 'Lưu vào Google Drive'}</span>
          </button>
        </div>
      </div>

      {/* Toolbar: Search, Sort Controls, Quick Stats */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          {/* Search box */}
          <div className="relative w-48 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm tên học sinh..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          {/* Sort Controller */}
          <div className="flex items-center gap-1.5 text-xs">
            <span className="font-bold text-slate-600">Sắp xếp theo:</span>
            <select
              value={sortCriteria}
              onChange={(e) => setSortCriteria(e.target.value as any)}
              className="text-xs font-bold bg-slate-50 text-slate-800 border border-slate-200 rounded-lg px-2.5 py-1.5 focus:bg-white focus:border-blue-500 focus:outline-none"
            >
              <option value="average">Điểm trung bình (ĐTB)</option>
              <option value="alpha">Tên A-Z (Theo tên chính)</option>
              <optgroup label="Kỳ thi chính khóa">
                <option value="gk1">Giữa kỳ 1 (GK1)</option>
                <option value="hk1">Học kỳ 1 (HK1)</option>
                <option value="gk2">Giữa kỳ 2 (GK2)</option>
                <option value="hk2">Học kỳ 2 (HK2)</option>
              </optgroup>
              <optgroup label="Khảo sát chất lượng">
                <option value="kscl1">KSCL Lần 1</option>
                <option value="kscl2">KSCL Lần 2</option>
                <option value="kscl3">KSCL Lần 3</option>
                <option value="kscl4">KSCL Lần 4</option>
                <option value="kscl5">KSCL Lần 5</option>
                <option value="kscl6">KSCL Lần 6</option>
                <option value="kscl7">KSCL Lần 7</option>
              </optgroup>
            </select>

            {/* Sort direction toggle button */}
            <button
              type="button"
              onClick={() => setSortDirection((prev) => (prev === 'desc' ? 'asc' : 'desc'))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-bold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition-colors"
              title="Đổi thứ tự tăng/giảm dần"
            >
              <ArrowUpDown className="w-3.5 h-3.5" />
              <span>{sortDirection === 'desc' ? 'Cao xuống Thấp' : 'Thấp lên Cao'}</span>
            </button>
          </div>
        </div>

        {/* Sync Status / Count info */}
        <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
          {lastSyncTime && (
            <span className="inline-flex items-center gap-1 text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              <span>Đã sao lưu Drive {lastSyncTime}</span>
            </span>
          )}
          <span>
            Sĩ số: <strong className="text-slate-800">{processedStudents.length}</strong> học sinh
          </span>
        </div>
      </div>

      {/* Main Score Table Container */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              {/* Top grouping headers */}
              <tr className="bg-slate-100/90 text-slate-700 border-b border-slate-200 font-black">
                <th rowSpan={2} className="p-3 w-10 text-center sticky left-0 bg-slate-100 z-10">
                  STT
                </th>
                <th rowSpan={2} className="p-3 min-w-[170px] sticky left-10 bg-slate-100 z-10">
                  Họ và Tên Học Sinh
                </th>
                <th colSpan={4} className="p-2 text-center bg-blue-100/80 text-blue-900 border-x border-slate-200">
                  4 KỲ THI CHÍNH KHÓA
                </th>
                <th colSpan={7} className="p-2 text-center bg-amber-100/80 text-amber-900 border-r border-slate-200">
                  7 LẦN KHẢO SÁT CHẤT LƯỢNG (KSCL)
                </th>
                <th rowSpan={2} className="p-3 text-center bg-emerald-100/90 text-emerald-950 min-w-[85px]">
                  ĐIỂM TB
                </th>
              </tr>

              {/* Sub headers for individual columns */}
              <tr className="bg-slate-50 text-slate-700 border-b border-slate-200 font-bold text-[11px]">
                {/* 4 Term Exams */}
                <th className="p-2 text-center w-16 bg-blue-50/60 border-l border-slate-200">GK1</th>
                <th className="p-2 text-center w-16 bg-blue-50/60">HK1</th>
                <th className="p-2 text-center w-16 bg-blue-50/60">GK2</th>
                <th className="p-2 text-center w-16 bg-blue-50/60 border-r border-slate-200">HK2</th>

                {/* 7 KSCL Exams */}
                <th className="p-2 text-center w-16 bg-amber-50/60">KS 1</th>
                <th className="p-2 text-center w-16 bg-amber-50/60">KS 2</th>
                <th className="p-2 text-center w-16 bg-amber-50/60">KS 3</th>
                <th className="p-2 text-center w-16 bg-amber-50/60">KS 4</th>
                <th className="p-2 text-center w-16 bg-amber-50/60">KS 5</th>
                <th className="p-2 text-center w-16 bg-amber-50/60">KS 6</th>
                <th className="p-2 text-center w-16 bg-amber-50/60 border-r border-slate-200">KS 7</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100 font-medium">
              {processedStudents.length === 0 ? (
                <tr>
                  <td colSpan={14} className="p-8 text-center text-slate-400">
                    Không tìm thấy học sinh nào trong lớp <strong>{selectedClass}</strong>.
                  </td>
                </tr>
              ) : (
                processedStudents.map((item, idx) => {
                  const { rec, name, average } = item;
                  const isTopAvg = average !== null && average >= 8.5;

                  return (
                    <tr
                      key={rec.id || name}
                      className="hover:bg-blue-50/40 transition-colors group"
                    >
                      {/* Index */}
                      <td className="p-2.5 text-center font-mono text-slate-400 font-bold sticky left-0 bg-white group-hover:bg-slate-50 z-10">
                        {idx + 1}
                      </td>

                      {/* Student info */}
                      <td className="p-2.5 sticky left-10 bg-white group-hover:bg-slate-50 z-10 border-r border-slate-100">
                        <div className="flex items-center gap-2">
                          {getStudentAvatarVisual(name, 'w-7 h-7', 'text-sm')}
                          <span className="font-extrabold text-slate-900 truncate max-w-[140px] block" title={name}>
                            {name}
                          </span>
                        </div>
                      </td>

                      {/* 4 Term Exam Inputs */}
                      {(['gk1', 'hk1', 'gk2', 'hk2'] as ExamColumnKey[]).map((key) => {
                        const val = rec[key];
                        return (
                          <td key={key} className="p-1.5 text-center bg-blue-50/20">
                            <input
                              type="number"
                              step="0.1"
                              min="0"
                              max="10"
                              value={val !== undefined && val !== null ? val : ''}
                              placeholder="-"
                              onChange={(e) => handleScoreChange(name, key, e.target.value)}
                              className={`w-14 px-1.5 py-1 text-center font-mono font-bold rounded-lg border text-xs transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-400 ${
                                val !== null && val !== undefined
                                  ? val >= 8.0
                                    ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                                    : val < 5.0
                                    ? 'bg-rose-50 text-rose-900 border-rose-300'
                                    : 'bg-white text-slate-900 border-slate-300'
                                  : 'bg-slate-50/80 text-slate-400 border-slate-200'
                              }`}
                            />
                          </td>
                        );
                      })}

                      {/* 7 KSCL Exam Inputs */}
                      {(['kscl1', 'kscl2', 'kscl3', 'kscl4', 'kscl5', 'kscl6', 'kscl7'] as ExamColumnKey[]).map(
                        (key) => {
                          const val = rec[key];
                          return (
                            <td key={key} className="p-1.5 text-center bg-amber-50/20">
                              <input
                                type="number"
                                step="0.1"
                                min="0"
                                max="10"
                                value={val !== undefined && val !== null ? val : ''}
                                placeholder="-"
                                onChange={(e) => handleScoreChange(name, key, e.target.value)}
                                className={`w-14 px-1.5 py-1 text-center font-mono font-bold rounded-lg border text-xs transition-all focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-400 ${
                                  val !== null && val !== undefined
                                    ? val >= 8.0
                                      ? 'bg-emerald-50 text-emerald-900 border-emerald-300'
                                      : val < 5.0
                                      ? 'bg-rose-50 text-rose-900 border-rose-300'
                                      : 'bg-white text-slate-900 border-slate-300'
                                    : 'bg-slate-50/80 text-slate-400 border-slate-200'
                                }`}
                              />
                            </td>
                          );
                        }
                      )}

                      {/* Calculated Average */}
                      <td className="p-2 text-center bg-emerald-50/60 font-mono font-black text-sm border-l border-slate-200">
                        {average !== null ? (
                          <span
                            className={`inline-block px-2 py-0.5 rounded-md ${
                              average >= 8.0
                                ? 'bg-emerald-200/90 text-emerald-950 font-black'
                                : average >= 6.5
                                ? 'bg-blue-100 text-blue-900'
                                : average >= 5.0
                                ? 'bg-amber-100 text-amber-900'
                                : 'bg-rose-100 text-rose-900'
                            }`}
                          >
                            {average.toFixed(1)}
                          </span>
                        ) : (
                          <span className="text-slate-300 font-normal">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer with instructions */}
        <div className="p-3 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between text-[11px] text-slate-500 font-medium gap-2">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-blue-600 shrink-0" />
            <span>
              Nhập điểm trực tiếp vào từng ô (thang điểm 0 - 10, hỗ trợ số thập phân như 8.5, 9.2). Điểm được tự động lưu ngay khi nhập.
            </span>
          </div>
          <span className="text-slate-400 font-mono">Xanh lá: ≥ 8.0 • Đỏ: &lt; 5.0</span>
        </div>
      </div>

      {/* ========================================================= */}
      {/* SECTION: VINH DANH 5 NGƯỜI ĐIỂM CAO NHẤT LỚP (1 VÀNG, 2 BẠC, 2 ĐỒNG) */}
      {/* ========================================================= */}
      <div className="bg-gradient-to-b from-amber-500/15 via-amber-500/5 to-white rounded-3xl p-6 sm:p-7 border-2 border-amber-300 shadow-md space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-3 border-b border-amber-200/80">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-amber-500 to-yellow-400 text-white flex items-center justify-center shadow-md shadow-amber-500/30">
              <Trophy className="w-6 h-6 text-amber-950" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-amber-950 tracking-tight flex flex-wrap items-center gap-2">
                <span>Bảng Vinh Danh 5 Học Sinh Xuất Sắc Nhất</span>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-amber-200 text-amber-900 font-extrabold border border-amber-300">
                  {selectedClass}
                </span>
              </h3>
              <p className="text-xs text-amber-900/80 font-medium mt-0.5">
                Đang vinh danh theo: <strong className="text-amber-950 underline">{top5Podium.periodTitle}</strong> (1 Vàng • 2 Bạc • 2 Đồng)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-amber-900 bg-amber-100/90 px-3 py-1.5 rounded-xl border border-amber-200 whitespace-nowrap">
              Đã có điểm: <strong>{top5Podium.totalScored}</strong> em
            </span>
          </div>
        </div>

        {/* PERIOD SELECTOR PILLS */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-amber-950 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              <span>Chọn Đợt Thi Cần Vinh Danh:</span>
            </span>
            <span className="text-[11px] text-slate-500 font-medium">
              Bấm chọn từng đợt hoặc Cả năm
            </span>
          </div>

          {/* Quick Filter Buttons: All year, GK/HK terms, KSCL tests */}
          <div className="flex flex-wrap items-center gap-1.5 p-2 bg-amber-50/80 rounded-2xl border border-amber-200/90">
            {/* CẢ NĂM BUTTON */}
            <button
              type="button"
              id="btn-podium-all-year"
              onClick={() => setPodiumPeriod('all_year')}
              className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all shadow-2xs flex items-center gap-1.5 ${
                podiumPeriod === 'all_year'
                  ? 'bg-amber-500 text-amber-950 ring-2 ring-amber-400 shadow-md scale-102 font-extrabold'
                  : 'bg-white text-slate-700 hover:bg-amber-100 border border-slate-200 hover:border-amber-300'
              }`}
            >
              <Crown className="w-3.5 h-3.5 text-amber-900" />
              <span>🏆 Cả Năm (Điểm TB)</span>
            </button>

            <span className="h-4 w-px bg-amber-300 mx-1 hidden sm:inline-block" />

            {/* MAIN TERM EXAMS: GK1, HK1, GK2, HK2 */}
            {EXAM_COLUMNS.filter((c) => c.group === 'term').map((col) => {
              const isSelected = podiumPeriod === col.key;
              return (
                <button
                  key={col.key}
                  id={`btn-podium-${col.key}`}
                  type="button"
                  onClick={() => setPodiumPeriod(col.key)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs ${
                    isSelected
                      ? 'bg-blue-600 text-white ring-2 ring-blue-400 shadow-md scale-102 font-extrabold'
                      : 'bg-white text-blue-900 hover:bg-blue-50 border border-blue-200'
                  }`}
                >
                  {col.shortLabel}
                </button>
              );
            })}

            <span className="h-4 w-px bg-amber-300 mx-1 hidden sm:inline-block" />

            {/* KSCL EXAMS: KSCL 1 to KSCL 7 */}
            {EXAM_COLUMNS.filter((c) => c.group === 'kscl').map((col) => {
              const isSelected = podiumPeriod === col.key;
              return (
                <button
                  key={col.key}
                  id={`btn-podium-${col.key}`}
                  type="button"
                  onClick={() => setPodiumPeriod(col.key)}
                  className={`px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all shadow-2xs ${
                    isSelected
                      ? 'bg-amber-600 text-white ring-2 ring-amber-400 shadow-md scale-102 font-extrabold'
                      : 'bg-white text-amber-950 hover:bg-amber-100 border border-amber-200'
                  }`}
                >
                  {col.shortLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* 5-Student Podium Layout: [Silver 1] [Bronze 1] [GOLD 1 - Center] [Silver 2] [Bronze 2] */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 pt-2 items-end">
          {/* 1. HẠNG BẠC 1 (#2) */}
          <div className="flex flex-col items-center bg-white/90 backdrop-blur-xs p-4 rounded-2xl border border-slate-200 shadow-2xs hover:shadow-md transition-all text-center">
            <div className="relative mb-2">
              {top5Podium.silver1
                ? getStudentAvatarVisual(top5Podium.silver1.studentName, 'w-14 h-14', 'text-2xl')
                : <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-slate-300"><User className="w-6 h-6" /></div>}
              <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-slate-400 text-white font-black text-xs flex items-center justify-center ring-2 ring-white shadow-2xs">
                🥈
              </span>
            </div>

            <div className="w-full">
              <span className="text-xs font-black text-slate-800 truncate block leading-tight">
                {top5Podium.silver1 ? top5Podium.silver1.studentName : 'Chưa có'}
              </span>
              <span className="text-[11px] font-mono font-black text-slate-600 block mt-1">
                {top5Podium.silver1?.score !== null && top5Podium.silver1?.score !== undefined
                  ? top5Podium.silver1.displayLabel
                  : '-'}
              </span>
            </div>

            <div className="w-full py-2 bg-slate-200/90 rounded-xl mt-3 flex flex-col items-center justify-center font-extrabold text-slate-700 shadow-inner">
              <span className="text-xs font-black">HẠNG BẠC</span>
              <span className="text-[10px] text-slate-500 font-semibold">Top 2 lớp</span>
            </div>
          </div>

          {/* 2. HẠNG ĐỒNG 1 (#4) */}
          <div className="flex flex-col items-center bg-white/90 backdrop-blur-xs p-4 rounded-2xl border border-amber-200/70 shadow-2xs hover:shadow-md transition-all text-center">
            <div className="relative mb-2">
              {top5Podium.bronze1
                ? getStudentAvatarVisual(top5Podium.bronze1.studentName, 'w-14 h-14', 'text-2xl')
                : <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-slate-300"><User className="w-6 h-6" /></div>}
              <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-700 text-white font-black text-xs flex items-center justify-center ring-2 ring-white shadow-2xs">
                🥉
              </span>
            </div>

            <div className="w-full">
              <span className="text-xs font-black text-slate-800 truncate block leading-tight">
                {top5Podium.bronze1 ? top5Podium.bronze1.studentName : 'Chưa có'}
              </span>
              <span className="text-[11px] font-mono font-black text-amber-800 block mt-1">
                {top5Podium.bronze1?.score !== null && top5Podium.bronze1?.score !== undefined
                  ? top5Podium.bronze1.displayLabel
                  : '-'}
              </span>
            </div>

            <div className="w-full py-2 bg-amber-200/80 rounded-xl mt-3 flex flex-col items-center justify-center font-extrabold text-amber-900 shadow-inner">
              <span className="text-xs font-black">HẠNG ĐỒNG</span>
              <span className="text-[10px] text-amber-800 font-semibold">Top 4 lớp</span>
            </div>
          </div>

          {/* 3. HẠNG VÀNG - QUÁN QUÂN (#1 - CENTER & NỔI BẬT NHẤT) */}
          <div className="col-span-2 sm:col-span-1 flex flex-col items-center bg-gradient-to-b from-amber-100 via-amber-50 to-white p-5 rounded-2xl border-2 border-amber-400 shadow-lg scale-105 z-10 text-center">
            <div className="relative mb-2 animate-bounce-short">
              {top5Podium.gold1
                ? getStudentAvatarVisual(top5Podium.gold1.studentName, 'w-18 h-18', 'text-4xl')
                : <div className="w-18 h-18 rounded-2xl bg-amber-100 flex items-center justify-center text-amber-400"><User className="w-8 h-8" /></div>}
              <span className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-yellow-300 text-amber-950 font-black text-base flex items-center justify-center ring-2 ring-white shadow-md">
                👑
              </span>
            </div>

            <div className="w-full">
              <span className="text-sm font-black text-amber-950 truncate block leading-tight">
                {top5Podium.gold1 ? top5Podium.gold1.studentName : 'Chưa có dữ liệu'}
              </span>
              <span className="text-xs font-mono font-black text-amber-800 block mt-1">
                {top5Podium.gold1?.score !== null && top5Podium.gold1?.score !== undefined
                  ? top5Podium.gold1.displayLabel
                  : '-'}
              </span>
            </div>

            <div className="w-full py-2.5 bg-gradient-to-r from-amber-400 via-amber-500 to-yellow-400 rounded-xl mt-3 flex flex-col items-center justify-center font-black text-amber-950 shadow-md">
              <span className="text-xs tracking-wider">HẠNG VÀNG 🥇</span>
              <span className="text-[10px] text-amber-900 uppercase font-black">QUÁN QUÂN ({podiumPeriod === 'all_year' ? 'CẢ NĂM' : podiumPeriod.toUpperCase()})</span>
            </div>
          </div>

          {/* 4. HẠNG BẠC 2 (#3) */}
          <div className="flex flex-col items-center bg-white/90 backdrop-blur-xs p-4 rounded-2xl border border-slate-200 shadow-2xs hover:shadow-md transition-all text-center">
            <div className="relative mb-2">
              {top5Podium.silver2
                ? getStudentAvatarVisual(top5Podium.silver2.studentName, 'w-14 h-14', 'text-2xl')
                : <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-slate-300"><User className="w-6 h-6" /></div>}
              <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-slate-400 text-white font-black text-xs flex items-center justify-center ring-2 ring-white shadow-2xs">
                🥈
              </span>
            </div>

            <div className="w-full">
              <span className="text-xs font-black text-slate-800 truncate block leading-tight">
                {top5Podium.silver2 ? top5Podium.silver2.studentName : 'Chưa có'}
              </span>
              <span className="text-[11px] font-mono font-black text-slate-600 block mt-1">
                {top5Podium.silver2?.score !== null && top5Podium.silver2?.score !== undefined
                  ? top5Podium.silver2.displayLabel
                  : '-'}
              </span>
            </div>

            <div className="w-full py-2 bg-slate-200/90 rounded-xl mt-3 flex flex-col items-center justify-center font-extrabold text-slate-700 shadow-inner">
              <span className="text-xs font-black">HẠNG BẠC</span>
              <span className="text-[10px] text-slate-500 font-semibold">Top 3 lớp</span>
            </div>
          </div>

          {/* 5. HẠNG ĐỒNG 2 (#5) */}
          <div className="flex flex-col items-center bg-white/90 backdrop-blur-xs p-4 rounded-2xl border border-amber-200/70 shadow-2xs hover:shadow-md transition-all text-center">
            <div className="relative mb-2">
              {top5Podium.bronze2
                ? getStudentAvatarVisual(top5Podium.bronze2.studentName, 'w-14 h-14', 'text-2xl')
                : <div className="w-14 h-14 rounded-xl bg-slate-100 flex items-center justify-center text-slate-300"><User className="w-6 h-6" /></div>}
              <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-amber-700 text-white font-black text-xs flex items-center justify-center ring-2 ring-white shadow-2xs">
                🥉
              </span>
            </div>

            <div className="w-full">
              <span className="text-xs font-black text-slate-800 truncate block leading-tight">
                {top5Podium.bronze2 ? top5Podium.bronze2.studentName : 'Chưa có'}
              </span>
              <span className="text-[11px] font-mono font-black text-amber-800 block mt-1">
                {top5Podium.bronze2?.score !== null && top5Podium.bronze2?.score !== undefined
                  ? top5Podium.bronze2.displayLabel
                  : '-'}
              </span>
            </div>

            <div className="w-full py-2 bg-amber-200/80 rounded-xl mt-3 flex flex-col items-center justify-center font-extrabold text-amber-900 shadow-inner">
              <span className="text-xs font-black">HẠNG ĐỒNG</span>
              <span className="text-[10px] text-amber-800 font-semibold">Top 5 lớp</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
