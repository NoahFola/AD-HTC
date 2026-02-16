"use client";

import React, { useMemo, useEffect } from 'react';
import ReactFlow, {
    Background,
    Controls,
    Node,
    Edge,
    ConnectionMode,
    MarkerType
} from 'reactflow';
import 'reactflow/dist/style.css';

import MachineNode from './schematic/MachineNode';
import PipeEdge from './schematic/PipeEdge'; // We didn't export default? Checked previous step context, yes export default.
import { usePlantContext } from '@/context/PlantContext';

// Define custom types
const nodeTypes = {
    machine: MachineNode,
};

const edgeTypes = {
    pipe: PipeEdge,
};

// Initial Nodes Layout
const initialNodes: Node[] = [
    {
        id: 'ad',
        type: 'machine',
        position: { x: 50, y: 100 },
        data: { label: 'AD Digester', description: 'Anaerobic Digestion', status: 'idle' }
    },
    {
        id: 'gt',
        type: 'machine',
        position: { x: 350, y: 50 },
        data: { label: 'Gas Turbine', description: 'Biogas Power Gen', status: 'idle' }
    },
    {
        id: 'htc',
        type: 'machine',
        position: { x: 50, y: 350 },
        data: { label: 'HTC Reactor', description: 'Hydrothermal Carb.', status: 'idle' }
    },
    {
        id: 'boiler',
        type: 'machine',
        position: { x: 350, y: 350 },
        data: { label: 'Steam Boiler', description: 'Hydrochar Combustion', status: 'idle' }
    },
    {
        id: 'st',
        type: 'machine',
        position: { x: 650, y: 350 },
        data: { label: 'Steam Turbine', description: 'Rankine Cycle', status: 'idle' }
    },
];

// Initial Edges
const initialEdges: Edge[] = [
    // 1. Waste -> AD (Conceptual input)
    // 2. AD -> Gas Turbine (Biogas)
    {
        id: 'e-ad-gt',
        source: 'ad',
        target: 'gt',
        type: 'pipe',
        animated: false,
        label: 'Biogas',
        style: { stroke: '#f59e0b', strokeWidth: 3 }, // Orange
        markerEnd: { type: MarkerType.ArrowClosed, color: '#f59e0b' },
        data: { label: 'Biogas', unit: 'kg/s', value: 0 }
    },
    // 3. AD -> HTC (Digestate)
    {
        id: 'e-ad-htc',
        source: 'ad',
        target: 'htc',
        type: 'pipe',
        animated: false,
        style: { stroke: '#78350f', strokeWidth: 3 }, // Brown
        markerEnd: { type: MarkerType.ArrowClosed, color: '#78350f' },
        data: { label: 'Digestate', unit: 'kg/s' }
    },
    // 4. HTC -> Boiler (Hydrochar)
    {
        id: 'e-htc-boiler',
        source: 'htc',
        target: 'boiler',
        type: 'pipe',
        animated: false,
        style: { stroke: '#10b981', strokeWidth: 3 }, // Green/Black
        markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
        data: { label: 'Hydrochar', unit: 'kg/s' }
    },
    // 5. Gas Turbine -> Boiler (Waste Heat) - Actually waste heat goes to Heat Recovery Steam Generator (HRSG) usually linked to boiler
    {
        id: 'e-gt-boiler',
        source: 'gt',
        target: 'boiler',
        type: 'pipe',
        animated: false,
        style: { stroke: '#ef4444', strokeWidth: 2, strokeDasharray: '5,5' }, // Red Dashed
        markerEnd: { type: MarkerType.ArrowClosed, color: '#ef4444' },
        data: { label: 'Exhaust Heat', unit: 'kW' }
    },
    // 6. Boiler -> Steam Turbine (Steam)
    {
        id: 'e-boiler-st',
        source: 'boiler',
        target: 'st',
        type: 'pipe',
        animated: false,
        style: { stroke: '#3b82f6', strokeWidth: 3 }, // Blue
        markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' },
        data: { label: 'Steam', unit: 'bar', value: 0 }
    },
];

