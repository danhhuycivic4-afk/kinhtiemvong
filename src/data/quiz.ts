export interface QuizQuestion {
  id: number;
  question: string;
  options: [string, string, string, string];
  correctIndex: number;
  explanation: string;
}

export interface QuizGradeResult {
  score: number;
  total: number;
  answeredCount: number;
  percentage: number;
  results: Array<{
    questionId: number;
    selectedIndex: number | null;
    correctIndex: number;
    isCorrect: boolean;
  }>;
}

export const PERISCOPE_QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 1,
    question:
      'Trong kính tiềm vọng đơn giản, hai gương phẳng được lắp đặt song song với nhau và nghiêng một góc chuẩn bao nhiêu độ so với phương ngang (hoặc thành ống)?',
    options: ['30°', '45°', '60°', '90°'],
    correctIndex: 1,
    explanation:
      'Hai gương phẳng đặt nghiêng 45° và song song nhau để tia sáng tới theo phương ngang bị đổi hướng đúng 90° đi dọc theo thân ống, rồi đổi hướng thêm 90° đi ngang vào mắt.',
  },
  {
    id: 2,
    question:
      'Kính tiềm vọng hoạt động dựa trên hiện tượng quang học chủ yếu nào sau đây?',
    options: [
      'Hiện tượng khúc xạ ánh sáng',
      'Hiện tượng tán sắc ánh sáng',
      'Hiện tượng phản xạ ánh sáng trên gương phẳng',
      'Hiện tượng nhiễu xạ ánh sáng',
    ],
    correctIndex: 2,
    explanation:
      'Ánh sáng từ vật sáng truyền vào cửa sổ trên, phản xạ liên tiếp qua 2 gương phẳng theo Định luật phản xạ ánh sáng (i\' = i) rồi truyền tới mắt người quan sát.',
  },
  {
    id: 3,
    question:
      'Khi tia sáng chiếu theo phương ngang tới Gương 1 đặt chuẩn 45°, góc hợp bởi tia tới và tia phản xạ tại Gương 1 bằng bao nhiêu?',
    options: ['45°', '60°', '90°', '135°'],
    correctIndex: 2,
    explanation:
      'Góc tới i₁ = 45°. Theo định luật phản xạ ánh sáng, góc phản xạ i\'₁ = i₁ = 45°. Vậy góc hợp bởi tia tới và tia phản xạ là i₁ + i\'₁ = 45° + 45° = 90°.',
  },
  {
    id: 4,
    question:
      'Ảnh cuối cùng của vật mà người quan sát nhìn thấy qua kính tiềm vọng chuẩn (hai gương phẳng đặt song song 45°) có đặc điểm gì?',
    options: [
      'Ảnh ảo, cùng chiều và có kích thước bằng vật',
      'Ảnh ảo, ngược chiều và nhỏ hơn vật',
      'Ảnh thật, cùng chiều và lớn hơn vật',
      'Ảnh ảo, ngược chiều và bằng vật',
    ],
    correctIndex: 0,
    explanation:
      'Gương phẳng luôn tạo ảnh ảo bằng vật. Qua 2 lần phản xạ liên tiếp trên hai gương phẳng song song, sự đảo chiều của lần phản xạ thứ nhất được bù lại ở lần thứ hai nên ảnh cuối cùng cùng chiều và bằng vật.',
  },
  {
    id: 5,
    question:
      'Giả sử tia sáng đi ngang tới Gương 1. Nếu xoay Gương 1 lệch đi 5° (từ 45° sang 50°), tia phản xạ sau Gương 1 sẽ quay đi một góc bao nhiêu so với phương thẳng đứng ban đầu?',
    options: ['2,5°', '5°', '10°', '15°'],
    correctIndex: 2,
    explanation:
      'Khi gương quay góc α = 5°, pháp tuyến quay 5° làm góc tới thay đổi 5° và góc phản xạ cũng thay đổi 5° theo cùng chiều, nên tia phản xạ quay một góc 2α = 10° (lệch khỏi trục ống và không đi đúng vào mắt).',
  },
];

export function gradeQuiz(
  questions: QuizQuestion[],
  selectedAnswers: Record<number, number>
): QuizGradeResult {
  let score = 0;
  let answeredCount = 0;

  const results = questions.map((q) => {
    const selectedIndex =
      typeof selectedAnswers[q.id] === 'number' ? selectedAnswers[q.id] : null;
    if (selectedIndex !== null) {
      answeredCount += 1;
    }
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) {
      score += 1;
    }
    return {
      questionId: q.id,
      selectedIndex,
      correctIndex: q.correctIndex,
      isCorrect,
    };
  });

  const total = questions.length;
  const percentage = total > 0 ? Math.round((score / total) * 100) : 0;

  return {
    score,
    total,
    answeredCount,
    percentage,
    results,
  };
}
