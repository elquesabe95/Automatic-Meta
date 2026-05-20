const fs = require('fs');

// HTML
let html = fs.readFileSync('c:/Users/Pablo/Desktop/meta-studio-pro/renderer/index.html', 'utf8');
html = html.replace('rows="6"', 'rows="2"');
html = html.replace('margin-bottom:20px; font-size:1.3rem;', 'margin-bottom:10px; font-size:1.1rem;');
fs.writeFileSync('c:/Users/Pablo/Desktop/meta-studio-pro/renderer/index.html', html);

// CSS
let css = fs.readFileSync('c:/Users/Pablo/Desktop/meta-studio-pro/renderer/styles.css', 'utf8');

css = css.replace(/padding: 16px;/g, 'padding: 12px;');
css = css.replace(/margin-bottom: 12px;/g, 'margin-bottom: 8px;');
css = css.replace(/margin-bottom: 20px;/g, 'margin-bottom: 10px;');
css = css.replace(/padding: 16px 20px;/g, 'padding: 10px 15px;');

css = css.replace(/\.step-header h2 \{[\s\S]*?\}/, '.step-header h2 { font-size: 0.95rem; margin: 0; color: var(--text-primary); }');
css = css.replace(/\.step-number \{[\s\S]*?\}/, '.step-number { background: var(--accent); color: var(--text-primary); width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 0.75rem; font-weight: 600; margin-right: 8px; }');
css = css.replace(/\.step-desc \{[\s\S]*?\}/, '.step-desc { color: var(--text-secondary); font-size: 0.75rem; margin-bottom: 6px; }');

// General font sizes
css = css.replace(/font-size: 0\.85rem;/g, 'font-size: 0.8rem;');
css = css.replace(/margin-top: 24px;/g, 'margin-top: 12px;');
css = css.replace(/margin-top: 20px;/g, 'margin-top: 10px;');
css = css.replace(/margin-top: 16px;/g, 'margin-top: 8px;');

fs.writeFileSync('c:/Users/Pablo/Desktop/meta-studio-pro/renderer/styles.css', css);
console.log('Done compressing');
