// Cinematic 1080p Promotional Film Generator for "雪落华师一" (Snowfall at HSY)
// Total duration: 156.0s (2m 36s), 23 shots across 5 acts + epilogue,
// with 1080p chapter typography, cross-dissolve transitions, real-time day-to-sunset
// timelapse, and an original 48-bar multi-instrument WebAudio soundtrack.

const { chromium } = require('playwright-core');
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const checkOnly = process.argv.includes('--check');
const verifyOnly = process.argv.includes('--verify');
fs.mkdirSync('videos', { recursive: true });
fs.mkdirSync('work/validation', { recursive: true });
const outFile = path.resolve('videos', '雪落华师一-校园宣传片.mp4');

const SHOTS = [
  // === 序章 · 瑞雪叩门 (0.0s - 26.0s, 26s, 清晨瑞雪) ===
  {
    dur: 6.5, snow: 1, dusk: 0, fov: 62, fadeFromBlack: 1.8, dissolve: 0,
    from: [-1.8, 2.12, 159.5, -0.042, 0.068],
    to:   [ 0.9, 1.82, 149.8,  0.032, 0.062],
    heroTitle: { main: '雪 落 华 师 一', sub: '华中师范大学第一附属中学 · 三维雪景漫游', inAt: 1.0, outAt: 5.7 },
  },
  {
    dur: 6.0, snow: 1, dusk: 0, fov: 64, dissolve: 0.65,
    from: [10.5, 1.76, 138.0, 0.045, 0.052],
    to:   [ 8.2, 1.78, 117.5, 0.082, 0.048],
    chapter: { num: '壹', title: '瑞雪叩门', sub: '南大门 · 棕榈大道' },
  },
  {
    dur: 6.5, snow: 1, dusk: 0, fov: 64, dissolve: 0.55, footsteps: true,
    from: [6.25, 1.72, 92.0, 0.055, 0.062],
    to:   [6.18, 1.76, 61.0, 0.088, 0.076],
  },
  {
    dur: 7.0, snow: 1, dusk: 0, fov: 63, dissolve: 0.7,
    from: [-54.0, 2.35, 73.0, 1.66, 0.14],
    to:   [-44.0, 2.65, 60.0, 1.50, 0.15],
  },

  // === 第一章 · 中轴风华 (26.0s - 56.0s, 30s, 大雪纷飞) ===
  {
    dur: 7.0, snow: 2, dusk: 0, fov: 62, dissolve: 0.8,
    from: [ 2.0, 1.74, 29.0,  0.062, 0.088],
    to:   [-1.4, 1.92, 19.8, -0.052, 0.142],
    chapter: { num: '贰', title: '中轴风华', sub: '「华」字雕塑 · 双侧冰湖 · 厚德广场' },
  },
  {
    dur: 6.5, snow: 2, dusk: 0, fov: 64, dissolve: 0.65,
    from: [25.5, 1.92,  4.5, 0.92, 0.105],
    to:   [21.0, 1.86, -8.5, 1.42, 0.135],
  },
  {
    dur: 7.5, snow: 2, dusk: 0, fov: 64, dissolve: 0.65,
    from: [0.0, 1.76, -24.5, 0.0, 0.132],
    to:   [0.0, 1.98, -42.5, 0.0, 0.218],
  },
  {
    dur: 9.0, snow: 2, dusk: 0, fov: 62, dissolve: 0.85,
    from: [ 9.5, 60.0, 51.0,  0.095, -0.50],
    to:   [-6.5, 52.0, 36.0, -0.060, -0.47],
  },

  // === 第二章 · 书院回廊 (56.0s - 86.0s, 30s, 庭院漫步) ===
  {
    dur: 6.0, snow: 1, dusk: 0, fov: 65, dissolve: 0.8,
    from: [18.5, 1.78, -21.0, -1.02, 0.215],
    to:   [27.0, 1.86, -32.0, -0.82, 0.245],
    chapter: { num: '叁', title: '书院回廊', sub: '一至六号教学楼 · 科教中心 · 艺术中心' },
  },
  {
    dur: 6.0, snow: 1, dusk: 0, fov: 65, dissolve: 0.65,
    from: [-55.0, 1.76, -39.0, 0.42, 0.37],
    to:   [-62.0, 1.84, -48.0, 0.35, 0.40],
  },
  {
    dur: 6.5, snow: 1, dusk: 0, fov: 65, dissolve: 0.65,
    from: [ 1.8, 1.85, -74.0,  0.06, 0.35],
    to:   [-0.3, 3.85, -92.0, -0.01, 0.20],
  },
  {
    dur: 6.0, snow: 1, dusk: 0, fov: 64, dissolve: 0.65,
    from: [-1.8, 2.35, -122.0, -0.025, 0.21],
    to:   [ 1.6, 1.92, -127.5,  0.020, 0.24],
  },
  {
    dur: 5.5, snow: 1, dusk: 0, fov: 64, dissolve: 0.65,
    from: [108.0, 1.90, -100.0, 0.55, 0.34],
    to:   [101.0, 2.05, -106.0, 0.49, 0.36],
  },

  // === 第三章 · 湖山晴雪 (86.0s - 112.0s, 26s, 湖山与运动生活区) ===
  {
    dur: 6.5, snow: 1, dusk: 0, fov: 63, dissolve: 0.8,
    from: [-120.0, 2.15, -51.0, 0.52, 0.04],
    to:   [-130.0, 2.45, -57.5, 0.44, 0.035],
    chapter: { num: '肆', title: '湖山晴雪', sub: '博雅湖 · 体育馆 · 田径场 · 生活区' },
  },
  {
    dur: 6.0, snow: 1, dusk: 0, fov: 64, dissolve: 0.65,
    from: [175.0, 1.90, -16.0, 3.25, 0.19],
    to:   [167.0, 2.08,  -6.0, 3.16, 0.20],
  },
  {
    dur: 6.5, snow: 1, dusk: 0, fov: 64, dissolve: 0.65,
    from: [292.0, 5.80, -124.0, 1.82,  0.02],
    to:   [280.0, 8.80,  -96.0, 1.62, -0.04],
  },
  {
    dur: 7.0, snow: 1, dusk: 0, fov: 63, dissolve: 0.65,
    from: [244.0, 2.05,  9.0, -1.43, 0.145],
    to:   [247.0, 2.25, -4.0, -1.66, 0.150],
  },

  // === 第四章 · 暮色流金 (112.0s - 142.0s, 30s, 昼夜实时流转 + 晚霞高潮) ===
  {
    dur: 8.0, snow: 1, dusk: 'transition', fov: 63, dissolve: 0.85,
    from: [22.0, 14.5, 28.0, 1.18, -0.04],
    to:   [32.0, 23.5, 10.0, 1.48, -0.09],
    chapter: { num: '伍', title: '暮色流金', sub: '昼夜流转 · 雪中晚霞' },
  },
  {
    dur: 6.0, snow: 1, dusk: 1, fov: 62, dissolve: 0.7,
    from: [19.0, 1.82, -18.0, 1.905, 0.142],
    to:   [13.6, 2.06, -14.3, 2.020, 0.170],
  },
  {
    dur: 5.5, snow: 1, dusk: 1, fov: 62, dissolve: 0.65,
    from: [46.0, 1.95,  5.5, 1.54, 0.085],
    to:   [39.0, 1.78, -2.5, 1.68, 0.105],
  },
  {
    dur: 5.5, snow: 1, dusk: 1, fov: 64, dissolve: 0.65,
    from: [0.0, 1.82, -27.0, 0.0, 0.138],
    to:   [0.0, 2.08, -39.5, 0.0, 0.215],
  },
  {
    dur: 5.0, snow: 1, dusk: 1, fov: 62, dissolve: 0.7,
    from: [-2.4, 1.84, 157.8, -0.064, 0.100],
    to:   [ 1.1, 2.04, 151.8,  0.038, 0.088],
  },

  // === 终章 · 岁岁长青 (142.0s - 156.0s, 14s, 航拍拉远与片尾题词) ===
  {
    dur: 14.0, snow: 1, dusk: 1, fov: 61, dissolve: 0.9, fadeToBlack: 3.6,
    from: [ 54.0, 37.0,  -37.0, 1.718, -0.126],
    to:   [104.0, 48.0, -114.0, 1.795, -0.082],
    endingTitle: {
      main: '雪 落 华 师 一',
      motto: '厚 德  ·  博 雅  ·  笃 学  ·  敏 行',
      sub: '华中师范大学第一附属中学 · 三维数字校园漫游',
      inAt: 5.2,
    },
  },
];

