import { getSatLiquid, getSatVapor } from '../src/lib/thermo';
import * as fs from 'fs';
import * as path from 'path';

// Fix __dirname for ESM if needed, or just use process.cwd()
const processCwd = process.cwd();


// Range: 0.01 bar to Critical Point (220.64 bar)
// We'll stop slightly before critical to avoid calculation errors in simplified model.

const points = [];
const p_start = 0.01;
const p_end = 210; // slightly below 220
const steps = 100;

console.log("Generating Saturation Dome Data...");

const liquidLine: { x: number[], y: number[] } = { x: [], y: [] };
const vaporLine: { x: number[], y: number[] } = { x: [], y: [] };

for (let i = 0; i <= steps; i++) {
    // Logarithmic distribution for better low-pressure resolution
    // log10(P) from log10(0.01) to log10(210)
    const logStart = Math.log10(p_start);
    const logEnd = Math.log10(p_end);
    const logP = logStart + (i / steps) * (logEnd - logStart);
    const p = Math.pow(10, logP);

    try {
        const satLiq = getSatLiquid(p);
        const satVap = getSatVapor(p);

        // H-S Diagram: X=s, Y=h
        liquidLine.x.push(satLiq.s);
        liquidLine.y.push(satLiq.h);

        vaporLine.x.push(satVap.s);
        vaporLine.y.push(satVap.h);
    } catch (e: any) {
        console.error(`Error at P=${p}:`, e.message);
    }
}

const data = {
    liquid: liquidLine,
    vapor: vaporLine
};

const outputPath = path.join(__dirname, '../src/data/saturation_dome.json');

// Ensure directory exists
const dir = path.dirname(outputPath);
if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
}

fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
console.log(`Saturation Data Saved to ${outputPath}`);
