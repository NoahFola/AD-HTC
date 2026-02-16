"use client";

import React, { useState } from 'react';
import { usePlantContext } from '@/context/PlantContext';
import { Play, RotateCcw, Activity } from 'lucide-react';
import toast from 'react-hot-toast';

const ControlPanel = ({ variant = 'default' }: { variant?: 'default' | 'mobile' }) => {
    const { inputs, setInputs, runAnalysis, resetSimulation, isLoading } = usePlantContext();

    // Local state for sliders (sync with context on change)
    const handleChange = (key: keyof typeof inputs, value: number) => {
        setInputs({ ...inputs, [key]: value });
    };

    const handleAnalyze = () => {
        // Validation
        if (inputs.wasteMass < 100) {
            toast.error("Waste mass must be at least 100 kg/day");
            return;
        }
        runAnalysis();
        toast.success("Simulation Started");
    };

    const handleReset = () => {
        resetSimulation();
        toast("Simulation Reset");
    };

    const isMobile = variant === 'mobile';

    return (
        <div className={`w-full h-full flex flex-col text-slate-100 ${isMobile ? 'relative' : 'bg-slate-900 border-r border-slate-700 p-6 overflow-y-auto gap-8'}`}>

            {/* Scrollable Content Area */}
            <div className={`flex-1 flex flex-col ${isMobile ? 'p-2 gap-2 overflow-y-auto pb-24 items-center' : 'gap-8'}`}>
                <div className={`flex items-center gap-2 mb-1 w-full ${isMobile ? 'justify-center' : ''}`}>
                    <div className={`p-1 rounded-lg ${isMobile ? 'bg-transparent' : 'bg-transparent'}`}>
                        <Activity className="text-green-500" size={isMobile ? 16 : 24} />
                    </div>
                    <div>
                        <h2 className={`font-bold tracking-widest text-slate-100 ${isMobile ? 'text-xs' : 'text-lg'}`}>PLANT CONTROLS</h2>
                    </div>
                </div>

                {/* Input Group: Waste */}
                <div className={`flex flex-col gap-1 ${isMobile ? 'bg-slate-800/80 p-2 rounded-lg border border-slate-700 w-[85%]' : ''}`}>
                    <div className="flex justify-between items-center">
                        <label className="text-[10px] font-medium text-slate-300 uppercase tracking-wide">Waste Input</label>
                        <span className="font-mono text-green-400 text-[10px]">{inputs.wasteMass} kg/d</span>
                    </div>
                    <input
                        type="range"
                        min={100}
                        max={5000}
                        step={50}
                        value={inputs.wasteMass}
                        onChange={(e) => handleChange('wasteMass', Number(e.target.value))}
                        className={`w-full rounded-lg appearance-none cursor-pointer accent-green-500 bg-slate-700/50 ${isMobile ? 'h-1' : 'h-4 touch-pan-y'}`}
                    />
                </div>

                {/* Input Group: Turbine */}
                <div className={`flex flex-col gap-1 ${isMobile ? 'bg-slate-800/80 p-2 rounded-lg border border-slate-700 w-[85%]' : ''}`}>
                    <div className="flex justify-between items-center">
                        <label className="text-[10px] font-medium text-slate-300 uppercase tracking-wide">Turbine Eff.</label>
                        <span className="font-mono text-blue-400 text-[10px]">{inputs.gasTurbineEff.toFixed(2)}</span>
                    </div>
                    <input
                        type="range"
                        min={0.5}
                        max={1.0}
                        step={0.01}
                        value={inputs.gasTurbineEff}
                        onChange={(e) => handleChange('gasTurbineEff', Number(e.target.value))}
                        className={`w-full rounded-lg appearance-none cursor-pointer accent-blue-500 bg-slate-700/50 ${isMobile ? 'h-1' : 'h-4 touch-pan-y'}`}
                    />
                </div>

                {/* Input Group: Boiler */}
                <div className={`flex flex-col gap-1 ${isMobile ? 'bg-slate-800/80 p-2 rounded-lg border border-slate-700 w-[85%]' : ''}`}>
                    <div className="flex justify-between items-center">
                        <label className="text-[10px] font-medium text-slate-300 uppercase tracking-wide">Pressure</label>
                        <span className="font-mono text-red-400 text-[10px]">{inputs.boilerPressure} bar</span>
                    </div>
                    <input
                        type="range"
                        min={10}
                        max={200}
                        step={5}
                        value={inputs.boilerPressure}
                        onChange={(e) => handleChange('boilerPressure', Number(e.target.value))}
                        className={`w-full rounded-lg appearance-none cursor-pointer accent-red-500 bg-slate-700/50 ${isMobile ? 'h-1' : 'h-4 touch-pan-y'}`}
                    />
                </div>

                {!isMobile && (
                    <div className="text-xs text-slate-600 text-center mt-auto">
                        v1.1.0 • MEG315 Simulator
                    </div>
                )}
            </div>

            {/* Actions Footer - Fixed on Mobile, Normal flow on Desktop */}
            <div className={`${isMobile ? 'fixed bottom-0 left-0 right-0 py-2 bg-slate-950/90 z-10 flex flex-col gap-1 items-center border-t border-slate-800' : 'mt-auto flex flex-col gap-4'}`}>
                <button
                    onClick={handleAnalyze}
                    disabled={isLoading}
                    className={`flex items-center justify-center gap-2 font-bold rounded shadow-md active:scale-[0.98] transition-all uppercase tracking-wider
                ${isLoading
                            ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            : 'bg-green-600 text-white hover:bg-green-500'}
                ${isMobile ? 'w-[85%] py-2 text-xs rounded-lg' : 'w-full py-4 rounded'}
            `}
                >
                    <Play size={isMobile ? 14 : 20} fill="currentColor" />
                    {isLoading ? '...' : 'Analyze'}
                </button>

                <button
                    onClick={handleReset}
                    className={`text-slate-500 hover:text-white flex items-center justify-center gap-2 transition-colors ${isMobile ? 'text-[10px] py-1' : 'text-sm py-2'}`}
                >
                    <RotateCcw size={10} />
                    Reset
                </button>
            </div>
        </div>
    );
};

export default ControlPanel;
