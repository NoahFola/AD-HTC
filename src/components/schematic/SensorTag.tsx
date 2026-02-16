import React from 'react';

interface SensorTagProps {
    label: string;
    value: string | number;
    unit: string;
    className?: string;
}

export const SensorTag = ({ label, value, unit, className = '' }: SensorTagProps) => {
    return (
        <div className={`flex flex-col items-center bg-black border border-green-600 rounded px-2 py-1 shadow-md ${className}`}>
            <span className="text-[10px] text-slate-400 font-mono leading-none mb-0.5">{label}</span>
            <span className="text-sm font-mono text-green-400 font-bold leading-none">
                {value} <span className="text-[10px] text-green-600 ml-0.5">{unit}</span>
            </span>
        </div>
    );
};
