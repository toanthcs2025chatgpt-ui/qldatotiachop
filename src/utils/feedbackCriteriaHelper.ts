export interface GeneralFeedbackCriterion {
  id: string;
  label: string;
  category: 'attendance' | 'homework' | 'focus' | 'discipline' | 'interaction' | 'learning_skills';
  type: 'positive' | 'needs_improvement';
  defaultSelected?: boolean;
}

export const CLASS_FEEDBACK_CHECKLIST: GeneralFeedbackCriterion[] = [
  {
    id: 'punctual_all',
    label: 'Cả lớp đi học đúng giờ',
    category: 'attendance',
    type: 'positive',
  },
  {
    id: 'late_some',
    label: 'Một số bạn còn đi học muộn',
    category: 'attendance',
    type: 'needs_improvement',
  },
  {
    id: 'homework_full',
    label: 'Các bạn đã hoàn thành bài tập về nhà đầy đủ',
    category: 'homework',
    type: 'positive',
  },
  {
    id: 'homework_missing',
    label: 'Một số bạn còn chưa hoàn thành bài tập về nhà',
    category: 'homework',
    type: 'needs_improvement',
  },
  {
    id: 'hardworking',
    label: 'Các bạn đều chăm chỉ luyện tập bài tập',
    category: 'focus',
    type: 'positive',
  },
  {
    id: 'distracted_some',
    label: 'Tuy vậy còn một số em lơ đãng, mất tập trung, ngồi chờ lời giải và chép bài',
    category: 'focus',
    type: 'needs_improvement',
  },
  {
    id: 'orderly',
    label: 'Các em giữ gìn trật tự trong buổi học',
    category: 'discipline',
    type: 'positive',
  },
  {
    id: 'noisy_some',
    label: 'Một số em còn mất trật tự, làm việc riêng, chưa chú ý nghe giảng',
    category: 'discipline',
    type: 'needs_improvement',
  },
  {
    id: 'active_interaction',
    label: 'Các em tương tác bài học, đặt nhiều câu hỏi hay cho thầy',
    category: 'interaction',
    type: 'positive',
  },
  {
    id: 'quiet_class',
    label: 'Lớp còn trầm, các con chưa sôi nổi lắm',
    category: 'interaction',
    type: 'needs_improvement',
  },
  {
    id: 'calc_careful',
    label: 'Một số em cần chú ý phần tính toán',
    category: 'learning_skills',
    type: 'needs_improvement',
  },
  {
    id: 'presentation_handwriting',
    label: 'Một số bạn cần trình bày cẩn thận lời giải và cải thiện chữ',
    category: 'learning_skills',
    type: 'needs_improvement',
  },
];

/**
 * Synthesize selected criteria into a friendly, motivational, inspiring general feedback paragraph.
 */
