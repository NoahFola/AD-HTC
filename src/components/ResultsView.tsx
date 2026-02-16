"use client";

import React, { useState } from 'react';
import HSChart from './charts/H_S_Chart';
import THChart from './charts/T_H_Chart';
import { usePlantContext } from '@/context/PlantContext';
import { Download, ChevronUp, ChevronDown } from 'lucide-react';

interface ResultsViewProps {
    mobileBottomSheet?: boolean;
}

const ResultsView = ({ mobileBottomSheet = false }: ResultsViewProps) => {
    const { simulationResults } = usePlantContext();
    const [activeTab, setActiveTab] = useState<'HS' | 'TH'>('HS');
    const [isExpanded, setIsExpanded] = useState(false);

    if (!simulationResults) {
        if (mobileBottomSheet) return null; // Don't show empty sheet on mobile until run
        return (
            <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 bg-slate-900/50 rounded-lg border border-slate-800 border-dashed">
                <p>Run simulation to view results</p>
            </div>
        );
    }

    const { totalPower, overallEfficiency, fuelOutputs } = simulationResults;

    const handleDownload = () => {
        window.print();
    };

    // Mobile Bottom Sheet Classes
    const containerClasses = mobileBottomSheet
        ? `fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-700 shadow-2xl transition-all duration-300 z-50 flex flex-col ${isExpanded ? 'h-[80vh]' : 'h-24'}`
        : "w-full h-full flex flex-col bg-slate-900 rounded-lg overflow-hidden border border-slate-800";

    return (
        <div className={containerClasses}>
            {/* Header / KPI Bar */}
            {/* On mobile bottom sheet, this header is always visible and acts as the toggle */}
            <div
                className={`flex items-center justify-between p-4 bg-slate-800 border-b border-slate-700 ${mobileBottomSheet ? 'cursor-pointer' : ''}`}
                onClick={() => mobileBottomSheet && setIsExpanded(!isExpanded)}
            >
                <div className="flex gap-2 sm:gap-6 overflow-x-auto no-scrollbar items-center">
                    {mobileBottomSheet && (
                        <div className="mr-2 text-slate-400">
                            {isExpanded ? <ChevronDown size={20} /> : <ChevronUp size={20} />}
                        </div>
                    )}

                    <div className="flex-shrink-0">
                        <span className="block text-[10px] sm:text-xs text-slate-400">Net Power</span>
                        <span className="text-sm sm:text-xl font-bold text-green-400">{totalPower.toFixed(2)} kW</span>
                    </div>
                    <div className="flex-shrink-0">
                        <span className="block text-[10px] sm:text-xs text-slate-400">Efficiency</span>
                        <span className="text-sm sm:text-xl font-bold text-blue-400">{(overallEfficiency * 100).toFixed(2)}%</span>
                    </div>
                    {/* Hide Biogas flow on collapsed mobile to save space, show if desktop or expanded? Keep concise. */}
                    <div className="hidden sm:block flex-shrink-0">
                        <span className="block text-[10px] sm:text-xs text-slate-400">Biogas Flow</span>
                        <span className="text-sm sm:text-xl font-bold text-yellow-400">{fuelOutputs.biogasMass.toFixed(3)} kg/s</span>
                    </div>
                </div>

                <div className="flex gap-2 items-center">
                    <button
                        onClick={(e) => { e.stopPropagation(); setActiveTab('HS'); }}
                        className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm ${activeTab === 'HS' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        H-S
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); setActiveTab('TH'); }}
                        className={`px-2 sm:px-3 py-1 rounded text-xs sm:text-sm ${activeTab === 'TH' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'}`}
                    >
                        T-Q
                    </button>
                    {!mobileBottomSheet && (
                        <button
                            onClick={handleDownload}
                            className="ml-4 flex items-center gap-2 px-3 py-1 rounded bg-slate-700 text-slate-200 hover:bg-slate-600 text-sm"
                        >
                            <Download size={14} />
                            Report
                        </button>
                    )}
                </div>
            </div>

            {/* Chart Area */}
            <div className="flex-1 p-2 sm:p-4 bg-slate-950 relative overflow-hidden">
                {activeTab === 'HS' ? <HSChart /> : <THChart />}
            </div>
        </div>
    );
};

export default ResultsView;
