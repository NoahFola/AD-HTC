// Mass and Energy Balance for AD + HTC

// Constants
export const BIOGAS_YIELD = 0.4; // m3/kg waste
export const DIGESTATE_RATIO = 0.6; // kg digestate / kg waste
export const HYDROCHAR_YIELD = 0.7; // kg char / kg digestate (highly efficient HTC!)
// Actually realistic HTC yields are ~0.6-0.8 solid yield from dry matter, but from wet digestate it's lower.
// But we stick to the assignment values if given, or these reasonable placeholders.
// "HYDROCHAR_YIELD = 0.7 (kg char per kg digestate)" -> This implies wet basis or high conversion.
// We'll use the constants provided in the problem statement if any, or these.

// Energy Values (LHV)
export const LHV_BIOGAS = 21000; // kJ/kg (methane rich)
// Wait, BIOGAS_YIELD is m3/kg. LHV is kJ/kg. 
// We need density of biogas. Approx 1.15 kg/m3.
// OR maybe the yield is kg/kg? "0.4 m3 gas per kg waste".
// Let's assume standard Biogas density ~ 1.2 kg/m3.
const BIOGAS_DENSITY = 1.2; // kg/m3

export const LHV_HYDROCHAR = 24000; // kJ/kg (Coal-like)

export interface FuelOutputs {
    biogasMass: number; // kg
    hydrocharMass: number; // kg
    gasFuelEnergyKw: number; // kW (assuming waste input is per DAY, we convert to continuous kW)
    steamFuelEnergyKw: number; // kW
    wasteMassFlow: number; // kg/s (derived from kg/day)
}

/**
 * Calculate Fuel Outputs from Waste Input
 * @param wasteMassKgPerDay Input waste in kg/day
 */
export const calculateFuelOutputs = (wasteMassKgPerDay: number): FuelOutputs => {
    // Convert Daily Input to Flow Rate (kg/s)
    // 1 day = 24 * 3600 seconds = 86400
    const wasteMassFlowMs = wasteMassKgPerDay / 86400;

    // 1. AD Process
    // Gas Volume Flow (m3/s) = waste (kg/s) * yield (m3/kg)
    const biogasVolumeFlow = wasteMassFlowMs * BIOGAS_YIELD;
    const biogasMassFlow = biogasVolumeFlow * BIOGAS_DENSITY;

    // 2. HTC Process
    // Digestate Flow (kg/s)
    const digestateFlow = wasteMassFlowMs * DIGESTATE_RATIO;

    // Hydrochar Flow (kg/s)
    const hydrocharFlow = digestateFlow * HYDROCHAR_YIELD;

    // 3. Energy Calculations (KW = kJ/s)
    const gasEnergy = biogasMassFlow * LHV_BIOGAS;
    const charEnergy = hydrocharFlow * LHV_HYDROCHAR;

    return {
        biogasMass: biogasMassFlow, // kg/s effective
        hydrocharMass: hydrocharFlow, // kg/s effective
        gasFuelEnergyKw: gasEnergy,
        steamFuelEnergyKw: charEnergy,
        wasteMassFlow: wasteMassFlowMs
    };
};
