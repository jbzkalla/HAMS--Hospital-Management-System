
const fs = require('fs');

const css = fs.readFileSync('c:/Users/HP G3/Desktop/Hams/assets/css/styles.css', 'utf8');
const lines = css.split('\n');

const errors = [];

// 1. Check for misplaced !important
lines.forEach((line, i) => {
    if (line.includes('!important')) {
        const trimmed = line.trim();
        // !important should be followed by ; or } or end of line (ignoring comments)
        if (!trimmed.match(/!important\s*[;}]/)) {
            // Check if it's a comment or if it's valid (some libraries might use it weirdly, but usually it's at the end)
            if (!trimmed.startsWith('/*')) {
                 errors.push(`Line ${i + 1}: Potential misplaced !important - "${trimmed}"`);
            }
        }
    }
});

// 2. Simple block parser for empty blocks and duplicates
let braceCount = 0;
let currentBlock = [];
let blockStartLine = 0;

lines.forEach((line, i) => {
    if (line.includes('{')) {
        braceCount++;
        if (braceCount === 1) {
            currentBlock = [];
            blockStartLine = i + 1;
        }
    }
    
    if (braceCount === 1 && line.includes(':')) {
        const parts = line.split(':');
        const prop = parts[0].trim();
        currentBlock.push({ prop, line: i + 1, content: line.trim() });
    }

    if (line.includes('}')) {
        braceCount--;
        if (braceCount === 0) {
            // Check for empty block
            if (currentBlock.length === 0 && !line.includes('{')) {
                // errors.push(`Line ${blockStartLine}: Empty rule block`);
            }
            
            // Check for duplicates
            const props = {};
            currentBlock.forEach(item => {
                if (props[item.prop]) {
                    errors.push(`Line ${item.line}: Duplicate property "${item.prop}" in block starting at line ${blockStartLine}`);
                }
                props[item.prop] = true;
            });
        }
    }
});

// 3. Scan for "Panles" typo
lines.forEach((line, i) => {
    if (line.toLowerCase().includes('panles')) {
        errors.push(`Line ${i + 1}: Typo found: "Panles"`);
    }
});

console.log(JSON.stringify(errors, null, 2));
