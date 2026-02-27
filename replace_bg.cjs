const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

const replacements = [
    { regex: /--bg:\s*#[0-9a-fA-F]{6}/g, replacement: '--bg:#252899' },
    { regex: /--surface:\s*#[0-9a-fA-F]{6}/g, replacement: '--surface:#3135b9' },
    { regex: /--surface2:\s*#[0-9a-fA-F]{6}/g, replacement: '--surface2:#3d42d6' },
    { regex: /--surface3:\s*#[0-9a-fA-F]{6}/g, replacement: '--surface3:#4b50e3' },
    { regex: /--rp-bg:\s*#[0-9a-fA-F]{6}/g, replacement: '--rp-bg:#252899' },
    { regex: /--rp-surface:\s*#[0-9a-fA-F]{6}/g, replacement: '--rp-surface:#3135b9' },
    { regex: /--rp-surface2:\s*#[0-9a-fA-F]{6}/g, replacement: '--rp-surface2:#3d42d6' },
    { regex: /--rp-surface3:\s*#[0-9a-fA-F]{6}/g, replacement: '--rp-surface3:#4b50e3' }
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

console.log('Background colors replaced successfully!');
