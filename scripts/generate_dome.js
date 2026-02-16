
const fs = require('fs');
const path = require('path');

// Simplified Thermo Logic (Copied from thermo.ts for standalone execution)
// 1. Saturation Temperature (Antoine Equation)
const getTsat = (p_bar) => {
    if (p_bar <= 0) return 0.01;
    const p_mm = p_bar * 750.06168;
    const A = 8.07131;
    const B = 1730.63;
    const C = 233.426;
    const val = A - Math.log10(p_mm);
    return (B / val) - C;
};

const getLiquidProps = (t_c, p_bar) => {
    const t_k = t_c + 273.15;
    const h = 4.18 * t_c;
    const s = 4.18 * Math.log(t_k / 273.15);
    return { h, s };
};

const getVaporProps = (t_c, p_bar) => {
    const h_fg = 2501 - 2.36 * t_c;
    const { h: h_f, s: s_f } = getLiquidProps(t_c, p_bar);
    const h_g = h_f + h_fg;
    const t_k = t_c + 273.15;
    const s_g = s_f + (h_fg / t_k);
    return { h: h_g, s: s_g };
};

const getSatLiquid = (p_bar) => {
    const t = getTsat(p_bar);
    const { h, s } = getLiquidProps(t, p_bar);
    return { h, s };
};

const getSatVapor = (p_bar) => {
    const t = getTsat(p_bar);
    const { h, s } = getVaporProps(t, p_bar);
    return { h, s };
};

// Generation Logic
const points = [];
const p_start = 0.01;
const p_end = 210;
const steps = 100;

console.log("Generating Saturation Dome Data (JS Fallback)...");

const liquidLine = { x: [], y: [] };
const vaporLine = { x: [], y: [] };

for (let i = 0; i <= steps; i++) {
    const logStart = Math.log10(p_start);
    const logEnd = Math.log10(p_end);
    const logP = logStart + (i / steps) * (logEnd - logStart);
    const p = Math.pow(10, logP);

    try {
        const satLiq = getSatLiquid(p);
        const satVap = getSatVapor(p);

        liquidLine.x.push(satLiq.s);
        liquidLine.y.push(satLiq.h);

        vaporLine.x.push(satVap.s);
        vaporLine.y.push(satVap.h);
    } catch (e) {
        console.error(`Error at P=${p}:`, e.message);
    }
}

const data = {
    liquid: liquidLine,
    vapor: vaporLine
};

// Ensure directory exists
const targetDir = path.join(__dirname, '../src/data');
if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
}

const outputPath = path.join(targetDir, 'saturation_dome.json');
fs.writeFileSync(outputPath, JSON.stringify(data, null, 2));
console.log(`Saturation Data Saved to ${outputPath}`);