export function generateGeneralFeedbackFromCriteria(
  selectedIds: string[],
  lessonContent?: string
): string {
  if (selectedIds.length === 0) {
    return '';
  }

  const selectedMap = new Set(selectedIds);

  const isPunctual = selectedMap.has('punctual_all');
  const isLate = selectedMap.has('late_some');

  const isHwFull = selectedMap.has('homework_full');
  const isHwMissing = selectedMap.has('homework_missing');

  const isHardworking = selectedMap.has('hardworking');
  const isDistracted = selectedMap.has('distracted_some');

  const isOrderly = selectedMap.has('orderly');
  const isNoisy = selectedMap.has('noisy_some');

  const isActive = selectedMap.has('active_interaction');
  const isQuiet = selectedMap.has('quiet_class');

  const needsCalc = selectedMap.has('calc_careful');
  const needsPresentation = selectedMap.has('presentation_handwriting');

  const sentences: string[] = [];

  // Opening & Attendance
  if (isPunctual && !isLate) {
    sentences.push(
      '🌟 Buổi học hôm nay khởi đầu rất vui vẻ và chuẩn chỉ khi cả lớp đều đi học đúng giờ với tinh thần học tập sẵn sàng.'
    );
  } else if (isPunctual && isLate) {
    sentences.push(
      '🌟 Nhìn chung đa số các con đã có mặt đúng giờ để bắt đầu bài học, tuy nhiên lớp mình vẫn còn một vài bạn đến muộn một chút.'
    );
  } else if (isLate) {
    sentences.push(
      '⏰ Về nề nếp đầu giờ, một số bạn hôm nay còn đi học muộn, các con chú ý sắp xếp thời gian đi sớm hơn 5-10 phút để không bỏ lỡ phần mở đầu quan trọng nhé.'
    );
  } else {
    sentences.push('🌟 Buổi học hôm nay diễn ra nghiêm túc với nhiều cố gắng đáng ghi nhận của cả lớp.');
  }

  // Homework check
  if (isHwFull && !isHwMissing) {
    sentences.push(
      'Thầy/Cô rất tuyên dương tinh thần tự giác của các con khi 100% đã hoàn thành bài tập về nhà chu đáo, giúp việc tiếp thu kiến thức mới thuận lợi hơn rất nhiều.'
    );
  } else if (isHwMissing && isHwFull) {
    sentences.push(
      'Về bài tập về nhà, phần lớn các bạn đã làm bài đầy đủ, song vẫn còn một vài bạn chưa hoàn thành trọn vẹn phần bài tập được giao.'
    );
  } else if (isHwMissing) {
    sentences.push(
      'Về phần bài tập về nhà, thầy/cô nhắc nhở một số bạn vẫn chưa hoàn thiện đầy đủ; các con hãy dành thời gian ôn luyện kỹ ở nhà để theo kịp các bạn nhé.'
    );
  }

  // Study attitude & Focus during lesson
  if (isHardworking && !isDistracted) {
    sentences.push(
      'Trong suốt buổi học, các bạn đều rất chăm chỉ, miệt mài luyện tập và say sưa giải quyết các dạng bài tập thầy giao.'
    );
  } else if (isHardworking && isDistracted) {
    sentences.push(
      'Trong giờ học, nhiều bạn rất chăm chỉ luyện tập bài tập, tuy vậy vẫn còn một số em đôi lúc còn lơ đãng, mất tập trung, ngồi chờ lời giải sẵn và chép bài thay vì tự mình suy nghĩ.'
    );
  } else if (isDistracted) {
    sentences.push(
      'Thầy/Cô lưu ý trong giờ vẫn còn một số em lơ đãng, mất tập trung, hay ngồi chờ lời giải rồi mới chép bài. Các con cần tự tin bắt tay vào nháp và thử sức làm bài trước nhé.'
    );
  }

  // Order / Discipline
  if (isOrderly && !isNoisy) {
    sentences.push(
      'Các em giữ gìn trật tự và nề nếp lớp học rất tốt, tạo nên không gian học tập vô cùng tập trung và hiệu quả.'
    );
  } else if (isNoisy && !isOrderly) {
    sentences.push(
      'Về nề nếp trong giờ, một số em còn nói chuyện riêng, làm việc riêng và chưa thực sự chú ý lắng nghe lời thầy/cô giảng giải.'
    );
  } else if (isOrderly && isNoisy) {
    sentences.push(
      'Nhìn chung không khí lớp học giữ được trật tự cơ bản, chỉ đôi lúc còn một vài bạn mất tập trung làm việc riêng.'
    );
  }

  // Interaction & Engagement
  if (isActive && !isQuiet) {
    sentences.push(
      'Điểm sáng lớn nhất của buổi học là các con tương tác vô cùng nhiệt tình, hào hứng phát biểu và đặt nhiều câu hỏi hay, sâu sắc cho thầy.'
    );
  } else if (isQuiet && !isActive) {
    sentences.push(
      'Hôm nay không khí lớp còn hơi trầm, các con chưa thực sự sôi nổi phát biểu; thầy/cô khuyến khích các con hãy mạnh dạn hơn, tự tin giơ tay hỏi bài khi chưa hiểu nhé.'
    );
  } else if (isActive && isQuiet) {
    sentences.push(
      'Một số bạn đã rất tích cực tương tác và đặt câu hỏi hay, các bạn còn lại hãy tự tin mở lòng và tham gia thảo luận sôi nổi hơn nữa nhé.'
    );
  }

  // Skills: Calculations & Presentation / Handwriting
  const skillsNotes: string[] = [];
  if (needsCalc) {
    skillsNotes.push('rèn luyện thêm tính cẩn thận ở khâu tính toán, tránh những lỗi sai số đáng tiếc');
  }
  if (needsPresentation) {
    skillsNotes.push('trình bày lời giải mạch lạc, rõ ràng từng bước và chú ý nắn nót chữ viết sạch đẹp hơn');
  }

  if (skillsNotes.length > 0) {
    sentences.push(
      `Về kỹ năng làm bài, thầy/cô nhắc nhở các con cần ${skillsNotes.join(' cũng như ')}.`
    );
  }

  // Encouragement & Motivational closing
  sentences.push(
    'Mỗi buổi học là một bước tiến mới, thầy/cô ghi nhận và khen ngợi sự nỗ lực của tất cả các con hôm nay. Hãy luôn giữ vững tinh thần tiến bộ và cố gắng phát huy hơn nữa ở buổi học tiếp theo nhé! 💪✨'
  );

  return sentences.join('\n\n');
}
