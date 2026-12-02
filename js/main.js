(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const welcomeScreen = document.getElementById('welcomeScreen');
  const mainSite = document.getElementById('mainSite');
  const openGiftBtn = document.getElementById('openGiftBtn');
  const musicToggle = document.getElementById('musicToggle');
  const musicStatus = document.getElementById('musicStatus');
  const fireworkStage = document.getElementById('fireworkStage');
  const skipFireworksBtn = document.getElementById('skipFireworksBtn');
  const replayStageBtn = document.getElementById('replayStageBtn');
  const stageControls = [skipFireworksBtn, replayStageBtn, musicToggle];
  let stageTimer = null;
  const SONG_ID = 'S7KA4tQ483o';
  let musicPlayer = null;
  let musicReady = false;
  let musicWanted = false;
  let musicPlaying = false;
  let musicFailed = false;
  let musicWatchdog = null;

  let giftOpened = false;
  let celebrationTimers = [];

  const snow = document.getElementById('snow');
  const flakes = document.createDocumentFragment();
  const flakeCount = window.innerWidth < 700 ? 76 : 140;
  for (let i = 0; i < flakeCount; i++) {
    const flake = document.createElement('span');
    const crystal = i % 7 === 0;
    const near = i % 4 === 0;
    const duration = near ? 7 + Math.random() * 7 : 13 + Math.random() * 11;
    const size = near ? 5 + Math.random() * 5 : 2 + Math.random() * 3;
    flake.className = 'snowflake';
    if (crystal) {
      flake.classList.add('crystal');
      flake.textContent = '❄';
      flake.style.setProperty('--turn', `${Math.random() * 130 - 65}deg`);
    }
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.setProperty('--resting-top', `${Math.random() * 99}%`);
    flake.style.setProperty('--drift', `${Math.random() * 190 - 70}px`);
    flake.style.setProperty('--size', `${crystal ? 12 + Math.random() * 9 : size}px`);
    flake.style.setProperty('--blur', near && !crystal ? '1.1px' : '0px');
    flake.style.opacity = 0.23 + Math.random() * (crystal ? 0.46 : 0.65);
    flake.style.setProperty('--duration', `${duration}s`);
    flake.style.setProperty('--delay', `-${Math.random() * duration}s`);
    flakes.appendChild(flake);
  }
  snow.appendChild(flakes);
  // Fireworks
  const canvas = document.getElementById('fireworks');
  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let particles = [];
  let rockets = [];
  let animationFrame = null;
  let lastFrame = 0;

  function resizeCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  const colors = ['#e9c991', '#fff2d6', '#ffffff', '#a9c9ff', '#c795ff', '#8ca5d5'];

  function burst(x, y, count = 70) {

    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.8 + Math.random() * 5.5;
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 65 + Math.random() * 35,
        radius: 1.2 + Math.random() * 1.8,
        trail: [],
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }
  }

  function launchRocket(x, y) {

    rockets.push({ x: width * (.15 + Math.random() * .7), y: height + 12,
      targetX: x, targetY: y, trail: [], color: colors[Math.floor(Math.random() * colors.length)] });
    if (animationFrame === null) {
      lastFrame = performance.now();
      animationFrame = requestAnimationFrame(runFireworks);
    }
  }

  function drawTrail(points, color, alpha, lineWidth) {
    if (points.length < 2) return;
    ctx.strokeStyle = color;
    ctx.lineWidth = lineWidth;
    ctx.lineCap = 'round';
    for (let j = 1; j < points.length; j++) {
      ctx.globalAlpha = alpha * j / points.length;
      ctx.beginPath();
      ctx.moveTo(points[j - 1].x, points[j - 1].y);
      ctx.lineTo(points[j].x, points[j].y);
      ctx.stroke();
    }
  }

  function runFireworks(now) {
    const step = Math.min((now - lastFrame) / 16.667, 2);
    lastFrame = now;
    ctx.clearRect(0, 0, width, height);

    for (let i = rockets.length - 1; i >= 0; i--) {
      const rocket = rockets[i];
      rocket.trail.push({ x: rocket.x, y: rocket.y });
      if (rocket.trail.length > 18) rocket.trail.shift();
      rocket.x += (rocket.targetX - rocket.x) * .045 * step;
      rocket.y -= Math.max(5, (rocket.y - rocket.targetY) * .065) * step;
      drawTrail(rocket.trail, rocket.color, 1, 2.5);
      ctx.globalAlpha = 1;
      ctx.fillStyle = '#fff5d6';
      ctx.beginPath();
      ctx.arc(rocket.x, rocket.y, 3, 0, Math.PI * 2);
      ctx.fill();
      if (rocket.y <= rocket.targetY) {
        burst(rocket.x, rocket.targetY, reducedMotion ? 50 : width < 700 ? 80 : 120);
        rockets.splice(i, 1);
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.trail.push({ x: p.x, y: p.y });
      if (p.trail.length > 7) p.trail.shift();
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.vy += 0.035 * step;
      p.vx *= Math.pow(0.992, step);
      p.life -= step;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      const alpha = Math.min(1, p.life / 40);
      drawTrail(p.trail, p.color, alpha * .65, p.radius);
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.fillStyle = p.color;
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    animationFrame = particles.length || rockets.length ? requestAnimationFrame(runFireworks) : null;
  }

  function stopCelebration() {
    celebrationTimers.forEach(clearTimeout);
    celebrationTimers = [];
    particles = [];
    rockets = [];
    if (animationFrame !== null) cancelAnimationFrame(animationFrame);
    animationFrame = null;
    ctx.clearRect(0, 0, width, height);
  }

  function celebrate(duration = reducedMotion ? 4500 : 7000) {
    stopCelebration();
    const interval = reducedMotion ? 780 : 440;
    const launch = (i) => {
      const x = i % 2 === 0 ? .12 + Math.random() * .13 : .75 + Math.random() * .13;
      launchRocket(width * x, height * (.12 + Math.random() * .22));
    };
    launch(0);
    for (let i = 1; i * interval < duration - 2300; i++) {
      celebrationTimers.push(setTimeout(() => launch(i), i * interval));
    }
    celebrationTimers.push(setTimeout(stopCelebration, duration));
  }

  function syncMusicButton() {
    musicToggle.textContent = musicPlaying ? '🔇 Tắt nhạc nền' : musicWanted && !musicFailed ? '⏳ Đang bật nhạc…' : '🎵 Bật nhạc nền';
    musicToggle.setAttribute('aria-pressed', String(musicPlaying));
    musicToggle.setAttribute('aria-label', musicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền: HIEUTHUHAI - SINH NHẬT');
  }

  function musicUnavailable(message) {
    clearTimeout(musicWatchdog);
    musicFailed = true;
    musicWanted = false;
    musicPlaying = false;
    musicStatus.textContent = message;
    syncMusicButton();
  }

  function playMusic() {
    musicWanted = true;
    musicFailed = false;
    musicStatus.textContent = '';
    if (musicReady) {
      musicPlayer.unMute();
      musicPlayer.playVideo();
    }
    clearTimeout(musicWatchdog);
    musicWatchdog = setTimeout(() => {
      if (musicWanted && !musicPlaying) {
        musicUnavailable('Chưa phát được nhạc. Chạm Bật nhạc nền để thử lại; hãy kiểm tra kết nối YouTube.');
      }
    }, 15000);
    syncMusicButton();
  }

  musicToggle.addEventListener('click', () => {
    if (musicWanted || musicPlaying) {
      musicWanted = false;
      musicPlaying = false;
      clearTimeout(musicWatchdog);
      if (musicReady) musicPlayer.pauseVideo();
      musicStatus.textContent = '';
      syncMusicButton();
    } else {
      if (!musicPlayer && window.YT?.Player) window.onYouTubeIframeAPIReady();
      playMusic();
    }
  });

  window.onYouTubeIframeAPIReady = () => {
    if (musicPlayer) return;
    musicPlayer = new window.YT.Player('backgroundMusic', {
      width: 200,
      height: 200,
      videoId: SONG_ID,
      playerVars: {
        playsinline: 1, controls: 0, loop: 1, playlist: SONG_ID, rel: 0,
        ...(window.location.protocol !== 'file:' ? { origin: window.location.origin } : {})
      },
      events: {
        onReady: (event) => {
          musicReady = true;
          event.target.setVolume(55);
          event.target.getIframe().setAttribute('tabindex', '-1');
          event.target.getIframe().setAttribute('title', 'HIEUTHUHAI - SINH NHẬT (prod. by Wonderlust)');
          if (musicWanted) playMusic();
        },
        onStateChange: (event) => {
          if (event.data === 1 && !musicWanted) {
            musicPlayer.pauseVideo();
            return;
          }
          musicPlaying = event.data === 1;
          if (musicPlaying) {
            musicFailed = false;
            musicStatus.textContent = '';
            clearTimeout(musicWatchdog);
          }
          if (event.data === 0 && musicWanted) musicPlayer.playVideo();
          syncMusicButton();
        },
        onAutoplayBlocked: () => musicUnavailable('Chạm Bật nhạc nền để nghe HIEUTHUHAI – SINH NHẬT nhé.'),
        onError: () => musicUnavailable(window.location.protocol === 'file:'
          ? 'Hãy mở trang bằng Live Server để phát bài hát từ YouTube nhé.'
          : 'YouTube chưa phát được bài hát. Hãy thử bật nhạc lại sau nhé.')
      }
    });
  };

  const youtubeApi = document.createElement('script');
  youtubeApi.src = 'https://www.youtube.com/iframe_api';
  youtubeApi.async = true;
  youtubeApi.onerror = () => musicUnavailable('Không kết nối được YouTube. Hãy kiểm tra mạng và tải lại trang nhé.');
  document.head.appendChild(youtubeApi);
  if (window.YT?.Player) window.onYouTubeIframeAPIReady();

  function finishFireworkStage() {
    if (fireworkStage.classList.contains('hidden')) return;
    clearTimeout(stageTimer);
    stageTimer = null;
    fireworkStage.classList.add('hidden');
    fireworkStage.setAttribute('aria-hidden', 'true');
    mainSite.classList.remove('hidden');
    mainSite.classList.add('site-entering');
    mainSite.inert = false;
    document.body.classList.add('main-page');
    document.body.style.overflow = '';
    window.scrollTo({ top: 0, behavior: 'instant' });
    const title = mainSite.querySelector('.hero-title');
    title.tabIndex = -1;
    title.focus({ preventScroll: true });
    celebrate();
  }

  function startStageCelebration() {
    clearTimeout(stageTimer);
    celebrate();
    stageTimer = setTimeout(finishFireworkStage, 12000);
  }

  function showFireworkStage() {
    fireworkStage.classList.remove('hidden');
    fireworkStage.setAttribute('aria-hidden', 'false');
    mainSite.inert = true;
    document.body.style.overflow = 'hidden';
    skipFireworksBtn.focus({ preventScroll: true });
    startStageCelebration();
  }

  skipFireworksBtn.addEventListener('click', finishFireworkStage);
  replayStageBtn.addEventListener('click', startStageCelebration);

  function unlockBirthdaySite() {
    if (giftOpened) return;
    giftOpened = true;
    openGiftBtn.disabled = true;
    openGiftBtn.classList.add('opened');
    musicToggle.classList.remove('hidden');
    playMusic();
    setTimeout(() => {
      welcomeScreen.classList.add('hidden');
      showFireworkStage();
    }, reducedMotion ? 0 : 650);
  }

  openGiftBtn.addEventListener('click', unlockBirthdaySite);

  document.getElementById('replayFireworksBtn').addEventListener('click', () => celebrate());

  window.addEventListener('keydown', (e) => {
    if (!fireworkStage.classList.contains('hidden')) {
      if (e.key === 'Escape') finishFireworkStage();
      if (e.key === 'Tab') {
        e.preventDefault();
        const index = stageControls.indexOf(document.activeElement);
        const offset = e.shiftKey ? -1 : 1;
        stageControls[(index + offset + stageControls.length) % stageControls.length].focus();
      }
      return;
    }
  });
  const letterBtn=document.getElementById('letterBtn');
  letterBtn.addEventListener('click',()=>{
    const open=document.getElementById('letterContent').classList.toggle('hidden')===false;
    letterBtn.setAttribute('aria-expanded',String(open));
    letterBtn.innerHTML = open
      ? '<span aria-hidden="true">♡</span> Đóng thư'
      : '<span aria-hidden="true">✉</span> Mở thư sinh nhật';
  });
  document.getElementById('wishBtn').addEventListener('click',()=>{
    document.getElementById('wishStatus').textContent='Mong điều ước của Trúc sẽ trở thành hiện thực! ✨';
    celebrate(reducedMotion ? 3500 : 5000);
  });
})();
