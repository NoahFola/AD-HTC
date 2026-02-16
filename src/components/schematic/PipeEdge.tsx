import React from 'react';
import { BaseEdge, EdgeLabelRenderer, EdgeProps, getSmoothStepPath } from 'reactflow';
import { SensorTag } from './SensorTag';

export interface PipeData {
    value?: number | string;
    unit?: string;
    label?: string;
    active?: boolean;
}

const PipeEdge = ({
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    style = {},
    markerEnd,
    data, // PipeData
}: EdgeProps<PipeData>) => {
    const [edgePath, labelX, labelY] = getSmoothStepPath({
        sourceX,
        sourceY,
        sourcePosition,
        targetX,
        targetY,
        targetPosition,
    });

    return (
        <>
            <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
            {data?.label && data?.value && (
                <EdgeLabelRenderer>
                    <div
                        style={{
                            position: 'absolute',
                            transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                            fontSize: 12,
                            // All pointer events need to be disabled or they will steal focus from canvas
                            pointerEvents: 'all',
                        }}
                        className="nodrag nopan"
                    >
                        <SensorTag
                            label={data.label}
                            value={data.value}
                            unit={data.unit || ''}
                            className={data.active ? 'border-green-400' : 'border-slate-700 opacity-50'}
                        />
                    </div>
                </EdgeLabelRenderer>
            )}
        </>
    );
};

export default PipeEdge;
