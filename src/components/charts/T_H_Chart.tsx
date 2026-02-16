"use client";

import React from 'react';
import dynamic from 'next/dynamic';
import { usePlantContext } from '@/context/PlantContext';

const Plot = dynamic(() => import('react-plotly.js'), { ssr: false }) as any;

const THChart = () => {
    const { simulationResults } = usePlantContext();

    if (!simulationResults) return null;

    const { gasCycle, steamCycle } = simulationResults;

    // 1. Hot Stream (Gas Exhaust Cooling)
    // T_in = T4 (Gas Turbine Outlet)
    // T_out = T_stack (Exhaust to atmosphere after heat recovery)
    // Q_transferred = Q_waste
    // Process: Linear drop from T_in to T_out as Q provides heat to steam.
    // T_stack = T_in - Q_waste / (Mass * Cp)
    // Actually we know Q_waste was calculated as (T4 - T_amb) * Mass * Cp
    // If we transfer ALL Q_waste, T_out = T_amb.
    // In reality, heat exchanger has approach temp.
    // We plot:
    // Pt 1: (Q=0, T=T_in) -> Pt 2: (Q=Q_waste, T=T_amb) (Ideal max recovery)

    // X-axis: Cumulative Heat Transferred.
    // Hot Stream flows RIGHT to LEFT (convention) or just plotting profile.
    // Let's plot T vs Q.
    // Hot stream gives heat. Starts at Q=0 (relative to itself) or Q=Max?
    // Let's align them on "Heat Load".

    const qTotal = gasCycle.qWaste;

    // Hot Stream: Cools down.
    // x: [0, qTotal]
    // y: [gasCycle.tExhaust, 150] (Assume stack temp 150C or calculated?)
    // In our physics, Q_waste = M*Cp*(T4 - Tamb). So if full recovery, T_out = Tamb.
    const hotTrace = {
        x: [0, qTotal],
        y: [gasCycle.tExhaust, 25], // T_ambient
        mode: 'lines',
        name: 'Exhaust Gas',
        line: { color: '#ef4444', width: 3 }
    };

    // 2. Cold Stream (Water Heating/Boiling)
    // Process:
    // A: Feedwater heating (Liquid)
    // B: Evaporation (Phase Change)
    // C: Superheating (Vapor)

    // Need points:
    // 1. Condensate (Pt 2) T2 ~ 45C.
    // 2. Saturation Liquid T_sat
    // 3. Saturation Vapor T_sat
    // 4. Superheat (Pt 3) T3 = 500C.

    const p2 = steamCycle.points[1].p;
    // We need Tsat at P2 (Boiler Pressure)
    // Approximation:
    const tSat = steamCycle.points[3].t > 100 ? steamCycle.points[3].t : 250;
    // Wait, point 3 is superheated. Point 4 is exhaust.
    // We don't have tSat explicitly stored in points.
    // Re-calculate derived values approx?
    // Let's use simplified T_sat fn from thermo.ts logic?
    // Or just look at Point 3 P.
    const tSatApprox = 250; // Placeholder for visual if not available

    // We need Heat Fractions.
    // H_total = h3 - h2.
    // H_preheat = h_sat_liq - h2.
    // H_evap = h_sat_vap - h_sat_liq.
    // H_super = h3 - h_sat_vap.

    // We don't have intermediate h values in simulationResults points[].
    // We only have 1,2,3,4.
    // We can assume approx fractions for visualization:
    // preheat ~ 20%, evap ~ 50%, super ~ 30%.

    const h2 = steamCycle.points[1].h;
    const h3 = steamCycle.points[2].h;
    const enthalpyRise = h3 - h2;

    const qPreheat = qTotal * 0.25;
    const qEvap = qTotal * 0.50;
    const qTotalSteam = qTotal; // Assuming all waste heat goes to steam (ignore pinch point for now)

    // Cold Stream: Heats up.
    // x: [0, Q_pre, Q_pre+Q_evap, Q_total]
    // y: [T2, Tsat, Tsat, T3]

    // Correct pinch point check: Cold stream must be below Hot stream everywhere.
    // T_hot(x) > T_cold(x).

    const t2 = steamCycle.points[1].t;
    const t3 = steamCycle.points[2].t;

    const coldTrace = {
        x: [0, qPreheat, qPreheat + qEvap, qTotalSteam],
        y: [t2, tSatApprox, tSatApprox, t3],
        mode: 'lines',
        name: 'Steam Cycle',
        line: { color: '#3b82f6', width: 3 }
    };

    return (
        <div className="w-full h-full min-h-[300px] bg-white dark:bg-slate-900 rounded-lg p-2">
            <h3 className="text-center font-bold text-slate-700 dark:text-slate-300 mb-2">Heat Exchange (T-Q)</h3>
            <Plot
                data={[hotTrace, coldTrace]}
                layout={{
                    autosize: true,
                    margin: { t: 20, r: 20, b: 40, l: 60 },
                    xaxis: { title: 'Heat Transferred Q (kW)', showgrid: true },
                    yaxis: { title: 'Temperature (°C)', showgrid: true },
                    paper_bgcolor: 'rgba(0,0,0,0)',
                    plot_bgcolor: 'rgba(0,0,0,0)',
                    legend: { x: 0, y: 1 },
                    font: { color: '#94a3b8' }
                }}
                useResizeHandler={true}
                style={{ width: "100%", height: "100%" }}
            />
        </div>
    );
};

export default THChart;
