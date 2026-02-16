const Steam = require('if97');
console.log('Type:', typeof Steam);
console.log('Keys:', Object.keys(Steam));
try {
    console.log('Test call hPT(10, 500+273):', Steam.hPT(10, 773));
} catch (e) {
    console.log('Error calling hPT:', e.message);
}
