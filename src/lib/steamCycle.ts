import { getWaterState, getSatLiquid, getSatVapor, WaterState } from './thermo';

/**
 * Steam Cycle Result Interface
 */
export interface SteamCycleResult {
    workNet: number; // kW calculated from mass flow
    efficiency: number; // 0-1
    points: WaterState[]; // 1, 2, 3, 4
    massFlow: number; // kg/s
    heatInput: number; // kW
}

/**
 * Calculate Steam Cycle (Rankine)
 * @param boilerPressure bar
 * @param condenserPressure bar
 * @param totalHeatInput kW
 * @param boilerTemp C
 */
export const calculateSteamCycle = (
    boilerPressure: number,
    condenserPressure: number,
    totalHeatInput: number,
    boilerTemp: number = 500
): SteamCycleResult => {
    // 1. Point 1: Condenser Outlet (Saturated Liquid)
    const p1 = condenserPressure;
    const state1 = getSatLiquid(p1);

    // 2. Point 2: Pump Outlet (Isentropic Compression)
    // s2 = s1
    // h2 approx = h1 + v1 * (P2 - P1)
    const p2 = boilerPressure;
    const pDiff_kPa = (p2 - p1) * 100; // bar -> kPa
    const h2_approx = state1.h + state1.v * pDiff_kPa;

    const state2: WaterState = {
        p: p2,
        t: state1.t, // Approx
        h: h2_approx,
        s: state1.s,
        v: state1.v,
        x: 0
    };

    // 3. Point 3: Boiler Outlet (Superheated)
    const p3 = boilerPressure;
    const state3 = getWaterState(p3, boilerTemp);

    // Determine Mass Flow
    const heatPerKg = state3.h - state2.h; // kJ/kg
    const massFlow = (heatPerKg > 0) ? totalHeatInput / heatPerKg : 0;

    // 4. Point 4: Turbine Outlet (Isentropic Expansion)
    // s4_ideal = s3. Find state.
    const p4 = condenserPressure;
    const s4_ideal = state3.s;

    // Get Saturation Props at P4
    const satLiq4 = getSatLiquid(p4);
    const satVap4 = getSatVapor(p4);

    // Calculate Quality (Ideal)
    // x = (s - sf) / (sg - sf)
    let x4_ideal = (s4_ideal - satLiq4.s) / (satVap4.s - satLiq4.s);
    if (x4_ideal > 1) x4_ideal = 1; // Superheated exhaust? (unlikely in rankine condensing)
    if (x4_ideal < 0) x4_ideal = 0;

    // h4_ideal = hf + x * (hg - hf)
    const h4_ideal = satLiq4.h + x4_ideal * (satVap4.h - satLiq4.h);

    // Apply Turbine Efficiency
    const eta_turb = 0.85;
    const h4 = state3.h - eta_turb * (state3.h - h4_ideal);

    // Determine real x4
    // h4 = hf + x * (hg - hf) -> x = (h4 - hf) / (hg - hf)
    let x4 = (h4 - satLiq4.h) / (satVap4.h - satLiq4.h);
    // If superheated exhaust, calculate manual T?
    // For simplicity, we assume wet region or sat vapor.
    const t4 = satLiq4.t;

    const state4: WaterState = {
        p: p4,
        t: t4,
        h: h4,
        s: s4_ideal * (1 + (1 - eta_turb) * 0.05), // Entropy generation approx
        v: satVap4.v * x4, // Rough approx
        x: x4
    };

    // Work Calculations
    const w_turb_specific = state3.h - state4.h;
    const w_pump_specific = state2.h - state1.h;
    const w_net_specific = w_turb_specific - w_pump_specific;

    const w_net_total = w_net_specific * massFlow;

    const efficiency = (heatPerKg > 0) ? w_net_specific / heatPerKg : 0;

    return {
        workNet: w_net_total,
        efficiency,
        points: [state1, state2, state3, state4],
        massFlow,
        heatInput: totalHeatInput
    };
};
