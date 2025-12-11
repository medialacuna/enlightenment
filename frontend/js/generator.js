// HEARTWINS Chakra Generator — 2D Canvas версия с двойным сердцем и потоком частиц

class EnlightenmentGenerator {
  constructor() {
    this.canvas = document.getElementById('webglCanvas');
    this.ctx = this.canvas ? this.canvas.getContext('2d') : null;

    if (!this.canvas || !this.ctx) {
      console.warn('Canvas #webglCanvas not found');
      return;
    }

    this.width = 0;
    this.height = 0;

    this.particles = [];
    this.PARTICLE_COUNT = 450;

    this.lastTime = performance.now();
    this.startTime = this.lastTime;

    this.CYCLE_DURATION = 120000;
    this.MAX_ANGULAR_SPEED = 0.00001;
    this.MIN_SPEED_FACTOR = 0.05;
    this.angle = 0;

    this.isPlaying = false;
    this.currentChakra = 'anahata';

    this.audioContext = null;
    this.currentOscillator = null;
    this.currentGain = null;

    this.sutras = {
      muladhara: {
        text: 'Кто укоренён в осознанности, тот не колеблется перед бурями жизни.',
        source: 'Йога-сутры (перефраз)'
      },
      svadhishthana: {
        text: 'Очищая желания и привычки, мы очищаем поток наслаждения.',
        source: 'Дхаммапада (перефраз)'
      },
      manipura: {
        text: 'Лучше победить себя самого, чем выиграть тысячу битв.',
        source: 'Дхаммапада'
      },
      anahata: {
        text: 'Созерцая сердце, йог обретает знание о сознании.',
        source: 'Йога-сутры (перефраз)'
      },
      vishuddha: {
        text: 'Чистая речь рождается из чистого молчания.',
        source: 'Йога-сутры (перефраз)'
      },
      ajna: {
        text: 'Кто видит природу ума, тот выходит за пределы страдания.',
        source: 'Дхаммапада (перефраз)'
      },
      sahasrara: {
        text: 'Там, где исчезает «я», остаётся только сияние присутствия.',
        source: 'Адвайта (перефраз)'
      }
    };

    this.chakraHueOffset = {
      muladhara: 0,
      svadhishthana: 20,
      manipura: 40,
      anahata: 100,
      vishuddha: 190,
      ajna: 260,
      sahasrara: 300
    };

    this.chakraFrequencies = {
      muladhara: 194.18,
      svadhishthana: 210.42,
      manipura: 126.22,
      anahata: 136.1,
      vishuddha: 141.27,
      ajna: 221.23,
      sahasrara: 172.06
    };

    this.init();
  }

  init() {
    this.resize();
    window.addEventListener('resize', () => this.resize());

    for (let i = 0; i < this.PARTICLE_COUNT; i++) {
      this.particles.push(this.createParticle());
    }

    this.setupEventListeners();

    this.setChakraActiveInUI(this.currentChakra);
    this.displaySutra(this.currentChakra);

    requestAnimationFrame((now) => this.animate(now));
  }

  resize() {
    const parent = this.canvas.parentElement || this.canvas;
    this.width = parent.clientWidth || 600;
    this.height = parent.clientHeight || 400;

    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  heartPointBase(t, scale, cx, cy) {
    let x = 16 * Math.pow(Math.sin(t), 3);
    let y =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);
    x = x * scale + cx;
    y = -y * scale + cy;
    return { x, y };
  }

  heartPointDouble(t, scale, cx, cy, branch) {
    const p = this.heartPointBase(t, scale, cx, cy);

    if (branch === 0) {
      return p;
    } else {
      const reflectedY = 2 * cy - p.y;
      const offset = 12 * scale;
      return { x: p.x, y: reflectedY + offset };
    }
  }

  createParticle() {
    return {
      t: Math.random() * Math.PI * 2,
      speed: 0.00008 + Math.random() * 0.0002,
      branch: Math.random() < 0.5 ? 0 : 1,
      size: 0.4 + Math.random() * 1.1,
      life: Math.random(),
      hueShift: Math.random(),
      offsetX: (Math.random() - 0.5) * 0.8,
      offsetY: (Math.random() - 0.5) * 0.8
    };
  }

  resetParticle(p) {
    const np = this.createParticle();
    p.t = np.t;
    p.speed = np.speed;
    p.branch = np.branch;
    p.size = np.size;
    p.life = 0;
    p.hueShift = np.hueShift;
    p.offsetX = np.offsetX;
    p.offsetY = np.offsetY;
  }

  setupEventListeners() {
    document.querySelectorAll('.chakra').forEach((chakraEl) => {
      chakraEl.addEventListener('click', () => {
        const chakraId = chakraEl.dataset.chakra;
        this.selectChakra(chakraId);
      });
    });

    const playBtn = document.getElementById('playBtn');
    if (playBtn) {
      playBtn.addEventListener('click', () => this.togglePlayback());
    }

    const volumeSlider = document.getElementById('volumeSlider');
    if (volumeSlider) {
      volumeSlider.addEventListener('input', () => {
        if (this.currentGain) {
          this.currentGain.gain.value = volumeSlider.value / 100;
        }
      });
    }
  }

