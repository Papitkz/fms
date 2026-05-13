// obfuscator.config.js
const fs = require('fs');
const path = require('path');
const JavaScriptObfuscator = require('javascript-obfuscator');

const buildDir = path.join(__dirname, 'dist'); // Ensure this points to your output directory

fs.readdir(buildDir, (err, files) => {
    if (err) {
        console.error('Error reading build directory:', err);
        return;
    }

    files.forEach(file => {
        const filePath = path.join(buildDir, file);
        if (path.extname(file) === '.js') {
            fs.readFile(filePath, 'utf8', (err, data) => {
                if (err) {
                    console.error('Error reading file:', err);
                    return;
                }

                const obfuscatedCode = JavaScriptObfuscator.obfuscate(data, {
                    compact: true,
                    controlFlowFlattening: true,
                }).getObfuscatedCode();

                fs.writeFile(filePath, obfuscatedCode, (err) => {
                    if (err) {
                        console.error('Error writing obfuscated file:', err);
                    } else {
                        console.log(`Obfuscated ${file}`);
                    }
                });
            });
        }
    });
});