import { LessonSession, StudentEvaluation } from '../types';

/**
 * Format date string to Vietnamese display format (DD/MM/YYYY)
 */
export function formatDateVN(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return dateStr;
}

/**
 * Generate full class summary text suitable for posting in class Zalo group / parents group
 */
export function formatFullSessionMessage(session: LessonSession): string {
  const dateFormatted = formatDateVN(session.date);
  const totalStudents = session.students.length;
  const attendedCount = session.students.filter(s => s.attended).length;
  const hwCompletedCount = session.students.filter(s => s.homeworkCompleted).length;
  const activeCount = session.students.filter(s => s.activelyParticipating).length;
  const focusedCount = session.students.filter(s => s.focused).length;
  const selfDisciplinedCount = session.students.filter(s => s.selfDisciplined).length;
  const goodProgressCount = session.students.filter(s => s.goodProgress).length;
  const distractedCount = session.students.filter(s => s.distracted).length;
  const needSupportCount = session.students.filter(s => s.needsSupport).length;

  let text = `📢 BÁO CÁO NHẬN XÉT BUỔI HỌC\n`;
  text += `━━━━━━━━━━━━━━━━━━━━━\n`;
  text += `📚 Lớp: ${session.className}\n`;
  text += `🗓️ Ngày: ${dateFormatted} | ⏰ Giờ: ${session.time}\n`;
  text += `📖 Nội dung bài học: ${session.lessonContent || '(Chưa ghi)'}\n`;
  if (session.homeworkAssigned) {
    text += `📝 Bài tập về nhà: ${session.homeworkAssigned}\n`;
  }
  text += `━━━━━━━━━━━━━━━━━━━━━\n`;
  text += `📊 TỔNG QUAN TÌNH HÌNH LỚP:\n`;
  text += `• Sĩ số tham gia: ${attendedCount}/${totalStudents} học sinh\n`;
  text += `• Hoàn thành BTVN: ${hwCompletedCount}/${totalStudents} học sinh\n`;
  if (activeCount > 0) text += `• Hăng hái phát biểu: ${activeCount} học sinh\n`;
  if (focusedCount > 0) text += `• Tập trung nghe giảng: ${focusedCount} học sinh\n`;
  if (selfDisciplinedCount > 0) text += `• Tự giác luyện tập: ${selfDisciplinedCount} học sinh\n`;
  if (goodProgressCount > 0) text += `• Tiếp thu tốt / Tiến bộ: ${goodProgressCount} học sinh\n`;
  if (distractedCount > 0) text += `• Nói chuyện riêng / Mất tập trung: ${distractedCount} học sinh\n`;
  if (needSupportCount > 0) {
    text += `• Cần chú ý / Phụ đạo thêm: ${needSupportCount} học sinh\n`;
  }

  if (session.students.length > 0) {
    text += `\n📋 CHI TIẾT TỪNG HỌC SINH:\n`;
    session.students.forEach((s, idx) => {
      text += `\n${idx + 1}. ${s.name}:\n`;
      const badges: string[] = [];
      badges.push(s.attended ? '✅ Đi học đầy đủ' : '❌ Vắng mặt');
      badges.push(s.homeworkCompleted ? '✅ Đã nộp BTVN' : '⚠️ Chưa hoàn thành BTVN');
      if (s.activelyParticipating) badges.push('🌟 Hăng hái phát biểu');
      if (s.focused) badges.push('🎯 Tập trung nghe giảng');
      if (s.selfDisciplined) badges.push('⚡ Tự giác luyện tập');
      if (s.goodProgress) badges.push('📈 Tiếp thu tốt/tiến bộ');
      if (s.distracted) badges.push('⚠️ Còn nói chuyện/việc riêng');
      if (s.needsSupport) badges.push('🔍 Cần chú ý / phụ đạo thêm');

      text += `   - Trạng thái: ${badges.join(', ')}\n`;
      if (s.note && s.note.trim()) {
        text += `   - Nhận xét riêng: ${s.note.trim()}\n`;
      }
    });
  }

  if (session.generalFeedback && session.generalFeedback.trim()) {
    text += `\n━━━━━━━━━━━━━━━━━━━━━\n`;
    text += `💬 NHẬN XÉT CHUNG CỦA GIÁO VIÊN:\n`;
    text += `${session.generalFeedback.trim()}\n`;
  }

  text += `━━━━━━━━━━━━━━━━━━━━━\n`;
  text += `Trân trọng thông báo đến Quý phụ huynh! 🙏`;
  return text;
}

/**
 * Generate individual student feedback text to send privately to a student's parent
 */
export function formatSingleStudentMessage(session: LessonSession, student: StudentEvaluation): string {
  const dateFormatted = formatDateVN(session.date);

  let text = `Kính gửi Quý phụ huynh em ${student.name},\n`;
  text += `Thầy/Cô xin gửi thông tin nhận xét buổi học ngày ${dateFormatted} (${session.time}) của em:\n\n`;
  text += `📚 Lớp: ${session.className}\n`;
  text += `📖 Nội dung bài học: ${session.lessonContent || '(Theo phân phối chương trình)'}\n`;
  if (session.homeworkAssigned) {
    text += `📝 Bài tập về nhà được giao: ${session.homeworkAssigned}\n`;
  }
  text += `\n📌 ĐÁNH GIÁ CỦA GIÁO VIÊN:\n`;
  text += `• Chuyên cần: ${student.attended ? 'Có mặt đúng giờ' : 'Vắng mặt'}\n`;
  text += `• Chuẩn bị bài/BTVN: ${student.homeworkCompleted ? 'Hoàn thành tốt' : 'Chưa hoàn thành đầy đủ'}\n`;

  // Attitude details
  const attitudes: string[] = [];
  if (student.focused) attitudes.push('Tập trung cao độ, chú ý nghe giảng');
  if (student.activelyParticipating) attitudes.push('Hăng hái phát biểu xây dựng bài');
  if (student.selfDisciplined) attitudes.push('Tự giác làm bài và tích cực luyện tập');
  if (student.goodProgress) attitudes.push('Tiếp thu nhanh, có sự tiến bộ');

  if (attitudes.length > 0) {
    text += `• Tinh thần & Thái độ học tập: ${attitudes.join('; ')}\n`;
  } else {
    text += `• Thái độ học tập: Ổn định\n`;
  }

  // Reminders / notices
  const notices: string[] = [];
  if (student.distracted) {
    notices.push('Trong giờ còn đôi lúc mất tập trung / nói chuyện riêng, cần chú ý hơn');
  }
  if (student.needsSupport) {
    notices.push('Cần dành thêm thời gian ôn lại kiến thức và làm thêm bài tập phụ đạo');
  }

  if (notices.length > 0) {
    text += `• Điểm cần nhắc nhở & Phối hợp: ${notices.join('. ')}.\n`;
  }

  if (student.note && student.note.trim()) {
    text += `• Nhận xét chi tiết: ${student.note.trim()}\n`;
  }

  if (session.generalFeedback && session.generalFeedback.trim()) {
    text += `\n💡 Nhận xét chung ca học: ${session.generalFeedback.trim()}\n`;
  }

  text += `\nKính mong Quý phụ huynh cùng phối hợp nhắc nhở và đồng hành cùng con. Trân trọng! 🌸`;
  return text;
}
