require('dotenv').config();

console.log('='.repeat(60));
console.log('MIDTRANS CONFIGURATION CHECK');
console.log('='.repeat(60));
console.log('');

console.log('Environment Variables:');
console.log('  SERVER_KEY:', process.env.MIDTRANS_SERVER_KEY);
console.log('  CLIENT_KEY:', process.env.MIDTRANS_CLIENT_KEY);
console.log('  IS_PRODUCTION:', process.env.MIDTRANS_IS_PRODUCTION);
console.log('');

console.log('Key Validation:');
const serverKey = process.env.MIDTRANS_SERVER_KEY || '';
const clientKey = process.env.MIDTRANS_CLIENT_KEY || '';

if (!serverKey) {
    console.log('  ✗ SERVER_KEY is not set!');
} else if (serverKey.includes('YOUR_SERVER_KEY_HERE')) {
    console.log('  ✗ SERVER_KEY is still placeholder!');
} else if (!serverKey.startsWith('SB-Mid-server-')) {
    console.log('  ⚠ SERVER_KEY format looks incorrect for Sandbox');
    console.log('    Expected: SB-Mid-server-xxxxx');
    console.log('    Got:', serverKey);
} else {
    console.log('  ✓ SERVER_KEY format looks correct');
}

if (!clientKey) {
    console.log('  ✗ CLIENT_KEY is not set!');
} else if (clientKey.includes('YOUR_CLIENT_KEY_HERE')) {
    console.log('  ✗ CLIENT_KEY is still placeholder!');
} else if (!clientKey.startsWith('SB-Mid-client-')) {
    console.log('  ⚠ CLIENT_KEY format looks incorrect for Sandbox');
    console.log('    Expected: SB-Mid-client-xxxxx');
    console.log('    Got:', clientKey);
} else {
    console.log('  ✓ CLIENT_KEY format looks correct');
}

console.log('');
console.log('='.repeat(60));
console.log('IMPORTANT NOTES:');
console.log('='.repeat(60));
console.log('');
console.log('1. Make sure you copied the FULL key from Midtrans Dashboard');
console.log('2. Sandbox keys should start with "SB-Mid-"');
console.log('3. Production keys start with "Mid-" (no SB prefix)');
console.log('4. Get your keys from: https://dashboard.sandbox.midtrans.com/');
console.log('   Settings > Access Keys');
console.log('');
console.log('5. After updating .env, you MUST restart the backend server!');
console.log('');
