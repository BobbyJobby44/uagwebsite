const path = require('path');
let cma = null;

function tryRequire(p) {
  try {
    // eslint-disable-next-line global-require
    return require(p);
  } catch (e) {
    return null;
  }
}

// Try project-local copy first
cma = tryRequire(path.join(__dirname, '..', 'Minecraft-cma', 'src', 'cma'));
// Then try absolute Downloads path
if (!cma) cma = tryRequire('/Users/braedengarcia/Downloads/Minecraft-cma/src/cma');

async function estimate(plot) {
  if (cma) {
    if (typeof cma.estimate === 'function') {
      return await cma.estimate(plot);
    }
    if (typeof cma.run === 'function') {
      return await cma.run(plot);
    }
    // attempt other common export names
    if (typeof cma.default === 'function') return await cma.default(plot);
  }
  // fallback heuristic
  return plot.value || (plot.area ? plot.area * 1000 : 1000);
}

module.exports = { estimate };
