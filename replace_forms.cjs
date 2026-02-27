const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

// Target: change form card backgrounds from var(--surface)/var(--rp-surface) to #d8d2c8
// Also change input field backgrounds from var(--surface2)/var(--rp-surface2) to a matching lighter tone
const replacements = [
    // Form card backgrounds
    { regex: /background:\s*'var\(--surface\)'/g, replacement: "background: '#d8d2c8'" },
    { regex: /background:\s*"var\(--surface\)"/g, replacement: 'background: "#d8d2c8"' },
    { regex: /background:\s*"var\(--rp-surface\)"/g, replacement: 'background: "#d8d2c8"' },
    { regex: /background:\s*'var\(--rp-surface\)'/g, replacement: "background: '#d8d2c8'" },

    // Input field backgrounds 
    { regex: /background:\s*'var\(--surface2\)'/g, replacement: "background: '#cec8be'" },
    { regex: /background:\s*"var\(--rp-surface2\)"/g, replacement: 'background: "#cec8be"' },
    { regex: /background:\s*'var\(--rp-surface2\)'/g, replacement: "background: '#cec8be'" },
    { regex: /background:\s*"var\(--surface2\)"/g, replacement: 'background: "#cec8be"' },

    // Surface3 hover states
    { regex: /background:\s*'var\(--surface3\)'/g, replacement: "background: '#c4beb4'" },
    { regex: /background:\s*"var\(--rp-surface3\)"/g, replacement: 'background: "#c4beb4"' },
    { regex: /background:\s*'var\(--rp-surface3\)'/g, replacement: "background: '#c4beb4'" },
    { regex: /background:\s*"var\(--surface3\)"/g, replacement: 'background: "#c4beb4"' },

    // Hover state in JS strings
    { regex: /background\s*=\s*'var\(--surface3\)'/g, replacement: "background = '#c4beb4'" },
    { regex: /background\s*=\s*"var\(--surface3\)"/g, replacement: 'background = "#c4beb4"' },

    // Text color inside forms - needs to be dark for readability on light background
    { regex: /color:\s*'var\(--text\)'/g, replacement: "color: '#1a1a2e'" },
    { regex: /color:\s*"var\(--rp-text\)"/g, replacement: 'color: "#1a1a2e"' },
    { regex: /color:\s*'var\(--rp-text\)'/g, replacement: "color: '#1a1a2e'" },
    { regex: /color:\s*"var\(--text\)"/g, replacement: 'color: "#1a1a2e"' },

    // Muted text - needs to be darker too
    { regex: /color:\s*'var\(--text-muted\)'/g, replacement: "color: '#4a4a5a'" },
    { regex: /color:\s*"var\(--rp-text-muted\)"/g, replacement: 'color: "#4a4a5a"' },
    { regex: /color:\s*'var\(--rp-text-muted\)'/g, replacement: "color: '#4a4a5a'" },
    { regex: /color:\s*"var\(--text-muted\)"/g, replacement: 'color: "#4a4a5a"' },

    // Borders
    { regex: /border:\s*'1px solid var\(--border\)'/g, replacement: "border: '1px solid #b8b2a8'" },
    { regex: /border:\s*"1px solid var\(--rp-border\)"/g, replacement: 'border: "1px solid #b8b2a8"' },
    { regex: /border:\s*'1px solid var\(--border2\)'/g, replacement: "border: '1px solid #a8a298'" },
    { regex: /border:\s*"1px solid var\(--rp-border2\)"/g, replacement: 'border: "1px solid #a8a298"' },
    { regex: /border:\s*'1px solid var\(--rp-border\)'/g, replacement: "border: '1px solid #b8b2a8'" },
    { regex: /border:\s*'1px solid var\(--rp-border2\)'/g, replacement: "border: '1px solid #a8a298'" },
    { regex: /border:\s*"1px solid var\(--border\)"/g, replacement: 'border: "1px solid #b8b2a8"' },
    { regex: /border:\s*"1px solid var\(--border2\)"/g, replacement: 'border: "1px solid #a8a298"' },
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
            if (file.endsWith('.tsx') || file.endsWith('.ts')) {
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

console.log('Form backgrounds and text colors updated!');
