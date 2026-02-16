
const { getWaterState } = require('../src/lib/thermo');
const { calculateGasCycle } = require('../src/lib/gasCycle');
const { calculateSteamCycle } = require('../src/lib/steamCycle');
const { calculateFuelOutputs } = require('../src/lib/adHtcInteraction');

// Need to handle TS imports if running with ts-node directly on TS files
// But wait, src/lib files are TS.
// If I run 'npx ts-node scripts/test-physics.ts', it should compile them.
// However, my imports above are CommonJS 'require'.
// Since the project is TS, I should use 'import'.
// 'ts-node' handles imports.

/*
import { getWaterState } from '../src/lib/thermo';
import { calculateGasCycle } from '../src/lib/gasCycle';
import { calculateSteamCycle } from '../src/lib/steamCycle';
import { calculateFuelOutputs } from '../src/lib/adHtcInteraction';
*/

// I will write this file in TS syntax and run with ts-node.

import { getWaterState } from '../src/lib/thermo';
import { calculateGasCycle } from '../src/lib/gasCycle';
import { calculateSteamCycle } from '../src/lib/steamCycle';
import { calculateFuelOutputs } from '../src/lib/adHtcInteraction';

console.log("=== AD-HTC-Plant Physics Test ===\n");

// 1. Test Thermo
console.log("--- Thermo Check ---");
const state = getWaterState(100, 500);
console.log(`Water at 100 bar, 500C: h=${state.h.toFixed(2)} kJ/kg (Expected ~3373)`);
if (Math.abs(state.h - 3373) < 50) {
    console.log("CHECK PASS: Enthalpy within range.");
} else {
    console.error("CHECK FAIL: Enthalpy mismatch.");
}

// 2. Test Fuel Outputs
console.log("\n--- Fuel Output Check ---");
const wasteKgDay = 1000; // 1 ton/day
const fuel = calculateFuelOutputs(wasteKgDay);
console.log(`Input: ${wasteKgDay} kg/day`);
console.log(`Biogas Energy: ${fuel.gasFuelEnergyKw.toFixed(2)} kW`);
console.log(`Hydrochar Energy: ${fuel.steamFuelEnergyKw.toFixed(2)} kW`);

// 3. Test Gas Cycle
console.log("\n--- Gas Cycle Check ---");
const airMassFlow = 0.5; // kg/s (guess for small scale)
const pr = 10; // pressure ratio
const gasResult = calculateGasCycle(airMassFlow, pr, fuel.gasFuelEnergyKw);
console.log(`Gas Turbine Work: ${gasResult.workNet.toFixed(2)} kW`);
console.log(`Exhaust Temp: ${gasResult.tExhaust.toFixed(2)} C`);
console.log(`Waste Heat: ${gasResult.qWaste.toFixed(2)} kW`);

// 4. Test Steam Cycle
console.log("\n--- Steam Cycle Check ---");
const totalHeat = gasResult.qWaste + fuel.steamFuelEnergyKw;
console.log(`Total Heat Available: ${totalHeat.toFixed(2)} kW`);
const pBoiler = 40; // bar
const pCond = 0.1; // bar
const steamResult = calculateSteamCycle(pBoiler, pCond, totalHeat);
console.log(`Steam Turbine Work: ${steamResult.workNet.toFixed(2)} kW`);
console.log(`Efficiency: ${(steamResult.efficiency * 100).toFixed(2)}%`);
console.log(`Mass Flow: ${steamResult.massFlow.toFixed(4)} kg/s`);

console.log("\n=== Test Complete ===");
