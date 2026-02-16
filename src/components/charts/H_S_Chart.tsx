"use client";

import React from 'react';
import dynamic from 'next/dynamic';
import { usePlantContext } from '@/context/PlantContext';
import domeData from '@/data/saturation_dome.json';

// Dynamically import Plotly (no SSR)
const Plot = dynamic(() => import('react-plotly.js'), { ssr: false }) as any;

const HSChart = () => {
    const { simulationResults } = usePlantContext();

    // 1. Saturation Dome Traces
    const liquidTrace = {
        x: domeData.liquid.x,
        y: domeData.liquid.y,
        mode: 'lines',
        name: 'Sat Liquid',
        line: { color: '#3b82f6', width: 2 },
        hoverinfo: 'skip'
    };

    const vaporTrace = {
        x: domeData.vapor.x,
        y: domeData.vapor.y,
        mode: 'lines',
        name: 'Sat Vapor',
        line: { color: '#ef4444', width: 2 },
        hoverinfo: 'skip'
    };

    // 2. Cycle Trace
    let cycleTrace = null;
    if (simulationResults) {
        const points = simulationResults.steamCycle.points;
        // Points: 1 (Cond out), 2 (Pump out), 3 (Boiler out), 4 (Turb out)
        // Order for plot: 1 -> 2 -> 3 -> 4 -> 1
        const x = [points[0].s, points[1].s, points[2].s, points[3].s, points[0].s];
        const y = [points[0].h, points[1].h, points[2].h, points[3].h, points[0].h];

        cycleTrace = {
            x,
            y,
            mode: 'lines+markers',
            name: 'Rankine Cycle',
            marker: { color: '#10b981', size: 6 },
            line: { color: '#10b981', width: 3 }
        };
    }

    const data = [liquidTrace, vaporTrace, cycleTrace].filter(Boolean);

    return (
        <div className="w-full h-full min-h-[400px] bg-white dark:bg-slate-900 rounded-lg p-2">
            <h3 className="text-center font-bold text-slate-700 dark:text-slate-300 mb-2">H-S Diagram (Mollier Chart)</h3>
            <Plot
                data={data}
                layout={{
                    autosize: true,
                    margin: { t: 20, r: 20, b: 40, l: 60 },
                    xaxis: { title: 'Entropy s (kJ/kg·K)', showgrid: true, zeroline: false },
                    yaxis: { title: 'Enthalpy h (kJ/kg)', showgrid: true },
                    paper_bgcolor: 'rgba(0,0,0,0)',
                    plot_bgcolor: 'rgba(0,0,0,0)', // Transparent
                    legend: { x: 0, y: 1 },
                    font: { color: '#94a3b8' } // Slate-400
                }}
                useResizeHandler={true}
                style={{ width: "100%", height: "100%" }}
            />
        </div>
    );
};

export default HSChart;
