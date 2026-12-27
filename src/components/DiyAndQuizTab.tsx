import React, { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import {
  PERISCOPE_QUIZ_QUESTIONS,
  QuizGradeResult,
  gradeQuiz,
} from '../data/quiz';

const MATERIALS_LIST = [
  '1 hộp bìa carton dài khoảng 30 cm (hoặc 2 vỏ hộp sữa 1 lít ghép nối)',
  '2 tấm gương phẳng nhỏ giống nhau (kích thước khoảng 5 cm × 7 cm)',
  '1 thước đo góc hoặc ê-ke vuông cân có góc 45°',
  'Kéo, dao rọc giấy, bút chì và thước kẻ thẳng',
  'Băng dính đen (hoặc băng dính giấy) và keo dán chắc chắn',
];

const ASSEMBLY_STEPS = [
  {
    num: '01',
    title: 'Đo và vẽ 2 cửa sổ quan sát',
    detail:
      'Vẽ 1 ô vuông 5 × 5 cm ở gần đầu trên mặt trước hộp (cửa sổ trên) và 1 ô vuông 5 × 5 cm ở gần đầu dưới mặt đối diện phía sau (cửa sổ dưới).',
  },
  {
    num: '02',
    title: 'Kẻ đường chéo 45° hai bên thành hộp',
    detail:
      'Dùng thước đo góc hoặc ê-ke 45° kẻ 2 đường chéo song song nhau tại hai mặt hông (trái và phải), nghiêng đúng 45° đối diện với hai cửa sổ.',
  },
  {
    num: '03',
    title: 'Cắt khe và lắp 2 gương phẳng song song',
    detail:
      'Cắt cửa sổ và rạch khe theo đường 45° vừa vẽ. Luồn Gương 1 vào đầu trên (mặt phản xạ hướng xuống) và Gương 2 vào đầu dưới (mặt phản xạ hướng lên).',
  },
  {
    num: '04',
    title: 'Cố định, che kín ánh sáng lọt và kiểm thử',
    detail:
      'Dán băng dính cố định mặt sau gương và viền hộp cho kín sáng. Nhìn vào cửa sổ dưới hướng lên tường cao: nếu hình rõ và thẳng là mô hình đã đạt chuẩn.',
  },
];

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const DiyAndQuizTab: React.FC = () => {
  const [checkedMaterials, setCheckedMaterials] = useState<Record<number, boolean>>({});
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [gradeResult, setGradeResult] = useState<QuizGradeResult | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const answeredCount = Object.keys(selectedAnswers).length;
  const totalQuestions = PERISCOPE_QUIZ_QUESTIONS.length;

  const toggleMaterial = (idx: number) => {
    setCheckedMaterials((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleSelectOption = (questionId: number, optionIndex: number) => {
    if (gradeResult !== null) return;
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIndex }));
    setValidationError(null);
  };

  const handleSubmitQuiz = (e: React.FormEvent) => {
    e.preventDefault();
    if (answeredCount < totalQuestions) {
      const remaining = totalQuestions - answeredCount;
      setValidationError(
        `Vui lòng chọn đáp án cho đầy đủ 5 câu hỏi (còn thiếu ${remaining} câu) trước khi nộp bài.`
      );
      return;
    }
    setValidationError(null);
    setGradeResult(gradeQuiz(PERISCOPE_QUIZ_QUESTIONS, selectedAnswers));
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setGradeResult(null);
    setValidationError(null);
  };

  return (
    <div className="space-y-10">
      {/* PART 1: DIY Periscope Model Guide (STEM KHTN 7) */}
      <section className="space-y-5" aria-labelledby="diy-heading">
        <div>
          <h1
            id="diy-heading"
            className="text-2xl font-bold text-slate-900 tracking-tight [text-wrap:balance]"
          >
            Hướng dẫn tự làm mô hình Kính tiềm vọng (STEM KHTN 7)
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1">
            Thực hành chế tạo kính tiềm vọng bằng bìa carton và 2 gương phẳng nhỏ ngay tại lớp hoặc ở nhà.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] gap-6 items-start">
          {/* Left: Materials Checklist + Blueprint SVG */}
          <div className="space-y-5">
            <div className="bg-white rounded-xl border border-slate-200 p-5">
              <div className="flex items-center justify-between gap-2 mb-3">
                <h2 className="text-base font-bold text-slate-900">
                  Vật liệu cần chuẩn bị
                </h2>
                <span className="text-xs font-mono tabular-nums text-slate-500">
                  {Object.values(checkedMaterials).filter(Boolean).length}/{MATERIALS_LIST.length} đã sẵn sàng
                </span>
              </div>
              <ul className="space-y-2.5">
                {MATERIALS_LIST.map((item, idx) => {
                  const isChecked = Boolean(checkedMaterials[idx]);
                  return (
                    <li key={idx}>
                      <label className="flex items-start gap-3 text-sm text-slate-700 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => toggleMaterial(idx)}
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-sky-600 focus:ring-sky-600 cursor-pointer"
                        />
                        <span className={isChecked ? 'line-through text-slate-400' : ''}>
                          {item}
                        </span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Technical Cutting Blueprint SVG */}
            <div className="bg-[#0A1628] rounded-xl border border-slate-800 p-4">
              <p className="text-xs font-semibold text-slate-300 mb-2">
                Bản vẽ cắt khe gương 45° (mặt hông ống bìa)
              </p>
              <svg
                viewBox="0 0 420 210"
                className="w-full h-auto block select-none"
                role="img"
                aria-label="Bản vẽ kỹ thuật vị trí cắt cửa sổ và khe cắm gương nghiêng 45 độ trên hộp bìa 30 cm"
              >
                <rect x="0" y="0" width="420" height="210" fill="#0A1628" />
                {/* Horizontal cardboard tube side view */}
                <rect
                  x="40"
                  y="54"
                  width="340"
                  height="90"
                  rx="4"
                  fill="#13233C"
                  stroke="#64748B"
                  strokeWidth="2"
                />
                {/* Left upper window cutout (top edge) */}
                <line
                  x1="40"
                  y1="54"
                  x2="110"
                  y2="54"
                  stroke="#38BDF8"
                  strokeWidth="3.5"
                  strokeDasharray="5 3"
                />
                <text x="75" y="42" textAnchor="middle" fill="#7DD3FC" fontSize="11.5" fontWeight="600">
                  Cửa sổ trên
                </text>

                {/* Right lower window cutout (bottom edge) */}
                <line
                  x1="310"
                  y1="144"
                  x2="380"
                  y2="144"
                  stroke="#38BDF8"
                  strokeWidth="3.5"
                  strokeDasharray="5 3"
                />
                <text x="345" y="166" textAnchor="middle" fill="#7DD3FC" fontSize="11.5" fontWeight="600">
                  Cửa sổ dưới
                </text>

                {/* 45 deg Mirror Slot 1 */}
                <line
                  x1="46"
                  y1="138"
                  x2="118"
                  y2="66"
                  stroke="#FACC15"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <text x="95" y="128" fill="#FDE047" fontSize="11.5" fontWeight="600" className="font-mono">
                  Khe 45°
                </text>

                {/* 45 deg Mirror Slot 2 */}
                <line
                  x1="302"
                  y1="134"
                  x2="374"
                  y2="62"
                  stroke="#FACC15"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
                <text x="314" y="84" fill="#FDE047" fontSize="11.5" fontWeight="600" className="font-mono">
                  Khe 45°
                </text>

                {/* Dimension callout: 30 cm */}
                <line x1="40" y1="186" x2="380" y2="186" stroke="#94A3B8" strokeWidth="1.2" />
                <line x1="40" y1="180" x2="40" y2="192" stroke="#94A3B8" strokeWidth="1.2" />
                <line x1="380" y1="180" x2="380" y2="192" stroke="#94A3B8" strokeWidth="1.2" />
                <text x="210" y="182" textAnchor="middle" fill="#CBD5E1" fontSize="11.5" className="font-mono">
                  Chiều dài ống ≈ 30 cm
                </text>

                {/* Height dimension: 7 cm */}
                <line x1="22" y1="54" x2="22" y2="144" stroke="#94A3B8" strokeWidth="1.2" />
                <text
                  x="15"
                  y="102"
                  textAnchor="middle"
                  fill="#CBD5E1"
                  fontSize="11"
                  className="font-mono"
                  transform="rotate(-90 15 102)"
                >
                  7 cm
                </text>
              </svg>
            </div>
          </div>

          {/* Right: 4 Numbered Assembly Steps */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5">
            <h2 className="text-base font-bold text-slate-900">
              Các bước thực hiện
            </h2>
            <ol className="space-y-4">
              {ASSEMBLY_STEPS.map((s) => (
                <li key={s.num} className="flex gap-4">
                  <span className="font-mono text-sm font-bold text-sky-700 bg-sky-50 border border-sky-200/70 rounded-lg w-9 h-9 flex items-center justify-center shrink-0">
                    {s.num}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {s.title}
                    </h3>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                      {s.detail}
                    </p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="rounded-lg bg-slate-50 border border-slate-200 px-4 py-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
              <strong className="font-semibold text-slate-900">
                Lưu ý an toàn &amp; căn chỉnh:
              </strong>{' '}
              Dán băng dính bọc nhẹ 4 cạnh kính gương trước khi lắp để tránh đứt tay. Nếu nhìn thấy hình bị nghiêng hoặc mất một nửa, hãy kiểm tra lại xem hai khe gương đã song song 45° chưa.
            </div>
          </div>
        </div>
      </section>

      <hr className="border-slate-200" />

      {/* PART 2: 5-Question Self-Grading Quiz */}
      <section className="space-y-5" aria-labelledby="quiz-heading" data-testid="quiz-section">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              id="quiz-heading"
              className="text-2xl font-bold text-slate-900 tracking-tight"
            >
              Trắc nghiệm nhanh (5 câu tự chấm điểm)
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Kiểm tra nhanh kiến thức về cấu tạo, góc gương và định luật phản xạ ánh sáng trong kính tiềm vọng.
            </p>
          </div>
          <p className="text-sm font-mono tabular-nums font-medium text-slate-600">
            Đã chọn: {answeredCount}/{totalQuestions} câu
          </p>
        </div>

        {/* Graded Result Summary Banner */}
        {gradeResult !== null && (
          <div
            className={`rounded-xl border p-5 flex flex-wrap items-center justify-between gap-4 ${
              gradeResult.score >= 4
                ? 'bg-emerald-50/80 border-emerald-200'
                : gradeResult.score >= 3
                  ? 'bg-amber-50/80 border-amber-200'
                  : 'bg-red-50/80 border-red-200'
            }`}
            role="status"
            data-testid="quiz-result-banner"
          >
            <div className="flex items-start gap-3">
              {gradeResult.score >= 4 ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
              ) : (
                <AlertCircle className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
              )}
              <div>
                <p className="text-lg font-bold text-slate-900 font-mono tabular-nums">
                  Kết quả: {gradeResult.score}/{gradeResult.total} câu đúng ({gradeResult.percentage}%)
                </p>
                <p className="text-sm text-slate-700 mt-0.5">
                  {gradeResult.score === 5
                    ? 'Xuất sắc! Bạn đã nắm vững hoàn toàn nguyên lí hoạt động của kính tiềm vọng.'
                    : gradeResult.score >= 3
                      ? 'Làm tốt lắm! Hãy xem phần giải thích bên dưới cho các câu chưa đúng.'
                      : 'Hãy xem lại phần Nguyên lí Vật lí và thử xoay gương ở Tab Mô phỏng rồi làm lại nhé!'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleResetQuiz}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-300 text-sm font-semibold text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Làm lại bài thi</span>
            </button>
          </div>
        )}

        <form onSubmit={handleSubmitQuiz} className="space-y-4">
          {PERISCOPE_QUIZ_QUESTIONS.map((q, qIdx) => {
            const selectedIdx =
              typeof selectedAnswers[q.id] === 'number' ? selectedAnswers[q.id] : null;
            const gradedItem = gradeResult?.results[qIdx] ?? null;

            return (
              <fieldset
                key={q.id}
                className="bg-white rounded-xl border border-slate-200 p-5 space-y-3.5"
              >
                <legend className="text-sm sm:text-base font-semibold text-slate-900 leading-snug float-left w-full mb-1">
                  <span className="font-mono text-sky-700 mr-2">Câu {q.id}.</span>
                  {q.question}
                </legend>
                <div className="clear-both" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {q.options.map((optText, optIdx) => {
                    const isSelected = selectedIdx === optIdx;
                    const isCorrectOption = optIdx === q.correctIndex;

                    let optionStyle =
                      'border-slate-200 bg-white text-slate-800 hover:border-sky-300 hover:bg-sky-50/40';
                    if (gradedItem !== null) {
                      if (isCorrectOption) {
                        optionStyle =
                          'border-emerald-500 bg-emerald-50/70 text-emerald-950 font-semibold';
                      } else if (isSelected && !isCorrectOption) {
                        optionStyle =
                          'border-red-400 bg-red-50/70 text-red-900';
                      } else {
                        optionStyle = 'border-slate-200 bg-slate-50/50 text-slate-500';
                      }
                    } else if (isSelected) {
                      optionStyle =
                        'border-sky-600 bg-sky-50 text-sky-950 font-semibold ring-1 ring-sky-600';
                    }

                    return (
                      <label
                        key={optIdx}
                        className={`flex items-start gap-3 rounded-lg border px-3.5 py-3 text-sm transition-colors ${
                          gradedItem === null ? 'cursor-pointer' : 'cursor-default'
                        } ${optionStyle}`}
                      >
                        <input
                          type="radio"
                          name={`quiz-q-${q.id}`}
                          value={optIdx}
                          checked={isSelected}
                          disabled={gradedItem !== null}
                          onChange={() => handleSelectOption(q.id, optIdx)}
                          className="mt-0.5 h-4 w-4 text-sky-600 border-slate-300 focus:ring-sky-600 shrink-0"
                        />
                        <span className="leading-snug">
                          <span className="font-mono font-semibold mr-1.5">
                            {OPTION_LETTERS[optIdx]}.
                          </span>
                          {optText}
                        </span>
                      </label>
                    );
                  })}
                </div>

                {/* Per-question explanation after submission */}
                {gradedItem !== null && (
                  <div
                    className={`rounded-lg border px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed flex items-start gap-2.5 ${
                      gradedItem.isCorrect
                        ? 'bg-emerald-50/60 border-emerald-200 text-emerald-900'
                        : 'bg-red-50/60 border-red-200 text-red-900'
                    }`}
                  >
                    {gradedItem.isCorrect ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" aria-hidden="true" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
                    )}
                    <div>
                      <span className="font-semibold">
                        {gradedItem.isCorrect
                          ? 'Chính xác. '
                          : `Chưa đúng (Đáp án đúng: ${OPTION_LETTERS[q.correctIndex]}). `}
                      </span>
                      <span className="text-slate-700">{q.explanation}</span>
                    </div>
                  </div>
                )}
              </fieldset>
            );
          })}

          {validationError && (
            <div
              className="rounded-lg bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900 flex items-center gap-2.5"
              role="alert"
            >
              <AlertCircle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
              <span>{validationError}</span>
            </div>
          )}

          {gradeResult === null && (
            <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleResetQuiz}
                className="px-4 py-2.5 rounded-lg border border-slate-300 bg-white text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Xóa lựa chọn
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-lg bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors shadow-xs cursor-pointer"
              >
                Nộp bài &amp; Chấm điểm
              </button>
            </div>
          )}
        </form>
      </section>
    </div>
  );
};
