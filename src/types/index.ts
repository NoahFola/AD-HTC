import { WaterState } from '../lib/thermo';

export interface SimulationInput {
    wasteMass: number; // kg/day
    gasTurbineEff: number; // 0.0 - 1.0 (Pressure Ratio or Efficiency factor)
    boilerPressure: number; // bar
    // Optional: Ambient Temp, etc.
}

export interface SimulationResult {
    gasCycle: {
        workNet: number; // kW
        tExhaust: number; // C
        qWaste: number; // kW
        massFlow: number; // kg/s
    };
    steamCycle: {
        workNet: number; // kW
        efficiency: number; // %
        points: WaterState[];
        massFlow: number; // kg/s
    };
    fuelOutputs: {
        biogasMass: number; // kg/s
        hydrocharMass: number; // kg/s
        gasEnergy: number; // kW
        steamEnergy: number; // kW
    };
    totalPower: number; // kW
    overallEfficiency: number; // %
}
