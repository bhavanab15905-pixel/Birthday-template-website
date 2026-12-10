/**
 * ============================================================================
 * ENCHANTED FAIRY GARDEN BIRTHDAY SURPRISE (UNIVERSAL PERSONALIZED EDITION)
 * Interactive JavaScript Engine
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- STORAGE KEYS ---
  const STORAGE_KEYS = {
    recipient: 'fairyGarden_recipientName',
    sender: 'fairyGarden_senderName'
  };

  // --- STATE CONFIGURATION ---
  const state = {
    recipientName: '',
    senderName: '',
    currentScreen: 1,
    totalScreens: 6,
    isMusicPlaying: false,
    candlesExtinguished: 0,
    totalCandles: 3,
    unlockedReasons: new Set(),
    totalReasons: 6,
    screenTitles: [
      'Garden Gate',
      'Birthday Cake',
      'Floral Letter',
      'Garden Scrapbook',
      'Special Reasons',
      'Garden Celebration'
    ]
  };

  // --- AUDIO SYNTHESIZER (Web Audio API - Gentle Fairy Garden Celesta & Chimes) ---
  class AudioEngine {
    constructor() {
      this.ctx = null;
      this.melodyInterval = null;
      this.currentNoteIndex = 0;
      this.isPlaying = false;

      // Gentle dreamy celesta/music box notes (frequencies in Hz)
      // Arpeggiated melody inspired by birthday celebration chords
      this.melodyNotes = [
        { note: 261.63, dur: 0.4 }, // C4
        { note: 261.63, dur: 0.4 }, // C4
        { note: 293.66, dur: 0.8 }, // D4
        { note: 261.63, dur: 0.8 }, // C4
        { note: 349.23, dur: 0.8 }, // F4
        { note: 329.63, dur: 1.2 }, // E4

        { note: 261.63, dur: 0.4 }, // C4
        { note: 261.63, dur: 0.4 }, // C4
        { note: 293.66, dur: 0.8 }, // D4
        { note: 261.63, dur: 0.8 }, // C4
        { note: 392.00, dur: 0.8 }, // G4
        { note: 349.23, dur: 1.2 }, // F4

        { note: 261.63, dur: 0.4 }, // C4
        { note: 261.63, dur: 0.4 }, // C4
        { note: 523.25, dur: 0.8 }, // C5
        { note: 440.00, dur: 0.8 }, // A4
        { note: 349.23, dur: 0.8 }, // F4
        { note: 329.63, dur: 0.8 }, // E4
        { note: 293.66, dur: 1.0 }, // D4

        { note: 466.16, dur: 0.4 }, // Bb4
        { note: 466.16, dur: 0.4 }, // Bb4
        { note: 440.00, dur: 0.8 }, // A4
        { note: 349.23, dur: 0.8 }, // F4
        { note: 392.00, dur: 0.8 }, // G4
        { note: 349.23, dur: 1.5 }  // F4
      ];
    }

    init() {
      if (!this.ctx) {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        this.ctx = new AudioContextClass();
      }
      if (this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
    }

    // Play a single soft music box chime
    playTone(freq, duration = 0.6, type = 'sine', volume = 0.12) {
      if (!this.ctx) return;
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

        // Soft gentle bell-like envelope
        gain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(volume, this.ctx.currentTime + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(this.ctx.destination);

        osc.start();
        osc.stop(this.ctx.currentTime + duration);
      } catch (err) {
        // Suppress audio failure gracefully
      }
    }

    // Sparkle magical fairy chime sound
    playSparkleChime() {
      this.init();
      const sparkles = [587.33, 739.99, 880.00, 1174.66, 1479.98];
      sparkles.forEach((freq, idx) => {
        setTimeout(() => {
          this.playTone(freq, 0.4, 'triangle', 0.08);
        }, idx * 55);
      });
    }

    // Candle blow whoosh + gentle fairy pop
    playBlowCandleSound() {
      this.init();
      if (!this.ctx) return;
      try {
        const bufferSize = this.ctx.sampleRate * 0.3;
        const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        const noise = this.ctx.createBufferSource();
        noise.buffer = buffer;

        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(750, this.ctx.currentTime);
        filter.frequency.linearRampToValueAtTime(120, this.ctx.currentTime + 0.3);

        const gain = this.ctx.createGain();
        gain.gain.setValueAtTime(0.12, this.ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.3);

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(this.ctx.destination);

        noise.start();
        this.playTone(523.25, 0.3, 'sine', 0.04);
      } catch (e) { }
    }

    // Confetti & flower petals celebration pop
    playConfettiSound() {
      this.init();
      this.playTone(220, 0.15, 'triangle', 0.14);
      setTimeout(() => {
        const arpeggio = [659.25, 830.61, 987.77, 1318.51, 1661.22];
        arpeggio.forEach((f, i) => {
          setTimeout(() => this.playTone(f, 0.42, 'sine', 0.08), i * 50);
        });
      }, 70);
    }

    // Ambient loop player
    startMelody() {
      this.init();
      if (this.isPlaying) return;
      this.isPlaying = true;
      this.currentNoteIndex = 0;

      const scheduleNextNote = () => {
        if (!this.isPlaying) return;
        const currentItem = this.melodyNotes[this.currentNoteIndex];

        // Play celesta root + soft harmonic
        this.playTone(currentItem.note, currentItem.dur * 0.9, 'sine', 0.1);
        this.playTone(currentItem.note * 2, currentItem.dur * 0.7, 'triangle', 0.03);

        this.currentNoteIndex = (this.currentNoteIndex + 1) % this.melodyNotes.length;
        const delayMs = currentItem.dur * 750;
        this.melodyInterval = setTimeout(scheduleNextNote, delayMs);
      };

      scheduleNextNote();
    }

    stopMelody() {
      this.isPlaying = false;
      if (this.melodyInterval) {
        clearTimeout(this.melodyInterval);
        this.melodyInterval = null;
      }
    }
  }

  const audio = new AudioEngine();

  // --- BACKGROUND CANVAS: TWINKLING FIREFLIES & FALLING FLOWER PETALS ---
  const starsCanvas = document.getElementById('starsCanvas');
  const starsCtx = starsCanvas ? starsCanvas.getContext('2d') : null;
  let fireflies = [];
  let flowerPetals = [];

  function resizeStarsCanvas() {
    if (!starsCanvas) return;
    starsCanvas.width = window.innerWidth;
    starsCanvas.height = window.innerHeight;
    initGardenCanvas();
  }

  function initGardenCanvas() {
    fireflies = [];
    flowerPetals = [];

    // Glowing fireflies / fairy stars
    const fireflyCount = Math.min(Math.floor((window.innerWidth * window.innerHeight) / 8000), 120);
    const fireflyColors = ['#a7f3d0', '#6ee7b7', '#fbcfe8', '#fef3c7', '#d8b4fe'];

    for (let i = 0; i < fireflyCount; i++) {
      fireflies.push({
        x: Math.random() * starsCanvas.width,
        y: Math.random() * starsCanvas.height,
        radius: Math.random() * 1.8 + 0.6,
        alpha: Math.random() * 0.8 + 0.2,
        twinkleSpeed: (Math.random() * 0.015 + 0.005) * (Math.random() > 0.5 ? 1 : -1),
        color: fireflyColors[Math.floor(Math.random() * fireflyColors.length)],
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35
      });
    }

    // Drifting flower petals (cherry blossom, rose, mint leaves)
    const petalCount = Math.min(Math.floor(window.innerWidth / 35), 38);
    const petalPalettes = [
      'rgba(251, 207, 232, 0.75)', // Soft Rose Petal
      'rgba(244, 114, 182, 0.65)', // Bright Pink Petal
      'rgba(216, 180, 254, 0.7)',  // Lavender Petal
      'rgba(254, 243, 199, 0.7)',  // Cream Blossom
      'rgba(167, 243, 208, 0.65)'  // Mint Leaf Petal
    ];

    for (let i = 0; i < petalCount; i++) {
      flowerPetals.push({
        x: Math.random() * starsCanvas.width,
        y: Math.random() * starsCanvas.height,
        size: Math.random() * 9 + 6,
        speedY: Math.random() * 0.8 + 0.4,
        speedX: Math.random() * 0.5 + 0.2,
        swaySpeed: Math.random() * 0.02 + 0.01,
        swayAngle: Math.random() * Math.PI * 2,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 1.5,
        color: petalPalettes[Math.floor(Math.random() * petalPalettes.length)]
      });
    }
  }

  function renderGardenCanvas() {
    if (!starsCtx || !starsCanvas) return;
    starsCtx.clearRect(0, 0, starsCanvas.width, starsCanvas.height);

    // Render Fireflies
    fireflies.forEach(firefly => {
      firefly.alpha += firefly.twinkleSpeed;
      if (firefly.alpha > 0.95 || firefly.alpha < 0.15) {
        firefly.twinkleSpeed = -firefly.twinkleSpeed;
      }
      firefly.x += firefly.vx;
      firefly.y += firefly.vy;

      if (firefly.x < 0) firefly.x = starsCanvas.width;
      if (firefly.x > starsCanvas.width) firefly.x = 0;
      if (firefly.y < 0) firefly.y = starsCanvas.height;
      if (firefly.y > starsCanvas.height) firefly.y = 0;

      starsCtx.save();
      starsCtx.globalAlpha = firefly.alpha;
      starsCtx.fillStyle = firefly.color;
      starsCtx.shadowBlur = 8;
      starsCtx.shadowColor = firefly.color;
      starsCtx.beginPath();
      starsCtx.arc(firefly.x, firefly.y, firefly.radius, 0, Math.PI * 2);
      starsCtx.fill();
      starsCtx.restore();
    });

    // Render Drifting Flower Petals
    flowerPetals.forEach(petal => {
      petal.swayAngle += petal.swaySpeed;
      petal.y += petal.speedY;
      petal.x += Math.sin(petal.swayAngle) * 0.8 + petal.speedX;
      petal.rotation += petal.rotationSpeed;

      if (petal.y > starsCanvas.height + 20) {
        petal.y = -20;
        petal.x = Math.random() * starsCanvas.width;
      }
      if (petal.x > starsCanvas.width + 20) petal.x = -20;

      starsCtx.save();
      starsCtx.translate(petal.x, petal.y);
      starsCtx.rotate((petal.rotation * Math.PI) / 180);
      starsCtx.fillStyle = petal.color;
      starsCtx.shadowBlur = 4;
      starsCtx.shadowColor = petal.color;

      // Draw oval curved petal
      starsCtx.beginPath();
      starsCtx.ellipse(0, 0, petal.size, petal.size * 0.55, Math.PI / 4, 0, Math.PI * 2);
      starsCtx.fill();
      starsCtx.restore();
    });

    requestAnimationFrame(renderGardenCanvas);
  }

  window.addEventListener('resize', resizeStarsCanvas);
  resizeStarsCanvas();
  renderGardenCanvas();

  // --- CONFETTI & FLOWER PETAL CANNON ENGINE ---
  const confettiCanvas = document.getElementById('confettiCanvas');
  const confettiCtx = confettiCanvas ? confettiCanvas.getContext('2d') : null;
  let confettiParticles = [];
  let isConfettiLooping = false;

  function resizeConfettiCanvas() {
    if (!confettiCanvas) return;
    confettiCanvas.width = window.innerWidth;
    confettiCanvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeConfettiCanvas);
  resizeConfettiCanvas();

  const fairyConfettiPalette = [
    '#fbcfe8', // Pastel Pink
    '#f472b6', // Vibrant Rose
    '#a7f3d0', // Mint Green
    '#6ee7b7', // Glowing Emerald Mint
    '#d8b4fe', // Pastel Lavender
    '#fef3c7', // Cream Blossom Gold
    '#ffffff'  // Pure Dewdrop White
  ];

  function launchConfetti(count = 120, originX = window.innerWidth / 2, originY = window.innerHeight / 2) {
    if (!confettiCanvas) return;
    audio.playConfettiSound();

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 12 + 4;
      confettiParticles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - (Math.random() * 4 + 3),
        size: Math.random() * 9 + 5,
        color: fairyConfettiPalette[Math.floor(Math.random() * fairyConfettiPalette.length)],
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 12,
        wobble: Math.random() * 10,
        opacity: 1,
        shape: Math.random() > 0.4 ? 'petal' : (Math.random() > 0.5 ? 'star' : 'circle')
      });
    }

    if (!isConfettiLooping) {
      isConfettiLooping = true;
      requestAnimationFrame(updateConfetti);
    }
  }

  function updateConfetti() {
    if (!confettiCtx || !confettiCanvas) return;
    confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);

    for (let i = confettiParticles.length - 1; i >= 0; i--) {
      const p = confettiParticles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.26; // Gravity
      p.vx *= 0.98; // Air resistance
      p.rotation += p.rotationSpeed;
      p.opacity -= 0.007;

      if (p.opacity <= 0 || p.y > confettiCanvas.height + 20) {
        confettiParticles.splice(i, 1);
        continue;
      }

      confettiCtx.save();
      confettiCtx.globalAlpha = Math.max(0, p.opacity);
      confettiCtx.fillStyle = p.color;
      confettiCtx.translate(p.x, p.y);
      confettiCtx.rotate((p.rotation * Math.PI) / 180);

      if (p.shape === 'petal') {
        confettiCtx.beginPath();
        confettiCtx.ellipse(0, 0, p.size, p.size * 0.5, Math.PI / 4, 0, Math.PI * 2);
        confettiCtx.fill();
      } else if (p.shape === 'star') {
        drawStar(confettiCtx, 0, 0, 5, p.size, p.size / 2);
        confettiCtx.fill();
      } else {
        confettiCtx.beginPath();
        confettiCtx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        confettiCtx.fill();
      }
      confettiCtx.restore();
    }

    if (confettiParticles.length > 0) {
      requestAnimationFrame(updateConfetti);
    } else {
      isConfettiLooping = false;
      confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
    }
  }

  function drawStar(ctx, cx, cy, spikes, outerRadius, innerRadius) {
    let rot = (Math.PI / 2) * 3;
    let x = cx;
    let y = cy;
    let step = Math.PI / spikes;

    ctx.beginPath();
    ctx.moveTo(cx, cy - outerRadius);
    for (let i = 0; i < spikes; i++) {
      x = cx + Math.cos(rot) * outerRadius;
      y = cy + Math.sin(rot) * outerRadius;
      ctx.lineTo(x, y);
      rot += step;

      x = cx + Math.cos(rot) * innerRadius;
      y = cy + Math.sin(rot) * innerRadius;
      ctx.lineTo(x, y);
      rot += step;
    }
    ctx.lineTo(cx, cy - outerRadius);
    ctx.closePath();
  }

  // --- FLOATING HEARTS & BOTANICAL PARTICLES GENERATOR ---
  function spawnFloatingHeart(x, y, customEmoji = null) {
    const heart = document.createElement('div');
    heart.className = 'floating-heart-particle';
    const emojis = ['🌸', '🌷', '🌿', '💖', '✨', '🦋', '🌺', '🍓', '🏮'];
    heart.textContent = customEmoji || emojis[Math.floor(Math.random() * emojis.length)];

    const posX = x !== undefined ? x : Math.random() * (window.innerWidth - 60) + 30;
    const posY = y !== undefined ? y : window.innerHeight - 80;

    heart.style.left = `${posX}px`;
    heart.style.top = `${posY}px`;
    heart.style.fontSize = `${Math.random() * 1.4 + 1.2}rem`;

    document.body.appendChild(heart);

    setTimeout(() => {
      heart.remove();
    }, 2800);
  }

  function burstManyHearts(count = 25) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        spawnFloatingHeart();
      }, i * 70);
    }
  }

  // --- SCREEN NAVIGATION CONTROLLER ---
  const screens = document.querySelectorAll('.screen-panel');
  const stepDots = document.querySelectorAll('.step-dot');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const screenCounterText = document.getElementById('screenCounterText');
  const screenNameText = document.getElementById('screenNameText');

  function goToScreen(targetIndex) {
    if (targetIndex < 1 || targetIndex > state.totalScreens) return;
    if (targetIndex === state.currentScreen) return;

    audio.playSparkleChime();

    // Remove active class from current screen
    screens.forEach(s => s.classList.remove('active'));

    // Activate new screen
    state.currentScreen = targetIndex;
    const targetScreen = document.getElementById(`screen-${targetIndex}`);
    if (targetScreen) {
      targetScreen.classList.add('active');
    }

    // Scroll to top of presentation smoothly
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Update bottom navigation & step indicator
    updateNavControls();

    // Trigger screen-specific celebratory actions
    handleScreenEnter(targetIndex);
  }

  function updateNavControls() {
    // Stepper dots
    stepDots.forEach(dot => {
      const step = parseInt(dot.getAttribute('data-step'), 10);
      dot.classList.remove('active', 'completed');
      if (step === state.currentScreen) {
        dot.classList.add('active');
        dot.setAttribute('aria-selected', 'true');
      } else if (step < state.currentScreen) {
        dot.classList.add('completed');
        dot.setAttribute('aria-selected', 'false');
      } else {
        dot.setAttribute('aria-selected', 'false');
      }
    });

    // Prev / Next button state
    if (prevBtn) {
      prevBtn.disabled = state.currentScreen === 1;
    }

    if (nextBtn) {
      if (state.currentScreen === state.totalScreens) {
        nextBtn.innerHTML = '<span class="nav-btn-text">Celebrate Again 🌸</span>';
      } else {
        nextBtn.innerHTML = '<span class="nav-btn-text">Next Surprise</span><span class="nav-arrow">→</span>';
      }
    }

    // Screen text indicator
    if (screenCounterText) {
      screenCounterText.textContent = `Screen ${state.currentScreen} of ${state.totalScreens}`;
    }
    if (screenNameText) {
      screenNameText.textContent = state.screenTitles[state.currentScreen - 1];
    }
  }

  function handleScreenEnter(screenIndex) {
    if (screenIndex === 6) {
      // Automatic finale garden petals & confetti cascade
      setTimeout(() => {
        launchConfetti(100, window.innerWidth * 0.3, window.innerHeight * 0.4);
        launchConfetti(100, window.innerWidth * 0.7, window.innerHeight * 0.4);
      }, 300);
      burstManyHearts(16);
    }
  }

  // Next / Prev Button Listeners
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      if (state.currentScreen === state.totalScreens) {
        goToScreen(1);
      } else {
        goToScreen(state.currentScreen + 1);
      }
    });
  }

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      goToScreen(state.currentScreen - 1);
    });
  }

  // Stepper Dot click listeners
  stepDots.forEach(dot => {
    dot.addEventListener('click', () => {
      const target = parseInt(dot.getAttribute('data-step'), 10);
      goToScreen(target);
    });
  });

  // Keyboard navigation (Left / Right arrow keys)
  window.addEventListener('keydown', (e) => {
    if (document.body.classList.contains('setup-active')) return;
    if (document.getElementById('lightboxModal')?.classList.contains('active')) return;
    if (e.key === 'ArrowRight') {
      if (state.currentScreen < state.totalScreens) goToScreen(state.currentScreen + 1);
    } else if (e.key === 'ArrowLeft') {
      if (state.currentScreen > 1) goToScreen(state.currentScreen - 1);
    }
  });

  // --- AUDIO & MUSIC TOGGLE CONTROLLER ---
  const musicToggleBtn = document.getElementById('musicToggleBtn');
  const musicIcon = document.getElementById('musicIcon');
  const musicStatus = musicToggleBtn ? musicToggleBtn.querySelector('.music-status') : null;

  function toggleMusic() {
    if (state.isMusicPlaying) {
      audio.stopMelody();
      state.isMusicPlaying = false;
      if (musicToggleBtn) musicToggleBtn.classList.remove('active');
      if (musicStatus) musicStatus.textContent = 'Off';
      if (musicIcon) musicIcon.textContent = '🔇';
    } else {
      audio.startMelody();
      state.isMusicPlaying = true;
      if (musicToggleBtn) musicToggleBtn.classList.add('active');
      if (musicStatus) musicStatus.textContent = 'On';
      if (musicIcon) musicIcon.textContent = '🎵';
      burstManyHearts(6);
    }
  }

  if (musicToggleBtn) {
    musicToggleBtn.addEventListener('click', toggleMusic);
  }

  // Start audio gracefully on first user click
  const handleFirstInteraction = () => {
    audio.init();
    window.removeEventListener('click', handleFirstInteraction);
    window.removeEventListener('touchstart', handleFirstInteraction);
  };
  window.addEventListener('click', handleFirstInteraction, { once: true });
  window.addEventListener('touchstart', handleFirstInteraction, { once: true });

  // --- SCREEN 1: WELCOME SCREEN (ENCHANTED GARDEN GATE) ---
  const openSurpriseBtn = document.getElementById('openSurpriseBtn');
  const introGiftBox = document.getElementById('introGiftBox');

  if (openSurpriseBtn) {
    openSurpriseBtn.addEventListener('click', (e) => {
      launchConfetti(75, e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
      setTimeout(() => {
        goToScreen(2);
      }, 350);
    });
  }

  if (introGiftBox) {
    introGiftBox.addEventListener('click', (e) => {
      audio.playSparkleChime();
      const rect = introGiftBox.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      launchConfetti(50, centerX, centerY);
      for (let i = 0; i < 8; i++) {
        spawnFloatingHeart(centerX + (Math.random() - 0.5) * 60, centerY);
      }
    });
  }

  // --- SCREEN 2: BIRTHDAY CAKE & CANDLE INTERACTIONS ---
  const candles = document.querySelectorAll('.candle');
  const blowCandlesBtn = document.getElementById('blowCandlesBtn');
  const relightCandlesBtn = document.getElementById('relightCandlesBtn');
  const wishRevealBox = document.getElementById('wishRevealBox');

  function extinguishCandle(candleEl) {
    if (!candleEl.classList.contains('blown-out')) {
      candleEl.classList.add('blown-out');
      state.candlesExtinguished++;
      audio.playBlowCandleSound();

      const rect = candleEl.getBoundingClientRect();
      for (let i = 0; i < 3; i++) {
        spawnFloatingHeart(rect.left + rect.width / 2, rect.top, '🌸');
      }

      checkAllCandlesBlown();
    }
  }

  function checkAllCandlesBlown() {
    if (state.candlesExtinguished >= state.totalCandles) {
      if (wishRevealBox) {
        wishRevealBox.style.display = 'block';
      }
      if (blowCandlesBtn) blowCandlesBtn.style.display = 'none';
      if (relightCandlesBtn) relightCandlesBtn.style.display = 'inline-flex';

      setTimeout(() => {
        launchConfetti(90, window.innerWidth / 2, window.innerHeight * 0.45);
        burstManyHearts(12);
      }, 250);
    }
  }

  candles.forEach(candle => {
    candle.addEventListener('click', () => extinguishCandle(candle));
  });

  if (blowCandlesBtn) {
    blowCandlesBtn.addEventListener('click', () => {
      candles.forEach((candle, idx) => {
        setTimeout(() => {
          extinguishCandle(candle);
        }, idx * 180);
      });
    });
  }

  if (relightCandlesBtn) {
    relightCandlesBtn.addEventListener('click', () => {
      candles.forEach(candle => candle.classList.remove('blown-out'));
      state.candlesExtinguished = 0;
      if (wishRevealBox) wishRevealBox.style.display = 'none';
      if (blowCandlesBtn) blowCandlesBtn.style.display = 'inline-flex';
      if (relightCandlesBtn) relightCandlesBtn.style.display = 'none';
      audio.playSparkleChime();
    });
  }

  // --- SCREEN 3: FLORAL ENVELOPE & FRIENDSHIP LETTER ---
  const waxSeal = document.getElementById('waxSeal');
  const envelopeElement = document.getElementById('envelopeElement');
  const unfoldedLetter = document.getElementById('unfoldedLetter');
  const toggleLetterFoldBtn = document.getElementById('toggleLetterFoldBtn');
  const sendLetterHeartBtn = document.getElementById('sendLetterHeartBtn');

  function openLetter(e) {
    if (e) e.stopPropagation();
    audio.playSparkleChime();
    if (envelopeElement) envelopeElement.style.display = 'none';
    if (unfoldedLetter) unfoldedLetter.style.display = 'block';
    burstManyHearts(14);
  }

  function foldLetter(e) {
    if (e) e.stopPropagation();
    audio.playSparkleChime();
    if (unfoldedLetter) unfoldedLetter.style.display = 'none';
    if (envelopeElement) envelopeElement.style.display = 'flex';
  }

  if (waxSeal) {
    waxSeal.addEventListener('click', openLetter);
  }
  if (envelopeElement) {
    envelopeElement.addEventListener('click', (e) => {
      if (e.target.closest('#waxSeal')) return;
      openLetter(e);
    });
  }
  if (toggleLetterFoldBtn) toggleLetterFoldBtn.addEventListener('click', foldLetter);

  if (sendLetterHeartBtn) {
    sendLetterHeartBtn.addEventListener('click', (e) => {
      audio.playSparkleChime();
      launchConfetti(45, e.clientX || window.innerWidth / 2, e.clientY || window.innerHeight / 2);
      burstManyHearts(18);
    });
  }

  // --- SCREEN 4: POLAROID GALLERY & CUSTOM FILE UPLOADER (GARDEN SCRAPBOOK) ---
  const polaroidWrappers = document.querySelectorAll('.polaroid-card-wrapper');
  const photoUploadInput = document.getElementById('photoUploadInput');
  const lightboxModal = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');

  polaroidWrappers.forEach(cardWrapper => {
    cardWrapper.addEventListener('click', (e) => {
      // If clicking zoom icon or photo, open in lightbox
      if (e.target.closest('.expand-indicator') || e.target.closest('.polaroid-img')) {
        const img = cardWrapper.querySelector('.polaroid-img');
        const caption = cardWrapper.querySelector('.caption-text');
        if (img && lightboxModal && lightboxImg) {
          lightboxImg.src = img.src;
          const fallbackCaption = state.recipientName ? `${state.recipientName} 🌸` : 'Happy Birthday 🌸';
          lightboxCaption.textContent = caption ? caption.textContent : fallbackCaption;
          lightboxModal.classList.add('active');
          audio.playSparkleChime();
          return;
        }
      }

      // Otherwise flip card to reveal back note
      cardWrapper.classList.toggle('flipped');
      audio.playSparkleChime();
    });
  });

  // Lightbox Close Handlers
  function closeLightbox() {
    if (lightboxModal) lightboxModal.classList.remove('active');
  }
  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (lightboxBackdrop) lightboxBackdrop.addEventListener('click', closeLightbox);
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeLightbox();
  });

  // Custom File Upload feature for real photos
  if (photoUploadInput) {
    photoUploadInput.addEventListener('change', (e) => {
      const files = Array.from(e.target.files);
      if (files.length === 0) return;

      const polaroidImages = document.querySelectorAll('.polaroid-img');
      files.forEach((file, index) => {
        if (index < polaroidImages.length) {
          const reader = new FileReader();
          reader.onload = (event) => {
            polaroidImages[index].src = event.target.result;
          };
          reader.readAsDataURL(file);
        }
      });

      audio.playSparkleChime();
      launchConfetti(50, window.innerWidth / 2, window.innerHeight / 2);
    });
  }

  // --- SCREEN 5: FLORAL REASONS WHY SHE IS SPECIAL ---
  const reasonCards = document.querySelectorAll('.reason-card');
  const reasonsProgressBar = document.getElementById('reasonsProgressBar');
  const reasonsCount = document.getElementById('reasonsCount');
  const allReasonsUnlockedBanner = document.getElementById('allReasonsUnlockedBanner');

  function updateReasonsProgress() {
    const count = state.unlockedReasons.size;
    const percentage = (count / state.totalReasons) * 100;

    if (reasonsProgressBar) {
      reasonsProgressBar.style.width = `${percentage}%`;
    }
    if (reasonsCount) {
      reasonsCount.textContent = `${count} / ${state.totalReasons} Unlocked`;
    }

    if (count === state.totalReasons) {
      if (allReasonsUnlockedBanner) {
        allReasonsUnlockedBanner.style.display = 'flex';
      }
      setTimeout(() => {
        launchConfetti(120, window.innerWidth / 2, window.innerHeight * 0.5);
        burstManyHearts(18);
      }, 300);
    }
  }

  reasonCards.forEach(card => {
    card.addEventListener('click', () => {
      const reasonId = card.getAttribute('data-reason-id');
      if (!card.classList.contains('unlocked')) {
        card.classList.add('unlocked');
        state.unlockedReasons.add(reasonId);

        const badge = card.querySelector('.status-badge');
        if (badge) badge.textContent = 'Blossomed 🌸';

        audio.playSparkleChime();
        spawnFloatingHeart(undefined, undefined, '🌸');
        updateReasonsProgress();
      }
    });
  });

  // --- SCREEN 6: FINAL CELEBRATION & GARDEN FORTUNE BLESSINGS ---
  const fireConfettiBtn = document.getElementById('fireConfettiBtn');
  const sendInfiniteHeartsBtn = document.getElementById('sendInfiniteHeartsBtn');
  const replayJourneyBtn = document.getElementById('replayJourneyBtn');
  const drawFortuneBtn = document.getElementById('drawFortuneBtn');
  const fortuneText = document.getElementById('fortuneText');

  function getGardenFortunes() {
    const recipient = state.recipientName || 'Friend';
    const sender = state.senderName || 'Your Friend';
    return [
      `🌸 'A year where every seed of hard work you sowed blossoms into beautiful triumph, ${recipient}!'`,
      `🌿 'May your path be lined with peace, flourishing health, and sweet laughter under sunny skies.'`,
      `🦋 'Expect enchanting breakthroughs and spontaneous adventures over the next 12 months, ${recipient}.'`,
      `🌷 'May your heart always remain as kind, pure, and resilient as the rarest garden flower.'`,
      `✨ 'The universe is sprinkling fairy dust over all your deepest dreams and hopes this year.'`,
      `🥂 'Here is to a calendar filled with joyful gatherings, warm smiles, and memories from ${sender} & loved ones!'`,
      `👑 'Never forget: In a world full of ordinary blossoms, you are a radiant, one-of-a-kind treasure, ${recipient}!'`
    ];
  }

  let lastFortuneIndex = -1;

  function drawNewFortune(silent = false) {
    if (!fortuneText) return;
    if (!silent) {
      audio.playSparkleChime();
      spawnFloatingHeart(undefined, undefined, '🔮');
    }

    const gardenFortunes = getGardenFortunes();
    let newIndex;
    do {
      newIndex = Math.floor(Math.random() * gardenFortunes.length);
    } while (newIndex === lastFortuneIndex && gardenFortunes.length > 1);

    lastFortuneIndex = newIndex;

    fortuneText.style.opacity = '0';
    setTimeout(() => {
      fortuneText.textContent = gardenFortunes[newIndex];
      fortuneText.style.opacity = '1';
    }, silent ? 0 : 200);
  }

  if (drawFortuneBtn) {
    drawFortuneBtn.addEventListener('click', () => drawNewFortune(false));
  }

  if (fireConfettiBtn) {
    fireConfettiBtn.addEventListener('click', () => {
      launchConfetti(100, window.innerWidth * 0.25, window.innerHeight * 0.6);
      launchConfetti(100, window.innerWidth * 0.75, window.innerHeight * 0.6);
      setTimeout(() => {
        launchConfetti(120, window.innerWidth * 0.5, window.innerHeight * 0.3);
      }, 250);
    });
  }

  if (sendInfiniteHeartsBtn) {
    sendInfiniteHeartsBtn.addEventListener('click', () => {
      burstManyHearts(32);
      audio.playSparkleChime();
    });
  }

  if (replayJourneyBtn) {
    replayJourneyBtn.addEventListener('click', () => {
      goToScreen(1);
    });
  }

  // --- FAIRY DUST CURSOR TRAIL EFFECT ---
  let lastSparkleTime = 0;
  window.addEventListener('mousemove', (e) => {
    const now = Date.now();
    if (now - lastSparkleTime > 85) {
      lastSparkleTime = now;
      if (Math.random() > 0.45) {
        const sparkle = document.createElement('div');
        sparkle.className = 'floating-heart-particle';
        const fairyTrail = ['🌸', '✨', '🌿', '🌷'];
        sparkle.textContent = fairyTrail[Math.floor(Math.random() * fairyTrail.length)];
        sparkle.style.left = `${e.clientX - 10}px`;
        sparkle.style.top = `${e.clientY - 10}px`;
        sparkle.style.fontSize = '0.92rem';
        sparkle.style.opacity = '0.8';
        document.body.appendChild(sparkle);
        setTimeout(() => sparkle.remove(), 1200);
      }
    }
  });

  // --- UNIVERSAL PERSONALIZATION ENGINE (NAME ENTRY + SESSION STORAGE) ---
  const personalizeForm = document.getElementById('personalizeForm');
  const recipientNameInput = document.getElementById('recipientNameInput');
  const senderNameInput = document.getElementById('senderNameInput');
  const recipientError = document.getElementById('recipientError');
  const senderError = document.getElementById('senderError');
  const editNamesBtn = document.getElementById('editNamesBtn');
  const resumeSessionContainer = document.getElementById('resumeSessionContainer');
  const resumeSessionBtn = document.getElementById('resumeSessionBtn');
  const resumeSessionText = document.getElementById('resumeSessionText');

  function formatPossessive(name) {
    return /s$/i.test(name) ? `${name}'` : `${name}'s`;
  }

  function applyPersonalization(recipient, sender) {
    const cleanRecipient = recipient.trim();
    const cleanSender = sender.trim();

    state.recipientName = cleanRecipient;
    state.senderName = cleanSender;

    // Save in sessionStorage for reuse during session
    try {
      sessionStorage.setItem(STORAGE_KEYS.recipient, cleanRecipient);
      sessionStorage.setItem(STORAGE_KEYS.sender, cleanSender);
    } catch (err) {
      // Ignore storage quota errors in restricted environments
    }

    // Update page title safely
    document.title = `Happy Birthday ${cleanRecipient}! 🌸 | Enchanted Fairy Garden`;

    // Replace all recipient name placeholders
    document.querySelectorAll('.recipient-name').forEach(el => {
      el.textContent = cleanRecipient;
    });

    // Replace all possessive recipient placeholders (e.g. "Maya's")
    const possessiveName = formatPossessive(cleanRecipient);
    document.querySelectorAll('.recipient-possessive').forEach(el => {
      el.textContent = possessiveName;
    });

    // Replace all sender name placeholders
    document.querySelectorAll('.sender-name').forEach(el => {
      el.textContent = cleanSender;
    });

    // Refresh personalized fortune text
    drawNewFortune(true);
  }

  function showInputError(inputEl, errorEl, message) {
    if (errorEl) errorEl.textContent = message;
    if (inputEl) {
      inputEl.classList.remove('is-invalid');
      // Force reflow so shake animation replays on repeated invalid submits
      void inputEl.offsetWidth;
      inputEl.classList.add('is-invalid');
      inputEl.setAttribute('aria-invalid', 'true');
    }
  }

  function clearInputError(inputEl, errorEl) {
    if (errorEl) errorEl.textContent = '';
    if (inputEl) {
      inputEl.classList.remove('is-invalid');
      inputEl.removeAttribute('aria-invalid');
    }
  }

  function resetExperienceState() {
    // Reset Screen 2 candles
    candles.forEach(candle => candle.classList.remove('blown-out'));
    state.candlesExtinguished = 0;
    if (wishRevealBox) wishRevealBox.style.display = 'none';
    if (blowCandlesBtn) blowCandlesBtn.style.display = 'inline-flex';
    if (relightCandlesBtn) relightCandlesBtn.style.display = 'none';

    // Reset Screen 3 envelope state
    if (unfoldedLetter) unfoldedLetter.style.display = 'none';
    if (envelopeElement) envelopeElement.style.display = 'flex';

    // Reset Screen 4 flipped Polaroids
    polaroidWrappers.forEach(wrapper => wrapper.classList.remove('flipped'));

    // Reset Screen 5 unlocked reason cards
    state.unlockedReasons.clear();
    reasonCards.forEach(card => {
      card.classList.remove('unlocked');
      const badge = card.querySelector('.status-badge');
      if (badge) badge.textContent = 'Locked 🔒';
    });
    if (allReasonsUnlockedBanner) allReasonsUnlockedBanner.style.display = 'none';
    updateReasonsProgress();
  }

  function launchPersonalizedExperience(recipient, sender) {
    const namesChanged =
      recipient.trim() !== state.recipientName || sender.trim() !== state.senderName;
    if (namesChanged) {
      resetExperienceState();
    }

    applyPersonalization(recipient, sender);

    // Ensure celebration starts on Screen 1
    screens.forEach(s => s.classList.remove('active'));
    state.currentScreen = 1;
    const screenOne = document.getElementById('screen-1');
    if (screenOne) screenOne.classList.add('active');
    updateNavControls();

    // Exit setup mode and reveal the 6-screen Fairy Garden experience
    document.body.classList.remove('setup-active');
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // Celebratory entrance effects
    audio.playSparkleChime();
    launchConfetti(90, window.innerWidth / 2, window.innerHeight * 0.45);
    burstManyHearts(12);
  }

  if (recipientNameInput) {
    recipientNameInput.addEventListener('input', () => {
      if (recipientNameInput.value.trim().length > 0) {
        clearInputError(recipientNameInput, recipientError);
      }
    });
  }

  if (senderNameInput) {
    senderNameInput.addEventListener('input', () => {
      if (senderNameInput.value.trim().length > 0) {
        clearInputError(senderNameInput, senderError);
      }
    });
  }

  if (personalizeForm) {
    personalizeForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const recipientVal = recipientNameInput ? recipientNameInput.value.trim() : '';
      const senderVal = senderNameInput ? senderNameInput.value.trim() : '';

      let isValid = true;
      let firstInvalidEl = null;

      if (!recipientVal) {
        showInputError(
          recipientNameInput,
          recipientError,
          "🌸 Please enter the birthday person's name to continue."
        );
        isValid = false;
        firstInvalidEl = recipientNameInput;
      } else {
        clearInputError(recipientNameInput, recipientError);
      }

      if (!senderVal) {
        showInputError(
          senderNameInput,
          senderError,
          '🌿 Please enter your name so they know who sent this surprise.'
        );
        isValid = false;
        if (!firstInvalidEl) firstInvalidEl = senderNameInput;
      } else {
        clearInputError(senderNameInput, senderError);
      }

      if (!isValid) {
        if (firstInvalidEl) firstInvalidEl.focus();
        return;
      }

      launchPersonalizedExperience(recipientVal, senderVal);
    });
  }

  // Check sessionStorage for previously saved names in this tab
  try {
    const savedRecipient = sessionStorage.getItem(STORAGE_KEYS.recipient);
    const savedSender = sessionStorage.getItem(STORAGE_KEYS.sender);
    if (savedRecipient && savedSender && resumeSessionContainer && resumeSessionText) {
      resumeSessionText.textContent = `✨ Continue surprise for ${savedRecipient} (from ${savedSender})`;
      resumeSessionContainer.style.display = 'flex';
    }
  } catch (err) {
    // Session storage unavailable
  }

  if (resumeSessionBtn) {
    resumeSessionBtn.addEventListener('click', () => {
      try {
        const currentSavedRecipient = sessionStorage.getItem(STORAGE_KEYS.recipient) || state.recipientName;
        const currentSavedSender = sessionStorage.getItem(STORAGE_KEYS.sender) || state.senderName;
        if (currentSavedRecipient && currentSavedSender) {
          launchPersonalizedExperience(currentSavedRecipient, currentSavedSender);
        }
      } catch (err) {
        if (state.recipientName && state.senderName) {
          launchPersonalizedExperience(state.recipientName, state.senderName);
        }
      }
    });
  }

  // Allow switching back to Personalize screen anytime from top navigation
  if (editNamesBtn) {
    editNamesBtn.addEventListener('click', () => {
      if (recipientNameInput && state.recipientName) recipientNameInput.value = state.recipientName;
      if (senderNameInput && state.senderName) senderNameInput.value = state.senderName;
      clearInputError(recipientNameInput, recipientError);
      clearInputError(senderNameInput, senderError);

      // Update resume pill if storage has names
      if (state.recipientName && state.senderName && resumeSessionContainer && resumeSessionText) {
        resumeSessionText.textContent = `✨ Continue surprise for ${state.recipientName} (from ${state.senderName})`;
        resumeSessionContainer.style.display = 'flex';
      }

      document.body.classList.add('setup-active');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      audio.playSparkleChime();
    });
  }

  // Initial silent draw of a fairy garden fortune
  drawNewFortune(true);
});
