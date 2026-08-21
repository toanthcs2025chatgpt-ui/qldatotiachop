export interface CriteriaConfig {
  id: string;
  name: string;
  points: number;
  type: 'positive' | 'negative';
  icon: string; // Lucide icon key
  color: string;
  bgColor: string;
  borderColor: string;
  badgeBg: string;
  badgeText: string;
}

export const POSITIVE_CRITERIA: CriteriaConfig[] = [
  {
    id: 'pos_board',
    name: 'Xung phong lên bảng làm bài',
    points: 10,
    type: 'positive',
    icon: 'Presentation',
    color: 'text-amber-600',
    bgColor: 'bg-amber-50 hover:bg-amber-100/90',
    borderColor: 'border-amber-200',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-800',
  },
  {
    id: 'pos_diligent',
    name: 'Chăm chỉ luyện tập',
    points: 10,
    type: 'positive',
    icon: 'Flame',
    color: 'text-orange-600',
    bgColor: 'bg-orange-50 hover:bg-orange-100/90',
    borderColor: 'border-orange-200',
    badgeBg: 'bg-orange-100',
    badgeText: 'text-orange-800',
  },
  {
    id: 'pos_discuss',
    name: 'Mạnh dạn trao đổi bài và hỏi bài thầy',
    points: 10,
    type: 'positive',
    icon: 'MessageSquareQuestion',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50 hover:bg-blue-100/90',
    borderColor: 'border-blue-200',
    badgeBg: 'bg-blue-100',
    badgeText: 'text-blue-800',
  },
  {
    id: 'pos_creative',
    name: 'Có tính sáng tạo',
    points: 10,
    type: 'positive',
    icon: 'Lightbulb',
    color: 'text-emerald-600',
    bgColor: 'bg-emerald-50 hover:bg-emerald-100/90',
    borderColor: 'border-emerald-200',
    badgeBg: 'bg-emerald-100',
    badgeText: 'text-emerald-800',
  },
  {
    id: 'pos_hard_problem',
    name: 'Xung phong làm bài khó',
    points: 10,
    type: 'positive',
    icon: 'Award',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50 hover:bg-purple-100/90',
    borderColor: 'border-purple-200',
    badgeBg: 'bg-purple-100',
    badgeText: 'text-purple-800',
  },
];

export const NEGATIVE_CRITERIA: CriteriaConfig[] = [
  {
    id: 'neg_late',
    name: 'Đến lớp muộn',
    points: -5,
    type: 'negative',
    icon: 'AlarmClockOff',
    color: 'text-rose-600',
    bgColor: 'bg-rose-50 hover:bg-rose-100/90',
    borderColor: 'border-rose-200',
    badgeBg: 'bg-rose-100',
    badgeText: 'text-rose-800',
  },
  {
    id: 'neg_no_hw',
    name: 'Không làm BTVN',
    points: -5,
    type: 'negative',
    icon: 'FileX',
    color: 'text-red-600',
    bgColor: 'bg-red-50 hover:bg-red-100/90',
    borderColor: 'border-red-200',
    badgeBg: 'bg-red-100',
    badgeText: 'text-red-800',
  },
  {
    id: 'neg_talk_distracted',
    name: 'Nói chuyện và làm việc riêng',
    points: -5,
    type: 'negative',
    icon: 'VolumeX',
    color: 'text-pink-600',
    bgColor: 'bg-pink-50 hover:bg-pink-100/90',
    borderColor: 'border-pink-200',
    badgeBg: 'bg-pink-100',
    badgeText: 'text-pink-800',
  },
  {
    id: 'neg_unfocused',
    name: 'Không tập trung nghe giảng',
    points: -5,
    type: 'negative',
    icon: 'EyeOff',
    color: 'text-orange-600',
    bgColor: 'bg-orange-50 hover:bg-orange-100/90',
    borderColor: 'border-orange-200',
    badgeBg: 'bg-orange-100',
    badgeText: 'text-orange-800',
  },
  {
    id: 'neg_messy_writing',
    name: 'Trình bày bài lủng củng và viết ẩu',
    points: -5,
    type: 'negative',
    icon: 'PenTool',
    color: 'text-amber-700',
    bgColor: 'bg-amber-50 hover:bg-amber-100/90',
    borderColor: 'border-amber-200',
    badgeBg: 'bg-amber-100',
    badgeText: 'text-amber-800',
  },
  {
    id: 'neg_careless_calc',
    name: 'Tính toán còn ẩu',
    points: -5,
    type: 'negative',
    icon: 'Calculator',
    color: 'text-yellow-700',
    bgColor: 'bg-yellow-50 hover:bg-yellow-100/90',
    borderColor: 'border-yellow-200',
    badgeBg: 'bg-yellow-100',
    badgeText: 'text-yellow-800',
  },
];

const CUSTOM_CRITERIA_STORAGE_KEY = 'teacher_notebook_custom_criteria_v1';

/**
 * Load all custom criteria added by user from localStorage
 */
export function getSavedCustomCriteria(): CriteriaConfig[] {
  try {
    const raw = localStorage.getItem(CUSTOM_CRITERIA_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error loading custom criteria:', err);
    return [];
  }
}

/**
 * Save custom criteria list to localStorage
 */
export function saveCustomCriteria(criteria: CriteriaConfig[]): void {
  try {
    localStorage.setItem(CUSTOM_CRITERIA_STORAGE_KEY, JSON.stringify(criteria));
  } catch (err) {
    console.error('Error saving custom criteria:', err);
  }
}

/**
 * Add a new custom criterion
 */
export function addCustomCriterion(
  name: string,
  type: 'positive' | 'negative',
  customPoints?: number,
  icon = 'Sparkles'
): CriteriaConfig {
  const customList = getSavedCustomCriteria();
  const id = `custom_${type}_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
  
  const points = typeof customPoints === 'number'
    ? customPoints
    : type === 'positive' ? 10 : -5;

  const isPositive = type === 'positive';
  const newCriterion: CriteriaConfig = {
    id,
    name: name.trim(),
    points,
    type,
    icon: icon || (isPositive ? 'Sparkles' : 'AlertCircle'),
    color: isPositive ? 'text-teal-600' : 'text-purple-600',
    bgColor: isPositive ? 'bg-teal-50 hover:bg-teal-100/90' : 'bg-purple-50 hover:bg-purple-100/90',
    borderColor: isPositive ? 'border-teal-200' : 'border-purple-200',
    badgeBg: isPositive ? 'bg-teal-100' : 'bg-purple-100',
    badgeText: isPositive ? 'text-teal-800' : 'text-purple-800',
  };

  customList.push(newCriterion);
  saveCustomCriteria(customList);
  return newCriterion;
}

/**
 * Delete a custom criterion by ID
 */
export function deleteCustomCriterion(id: string): void {
  const customList = getSavedCustomCriteria();
  const filtered = customList.filter((c) => c.id !== id);
  saveCustomCriteria(filtered);
}

/**
 * Get full criteria list (default + custom) for positive or negative
 */
export function getMergedCriteria(type: 'positive' | 'negative'): CriteriaConfig[] {
  const defaultList = type === 'positive' ? POSITIVE_CRITERIA : NEGATIVE_CRITERIA;
  const customList = getSavedCustomCriteria().filter((c) => c.type === type);
  return [...defaultList, ...customList];
}

