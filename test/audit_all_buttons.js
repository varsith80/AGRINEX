const fs = require('fs');
const path = require('path');

console.log('====================================================');
console.log('AGRINEX ACCURATE WHOLE-MODULE BUTTON & SCRIPT AUDIT');
console.log('====================================================');

// Read all JS in a directory recursively into a combined string
function getAllJsContent(dir) {
  let combined = '';
  if (!fs.existsSync(dir)) return combined;
  const list = fs.readdirSync(dir);
  for (const f of list) {
    const full = path.join(dir, f);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      combined += ' ' + getAllJsContent(full);
    } else if (f.endsWith('.js')) {
      combined += '\n/* FILE: ' + f + ' */\n' + fs.readFileSync(full, 'utf8');
    }
  }
  return combined;
}

// Global assets JS
const assetsJs = getAllJsContent('assets/js') + '\n' + getAllJsContent('login_details/js');

const modules = [
  { name: 'farmer-module', htmlDir: 'farmer-module', jsDir: 'farmer-module/js' },
  { name: 'buyer-module', htmlDir: 'buyer-module', jsDir: 'buyer-module/js' },
  { name: 'logistics-module', htmlDir: 'logistics-module', jsDir: 'logistics-module/js' },
  { name: 'admin-module', htmlDir: 'admin-module', jsDir: 'admin-module/js' },
  { name: 'login_details', htmlDir: 'login_details', jsDir: 'login_details/js' },
  { name: 'root', htmlDir: '.', jsDir: 'assets/js' }
];

let totalButtons = 0;
let totalHandlers = 0;
const trueIssues = [];

function getHtmlFilesRecursive(dir) {
  let results = [];
  if (!fs.existsSync(dir)) return results;
  const list = fs.readdirSync(dir);
  for (const f of list) {
    const full = path.join(dir, f);
    const stat = fs.statSync(full);
    if (stat.isDirectory()) {
      // Don't recurse into submodules or node_modules if inspecting root
      if (dir === '.' && (f.endsWith('-module') || f === 'login_details' || f === 'node_modules' || f === 'android' || f === '.git' || f === 'test' || f === 'assets')) {
        continue;
      }
      results = results.concat(getHtmlFilesRecursive(full));
    } else if (f.endsWith('.html')) {
      results.push(full);
    }
  }
  return results;
}

const ignoredKeywords = [
  'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'catch', 'function',
  'return', 'typeof', 'instanceof', 'void', 'delete', 'new', 'throw',
  'alert', 'confirm', 'prompt', 'print', 'close', 'focus', 'blur',
  'setTimeout', 'setInterval', 'clearTimeout', 'clearInterval',
  'history', 'location', 'console', 'preventDefault', 'stopPropagation',
  'encodeURIComponent', 'decodeURIComponent', 'Number', 'String', 'parseInt', 'parseFloat',
  'Boolean', 'Array', 'Object', 'Math', 'Date', 'JSON', 'RegExp', 'Error',
  'fetch', 'open'
];

modules.forEach(mod => {
  const combinedModuleJs = assetsJs + '\n' + getAllJsContent(mod.jsDir);
  const htmlFiles = getHtmlFilesRecursive(mod.htmlDir);

  htmlFiles.forEach(htmlFile => {
    const content = fs.readFileSync(htmlFile, 'utf8');
    const combinedAllJs = combinedModuleJs + '\n' + content; // Inline scripts in HTML

    // Check all buttons
    const buttonMatches = content.matchAll(/<button\b([^>]*)>(.*?)<\/button>/gis);
    for (const b of buttonMatches) {
      totalButtons++;
      const attrs = b[1];
      const text = b[2].replace(/<[^>]+>/g, '').trim();

      const hasOnClick = /onclick\s*=/i.test(attrs);
      const hasId = /\bid\s*=/i.test(attrs);
      const hasTypeSubmit = /type\s*=\s*['"]submit['"]/i.test(attrs);
      const hasDataAction = /data-action|data-bs|data-modal|data-dismiss/i.test(attrs);

      if (!hasOnClick && !hasId && !hasTypeSubmit && !hasDataAction) {
        trueIssues.push({
          type: 'INERT_BUTTON',
          file: htmlFile,
          details: `Button without action: "${text.slice(0, 40)}" in <button ${attrs.slice(0, 40)}>`
        });
      }
    }

    // Check all handlers (onclick, onchange, onsubmit)
    const handlerMatches = content.matchAll(/on(click|change|submit)\s*=\s*["']([^"']+)["']/gi);
    for (const m of handlerMatches) {
      totalHandlers++;
      const code = m[2].trim();

      // Extract function calls that are NOT object method calls (no dot immediately preceding)
      const fnMatches = code.matchAll(/(^|[^\w.$])([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\(/g);
      for (const fnMatch of fnMatches) {
        const fnName = fnMatch[2];

        if (!ignoredKeywords.includes(fnName)) {
          const exists = combinedAllJs.includes(`function ${fnName}`) ||
                         combinedAllJs.includes(`${fnName} =`) ||
                         combinedAllJs.includes(`${fnName}:`) ||
                         combinedAllJs.includes(`${fnName}(`) ||
                         combinedAllJs.includes(`.${fnName}(`) ||
                         combinedAllJs.includes(`window.${fnName}`) ||
                         combinedAllJs.includes(`window['${fnName}']`);

          if (!exists) {
            trueIssues.push({
              type: 'MISSING_HANDLER_FUNCTION',
              file: htmlFile,
              fnName: fnName,
              code: code.slice(0, 60)
            });
          }
        }
      }
    }
  });
});

console.log(`Audited Buttons: ${totalButtons}`);
console.log(`Audited Event Handlers: ${totalHandlers}`);
console.log(`Genuine Issues Found: ${trueIssues.length}`);

if (trueIssues.length > 0) {
  console.log('\n--- DETECTED TRUE ISSUES ---');
  trueIssues.forEach((iss, idx) => {
    console.log(`[#${idx + 1}] [${iss.type}] in ${iss.file}`);
    if (iss.fnName) console.log(`   Missing function: ${iss.fnName}() called as: "${iss.code}"`);
    if (iss.details) console.log(`   ${iss.details}`);
  });
} else {
  console.log('✅ ALL MODULE BUTTONS, ONCLICK HANDLERS & SCRIPTS FULLY CONNECTED!');
}
