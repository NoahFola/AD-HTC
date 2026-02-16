"use client";

import ControlPanel from '@/components/ControlPanel';
import SchematicDiagram from '@/components/SchematicDiagram';
import ResultsView from '@/components/ResultsView';
import { useState } from 'react';
import { LayoutDashboard, Activity } from 'lucide-react';

export default function Home() {
  const [mobileView, setMobileView] = useState<'schematic' | 'results'>('schematic');
  return (
    <div className="w-screen h-screen overflow-hidden bg-slate-950 text-slate-200">

      {/* Desktop Layout Structure */}
      <div className="flex h-full w-full">

        {/* Desktop Sidebar - Hidden on Mobile */}
        <aside className="hidden lg:block w-80 flex-shrink-0 h-full border-r border-slate-800 bg-slate-900 z-10 shadow-xl overflow-y-auto">
          <ControlPanel />
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col h-full relative">

          {/* Mobile View Toggle - Hidden on Desktop */}
          <div className="lg:hidden flex items-center justify-center p-2 bg-slate-900 border-b border-slate-800 gap-2">
            <button
              onClick={() => setMobileView('schematic')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all
                  ${mobileView === 'schematic' ? 'bg-slate-800 text-green-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'}
                `}
            >
              <Activity size={14} />
              Flowchart
            </button>
            <div className="w-[1px] h-6 bg-slate-800"></div>
            <button
              onClick={() => setMobileView('results')}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all
                  ${mobileView === 'results' ? 'bg-slate-800 text-blue-400 shadow-sm' : 'text-slate-500 hover:text-slate-300'}
                `}
            >
              <LayoutDashboard size={14} />
              Graphs & Data
            </button>
          </div>

          {/* Top: Schematic Diagram */}
          {/* Mobile: 60vh to give space, Desktop: 55% */}
          <div className="flex-none h-[55vh] lg:h-[55%] w-full border-b border-slate-800 relative bg-[#1e293b]">
            {/* Creating a simplistic grid pattern via CSS/Tailwind */}
            <div className="absolute inset-0 opacity-5 pointer-events-none"
              style={{
                backgroundImage: 'radial-gradient(#94a3b8 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }}
            />
            {/* Desktop: Always Schematic. Mobile: Conditional. */}
            <div className="hidden lg:block w-full h-full">
              <SchematicDiagram />
            </div>
            <div className="lg:hidden w-full h-full">
              {mobileView === 'schematic' ? <SchematicDiagram /> : <ResultsView />}
            </div>
          </div>

          {/* Mobile Control Panel Area - Hidden on Desktop */}
          {/* Fills remaining space below schematic on mobile, allowing scroll */}
          <div className="lg:hidden flex-1 overflow-y-auto bg-slate-900 pb-20">
            <ControlPanel variant="mobile" />
          </div>

          {/* Desktop Results View - Hidden on Mobile (Mobile uses Bottom Sheet) */}
          <div className="hidden lg:block flex-1 w-full bg-slate-900/50 overflow-hidden p-0 relative">
            <ResultsView />
          </div>

        </main>
      </div>



    </div>
  );
}
