const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

const replacements = [
    { regex: /#3B82F6/gi, replacement: '#8fbec0' },
    { regex: /#60A5FA/gi, replacement: '#8fbec0' },
    { regex: /59,130,246/g, replacement: '143,190,192' },
    { regex: /59, 130, 246/g, replacement: '143, 190, 192' },
    { regex: /#91aade/gi, replacement: '#8fbec0' },
    { regex: /#4F8EF7/gi, replacement: '#8fbec0' },
    { regex: /79,142,247/g, replacement: '143,190,192' },
    { regex: /79, 142, 247/g, replacement: '143, 190, 192' },
    { regex: /#2DD4BF/gi, replacement: '#8fbec0' },
    { regex: /45,212,191/g, replacement: '143,190,192' },
    { regex: /45, 212, 191/g, replacement: '143, 190, 192' }
];

function walk(dir) {
    let results = [];
    const list = fs.readdirSync(dir);
    list.forEach(file => {
        file = path.join(dir, file);
        const stat = fs.statSync(file);
        if (stat && stat.isDirectory()) {
            results = results.concat(walk(file));
        } else {
            if (file.endsWith('.tsx') || file.endsWith('.ts') || file.endsWith('.css') || file.endsWith('.js')) {
                results.push(file);
            }
        }
    });
    return results;
}

const files = walk(srcDir);

files.forEach(file => {
    let content = fs.readFileSync(file, 'utf8');
    let original = content;
    replacements.forEach(({ regex, replacement }) => {
        content = content.replace(regex, replacement);
    });
    if (original !== content) {
        fs.writeFileSync(file, content, 'utf8');
        console.log(`Updated ${file}`);
    }
});

console.log('Colors replaced successfully!');
