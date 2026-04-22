const fs = require('fs');
const path = require('path');

const dataDir = path.join(__dirname, 'data');
let allMatches = [];

const files = fs.readdirSync(dataDir).filter(file => file.endsWith('.json'));

files.forEach(file => {
    const filePath = path.join(dataDir, file);
    const content = fs.readFileSync(filePath, 'utf8');
    const matches = JSON.parse(content);
    allMatches = allMatches.concat(matches);
});

const outputContent = `const allMatches = ${JSON.stringify(allMatches)};`;
fs.writeFileSync(path.join(__dirname, 'all_matches.js'), outputContent, 'utf8');
console.log(`Merged ${files.length} files. Total matches: ${allMatches.length}`);
