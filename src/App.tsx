/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useMemo, useState } from 'react';
import { Maximize2, Minimize2 } from 'lucide-react';
import { tracePeriscopeRays } from './utils/optics';
import { SceneObjectType } from './components/PeriscopeDiagram';
import { SimulationTab } from './components/SimulationTab';
import { PrinciplesTab } from './components/PrinciplesTab';
import { DiyAndQuizTab } from './components/DiyAndQuizTab';

type AppTab = 'simulation' | 'principles' | 'diy-quiz';

const TABS: Array<{ id: AppTab; label: string }> = [
  { id: 'simulation', label: 'Mô phỏng tương tác' },
  { id: 'principles', label: 'Nguyên lí & Sơ đồ' },
  { id: 'diy-quiz', label: 'Tự làm & Trắc nghiệm' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('simulation');
  const [angle1, setAngle1] = useState<number>(45);
  const [angle2, setAngle2] = useState<number>(45);
  const [objectType, setObjectType] = useState<SceneObjectType>('house');
  const [showNormals, setShowNormals] = useState<boolean>(true);
  const [showAngles, setShowAngles] = useState<boolean>(true);
  const [showAnimation, setShowAnimation] = useState<boolean>(true);
  const [presentationMode, setPresentationMode] = useState<boolean>(false);

  const sim = useMemo(() => tracePeriscopeRays(angle1, angle2), [angle1, angle2]);

  const handleReset45 = () => {
    setAngle1(45);
    setAngle2(45);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div
          className={`mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8 ${
            presentationMode ? 'max-w-[1600px]' : 'max-w-[1360px]'
          }`}
        >
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveTab('simulation');
            }}
            className="text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Kính Tiềm Vọng
          </a>

          {/* Zone 2: Clean Single-line Tab Navigation (Desktop) */}
          <nav
            className="hidden md:flex items-center gap-6"
            role="tablist"
            aria-label="Điều hướng chính"
          >
            {TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative py-5 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600 ${
                    isActive
                      ? 'text-sky-700'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                  {isActive && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-sky-600 rounded-full" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Classroom Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setPresentationMode((v) => !v)}
              aria-pressed={presentationMode}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              {presentationMode ? (
                <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
              <span>{presentationMode ? 'Thu gọn' : 'Trình chiếu'}</span>
            </button>
          </div>
        </div>

        {/* Mobile Tab Strip (compact, single-line scrollable) */}
        <div
          className="md:hidden border-t border-slate-100 px-3 flex items-center gap-1 overflow-x-auto"
          role="tablist"
          aria-label="Điều hướng di động"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-3 py-2.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive ? 'text-sky-700' : 'text-slate-600'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span className="absolute inset-x-2 bottom-0 h-0.5 bg-sky-600 rounded-full" />
                )}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main
        id="top"
        className={`flex-1 w-full mx-auto px-4 sm:px-6 py-6 ${
          presentationMode ? 'max-w-[1600px]' : 'max-w-[1360px]'
        }`}
      >
        {activeTab === 'simulation' && (
          <SimulationTab
            angle1={angle1}
            angle2={angle2}
            onChangeAngle1={setAngle1}
            onChangeAngle2={setAngle2}
            onReset45={handleReset45}
            objectType={objectType}
            onChangeObjectType={setObjectType}
            showNormals={showNormals}
            onToggleNormals={() => setShowNormals((v) => !v)}
            showAngles={showAngles}
            onToggleAngles={() => setShowAngles((v) => !v)}
            showAnimation={showAnimation}
            onToggleAnimation={() => setShowAnimation((v) => !v)}
            sim={sim}
            presentationMode={presentationMode}
          />
        )}

        {activeTab === 'principles' && (
          <PrinciplesTab onJumpToSimulation={() => setActiveTab('simulation')} />
        )}

        {activeTab === 'diy-quiz' && <DiyAndQuizTab />}
      </main>

      {/* Quiet Educational Footer */}
      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div
          className={`mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 ${
            presentationMode ? 'max-w-[1600px]' : 'max-w-[1360px]'
          }`}
        >
          <span>Mô phỏng Kính tiềm vọng · Chương trình Vật lí 7 / KHTN 7</span>
          <span>Định luật phản xạ ánh sáng: i&apos; = i</span>
        </div>
      </footer>
    </div>
  );
}
