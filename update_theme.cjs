const fs = require('fs');
const path = require('path');

const rendererDir = path.join(__dirname, 'src', 'renderer');

const classMap = {
    // Global App Backgrounds & Text
    'bg-slate-950': 'bg-[#f0fdf4]', // bg-green-50
    'text-slate-50': 'text-green-950',
    'text-slate-100': 'text-green-900',
    'text-slate-200': 'text-green-800',
    'text-slate-400': 'text-green-600',
    'text-slate-500': 'text-green-500',
    'text-slate-600': 'text-green-600',

    // Surfaces & Borders
    'bg-slate-900\\/50': 'bg-white/60',
    'bg-slate-900': 'bg-white',
    'border-slate-800': 'border-green-100',
    'border-slate-700': 'border-green-200',
    'border-slate-600': 'border-green-300',
    'hover:border-slate-700': 'hover:border-green-300',
    'hover:bg-slate-800\\/50': 'hover:bg-green-50/50',
    'hover:bg-slate-800': 'hover:bg-green-100',

    // Interactive Elements (Buttons, Inputs)
    'bg-slate-800': 'bg-green-100',
    // Keep input backgrounds slightly off-white or white with green border
    'bg-slate-950 border-slate-800': 'bg-white border-green-200 text-green-900 placeholder-green-400',

    // Gradients and Accents
    'from-blue-400': 'from-emerald-600',
    'to-indigo-500': 'to-teal-600',
    'from-indigo-400 to-purple-400': 'from-emerald-600 to-teal-600',
    'text-blue-400': 'text-emerald-600',

    // Primary Buttons / Active States
    'bg-blue-600': 'bg-emerald-600',
    'shadow-blue-900\\/20': 'shadow-emerald-900/20',
    'text-blue-100': 'text-emerald-50',

    // Timer specific
    'from-slate-900 via-slate-800 to-slate-900': 'from-white via-green-50 to-white',
    'ring-slate-800': 'ring-green-100',
    'bg-blue-500\\/20': 'bg-emerald-500/20',
    'hover:bg-blue-500\\/30': 'hover:bg-emerald-500/30',
    'text-blue-400': 'text-emerald-600',

    // Dashboard Accents
    'bg-blue-500\\/10 text-blue-500': 'bg-emerald-500/10 text-emerald-600',
    'bg-purple-500\\/10 text-purple-500': 'bg-teal-500/10 text-teal-600',
    'bg-indigo-600 hover:bg-indigo-500': 'bg-emerald-600 hover:bg-emerald-500',
    'shadow-indigo-900\\/20': 'shadow-emerald-900/20',
    'text-indigo-200': 'text-emerald-100',
    'hover:bg-blue-600 hover:text-white': 'hover:bg-emerald-600 hover:text-white',

    // Tooltips & Charts (Recharts)
    'backgroundColor: \'#0f172a\'': 'backgroundColor: \'#ffffff\'',
    'borderColor: \'#1e293b\'': 'borderColor: \'#dcfce7\'',
    'color: \'#f8fafc\'': 'color: \'#064e3b\'',
    'cursor={{ fill: \'#1e293b\' }}': 'cursor={{ fill: \'#f0fdf4\' }}',

    // Tasks Specific
    'border-emerald-500\\/50': 'border-emerald-500/50', // No change needed but let's make sure
    'bg-slate-950': 'bg-white', // already handled, but for tasks input
};

function processDirectory(dir) {
    const files = fs.readdirSync(dir);

    for (const file of files) {
        const fullPath = path.join(dir, file);
        const stat = fs.statSync(fullPath);

        if (stat.isDirectory()) {
            processDirectory(fullPath);
        } else if (file.endsWith('.jsx') || file.endsWith('.js') || file.endsWith('.css')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let original = content;

            // index.css manual fix
            if (file === 'index.css') {
                content = content.replace('color-scheme: light dark;', 'color-scheme: light;');
                content = content.replace('color: rgba(255, 255, 255, 0.87);', 'color: #064e3b;');
                content = content.replace('background-color: #0f172a;', 'background-color: #f0fdf4;');
            } else {
                // Find and replace all tailwind classes
                for (const [key, value] of Object.entries(classMap)) {
                    // We use global regex replacement for the classes
                    // But since some classes are sub-strings (like bg-slate-900 vs bg-slate-900/50)
                    // we need to be careful or sort by length.
                    // actually this is a Map, so let's just do simple replaceAll
                    const searchKey = key.includes('\\/') ? key.replace('\\/', '/') : key;
                    content = content.split(searchKey).join(value);
                }

                // Fix a specific thing I left broken for inputs: "bg-slate-950 border-green-100 text-green-900" -> this might happen if we replace border-slate-800 first.
                // It's safer to just do a second pass for form fields.
            }

            if (original !== content) {
                fs.writeFileSync(fullPath, content);
                console.log(`Updated ${file}`);
            }
        }
    }
}

// Ensure the longer strings are replaced first to prevent partial replacements overlapping
const sortedKeys = Object.keys(classMap).sort((a, b) => b.length - a.length);
const sortedClassMap = {};
for (const key of sortedKeys) {
    sortedClassMap[key] = classMap[key];
}
// reassign to use the sorted map
for (const key in classMap) delete classMap[key];
Object.assign(classMap, sortedClassMap);

processDirectory(rendererDir);
console.log('Theme update complete!');
