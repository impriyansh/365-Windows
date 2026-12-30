// Small things every test needs. Run "python3 build.py" first, so there is a page to test.
const path = require('path');
const { pathToFileURL } = require('url');
const root = path.join(__dirname, '..');

exports.FILE = path.join(root, 'index.html'); // the planner as one file
exports.PAGE = pathToFileURL(exports.FILE).href;
exports.SITE = path.join(root, 'site') + path.sep; // the public website, with the install files

// Prints one line for each check. One failed check fails the whole test file.
exports.ok = (name, passed, extra = '') => {
  console.log(passed ? 'ok  ' : 'FAIL', name, passed ? '' : JSON.stringify(extra));
  if (!passed) process.exitCode = 1;
};
