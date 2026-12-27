import React from 'react';
import { AlertTriangle, CheckCircle2, EyeOff } from 'lucide-react';
import { PeriscopeSimulationResult } from '../utils/optics';
import { SceneObjectType } from './PeriscopeDiagram';

interface EyepieceViewProps {
  sim: PeriscopeSimulationResult;
  objectType: SceneObjectType;
}

export const EyepieceView: React.FC<EyepieceViewProps> = ({ sim, objectType }) => {
  const shiftPx = sim.eyepieceShiftY * 62;
  const blurPx = sim.status === 'aligned' ? 0 : Math.min(3.5, (1 - sim.visibility) * 4.5);
  const isVisible = sim.visibility > 0.05;

  const statusConfig =
    sim.status === 'aligned'
      ? {
          icon: CheckCircle2,
          colorClass: 'text-emerald-700',
          bgClass: 'bg-emerald-50/70 border-emerald-200',
          shortLabel: 'Nhìn rõ vật',
        }
      : sim.status === 'partial'
        ? {
            icon: AlertTriangle,
            colorClass: 'text-amber-700',
            bgClass: 'bg-amber-50/70 border-amber-200',
            shortLabel: 'Hình bị lệch',
          }
        : {
            icon: EyeOff,
            colorClass: 'text-red-700',
            bgClass: 'bg-red-50/70 border-red-200',
            shortLabel: 'Mất hình',
          };

  const StatusIcon = statusConfig.icon;

  return (
    <section
      className="bg-white rounded-xl border border-slate-200 p-4"
      aria-label="Góc nhìn của mắt"
      data-testid="eyepiece-view"
      data-visibility={sim.visibility.toFixed(2)}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <h2 className="text-sm font-semibold text-slate-900">Góc nhìn của mắt</h2>
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-semibold ${statusConfig.colorClass}`}
        >
          <StatusIcon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{statusConfig.shortLabel}</span>
        </span>
      </div>

      {/* Circular optical viewfinder */}
      <div className="flex justify-center py-1">
        <div className="relative w-44 h-44 rounded-full bg-slate-900 p-2 shadow-inner ring-1 ring-slate-300">
          <svg
            viewBox="0 0 180 180"
            className="w-full h-full rounded-full block"
            role="img"
            aria-label={`Hình ảnh trong ống kính: ${sim.statusTitle}`}
          >
            <defs>
              <clipPath id="eyepieceClip">
                <circle cx="90" cy="90" r="84" />
              </clipPath>
              <linearGradient id="eyeSky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="68%" stopColor="#BAE6FD" />
                <stop offset="68%" stopColor="#86EFAC" />
                <stop offset="100%" stopColor="#22C55E" />
              </linearGradient>
              <radialGradient id="eyeVignette" cx="50%" cy="50%" r="50%">
                <stop offset="68%" stopColor="#020617" stopOpacity="0" />
                <stop offset="100%" stopColor="#020617" stopOpacity="0.72" />
              </radialGradient>
            </defs>

            {/* Dark matte tube interior */}
            <circle cx="90" cy="90" r="86" fill="#060E1C" />

            {/* Observed scene shifted and faded according to ray-traced optics */}
            <g clipPath="url(#eyepieceClip)">
              {isVisible && (
                <g
                  style={{
                    opacity: sim.visibility,
                    filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : undefined,
                    transition: 'opacity 140ms ease',
                  }}
                  transform={`translate(0, ${shiftPx.toFixed(1)})`}
                >
                  {objectType === 'house' ? (
                    <g>
                      <rect x="0" y="-40" width="180" height="260" fill="url(#eyeSky)" />
                      {/* Sun */}
                      <circle cx="38" cy="40" r="11" fill="#FACC15" />
                      {/* Soft clouds */}
                      <ellipse cx="132" cy="38" rx="18" ry="7" fill="#FFFFFF" opacity="0.85" />
                      <ellipse cx="144" cy="42" rx="12" ry="6" fill="#FFFFFF" opacity="0.85" />
                      {/* Tree */}
                      <rect x="34" y="102" width="10" height="32" rx="2" fill="#92400E" />
                      <circle cx="39" cy="88" r="20" fill="#15803D" />
                      <circle cx="30" cy="94" r="14" fill="#166534" />
                      <circle cx="48" cy="94" r="14" fill="#22C55E" />
                      {/* House */}
                      <rect x="74" y="76" width="66" height="58" rx="2" fill="#FFFFFF" />
                      <polygon points="65,78 107,40 149,78" fill="#DC2626" />
                      <rect x="122" y="45" width="11" height="20" fill="#991B1B" />
                      <rect x="98" y="102" width="18" height="32" rx="2" fill="#78350F" />
                      <rect
                        x="81"
                        y="85"
                        width="14"
                        height="13"
                        rx="1.5"
                        fill="#FDE047"
                        stroke="#475569"
                        strokeWidth="1.2"
                      />
                      <rect
                        x="119"
                        y="85"
                        width="14"
                        height="13"
                        rx="1.5"
                        fill="#FDE047"
                        stroke="#475569"
                        strokeWidth="1.2"
                      />
                    </g>
                  ) : (
                    <g>
                      <rect x="0" y="-40" width="180" height="260" fill="#0F172A" />
                      {/* Crisp upright luminous arrow AB */}
                      <line
                        x1="90"
                        y1="142"
                        x2="90"
                        y2="52"
                        stroke="#F97316"
                        strokeWidth="8"
                        strokeLinecap="round"
                      />
                      <polygon points="90,32 74,60 106,60" fill="#EF4444" />
                      <circle cx="90" cy="142" r="5.5" fill="#38BDF8" />
                      <text x="112" y="48" fill="#FCA5A5" fontSize="15" fontWeight="700">
                        B&quot;
                      </text>
                      <text x="112" y="146" fill="#7DD3FC" fontSize="15" fontWeight="700">
                        A&quot;
                      </text>
                    </g>
                  )}
                </g>
              )}

              {/* Subtle tube wall darkness overlay when blocked */}
              {!isVisible && (
                <g>
                  <circle cx="90" cy="90" r="84" fill="#070D19" />
                  <circle
                    cx="90"
                    cy="90"
                    r="56"
                    fill="none"
                    stroke="#1E293B"
                    strokeWidth="1.5"
                    strokeDasharray="4 4"
                  />
                  <text
                    x="90"
                    y="86"
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="12.5"
                    fontWeight="600"
                  >
                    Không thấy vật
                  </text>
                  <text
                    x="90"
                    y="104"
                    textAnchor="middle"
                    fill="#64748B"
                    fontSize="11"
                  >
                    (Tia sáng không vào mắt)
                  </text>
                </g>
              )}

              {/* Optical reticle & edge vignette */}
              <circle cx="90" cy="90" r="84" fill="url(#eyeVignette)" />
              <g stroke="#CBD5E1" strokeWidth="0.9" opacity="0.45">
                <line x1="82" y1="90" x2="98" y2="90" />
                <line x1="90" y1="82" x2="90" y2="98" />
                <line x1="90" y1="6" x2="90" y2="16" />
                <line x1="90" y1="164" x2="90" y2="174" />
                <line x1="6" y1="90" x2="16" y2="90" />
                <line x1="164" y1="90" x2="174" y2="90" />
              </g>
            </g>

            {/* Outer optical ring */}
            <circle
              cx="90"
              cy="90"
              r="84"
              fill="none"
              stroke={sim.status === 'aligned' ? '#10B981' : sim.status === 'partial' ? '#F59E0B' : '#475569'}
              strokeWidth="2.5"
            />
          </svg>
        </div>
      </div>

      {/* Explicit status detail */}
      <div className={`mt-3 rounded-lg border px-3 py-2.5 text-xs leading-relaxed ${statusConfig.bgClass}`}>
        <p className={`font-semibold ${statusConfig.colorClass}`}>{sim.statusTitle}</p>
        <p className="text-slate-600 mt-0.5">{sim.statusDetail}</p>
      </div>
    </section>
  );
};