const TOTAL_DURATION = SHOTS.reduce((acc, s) => acc + s.dur, 0);

(async () => {
  const exe = [
    process.env.BROWSER,
    'C:/Program Files/Google/Chrome/Application/chrome.exe',
    'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  ].find(p => p && fs.existsSync(p));

  const browser = await chromium.launch({
    executablePath: exe,
    headless: true,
    args: [
      '--ignore-gpu-blocklist',
      '--autoplay-policy=no-user-gesture-required',
      '--disable-background-timer-throttling',
      '--disable-renderer-backgrounding',
    ],
  });

  try {
    const page = await browser.newPage({
      viewport: { width: 1920, height: 1080 },
      deviceScaleFactor: 1,
      offline: true,
    });
    page.on('console', msg => console.log('[Scene]', msg.text().slice(0, 500)));
    page.on('pageerror', err => console.error('[PageError]', err.message));
    page.setDefaultTimeout(60000);

    if (!verifyOnly) {
      await page.goto(pathToFileURL(path.resolve('雪落华师一.html')).href + '?check=1');
      await page.waitForFunction(() => window.walkReady);

      if (checkOnly) {
        console.log(`Checking ${SHOTS.length} shots (total ${TOTAL_DURATION}s)...`);
        const checkResult = await page.evaluate(async (shots) => {
          // Pause internal RAF loop by opening a hidden dialog
          const pause = document.createElement('dialog');
          document.body.appendChild(pause);
          pause.show();
          pause.style.display = 'none';
          document.getElementById('hud').style.display = 'none';

          const { w, steps } = (() => {
            const { w } = campusTest;
            return { w };
          })();
          const { camera, api, render, renderer } = w;
          renderer.setPixelRatio(1);
          renderer.setSize(1920, 1080, false);
          camera.aspect = 1920 / 1080;

          const gl = renderer.getContext();
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          const gpu = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'WebGL2';

          // Contact sheet 5x5 grid (384x216 per tile -> 1920x1080)
          const sheet = document.createElement('canvas');
          sheet.width = 1920;
          sheet.height = 1080;
          const sctx = sheet.getContext('2d');
          sctx.fillStyle = '#0d131c';
          sctx.fillRect(0, 0, 1920, 1080);

          const composite = document.createElement('canvas');
          composite.width = 1920;
          composite.height = 1080;
          const ctx = composite.getContext('2d');

          const warnings = [];
          for (let idx = 0; idx < shots.length; idx++) {
            const s = shots[idx];
            api.climate.setSnow(s.snow);
            const targetEve = s.dusk === 'transition' ? 0.65 : (s.dusk ? 1 : 0);
            api.climate.night(targetEve);
            for (let k = 0; k < 18; k++) render(0.35);

            // Check start, mid, end for wall proximity or underground clipping
            for (const u of [0, 0.5, 1]) {
              const pose = s.from.map((v, k) => v * (1 - u) + s.to[k] * u);
              const [x, y, z] = pose;
              const groundH = api.height(x, z);
              if (y < groundH + 1.1) {
                warnings.push(`Shot ${idx + 1} u=${u}: y=${y.toFixed(2)} too close to ground ${groundH.toFixed(2)}`);
              }
              if (y < 6) {
                const probe = { x, z };
                api.constrain(probe, 0.28);
                const push = Math.hypot(probe.x - x, probe.z - z);
                if (push > 0.05) {
                  warnings.push(`Shot ${idx + 1} u=${u} (${x.toFixed(1)},${z.toFixed(1)}): wall push ${push.toFixed(2)}m`);
                }
              }
            }

            // Render midpoint for contact sheet
            const u = 0.5;
            const [x, y, z, yaw, pitch] = s.from.map((v, k) => v * (1 - u) + s.to[k] * u);
            camera.fov = s.fov || 63;
            camera.updateProjectionMatrix();
            camera.position.set(x, y, z);
            camera.rotation.set(pitch, yaw, 0, 'YXZ');
            for (let k = 0; k < 3; k++) render(0.033);

            ctx.drawImage(renderer.domElement, 0, 0, 1920, 1080);
            const col = idx % 5;
            const row = Math.floor(idx / 5);
            sctx.drawImage(composite, col * 384, row * 216, 384, 216);
            sctx.fillStyle = 'rgba(0,0,0,0.62)';
            sctx.fillRect(col * 384 + 6, row * 216 + 6, 152, 26);
            sctx.fillStyle = '#fff';
            sctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
            sctx.fillText(`#${String(idx + 1).padStart(2, '0')} (${s.dur}s)`, col * 384 + 14, row * 216 + 24);
          }

          return {
            gpu,
            warnings,
            jpeg: sheet.toDataURL('image/jpeg', 0.93).split(',')[1],
          };
        }, SHOTS);

        console.log('GPU:', checkResult.gpu);
        console.log('Warnings:', checkResult.warnings);
        const sheetPath = path.resolve('work/validation/promo-storyboard.jpg');
        fs.writeFileSync(sheetPath, Buffer.from(checkResult.jpeg, 'base64'));
        console.log('Saved storyboard preview:', sheetPath);
        return;
      }

      // Full 1080p recording mode
      console.log(`Recording full ${TOTAL_DURATION}s (2m36s) 1080p promo video to ${outFile}...`);
      const chunks = [];
      await page.exposeFunction('pushVideoChunk', b64 => {
        chunks.push(Buffer.from(b64, 'base64'));
      });
      await page.exposeFunction('reportProgress', msg => {
        console.log('[Progress]', msg);
      });

      await page.evaluate(async ({ shots, totalDuration }) => {
        // Pause built-in loop so we control rendering & fixed 1920x1080 resolution exclusively
        const pause = document.createElement('dialog');
        document.body.appendChild(pause);
        pause.show();
        pause.style.display = 'none';
        document.getElementById('hud').style.display = 'none';

        const { w } = campusTest;
        const { camera, api, render, renderer } = w;
        renderer.setPixelRatio(1);
        renderer.setSize(1920, 1080, false);
        camera.aspect = 1920 / 1080;
        camera.updateProjectionMatrix();

        // Warm up day & dusk shader programs up front so zero shader-compile hitch occurs mid-recording!
        api.climate.setSnow(2);
        api.climate.night(1);
        for (let i = 0; i < 8; i++) render(0.25);
        api.climate.night(0);
        api.climate.setSnow(1);
        for (let i = 0; i < 16; i++) render(0.35);

        // Master composite 1080p canvas (3D scene + cross-dissolves + cinema vignette + titles)
        const master = document.createElement('canvas');
        master.width = 1920;
        master.height = 1080;
        const ctx = master.getContext('2d', { alpha: false });

        const prevShotCanvas = document.createElement('canvas');
        prevShotCanvas.width = 1920;
        prevShotCanvas.height = 1080;
        const prevCtx = prevShotCanvas.getContext('2d', { alpha: false });

        const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
        const smooth = (a, b, x) => {
          const t = clamp((x - a) / (b - a), 0, 1);
          return t * t * (3 - 2 * t);
        };
        const easeCamera = u => 0.35 * u + 0.65 * (u * u * (3 - 2 * u));

        // Precompute cumulative start times
        let cursor = 0;
        const timeline = shots.map((s, idx) => {
          const item = { ...s, index: idx, start: cursor, end: cursor + s.dur };
          cursor += s.dur;
          return item;
        });

        // === Build Original 156s Multi-Instrument WebAudio Score ===
        const audio = new AudioContext({ sampleRate: 48000 });
        await audio.resume();
        const dest = audio.createMediaStreamDestination();

        // Master bus -> Compressor -> Destination
        const masterGain = audio.createGain();
        masterGain.gain.value = 0.78;
        const comp = audio.createDynamicsCompressor();
        comp.threshold.value = -14;
        comp.knee.value = 18;
        comp.ratio.value = 3.2;
        comp.attack.value = 0.008;
        comp.release.value = 0.22;

        // Lush 2.7s stereo concert hall convolution reverb
        const revLen = Math.floor(audio.sampleRate * 2.7);
        const revBuf = audio.createBuffer(2, revLen, audio.sampleRate);
        for (let ch = 0; ch < 2; ch++) {
          const d = revBuf.getChannelData(ch);
          let lp = 0;
          for (let i = 0; i < revLen; i++) {
            const t = i / audio.sampleRate;
            const env = Math.pow(1 - i / revLen, 2.5) * (t < 0.03 ? t / 0.03 : 1);
            const white = Math.random() * 2 - 1;
            lp = lp * 0.72 + white * 0.28;
            d[i] = lp * env * 0.48;
          }
        }
        const convolver = audio.createConvolver();
        convolver.buffer = revBuf;
        const wetGain = audio.createGain();
        wetGain.gain.value = 0.36;
        const dryGain = audio.createGain();
        dryGain.gain.value = 0.86;

        const musicBus = audio.createGain();
        musicBus.gain.value = 1.0;
        musicBus.connect(dryGain).connect(masterGain);
        musicBus.connect(convolver).connect(wetGain).connect(masterGain);
        masterGain.connect(comp).connect(dest);

        const t0 = audio.currentTime + 0.08;
        const midiToHz = m => 440 * Math.pow(2, (m - 69) / 12);

        // 1. Subtle stereo winter wind ambience
        const noiseBuf = audio.createBuffer(1, audio.sampleRate * 5, audio.sampleRate);
        const nd = noiseBuf.getChannelData(0);
        for (let i = 0; i < nd.length; i++) nd[i] = (Math.random() * 2 - 1) * 0.14;
        const windSrc = audio.createBufferSource();
        windSrc.buffer = noiseBuf;
        windSrc.loop = true;
        const windFilter = audio.createBiquadFilter();
        windFilter.type = 'lowpass';
        windFilter.frequency.value = 440;
        windFilter.Q.value = 0.55;
        const windGain = audio.createGain();
        windGain.gain.setValueAtTime(0.001, t0);
        windGain.gain.linearRampToValueAtTime(0.24, t0 + 3.0);
        windGain.gain.setValueAtTime(0.22, t0 + 26.0);
        windGain.gain.linearRampToValueAtTime(0.32, t0 + 34.0); // heavier snow in Act 1
        windGain.gain.linearRampToValueAtTime(0.18, t0 + 58.0);
        windGain.gain.setValueAtTime(0.18, t0 + 148.0);
        windGain.gain.linearRampToValueAtTime(0.0001, t0 + totalDuration - 0.3);
        const windLfo = audio.createOscillator();
        const windLfoGain = audio.createGain();
        windLfo.frequency.value = 0.13;
        windLfoGain.gain.value = 155;
        windLfo.connect(windLfoGain).connect(windFilter.frequency);
        windSrc.connect(windFilter).connect(windGain).connect(masterGain);
        windSrc.start(t0);
        windLfo.start(t0);

        // Soft snow footsteps during Shot 03 (Palm Avenue walk: 12.5s - 19.0s)
        for (let ft = 13.0; ft < 18.6; ft += 0.78) {
          for (const [freq, amp, dly] of [[250, 0.15, 0], [1850, 0.03, 0.025]]) {
            const fsSrc = audio.createBufferSource();
            fsSrc.buffer = noiseBuf;
            fsSrc.playbackRate.value = 0.92 + Math.random() * 0.16;
            const bp = audio.createBiquadFilter();
            bp.type = 'bandpass';
            bp.frequency.value = freq;
            bp.Q.value = 0.85;
            const fg = audio.createGain();
            const at = t0 + ft + dly;
            fg.gain.setValueAtTime(0.0001, at);
            fg.gain.linearRampToValueAtTime(amp, at + 0.018);
            fg.gain.exponentialRampToValueAtTime(0.0001, at + 0.24);
            fsSrc.connect(bp).connect(fg).connect(masterGain);
            fsSrc.start(at, Math.random() * 2, 0.27);
          }
        }

        // 2. Warm Felt Piano + Celesta voice
        function playPiano(midi, startSec, durSec, vel = 0.11, pan = 0, bright = 1.0) {
          const at = t0 + startSec;
          if (at >= t0 + totalDuration - 0.15) return;
          const hz = midiToHz(midi);
          const panner = audio.createStereoPanner();
          panner.pan.value = clamp(pan, -0.75, 0.75);
          const lp = audio.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(Math.min(5800, hz * (4.8 * bright)), at);
          lp.frequency.exponentialRampToValueAtTime(Math.max(420, hz * 1.6), at + durSec * 0.85);
          lp.connect(panner).connect(musicBus);

          const partials = [
            [1, 1.0, 1.0, 'triangle'],
            [2, 0.26 * bright, 0.65, 'sine'],
            [3.002, 0.085 * bright, 0.34, 'sine'],
            [4.008, 0.042 * bright, 0.21, 'sine'],
          ];
          for (const [mult, amp, dec, type] of partials) {
            const osc = audio.createOscillator();
            const g = audio.createGain();
            osc.type = type;
            osc.frequency.value = hz * mult;
            const end = Math.min(t0 + totalDuration - 0.08, at + durSec * dec);
            if (end <= at + 0.03) continue;
            g.gain.setValueAtTime(0.00001, at);
            g.gain.linearRampToValueAtTime(vel * amp, at + 0.018);
            g.gain.exponentialRampToValueAtTime(0.00001, end);
            osc.connect(g).connect(lp);
            osc.start(at);
            osc.stop(end + 0.04);
          }
        }

        // 3. Crystalline Celesta / Glockenspiel shimmer for highlights
        function playBell(midi, startSec, durSec, vel = 0.045, pan = 0.2) {
          const at = t0 + startSec;
          if (at >= t0 + totalDuration - 0.2) return;
          const hz = midiToHz(midi);
          const panner = audio.createStereoPanner();
          panner.pan.value = pan;
          panner.connect(musicBus);
          for (const [mult, amp, dec] of [[1, 1, 1], [2.0, 0.35, 0.5], [5.41, 0.09, 0.14]]) {
            const o = audio.createOscillator();
            const g = audio.createGain();
            o.type = 'sine';
            o.frequency.value = hz * mult;
            const end = Math.min(t0 + totalDuration - 0.1, at + durSec * dec);
            g.gain.setValueAtTime(0.00001, at);
            g.gain.linearRampToValueAtTime(vel * amp, at + 0.009);
            g.gain.exponentialRampToValueAtTime(0.00001, end);
            o.connect(g).connect(panner);
            o.start(at);
            o.stop(end + 0.03);
          }
        }

        // 4. Warm Symphonic String Pad Ensemble (detuned filtered sawtooths)
        function playPadChord(midis, startSec, durSec, level = 0.042, cutoff = 1150) {
          const at = t0 + startSec;
          const end = Math.min(t0 + totalDuration - 0.1, at + durSec);
          if (end <= at + 0.3) return;
          const filter = audio.createBiquadFilter();
          filter.type = 'lowpass';
          filter.frequency.setValueAtTime(cutoff * 0.65, at);
          filter.frequency.linearRampToValueAtTime(cutoff, at + durSec * 0.45);
          filter.frequency.linearRampToValueAtTime(cutoff * 0.55, end);
          const env = audio.createGain();
          env.gain.setValueAtTime(0.0001, at);
          env.gain.linearRampToValueAtTime(level, at + Math.min(1.3, durSec * 0.32));
          env.gain.setValueAtTime(level * 0.92, Math.max(at + 0.4, end - Math.min(1.4, durSec * 0.32)));
          env.gain.exponentialRampToValueAtTime(0.0001, end);
          filter.connect(env).connect(musicBus);

          midis.forEach((m, idx) => {
            const hz = midiToHz(m);
            for (const detune of [-7, 7]) {
              const osc = audio.createOscillator();
              const pan = audio.createStereoPanner();
              osc.type = 'sawtooth';
              osc.frequency.value = hz;
              osc.detune.value = detune + (idx - 1.5) * 1.5;
              pan.pan.value = clamp((idx - 1.5) * 0.28 + (detune > 0 ? 0.15 : -0.15), -0.8, 0.8);
              const voiceGain = audio.createGain();
              voiceGain.gain.value = 0.5 / midis.length;
              osc.connect(voiceGain).connect(pan).connect(filter);
              osc.start(at);
              osc.stop(end + 0.05);
            }
          });
        }

        // 48-bar score (3.25s per bar = 156.0s exact!) in D Major / B Minor
        const BAR = 3.25;
        const BEAT = BAR / 4; // 0.8125s (~73.8 BPM lyrical andante)

        // Chord progressions per 8-bar phrase: [bass, inner1, inner2, top, melodyNotes[4]]
        const PROG_INTRO = [
          [50, 57, 62, 66, [74, null, 73, 69]], // Dmaj7
          [49, 57, 61, 64, [69, null, 71, 73]], // A/C#
          [47, 54, 59, 62, [74, null, 69, 66]], // Bm7
          [43, 50, 55, 59, [67, 66, 64, 62]],   // Gmaj7
          [50, 57, 62, 66, [74, null, 76, 78]], // Dmaj7
          [45, 52, 57, 61, [76, null, 73, 69]], // A
          [43, 50, 55, 62, [71, null, 69, 67]], // Gadd9
          [45, 52, 57, 62, [69, null, 66, 64]], // Asus4 -> A
        ];

        const PROG_AXIS = [
          [50, 57, 62, 66, [66, 69, 74, 78]],   // D
          [49, 57, 64, 69, [76, 73, 69, 73]],   // A/C#
          [47, 54, 62, 66, [74, 71, 66, 69]],   // Bm7
          [42, 49, 57, 61, [69, 66, 64, 66]],   // F#m7
          [43, 50, 59, 62, [67, 71, 74, 76]],   // Gmaj7
          [50, 54, 57, 62, [74, 69, 66, 69]],   // D/F#
          [40, 47, 55, 59, [67, 66, 64, 62]],   // Em7
          [45, 52, 57, 64, [69, 71, 73, 74]],   // Asus4 -> A
        ];

        const PROG_COURTYARD = [
          [47, 54, 59, 62, [74, 73, 71, 69]],   // Bm7
          [42, 49, 57, 61, [69, 73, 76, 73]],   // F#m7
          [43, 50, 59, 62, [71, 74, 78, 74]],   // Gmaj7
          [50, 57, 62, 66, [74, 73, 69, 66]],   // D
          [40, 47, 55, 59, [67, 71, 74, 71]],   // Em7
          [47, 54, 59, 62, [69, 66, 62, 66]],   // Bm7
          [43, 50, 57, 62, [67, 69, 71, 74]],   // G6
          [45, 52, 57, 61, [73, null, 74, 76]], // A
        ];

        const PROG_LAKESIDE = [
          [43, 50, 59, 66, [78, null, 74, 71]], // Gmaj7
          [45, 52, 61, 64, [76, null, 73, 69]], // A/G
          [42, 49, 57, 64, [73, 74, 73, 69]],   // F#m7
          [47, 54, 62, 66, [74, null, 69, 66]], // Bm7
          [40, 47, 55, 62, [71, 69, 67, 66]],   // Em7
          [50, 54, 57, 62, [66, 69, 74, 76]],   // D/F#
          [43, 50, 59, 62, [74, 71, 67, 71]],   // G
          [45, 52, 57, 62, [74, 73, 74, 76]],   // Asus4 -> A (anticipation!)
        ];

        const PROG_SUNSET_CLIMAX = [
          [43, 50, 59, 66, [78, 78, 79, 78]],   // Gmaj7 (110.5s -> 112s sunset lift!)
          [45, 52, 61, 69, [76, 74, 73, 76]],   // A
          [50, 57, 62, 69, [81, 78, 74, 78]],   // Dmaj7 (soaring high A5!)
          [47, 54, 62, 69, [78, 76, 74, 71]],   // Bm7
          [43, 50, 59, 67, [74, 76, 78, 81]],   // Gmaj7
          [42, 49, 57, 66, [78, 76, 73, 69]],   // F#m7
          [40, 47, 55, 62, [71, 74, 76, 78]],   // Em7
          [45, 52, 57, 64, [76, 74, 73, 74]],   // A
        ];

        const PROG_FINALE = [
          [50, 57, 62, 66, [74, null, 78, 81]], // D
          [47, 54, 62, 66, [78, null, 74, 69]], // Bm7
          [43, 50, 59, 66, [74, 71, 69, 67]],   // Gmaj7
          [45, 52, 57, 64, [69, null, 73, 74]], // Asus4 -> A
          [50, 57, 62, 69, [74, null, 69, 66]], // Dmaj7 (143s)
          [43, 50, 58, 62, [67, null, 66, 64]], // Gm6/D nostalgic cadence
          [38, 50, 57, 66, [66, null, null, null]], // Final warm Dmaj9 (149.5s)
          [38, 50, 62, 74, [null, null, null, null]], // Sustain & fade
        ];

        const allBars = [
          ...PROG_INTRO,          // bars 0..7   (0.0 - 26.0s)
          ...PROG_AXIS,           // bars 8..15  (26.0 - 52.0s)
          ...PROG_COURTYARD,      // bars 16..23 (52.0 - 78.0s)
          ...PROG_LAKESIDE,       // bars 24..31 (78.0 - 104.0s)
          ...PROG_LAKESIDE.slice(4, 7), // bars 32..34 (104.0 - 113.75s) -> wait, keep exact 48 bars!
        ];
        // Build exact 48 bars (48 * 3.25 = 156.0s):
        const score48 = [
          ...PROG_INTRO,          // 0..7   (0.0s - 26.0s)   Prologue
          ...PROG_AXIS,           // 8..15  (26.0s - 52.0s)  Act I Axis & Aerial
          ...PROG_COURTYARD,      // 16..23 (52.0s - 78.0s)  Act II Courtyards
          ...PROG_LAKESIDE,       // 24..31 (78.0s - 104.0s) Act III Lakeside & Sports
          PROG_LAKESIDE[6],       // 32     (104.0s - 107.25s) Dining
          PROG_LAKESIDE[7],       // 33     (107.25s - 110.5s) Build-up to Sunset!
          ...PROG_SUNSET_CLIMAX,  // 34..41 (110.5s - 136.5s) Act IV Sunset Climax!
          ...PROG_FINALE.slice(2) // 42..47 (136.5s - 156.0s) Finale & Outro!
        ];

        score48.forEach((barData, barIdx) => {
          const [bass, n1, n2, n3, mel] = barData;
          const bStart = barIdx * BAR;
          const isIntro = barIdx < 8;
          const isAxis = barIdx >= 8 && barIdx < 16;
          const isCourt = barIdx >= 16 && barIdx < 24;
          const isLake = barIdx >= 24 && barIdx < 34;
          const isClimax = barIdx >= 34 && barIdx < 42;
          const isOutro = barIdx >= 42;

          if (barIdx === 47) return; // Final bar lets reverb tail decay cleanly to silence

          // Dynamic velocity curve across the film
          const dyn = isIntro ? 0.76
            : isAxis ? (barIdx >= 14 ? 1.05 : 0.94)
            : isCourt ? 0.88
            : isLake ? (barIdx === 33 ? 1.02 : 0.84)
            : isClimax ? 1.18
            : Math.max(0.55, 1.0 - (barIdx - 42) * 0.11);

          // Bass & Left-hand arpeggio
          playPiano(bass, bStart, BAR * 1.35, 0.115 * dyn, -0.22, isClimax ? 1.2 : 0.95);
          if (isClimax || (isAxis && barIdx >= 12)) {
            playPiano(bass - 12, bStart, BAR * 1.4, 0.085 * dyn, -0.1, 0.85);
          }

          if (isCourt || isClimax) {
            // Flowing 8th-note broken chord pattern
            const arp = [n1, n2, n3, n2 + 12, n3, n2, n1, n2];
            arp.forEach((note, step) => {
              playPiano(note, bStart + step * (BEAT * 0.5), BEAT * 1.4, 0.068 * dyn, (step % 4 - 1.5) * 0.16, 1.05);
            });
          } else {
            // Gentle lyrical quarter-beat arpeggio
            [n1, n2, n3, n2].forEach((note, step) => {
              if (barIdx === 46 && step > 1) return;
              playPiano(note, bStart + step * BEAT * 0.75 + 0.18, BAR * 0.95, 0.078 * dyn, (step - 1.5) * 0.18, 0.95);
            });
          }

          // Right-hand expressive melody
          mel.forEach((mNote, beatIdx) => {
            if (!mNote) return;
            const mTime = bStart + beatIdx * BEAT;
            playPiano(mNote, mTime, BEAT * 2.4, 0.118 * dyn, 0.24, isClimax ? 1.25 : 1.05);
            if (isClimax) {
              playPiano(mNote - 12, mTime + 0.012, BEAT * 2.1, 0.065 * dyn, 0.12, 1.1);
            }
            if ((isIntro && beatIdx === 0) || (isLake && beatIdx === 0) || (isClimax && beatIdx % 2 === 0) || barIdx === 46) {
              playBell(mNote + (isClimax ? 12 : 0), mTime + 0.01, BEAT * 2.6, 0.036 * dyn, 0.35);
            }
          });

          // Symphonic warm string pads on Aerial, Lakeside, Climax, and Finale
          if ((isAxis && barIdx >= 10) || isLake || isClimax || (isOutro && barIdx <= 46)) {
            const padLevel = isClimax ? 0.062 : isAxis ? 0.044 : isOutro ? 0.046 : 0.034;
            const padCutoff = isClimax ? 1650 : 1080;
            playPadChord([bass, n1, n2, n3], bStart, BAR * 1.12, padLevel, padCutoff);
          }
        });

        // Final shimmering Dmaj9 chord at bar 46 (149.5s) fading cleanly by 155.8s
        playBell(86, 46 * BAR + 0.35, 4.8, 0.035, 0.25);
        masterGain.gain.setValueAtTime(0.78, t0 + totalDuration - 4.2);
        masterGain.gain.linearRampToValueAtTime(0.0001, t0 + totalDuration - 0.18);

        // === Typography & Overlay Helpers on 1920x1080 Master Canvas ===
        function drawVignette() {
          const grad = ctx.createRadialGradient(960, 540, 520, 960, 540, 1140);
          grad.addColorStop(0, 'rgba(8,12,20,0)');
          grad.addColorStop(1, 'rgba(8,12,20,0.30)');
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 1920, 1080);
        }

        function drawHeroTitle(cfg, localT) {
          const alpha = smooth(cfg.inAt, cfg.inAt + 1.2, localT) * (1 - smooth(cfg.outAt - 1.1, cfg.outAt, localT));
          if (alpha <= 0.002) return;
          ctx.save();
          ctx.globalAlpha = alpha;
          const lift = (1 - smooth(cfg.inAt, cfg.inAt + 1.5, localT)) * 14;
          ctx.translate(0, lift);

          // Soft dark scrim behind center title for readability against bright snow
          const bg = ctx.createRadialGradient(960, 495, 40, 960, 495, 460);
          bg.addColorStop(0, 'rgba(14,22,34,0.42)');
          bg.addColorStop(1, 'rgba(14,22,34,0)');
          ctx.fillStyle = bg;
          ctx.fillRect(360, 320, 1200, 350);

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = 'rgba(10,16,28,0.68)';
          ctx.shadowBlur = 24;
          ctx.shadowOffsetY = 4;

          ctx.fillStyle = '#ffffff';
          ctx.font = '600 76px "STZhongsong", "Noto Serif SC", "SimSun", "Microsoft YaHei", serif';
          ctx.fillText(cfg.main, 960, 472);

          // Golden-frost divider line
          ctx.shadowBlur = 0;
          ctx.strokeStyle = 'rgba(245, 214, 158, 0.82)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(760, 528);
          ctx.lineTo(1160, 528);
          ctx.stroke();

          ctx.shadowBlur = 14;
          ctx.fillStyle = 'rgba(242, 246, 252, 0.94)';
          ctx.font = '400 24px "Microsoft YaHei", "PingFang SC", sans-serif';
          ctx.fillText(cfg.sub, 960, 564);
          ctx.restore();
        }

        function drawChapterCard(ch, localT, dur) {
          const inEnd = 1.4, outStart = Math.min(dur - 0.8, 5.2);
          const alpha = smooth(0.45, inEnd, localT) * (1 - smooth(outStart - 0.9, outStart, localT));
          if (alpha <= 0.002) return;
          ctx.save();
          ctx.globalAlpha = alpha;
          const slide = (1 - smooth(0.45, inEnd + 0.3, localT)) * -18;
          ctx.translate(slide, 0);

          const x0 = 96, y0 = 928;
          const grad = ctx.createLinearGradient(x0 - 24, y0, x0 + 520, y0);
          grad.addColorStop(0, 'rgba(14, 22, 34, 0.62)');
          grad.addColorStop(0.75, 'rgba(14, 22, 34, 0.28)');
          grad.addColorStop(1, 'rgba(14, 22, 34, 0)');
          ctx.fillStyle = grad;
          ctx.fillRect(x0 - 24, y0 - 44, 560, 92);

          // Crimson-gold accent bar (HSY signature red)
          ctx.fillStyle = '#d4483b';
          ctx.fillRect(x0 - 24, y0 - 36, 4, 76);

          ctx.textAlign = 'left';
          ctx.textBaseline = 'alphabetic';
          ctx.shadowColor = 'rgba(8, 12, 20, 0.75)';
          ctx.shadowBlur = 12;

          ctx.fillStyle = '#f5cfa0';
          ctx.font = '600 18px "Microsoft YaHei", sans-serif';
          ctx.fillText(`第${ch.num}章`, x0, y0 - 12);

          ctx.fillStyle = '#ffffff';
          ctx.font = '600 32px "STZhongsong", "SimSun", "Microsoft YaHei", serif';
          ctx.fillText(ch.title, x0 + 68, y0 - 10);

          ctx.fillStyle = 'rgba(232, 240, 248, 0.90)';
          ctx.font = '400 19px "Microsoft YaHei", sans-serif';
          ctx.fillText(ch.sub, x0, y0 + 25);
          ctx.restore();
        }

        function drawEndingCard(cfg, localT, dur) {
          const alpha = smooth(cfg.inAt, cfg.inAt + 1.8, localT);
          if (alpha <= 0.002) return;
          ctx.save();
          ctx.globalAlpha = alpha;

          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.shadowColor = 'rgba(8, 10, 18, 0.85)';
          ctx.shadowBlur = 24;

          ctx.fillStyle = '#ffffff';
          ctx.font = '600 68px "STZhongsong", "SimSun", "Microsoft YaHei", serif';
          ctx.fillText(cfg.main, 960, 456);

          ctx.shadowBlur = 14;
          ctx.fillStyle = '#f7cfa2';
          ctx.font = '500 26px "Microsoft YaHei", sans-serif';
          ctx.fillText(cfg.motto, 960, 528);

          ctx.shadowBlur = 0;
          ctx.strokeStyle = 'rgba(247, 207, 162, 0.55)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(740, 564);
          ctx.lineTo(1180, 564);
          ctx.stroke();

          ctx.shadowBlur = 12;
          ctx.fillStyle = 'rgba(232, 238, 246, 0.88)';
          ctx.font = '400 21px "Microsoft YaHei", sans-serif';
          ctx.fillText(cfg.sub, 960, 598);
          ctx.restore();
        }

        // === Render One Composite 1080p Frame at Film Time `t` ===
        let currentIdx = -1;
        let lastStepAt = 0;

        function renderFilmFrame(t, dt) {
          let idx = timeline.findIndex(s => t < s.end);
          if (idx === -1) idx = timeline.length - 1;
          const shot = timeline[idx];

          if (idx !== currentIdx) {
            if (currentIdx >= 0) {
              // Capture last clean 3D frame for smooth cross-dissolve
              prevCtx.drawImage(renderer.domElement, 0, 0, 1920, 1080);
            }
            currentIdx = idx;
            api.climate.setSnow(shot.snow);
            if (shot.dusk !== 'transition') {
              api.climate.night(shot.dusk ? 1 : 0);
            }
            if (camera.fov !== shot.fov) {
              camera.fov = shot.fov;
              camera.updateProjectionMatrix();
            }
          }

          const localT = clamp(t - shot.start, 0, shot.dur);
          const u = easeCamera(clamp(localT / shot.dur, 0, 1));
          const [x, y, z, yaw, pitch] = shot.from.map((v, k) => v * (1 - u) + shot.to[k] * u);

          // Real-time continuous day -> sunset transition in Shot 18!
          if (shot.dusk === 'transition') {
            const duskProgress = smooth(0.4, shot.dur - 1.2, localT);
            api.climate.night(duskProgress);
          }

          // Leave visible snow footprints during ground walk
          if (shot.footsteps && t - lastStepAt > 0.78) {
            lastStepAt = t;
          }

          camera.position.set(x, y, z);
          camera.rotation.set(pitch, yaw, 0, 'YXZ');
          render(dt);

          // Draw 3D WebGL frame onto 1080p master canvas
          ctx.globalAlpha = 1;
          ctx.drawImage(renderer.domElement, 0, 0, 1920, 1080);

          // Cross-dissolve from previous shot
          if (shot.dissolve > 0 && localT < shot.dissolve && idx > 0) {
            const blend = 1 - smooth(0, shot.dissolve, localT);
            if (blend > 0.003) {
              ctx.save();
              ctx.globalAlpha = blend;
              ctx.drawImage(prevShotCanvas, 0, 0, 1920, 1080);
              ctx.restore();
            }
          }

          drawVignette();

          // Opening fade from black
          if (shot.fadeFromBlack && localT < shot.fadeFromBlack) {
            const blackAlpha = 1 - smooth(0, shot.fadeFromBlack, localT);
            ctx.fillStyle = `rgba(10, 14, 22, ${blackAlpha.toFixed(4)})`;
            ctx.fillRect(0, 0, 1920, 1080);
          }

          // Typography overlays
          if (shot.heroTitle) drawHeroTitle(shot.heroTitle, localT);
          if (shot.chapter) drawChapterCard(shot.chapter, localT, shot.dur);

          // Ending fade to dark twilight BEFORE/WITH ending title so credits linger cleanly
          if (shot.fadeToBlack) {
            const fadeStart = shot.dur - shot.fadeToBlack;
            if (localT > fadeStart) {
              const blackAlpha = smooth(fadeStart, shot.dur - 0.35, localT);
              ctx.fillStyle = `rgba(9, 13, 21, ${(blackAlpha * 0.92).toFixed(4)})`;
              ctx.fillRect(0, 0, 1920, 1080);
            }
          }

          if (shot.endingTitle) {
            // Final fade out of ending title in the very last 1.1s
            const endFade = 1 - smooth(shot.dur - 1.15, shot.dur - 0.1, localT);
            ctx.save();
            ctx.globalAlpha = endFade;
            drawEndingCard(shot.endingTitle, localT, shot.dur);
            ctx.restore();
            if (localT > shot.dur - 1.15) {
              const finalBlack = smooth(shot.dur - 1.15, shot.dur - 0.08, localT);
              ctx.fillStyle = `rgba(6, 9, 15, ${finalBlack.toFixed(4)})`;
              ctx.fillRect(0, 0, 1920, 1080);
            }
          }
        }

        // Prime frame 0
        renderFilmFrame(0, 0.016);

        const stream = master.captureStream(30);
        stream.addTrack(dest.stream.getAudioTracks()[0]);
        const mimeType = [
          'video/mp4;codecs=avc1.640028,mp4a.40.2',
          'video/mp4;codecs=avc1.4D4028,mp4a.40.2',
        ].find(m => MediaRecorder.isTypeSupported(m));
        if (!mimeType) throw new Error('MP4 H.264+AAC MediaRecorder not supported');

        const recorder = new MediaRecorder(stream, {
          mimeType,
          videoBitsPerSecond: 14_000_000,
          audioBitsPerSecond: 192_000,
        });
        const recordedBlobs = [];
        recorder.ondataavailable = e => { if (e.data.size) recordedBlobs.push(e.data); };
        const stopped = new Promise(resolve => { recorder.onstop = resolve; });

        recorder.start(1000);
        const startWall = performance.now();
        let lastWall = startWall;
        let nextLogSec = 15;
        let frameCount = 0;

        await new Promise(resolve => {
          function tick(now) {
            const elapsed = (now - startWall) / 1000;
            const dt = Math.min(0.05, Math.max(0.001, (now - lastWall) / 1000));
            lastWall = now;
            renderFilmFrame(Math.min(totalDuration, elapsed), dt);
            frameCount++;
            if (elapsed >= nextLogSec) {
              const avgFps = Math.round(frameCount / elapsed);
              window.reportProgress(`${Math.round(elapsed)}s / ${totalDuration}s (${avgFps} fps)`);
              nextLogSec += 15;
            }
            if (elapsed < totalDuration) {
              requestAnimationFrame(tick);
            } else {
              resolve();
            }
          }
          requestAnimationFrame(tick);
        });

        recorder.stop();
        await stopped;
        await audio.close();

        const fullBlob = new Blob(recordedBlobs, { type: mimeType });
        window.reportProgress(`Encoding complete: ${mimeType}, ${(fullBlob.size / 1048576).toFixed(2)} MiB`);
        for (let offset = 0; offset < fullBlob.size; offset += 524288) {
          const b64 = await new Promise(ok => {
            const reader = new FileReader();
            reader.onload = () => ok(reader.result.split(',')[1]);
            reader.readAsDataURL(fullBlob.slice(offset, offset + 524288));
          });
          await window.pushVideoChunk(b64);
        }
      }, { shots: SHOTS, totalDuration: TOTAL_DURATION });

      if (!chunks.length) throw new Error('Recorded media is empty');
      fs.writeFileSync(outFile, Buffer.concat(chunks));
      console.log('Saved video:', outFile);
    }

    // === Verify recorded MP4 video & generate 16-frame contact sheet ===
    await page.goto('about:blank');
    await page.setContent('<body style="margin:0;background:#000"><input type="file" hidden><video muted playsinline></video></body>');
    await page.locator('input').setInputFiles(outFile);
    await page.evaluate(() => {
      document.querySelector('video').src = URL.createObjectURL(document.querySelector('input').files[0]);
    });
    await page.waitForFunction(() => document.querySelector('video')?.readyState >= 2);

    const { sheet, ...meta } = await page.evaluate(async () => {
      const v = document.querySelector('video');
      v.pause();
      const tile = document.createElement('canvas');
      tile.width = 480;
      tile.height = 270;
      const tctx = tile.getContext('2d', { willReadFrequently: true });

      const grid = document.createElement('canvas');
      grid.width = 1920;
      grid.height = 1080;
      const gctx = grid.getContext('2d');

      const stamps = [2.5, 9.0, 16.0, 29.5, 42.0, 51.0, 58.5, 71.0, 82.0, 89.0, 101.5, 108.0, 117.5, 123.0, 134.0, 150.0];
      const brightness = [];
      for (let i = 0; i < stamps.length; i++) {
        const sec = Math.min(v.duration - 0.3, stamps[i]);
        await new Promise(ok => { v.onseeked = ok; v.currentTime = sec; });
        tctx.drawImage(v, 0, 0, 480, 270);
        const col = i % 4, row = Math.floor(i / 4);
        gctx.drawImage(tile, col * 480, row * 270);
        gctx.fillStyle = 'rgba(0,0,0,0.6)';
        gctx.fillRect(col * 480 + 8, row * 270 + 8, 90, 26);
        gctx.fillStyle = '#fff';
        gctx.font = 'bold 14px "Microsoft YaHei", sans-serif';
        const mm = Math.floor(sec / 60), ss = String(Math.floor(sec % 60)).padStart(2, '0');
        gctx.fillText(`${mm}:${ss}`, col * 480 + 16, row * 270 + 26);

        const px = tctx.getImageData(0, 0, 480, 270).data;
        let sum = 0;
        for (let k = 1; k < px.length; k += 16) sum += px[k];
        brightness.push(+(sum / (px.length / 16)).toFixed(1));
      }
      return {
        width: v.videoWidth,
        height: v.videoHeight,
        duration: +v.duration.toFixed(2),
        brightness,
        error: v.error,
        sheet: grid.toDataURL('image/jpeg', 0.93).split(',')[1],
      };
    });

    const verifySheet = path.resolve('work/validation/promo-shots.jpg');
    fs.writeFileSync(verifySheet, Buffer.from(sheet, 'base64'));
    console.log('Verified MP4 metadata:', JSON.stringify(meta));
    console.log('Verification contact sheet:', verifySheet);
  } finally {
    await browser.close();
  }
})().catch(err => {
  console.error(err);
  process.exitCode = 1;
});
