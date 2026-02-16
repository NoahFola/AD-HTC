import React, { memo } from 'react';
import { Handle, Position, NodeProps } from 'reactflow';

export interface MachineData {
    label: string;
    description?: string;
    status?: 'active' | 'idle' | 'off';
    temperature?: number;
}

const MachineNode = ({ data }: NodeProps<MachineData>) => {
    return (
        <div className="w-48 bg-slate-800 border-2 border-slate-600 rounded-md shadow-lg overflow-hidden">
            {/* Header */}
            <div className="bg-slate-700 px-4 py-2 border-b border-slate-600">
                <h3 className="text-sm font-bold text-slate-100 font-mono tracking-wider text-center">
                    {data.label.toUpperCase()}
                </h3>
            </div>

            {/* Body */}
            <div className="p-3">
                {data.description && (
                    <p className="text-xs text-slate-400 mb-2">{data.description}</p>
                )}

                {data.temperature !== undefined && (
                    <div className="flex items-center justify-between mt-2 bg-black/30 p-1 rounded px-2">
                        <span className="text-xs text-slate-500">TEMP</span>
                        <span className="text-sm font-mono text-green-400">{Math.round(data.temperature)}°C</span>
                    </div>
                )}

                {/* Status Indicator */}
                <div className="flex items-center gap-2 mt-2 justify-center">
                    <div className={`w-2 h-2 rounded-full ${data.status === 'active' ? 'bg-green-500 animate-pulse' : 'bg-slate-500'}`} />
                    <span className="text-xs text-slate-500 uppercase">{data.status || 'OFFLINE'}</span>
                </div>
            </div>

            {/* Handles */}
            <Handle type="target" position={Position.Left} className="w-3 h-3 !bg-slate-400" />
            <Handle type="source" position={Position.Right} className="w-3 h-3 !bg-slate-400" />
        </div>
    );
};

export default memo(MachineNode);
