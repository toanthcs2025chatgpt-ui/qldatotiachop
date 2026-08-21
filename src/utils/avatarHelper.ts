export interface PresetAvatar {
  id: string;
  name: string;
  gender: 'boy' | 'girl' | 'fun';
  icon: string; // Emoji
  bgGradient: string;
  tag: string;
}

export const PRESET_AVATARS: PresetAvatar[] = [
  // Boys - Cool & Năng động
  { id: 'b1', name: 'Siêu Nhân Nhí', gender: 'boy', icon: '🦸‍♂️', bgGradient: 'from-blue-500 to-cyan-400', tag: 'Cool' },
  { id: 'b2', name: 'Thám Tử Lừng Danh', gender: 'boy', icon: '🕵️‍♂️', bgGradient: 'from-amber-600 to-orange-500', tag: 'Thông thái' },
  { id: 'b3', name: 'Nhà Du Hành', gender: 'boy', icon: '🧑‍🚀', bgGradient: 'from-indigo-600 to-blue-500', tag: 'Khám phá' },
  { id: 'b4', name: 'Ninja Siêu Phàm', gender: 'boy', icon: '🥷', bgGradient: 'from-slate-700 to-slate-900', tag: 'Nhanh nhẹn' },
  { id: 'b5', name: 'Phù Thủy Học Đường', gender: 'boy', icon: '🧙‍♂️', bgGradient: 'from-purple-600 to-indigo-600', tag: 'Sáng tạo' },
  { id: 'b6', name: 'Cầu Thủ Ngôi Sao', gender: 'boy', icon: '⚽', bgGradient: 'from-emerald-500 to-teal-400', tag: 'Năng nổ' },
  { id: 'b7', name: 'Nhà Bác Học', gender: 'boy', icon: '👨‍🔬', bgGradient: 'from-cyan-600 to-blue-600', tag: 'Chăm chỉ' },
  { id: 'b8', name: 'Vua Trò Chơi', gender: 'boy', icon: '🎮', bgGradient: 'from-violet-600 to-fuchsia-600', tag: 'Vui vẻ' },

  // Girls - Dễ thương & Xinh xắn
  { id: 'g1', name: 'Công Chúa Nhí', gender: 'girl', icon: '👸', bgGradient: 'from-pink-400 to-rose-400', tag: 'Dễ thương' },
  { id: 'g2', name: 'Siêu Nữ Anh Hùng', gender: 'girl', icon: '🦸‍♀️', bgGradient: 'from-rose-500 to-orange-400', tag: 'Mạnh mẽ' },
  { id: 'g3', name: 'Họa Sĩ Nhí', gender: 'girl', icon: '👩‍🎨', bgGradient: 'from-amber-400 to-pink-500', tag: 'Sáng tạo' },
  { id: 'g4', name: 'Nàng Tiên Xanh', gender: 'girl', icon: '🧚‍♀️', bgGradient: 'from-teal-400 to-emerald-400', tag: 'Nhẹ nhàng' },
  { id: 'g5', name: 'Nhà Khoa Học', gender: 'girl', icon: '👩‍🔬', bgGradient: 'from-sky-400 to-indigo-500', tag: 'Thông minh' },
  { id: 'g6', name: 'Bé Mèo Dễ Thương', gender: 'girl', icon: '🐱', bgGradient: 'from-pink-300 to-purple-300', tag: 'Kute' },
  { id: 'g7', name: 'Thỏ Con Chăm Chỉ', gender: 'girl', icon: '🐰', bgGradient: 'from-fuchsia-400 to-pink-400', tag: 'Chăm ngoan' },
  { id: 'g8', name: 'Học Sinh Ưu Tú', gender: 'girl', icon: '👧', bgGradient: 'from-red-400 to-rose-400', tag: 'Gương mẫu' },

  // Fun / Cute Pets & Mascots
  { id: 'f1', name: 'Cún Cưng Hí Hửng', gender: 'fun', icon: '🐶', bgGradient: 'from-amber-400 to-orange-400', tag: 'Nhiệt tình' },
  { id: 'f2', name: 'Gấu Trúc Dễ Thương', gender: 'fun', icon: '🐼', bgGradient: 'from-slate-600 to-slate-400', tag: 'Đáng yêu' },
  { id: 'f3', name: 'Khủng Long Xanh', gender: 'fun', icon: '🦖', bgGradient: 'from-emerald-600 to-green-400', tag: 'Cool ngầu' },
  { id: 'f4', name: 'Sư Tử Lãnh Đạo', gender: 'fun', icon: '🦁', bgGradient: 'from-amber-500 to-yellow-400', tag: 'Bản lĩnh' },
  { id: 'f5', name: 'Cáo Con Lém Lỉnh', gender: 'fun', icon: '🦊', bgGradient: 'from-orange-500 to-red-400', tag: 'Nhanh trí' },
  { id: 'f6', name: 'Cú Mèo Thông Thái', gender: 'fun', icon: '🦉', bgGradient: 'from-indigo-500 to-slate-700', tag: 'Hiểu bài' },
  { id: 'f7', name: 'Kỳ Lân Cầu Vồng', gender: 'fun', icon: '🦄', bgGradient: 'from-fuchsia-500 to-cyan-400', tag: 'Diệu kỳ' },
  { id: 'f8', name: 'Ngôi Sao Sáng', gender: 'fun', icon: '⭐', bgGradient: 'from-yellow-400 to-amber-500', tag: 'Xuất sắc' },
];

