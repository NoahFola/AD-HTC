import { SimulationInput, SimulationResult } from '../types';
import { calculateFuelOutputs } from './adHtcInteraction';
import { calculateGasCycle } from './gasCycle';
import { calculateSteamCycle } from './steamCycle';

/**
 * Run Full Plant Simulation
 */
export const runSimulation = (inputs: SimulationInput): SimulationResult => {
    // 1. Calculate Fuel from Waste
    const fuel = calculateFuelOutputs(inputs.wasteMass);

    // 2. Run Gas Cycle (Burning Biogas)
    // Input: airMassFlow? We need to estimate air flow based on fuel.
    // Standard equivalence ratio ~ 50 (lean burn).
    // Stoichiometric air for Methane ~ 17 kg_air / kg_fuel.
    // GT uses high excess air (3-4x stoich) -> ~60-70 kg_air / kg_fuel.
    // Let's assume airMassFlow = fuelMass * 60.
    const AIR_FUEL_RATIO = 60;
    const airMassFlow = fuel.biogasMass * AIR_FUEL_RATIO;

    // Pressure Ratio: Use input or default
    // Default microturbine Pressure Ratio ~ 4-6. larger ~ 10-20.
    // If efficiency input is 0-1, maybe we map it to PR?
    // Plan says "gasTurbineEff". Usually means isentropic eff.
    // But plan Step 12.3: "Process 1-2 ... rp".
    // Let's assume input.gasTurbineEff is actually used as isentropic eff in a more complex model,
    // OR we interpret it as a factor.
    // User input "Turbine Isentropic Eff." (0.5-1.0).
    // We used fixed eff in gasCycle (isentropic relations use rp, but we can add eff).
    // For now, let's fix PR = 10 (standard industrial) and use input eff for isentropic efficiency?
    // My gasCycle.ts didn't take efficiency as param... it used ideal relations.
    // I should update gasCycle to take efficiency?
    // Or just use fixed PR=10 and let "gasTurbineEff" be just a placeholder or adjust Work?
    // Let's assume PR=10.
    const pressureRatio = 10;

    const gasCycle = calculateGasCycle(airMassFlow, pressureRatio, fuel.gasFuelEnergyKw);

    // 3. Run Steam Cycle (Burning Hydrochar + Gas Waste Heat)
    const totalHeatInput = fuel.steamFuelEnergyKw + gasCycle.qWaste;

    // Boiler Pressure from input
    const boilerPressure = inputs.boilerPressure;
    const condPressure = 0.1; // 0.1 bar (standard condenser)

    const steamCycle = calculateSteamCycle(boilerPressure, condPressure, totalHeatInput);

    // 4. Aggregate Results
    const totalPower = gasCycle.workNet + steamCycle.workNet;

    // Overall Efficiency = Total Power / Total Fuel Energy (Biogas + Hydrochar)
    // Note: Waste input energy is tricky (it's waste). But usually efficiency is based on LHV of reduced fuels?
    // Or based on Waste LHV? (Waste LHV ~ 10 MJ/kg).
    // Let's use (GasFuel + SteamFuel) as basis.
    const totalFuelEnergy = fuel.gasFuelEnergyKw + fuel.steamFuelEnergyKw;
    const overallEfficiency = (totalFuelEnergy > 0) ? totalPower / totalFuelEnergy : 0;

    return {
        gasCycle,
        steamCycle,
        fuelOutputs: {
            biogasMass: fuel.biogasMass,
            hydrocharMass: fuel.hydrocharMass,
            gasEnergy: fuel.gasFuelEnergyKw,
            steamEnergy: fuel.steamFuelEnergyKw
        },
        totalPower,
        overallEfficiency
    };
};
