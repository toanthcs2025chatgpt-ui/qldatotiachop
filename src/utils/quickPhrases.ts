export const STUDENT_QUICK_TAGS = [
  'Tập trung cao độ, chú ý nghe giảng',
  'Tự giác làm bài và luyện tập',
  'Hăng hái phát biểu xây dựng bài',
  'Tiếp thu bài nhanh, tính toán cẩn thận',
  'Tiến bộ rõ rệt so với các buổi trước',
  'Nắm chắc lý thuyết, làm tốt bài nâng cao',
  'Hay nói chuyện riêng trong giờ học',
  'Còn mất tập trung, làm việc riêng',
  'Chưa tự giác làm bài, cần nhắc nhở',
  'Chưa hoàn thành đủ BTVN',
  'Tính toán còn ẩu, cần trình bày sạch đẹp hơn',
  'Còn rụt rè, cần chủ động hỏi bài',
  'Cần phụ đạo thêm dạng bài này',
];

export interface FeedbackCategory {
  id: string;
  name: string;
  emoji: string;
  templates: string[];
}

export const GENERAL_FEEDBACK_CATEGORIES: FeedbackCategory[] = [
  {
    id: 'encouragement',
    name: 'Khen ngợi & Truyền cảm hứng',
    emoji: '🌟',
    templates: [
      'Hôm nay cả lớp học tập với tinh thần rất tuyệt vời! Các con chủ động tương tác, đặt nhiều câu hỏi hay và tư duy bài học rất nhạy bén. Thầy/Cô tin rằng với sự quyết tâm và chăm chỉ này, các con sẽ còn bứt phá mạnh mẽ hơn nữa ở những chuyên đề tiếp theo. Cố gắng phát huy phong độ này nhé!',
      'Buổi học tràn đầy năng lượng tích cực! Dù bài học hôm nay có nhiều phần tương đối hóc búa nhưng các con đã kiên trì suy nghĩ và cùng nhau giải quyết trọn vẹn. Sự nỗ lực không ngừng nghỉ mỗi ngày chính là chìa khóa giúp các con tự tin chinh phục mọi kỳ thi sắp tới!',
      'Thầy/Cô rất tự hào về sự tiến bộ rõ nét của cả lớp trong buổi học hôm nay. Không khí học tập say sưa, nhiều bạn trước đây còn rụt rè nay đã rất tự tin giơ tay phát biểu. Các con hãy luôn giữ ngọn lửa đam mê và tinh thần tự học này nhé!',
    ],
  },
  {
    id: 'focus_discipline',
    name: 'Rèn luyện Nề nếp & Tập trung',
    emoji: '🎯',
    templates: [
      'Nhìn chung lớp tiếp thu bài tốt và hoàn thành cơ bản nội dung buổi học. Tuy nhiên trong giờ vẫn còn một vài thời điểm các con hơi xao nhãng và nói chuyện riêng. Thầy/Cô mong rằng ở buổi học sau, các con sẽ nâng cao tính tự giác hơn nữa, lắng nghe trọn vẹn để nắm sâu kiến thức ngay trên lớp.',
      'Buổi học hoàn thành đúng tiến độ giáo trình. Một số bạn học rất chắc và tập trung, tuy nhiên lớp cần chú ý rèn thêm tính cẩn thận khi tính toán và trình bày bài giải. Chỉ cần chú ý thêm một chút chi tiết nhỏ, kết quả của các con chắc chắn sẽ đạt điểm số tối đa!',
      'Hôm nay lớp tiếp thu lý thuyết khá nhanh. Thầy/Cô nhắc nhở các con cần duy trì sự tập trung từ đầu đến cuối buổi, hạn chế làm việc riêng để không bỏ lỡ các dạng bài trọng tâm. Buổi tới chúng ta cùng cố gắng 100% phong độ nhé!',
    ],
  },
  {
    id: 'homework_practice',
    name: 'Động viên Tự giác & Bài tập về nhà',
    emoji: '📚',
    templates: [
      'Đa số các con đã hoàn thành bài tập về nhà và chuẩn bị bài chu đáo trước khi vào lớp. Sự chuẩn bị kỹ lưỡng này giúp buổi học diễn ra rất hiệu quả. Các con hãy tiếp tục duy trì thói quen tự giác luyện tập này mỗi ngày, vì sự kiên trì nhỏ mỗi ngày sẽ tạo nên kết quả lớn!',
      'Hôm nay lớp đã nắm được các dạng toán cốt lõi. Bài tập về nhà lần này là cơ hội vàng để các con tự kiểm tra lại mức độ ghi nhớ của mình. Các con hãy dành thời gian làm bài cẩn thận và hỏi thầy/cô ngay nếu gặp câu khó nhé!',
      'Kiến thức hôm nay rất quan trọng và thường xuyên xuất hiện trong các đề thi. Thầy/Cô mong các con sau buổi học sẽ dành 15-20 phút xem lại bài ngay khi còn nhớ và hoàn thành đầy đủ BTVN để khắc sâu phương pháp giải.',
    ],
  },
  {
    id: 'exam_prep',
    name: 'Luyện thi & Bứt phá giai đoạn nước rút',
    emoji: '🚀',
    templates: [
      'Buổi luyện đề hôm nay cho thấy các con đã có nhiều tiến bộ về phản xạ và quản lý thời gian làm bài. Những lỗi sai hôm nay chính là bài học quý giá giúp các con tránh mất điểm trong phòng thi thật. Hãy tự tin vào bản thân và tiếp tục giữ vững quyết tâm này!',
      'Các con đã vượt qua một buổi học với khối lượng kiến thức nâng cao rất chất lượng! Đừng ngần ngại trước những bài tập khó, vì mỗi bài toán khó được giải quyết là các con đã tiến thêm một bước dài đến mục tiêu của mình. Hãy cố gắng hết mình ở buổi học sau nhé!',
    ],
  },
];

// Flat fallback for backward compatibility
export const GENERAL_FEEDBACK_TEMPLATES = GENERAL_FEEDBACK_CATEGORIES.flatMap(c => c.templates);

export const LESSON_CONTENT_SUGGESTIONS = [
  'Ôn tập phương trình bậc 2 & Hệ thức Vi-ét',
  'Luyện giải đề thi thử vào 10 chuyên đề Hình học',
  'Chữa bài tập về nhà & Rèn luyện kỹ năng đọc hiểu Tiếng Anh',
  'Tổng hợp ngữ pháp Thì hiện tại hoàn thành & Câu điều kiện',
  'Chuyên đề Hàm số bậc nhất và đồ thị',
  'Kỹ năng viết đoạn văn Nghị luận xã hội 200 chữ',
  'Ôn tập Este - Lipit và các dạng bài tập kim loại',
  'Phương pháp giải bài toán thực tế và hình không gian',
];

