/**
 * Simplified Thermodynamic Properties for Water/Steam
 * Fallback implementation due to missing if97 library.
 * Precision: Approximation sufficient for educational simulation.
 */

export interface WaterState {
    h: number; // kJ/kg
    s: number; // kJ/kg·K
    v: number; // m3/kg
    x: number; // Quality (0-1)
    t: number; // C
    p: number; // bar
}

// 1. Saturation Temperature (Antoine Equation)
// log10(P_mmHg) = A - B / (C + T_C)
// P_bar * 750.06 = P_mmHg
const getTsat = (p_bar: number): number => {
    if (p_bar <= 0) return 0.01;
    const p_mm = p_bar * 750.06168;
    const A = 8.07131;
    const B = 1730.63;
    const C = 233.426;
    // T = B / (A - log10(P)) - C
    const val = A - Math.log10(p_mm);
    return (B / val) - C;
};

// 2. Liquid Properties (Approx Cp=4.18)
const getLiquidProps = (t_c: number, p_bar: number) => {
    const t_k = t_c + 273.15;
    const h = 4.18 * t_c; // Ref 0 at 0C approx
    const s = 4.18 * Math.log(t_k / 273.15);
    const v = 0.001; // Approx constant density
    return { h, s, v };
};

// 3. Vapor Properties (Approx Latent Heat)
const getVaporProps = (t_c: number, p_bar: number) => {
    // h_fg decreases with T. 2501 at 0C, 0 at 374C.
    // Linear approx: h_fg = 2500 - 2.4 * T
    // Actually better fit: Watson relation?
    // Let's use simple linear for <300C.
    const h_fg = 2501 - 2.36 * t_c;
    const { h: h_f, s: s_f } = getLiquidProps(t_c, p_bar);

    const h_g = h_f + h_fg;
    const t_k = t_c + 273.15;
    const s_g = s_f + (h_fg / t_k);

    // Ideal gas law for volume: PV = RT. v = RT/P
    // R_water = 8.314 / 0.018 = 461.5 J/kgK = 0.4615 kJ/kgK
    // P in kPa = p_bar * 100
    const v_g = (0.4615 * t_k) / (p_bar * 100);

    return { h: h_g, s: s_g, v: v_g };
};

// 4. Superheat Properties (Approx Cp_vap=2.0)
const getSuperheatProps = (p_bar: number, t_c: number, t_sat: number) => {
    const { h: h_g, s: s_g } = getVaporProps(t_sat, p_bar);
    const cp_vap = 2.1; // Average for steam

    // h = h_g + Cp * (T - Tsat)
    const h = h_g + cp_vap * (t_c - t_sat);

    // s = s_g + Cp * ln(T / Tsat)
    const t_k = t_c + 273.15;
    const t_sat_k = t_sat + 273.15;
    const s = s_g + cp_vap * Math.log(t_k / t_sat_k);

    // v = RT/P (Ideal gas approx)
    const v = (0.4615 * t_k) / (p_bar * 100);

    return { h, s, v };
};


export const getWaterState = (p_bar: number, t_c: number): WaterState => {
    const t_sat = getTsat(p_bar);

    let h, s, v, x;

    if (t_c > t_sat + 0.1) {
        // Superheated
        const props = getSuperheatProps(p_bar, t_c, t_sat);
        h = props.h;
        s = props.s;
        v = props.v;
        x = 1; // Superheated is considered vapor phase (quality undefined or >1)
    } else if (t_c < t_sat - 0.1) {
        // Compressed Liquid
        // Approx as sat liquid at T? Or add work?
        // User logic adds work manually in pump. Here we just return property.
        // Approx as sat liquid at T is standard for subcooled water unless high pressure difference.
        // Let's use LiquidProps at t_c.
        const props = getLiquidProps(t_c, p_bar);
        h = props.h;
        s = props.s;
        v = props.v;
        x = 0;
    } else {
        // Saturated (Assumed Vapor if exactly equal? Or input implies?)
        // If input is exactly T_sat, it's ambiguous. But float equality is rare.
        // We treat as Gas if very close? No, let's default to Liquid if close to prevent errors? 
        // Usually getWaterState is for specific T.
        // If we want saturation, we use getSatLiquid/Vapor.
        // Let's assume Liquid if ambiguous or handle x.
        // But wrapper just returns stats.
        // If t ~ t_sat, maybe return mix? But we don't know x.
        // We'll return Sat Vapor by default if "on the line" for boiler outlet context?
        // Actually boiler outlet is usually specified by T.
        // Let's assume Sat Liquid if T <= Tsat.
        const props = getLiquidProps(t_c, p_bar);
        h = props.h;
        s = props.s;
        v = props.v;
        x = 0;
    }

    return { h, s, v, x, t: t_c, p: p_bar };
};

export const getSatLiquid = (p_bar: number): WaterState => {
    const t = getTsat(p_bar);
    const { h, s, v } = getLiquidProps(t, p_bar);
    return { h, s, v, x: 0, t, p: p_bar };
};

export const getSatVapor = (p_bar: number): WaterState => {
    const t = getTsat(p_bar);
    const { h, s, v } = getVaporProps(t, p_bar);
    return { h, s, v, x: 1, t, p: p_bar };
};

// Export Steam object for compatibility with code that expects 'if97' style imports?
// No, we updated steamCycle code to use imported functions.
// But wait, steamCycle uses 'Steam.Tsat' etc inside?
// Yes, my steamCycle implementation had `import Steam from 'if97'` AND `import { getWaterState } from './thermo'`.
// I MUST UPDATE `steamCycle.ts` to remove `import Steam from 'if97'` and use `thermo` helpers ONLY.
// Or add helpers to `thermo.ts` that mimic Steam.XXX if I want to minimize changes.
// I'll update steamCycle.ts in next step.
