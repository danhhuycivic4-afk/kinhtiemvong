import React, { useState } from 'react';
import { ArrowRight, Compass, Eye, Shield } from 'lucide-react';

interface PrinciplesTabProps {
  onJumpToSimulation: () => void;
}

const WALKTHROUGH_STEPS = [
  {
    step: 1,
    title: 'Bước 1: Phản xạ tại Gương 1',
    summary:
      'Chùm tia sáng từ vật AB đi theo phương ngang vào cửa sổ trên, gặp Gương 1 nghiêng 45°. Tại điểm tới I₁, góc tới i₁ = 45° nên góc phản xạ i\'₁ = 45°.',
    math: 'i₁ = i\'₁ = 45°  ⇒  Góc đổi hướng = i₁ + i\'₁ = 90° (hướng thẳng xuống dưới)',
  },
  {
    step: 2,
    title: 'Bước 2: Truyền dọc theo thân ống',
    summary:
      'Tia phản xạ từ Gương 1 truyền thẳng đứng dọc theo trục ống kính xuống phía dưới, vượt qua bức tường vật cản nhờ lớp vỏ ống chắn ánh sáng nhiễu bên ngoài.',
    math: 'Ảnh ảo thứ nhất A\'B\' qua Gương 1 nằm ngang, đối xứng với vật AB qua mặt Gương 1',
  },
  {
    step: 3,
    title: 'Bước 3: Phản xạ tại Gương 2 tới mắt',
    summary:
      'Tia sáng gặp Gương 2 đặt song song với Gương 1 (nghiêng 45°). Góc tới i₂ = 45° tạo góc phản xạ i\'₂ = 45°, đổi hướng thêm 90° để đi ngang vào mắt người quan sát.',
    math: 'Ảnh cuối cùng A"B" là ảnh ảo, cùng chiều và có kích thước bằng vật AB',
  },
] as const;