const STORAGE_KEY_STUDENT_AVATARS = 'teacher_log_student_avatars_v1';

export interface StudentAvatarData {
  studentName: string;
  avatarType: 'preset' | 'custom';
  presetId?: string;
  customUrl?: string; // base64 or URL
  gender?: 'boy' | 'girl' | 'fun';
}

export function getSavedStudentAvatars(): Record<string, StudentAvatarData> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_STUDENT_AVATARS);
    if (!raw) return {};
    return JSON.parse(raw);
  } catch (e) {
    console.error('Failed to load student avatars', e);
    return {};
  }
}

export function saveStudentAvatar(data: StudentAvatarData): void {
  try {
    const avatars = getSavedStudentAvatars();
    avatars[data.studentName.toLowerCase().trim()] = data;
    localStorage.setItem(STORAGE_KEY_STUDENT_AVATARS, JSON.stringify(avatars));
  } catch (e) {
    console.error('Failed to save student avatar', e);
  }
}

// Deterministic default avatar selection based on Vietnamese name
export function getDefaultAvatarForStudent(name: string): PresetAvatar {
  const clean = name.trim().toLowerCase();
  
  // Detect female names in Vietnamese
  const femaleIndicators = ['thị', 'thi', 'ngọc', 'huyền', 'linh', 'hương', 'trang', 'lan', 'mai', 'phương', 'hà', 'nhi', 'vy', 'anh', 'quỳnh', 'my', 'chi', 'thảo', 'nhung', 'hằng', 'nga', 'yến', 'ngân', 'tuyết', 'oanh', 'trâm', 'vi'];
  const nameParts = clean.split(/\s+/);
  const lastPart = nameParts[nameParts.length - 1] || '';
  const middlePart = nameParts.slice(1, -1).join(' ');

  const isFemale = femaleIndicators.some((word) => lastPart.includes(word) || middlePart.includes(word));

  // Compute a simple hash
  let hash = 0;
  for (let i = 0; i < clean.length; i++) {
    hash = (hash << 5) - hash + clean.charCodeAt(i);
    hash |= 0;
  }
  const positiveHash = Math.abs(hash);

  if (isFemale) {
    const girls = PRESET_AVATARS.filter((a) => a.gender === 'girl');
    return girls[positiveHash % girls.length];
  } else {
    const boys = PRESET_AVATARS.filter((a) => a.gender === 'boy');
    return boys[positiveHash % boys.length];
  }
}
