// Gas Turbine Logic - Brayton Cycle (Air Standard)

// Constants
const CP_AIR = 1.005; // kJ/kg·K (Specific Heat of Air)
const GAMMA = 1.4; // Ratio of Specific Heats (Cp/Cv)
const ETA_COMBUSTION = 0.95; // Combustion Efficiency
const T_AMBIENT = 15; // °C (ISO Standard)
const P_AMBIENT = 1.013; // bar

export interface GasCycleResult {
    workNet: number; // kW
    tExhaust: number; // °C
    qWaste: number; // kW (Heat available for Steam Cycle)
    t2: number; // Compressor Outlet Temp (°C)
    t3: number; // Turbine Inlet Temp (°C)
    massFlow: number; // kg/s
}

/**
 * Calculate Gas Turbine Cycle
 * @param massFlowRate Air Mass Flow Rate (kg/s) -- wait, usually fuel mass is input, air is ratio?
 *                     Actually for this simplified model, we might treat massFlow as limits or based on fuel.
 *                     Let's assume the function receives the FUEL energy or we calculate based on fuel.
 *                     The plan says: calculateGasCycle(massFlowRate, pressureRatio, t_inlet).
 *                     Let's clarify: The input is likely the AIR flow or FUEL flow.
 *                     If based on Biogas, we have Fuel Mass.
 *                     Standard GT: Air/Fuel ratio is ~50.
 *                     Let's assume inputs are: FuelEnergy (kW) or similar.
 *                     Plan says: "Process 2-3 (Combustion): Calculate Heat Added (Qin)... T3 = T2 + (Qin / (Mass * Cp))"
 *                     So we need Mass of Air.
 *                     We can assume a fixed Air/Fuel ratio or fixed Air flow for a specific turbine size.
 *                     Let's add `fuelHeatInput` (kW) as argument, and assume a fixed air mass flow for the turbine size (e.g. 5 kg/s for a small microturbine).
 *                     OR let the user define air flow?
 *                     Let's stick to the plan: "calculateGasCycle(massFlowRate, pressureRatio, t_inlet)".
 *                     I will stick to the plan's arguments.
 */
export const calculateGasCycle = (
    airMassFlow: number, // kg/s
    pressureRatio: number,
    fuelHeatInput: number // kW (LHV * fuel_mass_flow)
): GasCycleResult => {
    // 1. Compression (1 -> 2) Isentropic
    // T2 = T1 * (rp)^((g-1)/g)
    const t1_k = T_AMBIENT + 273.15;
    const k_factor = (GAMMA - 1) / GAMMA;
    const t2_k = t1_k * Math.pow(pressureRatio, k_factor);

    // 2. Combustion (2 -> 3) Isobaric
    // Qin = Mass * Cp * (T3 - T2)
    // T3 = T2 + Qin / (Mass * Cp)
    // Qin is limited by fuel
    const heatAdded = fuelHeatInput * ETA_COMBUSTION; // kW
    const t3_k = t2_k + (heatAdded / (airMassFlow * CP_AIR));

    // 3. Expansion (3 -> 4) Isentropic
    // T4 = T3 / (rp)^((g-1)/g)
    const t4_k = t3_k / Math.pow(pressureRatio, k_factor);

    // 4. Work
    const w_turb = airMassFlow * CP_AIR * (t3_k - t4_k);
    const w_comp = airMassFlow * CP_AIR * (t2_k - t1_k);
    const w_net = w_turb - w_comp;

    // Waste Heat (Exhaust energy relative to ambient)
    // Q_waste = Mass * Cp * (T4 - T_ambient) 
    // (Recoverable heat)
    const q_waste = airMassFlow * CP_AIR * (t4_k - t1_k);

    return {
        workNet: w_net,
        tExhaust: t4_k - 273.15,
        qWaste: q_waste,
        t2: t2_k - 273.15,
        t3: t3_k - 273.15,
        massFlow: airMassFlow
    };
};
