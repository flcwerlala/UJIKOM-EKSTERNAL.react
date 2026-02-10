const bcrypt = require('bcryptjs');
const fs = require('fs');

async function generateHash() {
    const password = 'admin123';
    const hash = await bcrypt.hash(password, 10);

    const output = `Password: ${password}\nHash: ${hash}\n\nCopy this hash to use in the SQL file:\n${hash}`;

    fs.writeFileSync('hash-output.txt', output);
    console.log('Hash generated and saved to hash-output.txt');
    console.log(output);
}

generateHash();
