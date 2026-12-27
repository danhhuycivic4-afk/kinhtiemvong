import React from 'react';
import { RotateCcw } from 'lucide-react';
import { PeriscopeSimulationResult } from '../utils/optics';
import { PeriscopeDiagram, SceneObjectType } from './PeriscopeDiagram';
import { EyepieceView } from './EyepieceView';

interface SimulationTabProps {
  angle1: number;
  angle2: number;
  onChangeAngle1: (val: number) => void;
  onChangeAngle2: (val: number) => void;
  onReset45: () => void;
  objectType: SceneObjectType;
  onChangeObjectType: (type: SceneObjectType) => void;
  showNormals: boolean;
  onToggleNormals: () => void;
  showAngles: boolean;
  onToggleAngles: () => void;
  showAnimation: boolean;
  onToggleAnimation: () => void;
  sim: PeriscopeSimulationResult;
  presentationMode: boolean;
}

interface SwitchRowProps {
  id: string;
  label: string;
  sublabel: string;
  checked: boolean;
  onToggle: () => void;
}

const SwitchRow: React.FC<SwitchRowProps> = ({
  id,
  label,
  sublabel,
  checked,
  onToggle,
}) => (
  <div className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0">
    <div className="min-w-0">
      <label
        htmlFor={id}
        className="block text-sm font-medium text-slate-800 cursor-pointer"
      >
        {label}
      </label>
      <p className="text-xs text-slate-500">{sublabel}</p>
    </div>
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
        checked ? 'bg-sky-600' : 'bg-slate-300'
      }`}
    >
      <span
        className={`inline-block h-4.5 w-4.5 transform rounded-full bg-white shadow-xs transition-transform duration-150 ${
          checked ? 'translate-x-5.5' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);

