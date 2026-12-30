// Runs every test file and shows what failed. Run it with "npm test".
const { spawn } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const pictures = path.join(__dirname, 'pictures'); // the tests save screenshots here, so you can look at them
fs.mkdirSync(pictures, { recursive: true });
const files = fs.readdirSync(__dirname).filter(f => f.endsWith('.js') && !['run.js', 'tools.js'].includes(f));

const run = file =>
  new Promise(done => {
    let out = '';
    const p = spawn(process.execPath, [path.join(__dirname, file)], { cwd: pictures });
    const stop = setTimeout(() => p.kill(), 180000);
    p.stdout.on('data', d => (out += d));
    p.stderr.on('data', d => (out += d));
    p.on('close', code => {
      clearTimeout(stop);
      const passed = (out.match(/^ok /gm) || []).length;
      const good = code === 0 && passed > 0;
      console.log(good ? `ok    ${file}: ${passed} checks` : `FAIL  ${file}\n${out}`);
      done(good);
    });
  });

(async () => {
  let good = true;
  const next = async () => {
    while (files.length) if (!(await run(files.shift()))) good = false;
  };
  await Promise.all(Array.from({ length: Math.min(4, os.cpus().length) }, next));
  process.exit(good ? 0 : 1);
})();
