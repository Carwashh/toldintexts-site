// motion.js: the home page's two effects. The hero chat plays once each time it
// comes into view; pinned sections turn scroll distance into progress (0 to 1).
// With reduced motion it removes .js, so CSS shows everything finished.
{
  const root = document.documentElement;
  const clamp = v => Math.min(1, Math.max(0, v));

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.classList.remove('js');
  } else {
    // Hero chat: [when, step]. A number shows that message; 'typing' shows the dots.
    const chat = document.getElementById('chat');
    const messages = [...chat.querySelectorAll('.m')];
    const typing = chat.querySelector('.typing');
    const script = [
      [500, 'typing'], [1700, 0], [3000, 1], [3700, 'typing'], [4900, 2],
      [5200, 'typing'], [6300, 3], [8000, 4], [9300, 5], [10100, 6],
      [10900, 'typing'], [13200, 7],
    ];
    let timers = [];
    const stop = () => { timers.forEach(clearTimeout); timers = []; };
    const play = () => {
      stop();
      [...messages, typing].forEach(e => e.classList.remove('on'));
      script.forEach(([at, step], i) => timers.push(setTimeout(() => {
        if (step === 'typing') {
          // The dots sit where the next message will land.
          typing.style.top = messages[script[i + 1][1]].style.getPropertyValue('--y') / 25.56 + '%';
          typing.classList.add('on');
        } else {
          typing.classList.remove('on');
          messages[step].classList.add('on');
        }
      }, at)));
    };
    let seen = false;
    new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !seen) { seen = true; play(); }
      else if (!e.isIntersecting && seen) { seen = false; stop(); }
    }, { threshold: 0 }).observe(chat);

    // Pinned sections.
    const story = document.getElementById('story');
    const bubbles = [...story.querySelectorAll('.say p')];
    const late = document.getElementById('late');
    const clock = document.getElementById('clock');
    const bat = document.getElementById('bat');
    const progress = s => clamp(-s.getBoundingClientRect().top / (s.offsetHeight - innerHeight));

    const draw = () => {
      queued = false;
      // The first bubble is already there; the rest follow, done at 85%.
      const p = progress(story) / .85 * (bubbles.length - 1);
      bubbles.forEach((b, i) => {
        const t = i ? clamp((p - i + 1) / .6) : 1;
        const e = 1 - (1 - t) ** 3;
        b.style.opacity = clamp(t * 2);
        b.style.transform = t === 1 ? '' : `translateY(${(1 - e) * 70}px) scale(${.86 + .14 * e})`;
      });
      // 9:41 at 100% to 2:14 at 4%, held for the last fifth.
      const q = clamp((progress(late) - .05) / .75);
      const mins = Math.round(581 + 273 * q);
      const level = Math.round(100 - 96 * q);
      clock.textContent = ((mins / 60 | 0) + 11) % 12 + 1 + ':' + String(mins % 60).padStart(2, '0');
      bat.firstElementChild.textContent = level;
      bat.style.setProperty('--b', level);
      bat.classList.toggle('low', level <= 20);
      // The headline comes up as the night goes on.
      late.querySelector('h2').style.opacity = .15 + .85 * clamp((q - .45) / .5);
    };
    let queued = false;
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', queue, { passive: true });
    addEventListener('resize', queue);
    draw();
  }
}
