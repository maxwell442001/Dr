const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

const replacements = [
    // Replace the accent color #8fbec0 with #d8d2c8
    { regex: /#8fbec0/gi, replacement: '#d8d2c8' },
    // Replace rgba(143,190,192,...) with rgba(216,210,200,...)
    { regex: /143,190,192/g, replacement: '216,210,200' },
    { regex: /143, 190, 192/g, replacement: '216, 210, 200' },
    // Replace rgba(145,170,222,...) references (old teal)
    { regex: /145,170,222/g, replacement: '216,210,200' },
    { regex: /145, 170, 222/g, replacement: '216, 210, 200' },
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

console.log('Accent colors replaced to #d8d2c8 successfully!');
