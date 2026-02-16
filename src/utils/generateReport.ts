import { SimulationResult } from "@/types";

export const generateReport = (results: SimulationResult) => {
    // Client-side PDF generation is complex without heavy libraries like @react-pdf/renderer or jspdf.
    // For this MVP, we will generate a JSON dump and trigger a download, 
    // or print the current window (Simpler for "Report").

    // Option 1: Print Window
    window.print();

    // Option 2: Download JSON Data
    /*
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(results, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href",     dataStr);
    downloadAnchorNode.setAttribute("download", "ad-htc-simulation.json");
    document.body.appendChild(downloadAnchorNode); // required for firefox
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
    */
};
