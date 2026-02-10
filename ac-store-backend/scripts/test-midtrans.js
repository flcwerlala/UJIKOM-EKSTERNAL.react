const { snap } = require('../config/midtrans');

async function testMidtrans() {
    console.log('Testing Midtrans Configuration...\n');

    console.log('Environment Variables:');
    console.log('- MIDTRANS_SERVER_KEY:', process.env.MIDTRANS_SERVER_KEY ? '✓ Set' : '✗ Not set');
    console.log('- MIDTRANS_CLIENT_KEY:', process.env.MIDTRANS_CLIENT_KEY ? '✓ Set' : '✗ Not set');
    console.log('- MIDTRANS_IS_PRODUCTION:', process.env.MIDTRANS_IS_PRODUCTION);
    console.log('');

    // Test creating a simple transaction
    const testParameter = {
        transaction_details: {
            order_id: `TEST-${Date.now()}`,
            gross_amount: 10000
        },
        customer_details: {
            first_name: 'Test',
            email: 'test@example.com',
            phone: '08123456789'
        },
        item_details: [{
            id: 1,
            price: 10000,
            quantity: 1,
            name: 'Test Product'
        }]
    };

    try {
        console.log('Creating test transaction...');
        const transaction = await snap.createTransaction(testParameter);
        console.log('✓ Success! Midtrans is configured correctly.');
        console.log('Token:', transaction.token);
        console.log('Redirect URL:', transaction.redirect_url);
    } catch (error) {
        console.error('✗ Error creating transaction:');
        console.error('Message:', error.message);
        console.error('Details:', error);

        if (error.message.includes('401')) {
            console.error('\n⚠️  Authentication failed. Please check your Server Key.');
        } else if (error.message.includes('400')) {
            console.error('\n⚠️  Bad request. Check your API key format.');
        }
    }
}

testMidtrans();