  setChakraActiveInUI(chakraId) {
    document.querySelectorAll('.chakra').forEach((c) => c.classList.remove('active'));
    const el = document.querySelector(`.chakra[data-chakra="${chakraId}"]`);
    if (el) el.classList.add('active');
  }

  selectChakra(chakraId) {
    this.currentChakra = chakraId;
    this.setChakraActiveInUI(chakraId);
    this.displaySutra(chakraId);

    if (this.isPlaying && this.currentOscillator) {
      const freq = this.chakraFrequencies[this.currentChakra] || 440;
      this.currentOscillator.frequency.value = freq;
    }
  }

  displaySutra(chakra) {
    const sutra = this.sutras[chakra];
    const sutraDisplay = document.getElementById('sutraDisplay');
    if (!sutraDisplay) return;

    if (sutra) {
      sutraDisplay.innerHTML = `
        <p>"${sutra.text}"</p>
        <small>— ${sutra.source}</small>
      `;
    } else {
      sutraDisplay.innerHTML = '';
    }
  }

  togglePlayback() {
    this.isPlaying = !this.isPlaying;
    const playBtn = document.getElementById('playBtn');

    if (this.isPlaying) {
      if (playBtn) playBtn.textContent = '⏸️';
      this.startAudio();
    } else {
      if (playBtn) playBtn.textContent = '▶️';
      this.stopAudio();
    }
  }

  startAudio() {
    if (!this.audioContext) {
      this.audioContext =
        new (window.AudioContext || window.webkitAudioContext)();
    }

    const freq = this.chakraFrequencies[this.currentChakra] || 440;

    if (this.currentOscillator) {
      try {
        this.currentOscillator.stop();
      } catch (e) {}
      this.currentOscillator.disconnect();
    }

    const oscillator = this.audioContext.createOscillator();
    const gainNode = this.audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(this.audioContext.destination);

    oscillator.frequency.value = freq;
    oscillator.type = 'sine';

    const volumeSlider = document.getElementById('volumeSlider');
    const volume = volumeSlider ? volumeSlider.value / 100 : 0.5;
    gainNode.gain.value = volume;

    oscillator.start();

    this.currentOscillator = oscillator;
    this.currentGain = gainNode;
  }

  stopAudio() {
    if (this.currentOscillator) {
      try {
        this.currentOscillator.stop();
      } catch (e) {}
      this.currentOscillator.disconnect();
      this.currentOscillator = null;
    }
    this.currentGain = null;
  }

  animate(now) {
    const dt = now - this.lastTime;
    this.lastTime = now;

    const ctx = this.ctx;
    const width = this.width;
    const height = this.height;

    ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height / 2;

    const R = 30;
    const baseScale = (Math.min(width, height) * 0.9) / (2 * R);
    const scale = baseScale;

    const elapsed = (now - this.startTime) % this.CYCLE_DURATION;
    const phase = elapsed / this.CYCLE_DURATION;

    let speedFactor = Math.sin(Math.PI * phase);
    speedFactor = this.MIN_SPEED_FACTOR + (1 - this.MIN_SPEED_FACTOR) * speedFactor;

    const angularSpeed = this.MAX_ANGULAR_SPEED * speedFactor;
    this.angle += angularSpeed * dt;

    const cosA = Math.cos(this.angle);
    const sinA = Math.sin(this.angle);

    const chakraOffset = this.chakraHueOffset[this.currentChakra] || 0;

    for (let p of this.particles) {
      p.t += p.speed * dt;
      if (p.t > Math.PI * 2) p.t -= Math.PI * 2;

      p.life += 0.0004 * dt;
      if (p.life > 1) {
        this.resetParticle(p);
      }

      const basePoint = this.heartPointDouble(p.t, scale, cx, cy, p.branch);

      const sprayedX = basePoint.x + p.offsetX * scale;
      const sprayedY = basePoint.y + p.offsetY * scale;

      const dx = sprayedX - cx;
      const dy = sprayedY - cy;
      const finalX = cx + dx * cosA - dy * sinA;
      const finalY = cy + dx * sinA + dy * cosA;

      const alpha = (1 - p.life) * 0.8;
      const radius = p.size;

      let hue, sat, light;

      if (p.branch === 0) {
        hue = 18 + chakraOffset + p.hueShift * 10;
        sat = 85 + p.hueShift * 10;
        light = 62 + p.hueShift * 8;
      } else {
        hue = 210 + chakraOffset * 0.3 + p.hueShift * 20;
        sat = 10 + p.hueShift * 25;
        light = 78 + p.hueShift * 10;
      }

      ctx.beginPath();
      ctx.fillStyle = `hsla(${hue}, ${sat}%, ${light}%, ${alpha})`;
      ctx.arc(finalX, finalY, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    requestAnimationFrame((nextNow) => this.animate(nextNow));
  }
}

let generator;
document.addEventListener('DOMContentLoaded', () => {
  generator = new EnlightenmentGenerator();
});