export const PrinciplesTab: React.FC<PrinciplesTabProps> = ({
  onJumpToSimulation,
}) => {
  const [activeStep, setActiveStep] = useState<number>(1);
  const currentStep = WALKTHROUGH_STEPS[activeStep - 1];

  return (
    <div className="space-y-8">
      {/* Header row */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight [text-wrap:balance]">
            Nguyên lí Vật lí &amp; Sơ đồ quang học
          </h1>
          <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
            Kính tiềm vọng vận dụng Định luật phản xạ ánh sáng trên hai gương phẳng đặt song song và nghiêng 45° để quan sát vật bị che khuất.
          </p>
        </div>

        <button
          type="button"
          onClick={onJumpToSimulation}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 text-white text-sm font-semibold hover:bg-sky-700 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span>Thực hành trên mô phỏng</span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>

      {/* Section 1: Interactive 3-Step Optical Ray & Virtual Image Diagram */}
      <section className="bg-white rounded-xl border border-slate-200 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Sơ đồ tạo ảnh qua 2 gương phẳng (A&quot;B&quot;)
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Chọn từng giai đoạn bên dưới để theo dõi sự đổi hướng của tia sáng và sự tạo ảnh ảo.
            </p>
          </div>

          {/* 3-Step Interactive Selector */}
          <div
            className="inline-flex items-center p-1 bg-slate-100 rounded-lg"
            role="group"
            aria-label="Chọn bước đường truyền tia sáng"
          >
            {WALKTHROUGH_STEPS.map((item) => (
              <button
                key={item.step}
                type="button"
                onClick={() => setActiveStep(item.step)}
                aria-pressed={activeStep === item.step}
                className={`px-3 py-1.5 text-xs sm:text-sm font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  activeStep === item.step
                    ? 'bg-white text-sky-700 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Bước {item.step}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] gap-6 items-center">
          {/* Optical Textbook Schematic SVG */}
          <div className="rounded-xl bg-[#0A1628] border border-slate-800 overflow-hidden">
            <svg
              viewBox="0 0 680 420"
              className="w-full h-auto block select-none"
              role="img"
              aria-label="Sơ đồ quang học mô tả vật AB, hai gương phẳng G1 và G2 nghiêng 45 độ, cùng ảnh ảo A'B' và A''B''"
            >
              <defs>
                <pattern id="theoryGrid" width="28" height="28" patternUnits="userSpaceOnUse">
                  <path
                    d="M 28 0 L 0 0 0 28"
                    fill="none"
                    stroke="#1E3A5F"
                    strokeWidth="0.6"
                    opacity="0.35"
                  />
                </pattern>
              </defs>

              <rect x="0" y="0" width="680" height="420" fill="#0A1628" />
              <rect x="0" y="0" width="680" height="420" fill="url(#theoryGrid)" />

              {/* Subtle tube outline */}
              <path
                d="M 250 78 L 390 78 L 390 278 L 448 278 M 250 162 L 306 162 L 306 362 L 448 362"
                fill="none"
                stroke="#475569"
                strokeWidth="2.5"
              />

              {/* Object AB (top-left) */}
              <g>
                <line
                  x1="120"
                  y1="150"
                  x2="120"
                  y2="98"
                  stroke="#F97316"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                />
                <polygon points="120,86 112,102 128,102" fill="#EF4444" />
                <text x="100" y="96" fill="#FCA5A5" fontSize="14" fontWeight="700">
                  B
                </text>
                <text x="100" y="156" fill="#7DD3FC" fontSize="14" fontWeight="700">
                  A
                </text>
                <text x="120" y="176" textAnchor="middle" fill="#CBD5E1" fontSize="12">
                  Vật AB
                </text>
              </g>

              {/* Mirror 1 (G1) at (348, 120), 45 deg */}
              <line
                x1="312"
                y1="84"
                x2="384"
                y2="156"
                stroke="#E2E8F0"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <text x="394" y="108" fill="#F8FAFC" fontSize="13" fontWeight="700">
                Gương 1 (45°)
              </text>

              {/* Normal N1 */}
              <line
                x1="348"
                y1="120"
                x2="296"
                y2="172"
                stroke="#38BDF8"
                strokeWidth="1.6"
                strokeDasharray="5 4"
                opacity={activeStep === 1 ? 1 : 0.45}
              />
              <text
                x="284"
                y="184"
                fill="#38BDF8"
                fontSize="12"
                fontWeight="700"
                className="font-mono"
              >
                N₁
              </text>

              {/* Mirror 2 (G2) at (348, 320), 45 deg */}
              <line
                x1="312"
                y1="284"
                x2="384"
                y2="356"
                stroke="#E2E8F0"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <text x="348" y="388" textAnchor="middle" fill="#F8FAFC" fontSize="13" fontWeight="700">
                Gương 2 (45°)
              </text>

              {/* Normal N2 */}
              <line
                x1="348"
                y1="320"
                x2="400"
                y2="268"
                stroke="#38BDF8"
                strokeWidth="1.6"
                strokeDasharray="5 4"
                opacity={activeStep === 3 ? 1 : 0.45}
              />
              <text
                x="412"
                y="264"
                fill="#38BDF8"
                fontSize="12"
                fontWeight="700"
                className="font-mono"
              >
                N₂
              </text>

              {/* Virtual Image 1 A'B' (behind Mirror 1, horizontal) */}
              <g opacity={activeStep >= 2 ? 0.9 : 0.3}>
                <line
                  x1="348"
                  y1="120"
                  x2="348"
                  y2="44"
                  stroke="#94A3B8"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                <line
                  x1="318"
                  y1="44"
                  x2="372"
                  y2="44"
                  stroke="#F97316"
                  strokeWidth="3"
                  strokeDasharray="5 3"
                />
                <polygon points="384,44 370,38 370,50" fill="#EF4444" opacity="0.85" />
                <text x="304" y="48" fill="#7DD3FC" fontSize="12" fontWeight="600">
                  A&apos;
                </text>
                <text x="392" y="48" fill="#FCA5A5" fontSize="12" fontWeight="600">
                  B&apos;
                </text>
                <text x="458" y="48" fill="#94A3B8" fontSize="11.5">
                  Ảnh ảo 1 (nằm ngang)
                </text>
              </g>

              {/* Virtual Image 2 A''B'' (behind Mirror 2, upright!) */}
              <g opacity={activeStep === 3 ? 1 : 0.35}>
                <line
                  x1="156"
                  y1="320"
                  x2="348"
                  y2="320"
                  stroke="#94A3B8"
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                />
                <line
                  x1="156"
                  y1="350"
                  x2="156"
                  y2="298"
                  stroke="#F97316"
                  strokeWidth="3.5"
                  strokeDasharray="5 3"
                />
                <polygon points="156,286 149,300 163,300" fill="#EF4444" opacity="0.9" />
                <text x="128" y="296" fill="#FCA5A5" fontSize="13" fontWeight="700">
                  B&quot;
                </text>
                <text x="128" y="354" fill="#7DD3FC" fontSize="13" fontWeight="700">
                  A&quot;
                </text>
                <text x="156" y="388" textAnchor="middle" fill="#34D399" fontSize="12" fontWeight="600">
                  Ảnh ảo A&quot;B&quot; (cùng chiều)
                </text>
              </g>

              {/* Ray Segment 1: Object -> Mirror 1 */}
              <g opacity={activeStep === 1 ? 1 : 0.55}>
                <line
                  x1="124"
                  y1="120"
                  x2="348"
                  y2="120"
                  stroke="#FACC15"
                  strokeWidth={activeStep === 1 ? 3.5 : 2.2}
                />
                <polygon points="238,120 226,115 228,120 226,125" fill="#FEF08A" />
                <text x="200" y="108" fill="#FDE047" fontSize="12" fontWeight="600">
                  Tia tới 1
                </text>
                <text
                  x="288"
                  y="112"
                  fill="#34D399"
                  fontSize="11.5"
                  fontWeight="600"
                  className="font-mono"
                >
                  i₁=45°
                </text>
                <text
                  x="338"
                  y="156"
                  textAnchor="end"
                  fill="#FB923C"
                  fontSize="11.5"
                  fontWeight="600"
                  className="font-mono"
                >
                  i&apos;₁=45°
                </text>
              </g>

              {/* Ray Segment 2: Mirror 1 -> Mirror 2 */}
              <g opacity={activeStep === 2 ? 1 : 0.55}>
                <line
                  x1="348"
                  y1="120"
                  x2="348"
                  y2="320"
                  stroke="#FACC15"
                  strokeWidth={activeStep === 2 ? 3.5 : 2.2}
                />
                <polygon points="348,228 343,216 348,218 353,216" fill="#FEF08A" />
                <text x="362" y="224" fill="#FDE047" fontSize="12" fontWeight="600">
                  Tia phản xạ 1 / Tia tới 2
                </text>
              </g>

              {/* Ray Segment 3: Mirror 2 -> Eye */}
              <g opacity={activeStep === 3 ? 1 : 0.55}>
                <line
                  x1="348"
                  y1="320"
                  x2="564"
                  y2="320"
                  stroke="#FACC15"
                  strokeWidth={activeStep === 3 ? 3.5 : 2.2}
                />
                <polygon points="468,320 456,315 458,320 456,325" fill="#FEF08A" />
                <text x="466" y="306" fill="#FDE047" fontSize="12" fontWeight="600">
                  Tia ló vào mắt
                </text>
                <text
                  x="358"
                  y="286"
                  fill="#34D399"
                  fontSize="11.5"
                  fontWeight="600"
                  className="font-mono"
                >
                  i₂=45°
                </text>
                <text
                  x="398"
                  y="310"
                  fill="#FB923C"
                  fontSize="11.5"
                  fontWeight="600"
                  className="font-mono"
                >
                  i&apos;₂=45°
                </text>
              </g>

              {/* Observer Eye at right */}
              <g transform="translate(592, 320)">
                <path
                  d="M -22 0 C -8 -18, 18 -18, 32 -8 C 35 -3, 35 3, 32 8 C 18 18, -8 18, -22 0 Z"
                  fill="#F8FAFC"
                  stroke="#94A3B8"
                  strokeWidth="1.8"
                />
                <ellipse cx="-12" cy="0" rx="5.5" ry="10.5" fill="#0284C7" />
                <ellipse cx="-14" cy="0" rx="2.8" ry="6" fill="#0F172A" />
                <text x="8" y="38" textAnchor="middle" fill="#F8FAFC" fontSize="12.5" fontWeight="600">
                  Mắt quan sát
                </text>
              </g>
            </svg>
          </div>

          {/* Active Step Explanation Card */}
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-5 space-y-3">
              <p className="text-xs font-semibold text-sky-700 font-mono">
                Giai đoạn {currentStep.step} / 3
              </p>
              <h3 className="text-lg font-bold text-slate-900">
                {currentStep.title}
              </h3>
              <p className="text-sm text-slate-700 leading-relaxed">
                {currentStep.summary}
              </p>
              <div className="rounded-lg bg-white border border-slate-200 px-3.5 py-2.5 text-xs sm:text-sm font-mono font-medium text-slate-900">
                {currentStep.math}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setActiveStep((s) => (s > 1 ? s - 1 : 3))}
                className="px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Bước trước
              </button>
              <button
                type="button"
                onClick={() => setActiveStep((s) => (s < 3 ? s + 1 : 1))}
                className="px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors cursor-pointer"
              >
                Bước tiếp theo
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Core Physics Law & Key Mathematical Proof */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            01. Định luật phản xạ ánh sáng (KHTN 7)
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed list-disc pl-5">
            <li>
              Tia sáng phản xạ nằm trong mặt phẳng chứa tia sáng tới và pháp tuyến của gương tại điểm tới.
            </li>
            <li>
              Góc phản xạ bằng góc tới:{' '}
              <span className="font-mono font-semibold text-slate-900">
                i&apos; = i
              </span>
              .
            </li>
            <li>
              Khi xoay gương phẳng một góc{' '}
              <span className="font-mono font-semibold text-slate-900">α</span>,
              pháp tuyến quay góc{' '}
              <span className="font-mono font-semibold text-slate-900">α</span>{' '}
              làm tia phản xạ lệch đi một góc{' '}
              <span className="font-mono font-semibold text-slate-900">2α</span>.
            </li>
          </ul>
        </section>

        <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
          <h2 className="text-base font-bold text-slate-900">
            02. Vì sao cần đặt hai gương song song nghiêng 45°?
          </h2>
          <ul className="space-y-2.5 text-sm text-slate-700 leading-relaxed list-disc pl-5">
            <li>
              <strong className="font-semibold text-slate-900">
                Đổi hướng vuông góc (90°):
              </strong>{' '}
              Góc nghiêng 45° cho{' '}
              <span className="font-mono">i₁ + i&apos;₁ = 90°</span> và{' '}
              <span className="font-mono">i₂ + i&apos;₂ = 90°</span>, dẫn ánh sáng gọn gàng dọc theo thân ống thẳng đứng.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">
                Tia ló song song tia tới:
              </strong>{' '}
              Nhờ hai gương song song, hướng nhìn của mắt thẳng hàng với phương ngang tự nhiên, không bị nghiêng lệch.
            </li>
            <li>
              <strong className="font-semibold text-slate-900">
                Ảnh không bị lộn ngược:
              </strong>{' '}
              Hai lần phản xạ liên tiếp bù trừ sự đảo chiều, cho ảnh ảo cùng chiều và bằng kích thước vật.
            </li>
          </ul>
        </section>
      </div>

      {/* Section 3: Real-world Applications */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-slate-900">
          Ứng dụng thực tế của Kính tiềm vọng
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <article className="bg-white rounded-xl border border-slate-200 p-5 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
              <Compass className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              Tàu ngầm quan sát mặt biển
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Thủy thủ ở sâu dưới mặt nước vẫn quan sát được tàu thuyền, chướng ngại vật và bầu trời phía trên mặt biển mà không cần nổi lên.
            </p>
          </article>

          <article className="bg-white rounded-xl border border-slate-200 p-5 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
              <Eye className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              Quan sát qua đám đông &amp; tường cao
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Dùng trong sự kiện thể thao, diễu hành hoặc nghiên cứu thiên nhiên giúp nhìn vượt qua hàng rào, bụi rậm mà không làm động đến động vật.
            </p>
          </article>

          <article className="bg-white rounded-xl border border-slate-200 p-5 space-y-2">
            <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center">
              <Shield className="w-5 h-5" aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold text-slate-900">
              Xe thiết giáp &amp; Kiểm tra kỹ thuật
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Giúp người lái xe bọc thép quan sát bên ngoài an toàn sau lớp giáp, đồng thời hỗ trợ kiểm tra bên trong đường ống, lò hơi công nghiệp.
            </p>
          </article>
        </div>
      </section>
    </div>
  );
};
