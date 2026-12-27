// Removes old builds so release/ only ever holds the latest exe.
const fs = require('node:fs');
const path = require('node:path');
const dir = path.join(__dirname, '..', 'release');
fs.rmSync(dir, { recursive: true, force: true });
console.log('release/ cleaned');
