const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright-core');

// [x, z, yaw, pitch, eye altitude, optional FOV] or an index into the campus map.
const views = {
  gate: 0,
  sunset: 19,
  stadium: 14,
  hero: [14, -16.1, 2.07, .165],
  rose: [17, -20, 2.033, .146],
  hua: 1,
  square: 2,
  teaching: 4,
  science: 3,
  court: [-56, 71, 1.71, 0.177],
  sun: [0, 25, 1.97, 0.19],
  pond: [24, -6.5, 1.98, 0.142],
  lake: [-114, -16, 2.17, 0.12],
  field: [284, -110, 1.73, 0.115],
  aerial: [0, 65, 0, -0.204, 44],
  gold: [106, -118, 1.8, -0.078, 48, 61],
  facade: [-4, -31, 0.27, 0.21],
  sky: [85, -57, 1.97, 0.45, 68],
  east: [0, -36, -1.22, 0.23],
  trees: [6.2, 49, 1.87, 0.15],
  road: [17, 38, 1.67, 0.16],
  west: [-86, -21, 1.78, 0.135],
  river: [71, -17, 1.79, 0.16],
  water: [39, -11.5, 1.84, 0.115],
  arc: [38, -14, 1.49, -0.10, 35],
  lakefront: [30, -9, 1.69, .13],
  cherry: [23, -13.5, 1.89, .13],
  bronze: [31, -18, 1.845, .145],
  flake: [26, -6, 1.98, .138],
  terrace: [22, -5, 1.74, .122],
  frame: [36, -6, 1.70, .13],
  schools: [54, -88, 1.49, -.10, 37],
  stairs: [6, -85, 2.64, .085],
  eastside: [65, -38, 1.57, -.167, 38],
  avenue: [13, 43, 1.54, .11],
  perch: [25, -17, 1.77, .128],
  steps: [32, -14.5, 1.76, .109],
  plaza: [18, -14.7, 1.907, .173],
  lamp: [24, -18.9, 1.93, .134],
  oblique: [25, -20.2, 2.11, .127],
  lawn: [22, -18, 1.755, .127],
  anchor: [15.9, -13.5, 1.90, .151],
  heart: [18.5, -18, 1.95, .13],
  path: [18.5, -22, 1.95, .142],
  portico: [22, -15, 1.995, .138],
  mirror: [38, -9, 1.865, .125],
  snowbank: [25.7, -21.3, 1.916, .123],
  lights: [30.5, -24.9, 2.04, .126],
  over: [54, -37, 1.718, -.126, 37],
};

const argv = process.argv.slice(2);
const option = (name, fallback) => argv.find(arg => arg.startsWith('--' + name + '='))?.split('=')[1] ?? fallback;
const folder = option('out', 'latest');
if (!/^[\w-]+$/.test(folder)) throw new Error('Use letters, numbers, underscores and hyphens for --out=NAME.');
const target = path.join(__dirname, 'dusk-check', folder);
const requested = argv.filter(arg => !arg.startsWith('--')).flatMap(arg => arg.split(','));
const names = requested.length ? requested : Object.keys(views);
for (const name of names) if (!Object.hasOwn(views, name)) throw new Error('Available: ' + Object.keys(views));
const snow = Number(option('snow', '1'));
if (![0,1,2].includes(snow)) throw new Error('Use --snow=0, --snow=1 or --snow=2.');

async function main() {
  fs.mkdirSync(target, { recursive: true });
  const report = { errors: [], shots: {} };
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER || 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    headless: true,
    args: ['--ignore-gpu-blocklist','--enable-unsafe-swiftshader'],
  });
  try {
    const page = await browser.newPage({ viewport: {width: 1600, height: 900}, deviceScaleFactor: 1, offline: true });
    page.on('pageerror', err => report.errors.push(err.stack));
    page.on('console', msg => { if (msg.type() === 'error') report.errors.push(msg.text()); });
    const html = path.resolve(__dirname, '..', '雪落华师一.html');
    await page.goto(pathToFileURL(html).href + '?check=1');
    await page.waitForFunction(() => window.walkReady);
    if (!argv.includes('--day')) await page.keyboard.press('l');
    await page.evaluate(async level => {
      // Pause the application loop (including dynamic resolution) and render directly to
      // the original WebGL surface. Capture from that canvas, so no overlay is included.
      const { w } = campusTest;
      const pause = document.createElement('dialog');
      document.body.appendChild(pause);
      pause.show();
      pause.style.display = 'none';
      document.getElementById('hud').style.display = 'none';
      w.resize(1);
      w.api.climate.setSnow(level);
      for (let frame = 0; frame < 14; frame++) w.render(0.4);
      await new Promise(resolve => requestAnimationFrame(resolve));
    }, snow);
    for (const name of names) {
      const result = await page.evaluate(view => {
        const { w, spots, locate } = campusTest;
        const { renderer, camera } = w;
        const station = Number.isInteger(view) ? spots[view] : null;
        const [x,z,yaw,pitch,height,fov = 65] = station
          ? [station[1], station[2], station[3], station[4], station[7]]
          : view;
        locate(x,z,yaw,pitch,height);
        camera.fov = fov;
        camera.updateProjectionMatrix();
        for(let i = 0; i < 3; i++) w.render(1 / 60);
        const canvas = renderer.domElement;
        const solar = camera.position.clone().set(-.9, .21, .38).normalize().multiplyScalar(500)
          .add(camera.position).project(camera);
        const sunPixel = Math.abs(solar.x) <= 1 && Math.abs(solar.y) <= 1 && solar.z < 1
          ? [Math.round((solar.x + 1) * 800), Math.round((1 - solar.y) * 450)] : null;
        return {
          image: canvas.toDataURL('image/jpeg', .97).split(',')[1],
          size: [canvas.width,canvas.height], pose: [...camera.position.toArray(), yaw,pitch,fov],
          sunPixel, calls:renderer.info.render.calls,
        };
      }, views[name]);
      const { image, ...meta } = result;
      if(meta.size[0] !== 1600 || meta.size[1] !== 900) throw new Error('Resolution changed during capture');
      fs.writeFileSync(path.join(target,name + '.jpg'),Buffer.from(image,'base64'));
      report.shots[name] = meta;
      console.log(name, 'pose', meta.pose.join(' '), 'sun',meta.sunPixel);
    }
  } finally {
    fs.writeFileSync(path.join(target,'report.json'),JSON.stringify(report, null, 2));
    await browser.close();
  }
  if(report.errors.length) throw new Error(report.errors.join('\n'));
  console.log('OK —', target);
}
main().catch(err => { console.error(err); process.exitCode = 1; });