export const SimulationTab: React.FC<SimulationTabProps> = ({
  angle1,
  angle2,
  onChangeAngle1,
  onChangeAngle2,
  onReset45,
  objectType,
  onChangeObjectType,
  showNormals,
  onToggleNormals,
  showAngles,
  onToggleAngles,
  showAnimation,
  onToggleAnimation,
  sim,
  presentationMode,
}) => {
  const c = sim.centerRay;
  const isStandard = angle1 === 45 && angle2 === 45;

  return (
    <div
      className={`grid grid-cols-1 gap-6 items-start ${
        presentationMode
          ? 'lg:grid-cols-[minmax(0,1fr)_350px]'
          : 'lg:grid-cols-[minmax(0,1fr)_340px]'
      }`}
    >
      {/* Left Zone: Interactive Optical Stage */}
      <div className="space-y-4 min-w-0">
        {/* Stage Header Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900 tracking-tight">
              Mặt cắt dọc & Đường truyền tia sáng
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
              Điều chỉnh góc nghiêng 2 gương phẳng để kiểm chứng Định luật phản xạ ánh sáng (i&apos; = i).
            </p>
          </div>

          {/* Object selector segmented control */}
          <div
            className="inline-flex items-center p-1 bg-slate-200/70 rounded-lg shrink-0"
            role="group"
            aria-label="Chọn vật sáng"
          >
            <button
              type="button"
              onClick={() => onChangeObjectType('house')}
              aria-pressed={objectType === 'house'}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                objectType === 'house'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Ngôi nhà &amp; Cây
            </button>
            <button
              type="button"
              onClick={() => onChangeObjectType('arrow')}
              aria-pressed={objectType === 'arrow'}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                objectType === 'arrow'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Mũi tên AB
            </button>
          </div>
        </div>

        {/* Main SVG Cross-Section Stage */}
        <PeriscopeDiagram
          sim={sim}
          objectType={objectType}
          showNormals={showNormals}
          showAngles={showAngles}
          showAnimation={showAnimation}
        />

        {/* Real-time Optical Measurements Strip (unboxed hairline metrics, tabular-nums) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 bg-white rounded-xl border border-slate-200 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          <div className="px-4 py-3">
            <p className="text-xs text-slate-500">Tại Gương 1 (đầu trên)</p>
            <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
              {c.i1Deg !== null
                ? `i₁ = i'₁ = ${c.i1Deg.toFixed(1)}°`
                : 'Tia không chạm gương'}
            </p>
            <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
              Góc gương θ₁ = {angle1}°
            </p>
          </div>

          <div className="px-4 py-3">
            <p className="text-xs text-slate-500">Tại Gương 2 (đầu dưới)</p>
            <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
              {c.hitMirror2 && c.i2Deg !== null
                ? `i₂ = i'₂ = ${c.i2Deg.toFixed(1)}°`
                : 'Tia không tới Gương 2'}
            </p>
            <p className="text-xs text-slate-500 font-mono tabular-nums mt-0.5">
              Góc gương θ₂ = {angle2}°
            </p>
          </div>

          <div className="px-4 py-3">
            <p className="text-xs text-slate-500">Góc lệch tia ló tại mắt</p>
            <p className="text-sm font-semibold text-slate-900 font-mono tabular-nums mt-0.5">
              {c.hitMirror2 && c.eyeOffsetY !== null
                ? `${sim.exitDeviationDeg >= 0 ? '+' : ''}${sim.exitDeviationDeg.toFixed(1)}° so với phương ngang`
                : 'Bị chặn trong thân ống'}
            </p>
            <p className="text-xs text-slate-500 mt-0.5">
              {c.reachesEye ? 'Tia sáng lọt vào đồng tử' : 'Tia sáng không vào đồng tử'}
            </p>
          </div>
        </div>
      </div>

      {/* Right Zone: Eyepiece View + Control Deck */}
      <aside className="space-y-4 min-w-0">
        {/* Eyepiece Viewfinder */}
        <EyepieceView sim={sim} objectType={objectType} />

        {/* Mirror Angle Sliders & Reset */}
        <section
          className="bg-white rounded-xl border border-slate-200 p-4 space-y-4"
          aria-label="Điều chỉnh góc nghiêng gương"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">
              Điều chỉnh góc gương phẳng
            </h2>
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              25° – 65°
            </span>
          </div>

          {/* Mirror 1 Slider */}
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <label
                htmlFor="mirror1-slider"
                className="text-sm font-medium text-slate-700"
              >
                Góc nghiêng Gương 1 (θ₁)
              </label>
              <span
                className="text-base font-bold font-mono tabular-nums text-sky-700"
                data-testid="mirror1-value"
              >
                {angle1}°
              </span>
            </div>
            <input
              id="mirror1-slider"
              type="range"
              min={25}
              max={65}
              step={1}
              value={angle1}
              onChange={(e) => onChangeAngle1(Number(e.target.value))}
              className="optical-slider w-full"
            />
            <div className="flex justify-between text-[11px] text-slate-500 font-mono tabular-nums mt-1">
              <span>25°</span>
              <span className={angle1 === 45 ? 'text-emerald-700 font-semibold' : ''}>
                45° (chuẩn)
              </span>
              <span>65°</span>
            </div>
          </div>

          {/* Mirror 2 Slider */}
          <div>
            <div className="flex items-baseline justify-between gap-2 mb-1.5">
              <label
                htmlFor="mirror2-slider"
                className="text-sm font-medium text-slate-700"
              >
                Góc nghiêng Gương 2 (θ₂)
              </label>
              <span
                className="text-base font-bold font-mono tabular-nums text-sky-700"
                data-testid="mirror2-value"
              >
                {angle2}°
              </span>
            </div>
            <input
              id="mirror2-slider"
              type="range"
              min={25}
              max={65}
              step={1}
              value={angle2}
              onChange={(e) => onChangeAngle2(Number(e.target.value))}
              className="optical-slider w-full"
            />
            <div className="flex justify-between text-[11px] text-slate-500 font-mono tabular-nums mt-1">
              <span>25°</span>
              <span className={angle2 === 45 ? 'text-emerald-700 font-semibold' : ''}>
                45° (chuẩn)
              </span>
              <span>65°</span>
            </div>
          </div>

          {/* Reset to 45° Button */}
          <button
            type="button"
            onClick={onReset45}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
              isStandard
                ? 'bg-slate-100 text-slate-700 hover:bg-slate-200 border border-slate-200'
                : 'bg-sky-600 text-white hover:bg-sky-700 shadow-xs'
            }`}
          >
            <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Đặt lại chuẩn 45°</span>
          </button>
        </section>

        {/* Optical Overlay Switches */}
        <section
          className="bg-white rounded-xl border border-slate-200 p-4"
          aria-label="Tùy chọn hiển thị quang học"
        >
          <h2 className="text-sm font-semibold text-slate-900 mb-3">
            Hiển thị trên sơ đồ
          </h2>
          <div className="divide-y divide-slate-100">
            <SwitchRow
              id="toggle-normals"
              label="Đường pháp tuyến"
              sublabel="Hiển thị N₁, N₂ vuông góc mặt gương"
              checked={showNormals}
              onToggle={onToggleNormals}
            />
            <SwitchRow
              id="toggle-angles"
              label="Góc tới & góc phản xạ (i, i')"
              sublabel="Hiển thị cung góc và số đo độ trực tiếp"
              checked={showAngles}
              onToggle={onToggleAngles}
            />
            <SwitchRow
              id="toggle-animation"
              label="Chuyển động của tia sáng"
              sublabel="Mũi tên chạy từ vật qua 2 gương tới mắt"
              checked={showAnimation}
              onToggle={onToggleAnimation}
            />
          </div>
        </section>
      </aside>
    </div>
  );
};