const SchematicDiagram = () => {
    const { simulationResults, inputs, isLoading } = usePlantContext();

    // Merge simulation data into nodes
    const nodes = useMemo(() => {
        return initialNodes.map(node => {
            const newNode = { ...node, data: { ...node.data } }; // Deep copy basics

            // Update Status
            if (simulationResults) {
                newNode.data.status = 'active';
            } else if (isLoading) {
                newNode.data.status = 'active'; // or 'loading'
            }

            // Update Specific Data
            if (simulationResults) {
                if (node.id === 'gt') {
                    newNode.data.temperature = simulationResults.gasCycle.tExhaust;
                }
                if (node.id === 'st') {
                    // Maybe T_inlet? Point 3
                    newNode.data.temperature = simulationResults.steamCycle.points[2].t;
                }
                if (node.id === 'boiler') {
                    newNode.data.temperature = 500; // Fixed boiler temp
                }
            }

            return newNode;
        });
    }, [simulationResults, isLoading]);

    // Merge simulation data into edges
    const edges = useMemo(() => {
        return initialEdges.map(edge => {
            const newEdge = { ...edge, data: { ...edge.data } };

            // Animation
            if (simulationResults || isLoading) {
                newEdge.animated = true;
            }

            // Sensor Values
            if (simulationResults) {
                if (edge.id === 'e-ad-gt') {
                    newEdge.data.value = simulationResults.fuelOutputs.biogasMass.toFixed(3);
                    newEdge.data.label = 'Biogas Flow';
                    newEdge.data.unit = 'kg/s';
                    newEdge.data.active = true;
                }
                if (edge.id === 'e-ad-htc') {
                    // Need digestate flow? It's intermediate. 
                    // We can calculate or just show active.
                    newEdge.data.value = "Active";
                    newEdge.data.unit = "";
                    newEdge.data.active = true;
                }
                if (edge.id === 'e-htc-boiler') {
                    newEdge.data.value = simulationResults.fuelOutputs.hydrocharMass.toFixed(3);
                    newEdge.data.unit = 'kg/s';
                    newEdge.data.active = true;
                }
                if (edge.id === 'e-gt-boiler') {
                    newEdge.data.value = simulationResults.gasCycle.qWaste.toFixed(0);
                    newEdge.data.unit = 'kW';
                    newEdge.data.active = true;
                }
                if (edge.id === 'e-boiler-st') {
                    newEdge.data.value = inputs.boilerPressure;
                    newEdge.data.unit = 'bar';
                    newEdge.data.active = true;
                }
            }

            return newEdge;
        });
    }, [simulationResults, isLoading, inputs.boilerPressure]);

    const [isPanEnabled, setIsPanEnabled] = React.useState(false);

    // Toggle Pan Mode
    const togglePan = () => setIsPanEnabled(!isPanEnabled);

    return (
        <div className="w-full h-full bg-slate-950 relative">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                nodeTypes={nodeTypes}
                edgeTypes={edgeTypes}
                connectionMode={ConnectionMode.Loose}
                fitView
                attributionPosition="bottom-right"
                panOnDrag={isPanEnabled} /* Disabled by default for mobile scrolling */
                panOnScroll={isPanEnabled}
                zoomOnScroll={isPanEnabled}
                preventScrolling={isPanEnabled} /* prevents page scroll when panning is enabled */
            >
                <Background color="#334155" gap={20} />
                <Controls className="bg-slate-800 border-slate-700 fill-slate-200 text-slate-200" />
            </ReactFlow>

            {/* Mobile Pan Toggle Button - High Z Index to sit on top */}
            <div className="absolute top-4 right-4 z-50">
                <button
                    onClick={togglePan}
                    className={`px-4 py-2 rounded-full font-bold shadow-lg transition-colors ${isPanEnabled
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-800/80 text-slate-300 border border-slate-600'
                        }`}
                >
                    {isPanEnabled ? '🔓 Unlocked (Move)' : '🔒 Locked (Scroll)'}
                </button>
            </div>

            {/* Visual hint if locked */}
            {!isPanEnabled && (
                <div className="absolute bottom-4 left-4 z-40 lg:hidden pointer-events-none opacity-50 text-xs text-slate-400 bg-black/40 px-2 py-1 rounded">
                    Diagram Locked
                </div>
            )}
        </div>
    );
};

export default SchematicDiagram;
