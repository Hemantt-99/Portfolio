const yearEl = document.getElementById("year");
if (yearEl) {
  yearEl.textContent = String(new Date().getFullYear());
}

const progressBar = document.getElementById('scroll-progress-bar');
const headerEl = document.querySelector('.site-header');
const typedRoleEl = document.getElementById('typed-role');
const cursorGlowEl = document.querySelector('.cursor-glow');
const particleCanvas = document.getElementById('particles-canvas');

const updateScrollProgress = () => {
  if (!progressBar) {
    return;
  }

  const scrollTop = window.scrollY || document.documentElement.scrollTop;
  const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
  const percent = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
  progressBar.style.width = `${percent}%`;

  if (headerEl) {
    headerEl.classList.toggle('scrolled', scrollTop > 24);
  }
};

updateScrollProgress();
window.addEventListener('scroll', updateScrollProgress, { passive: true });
window.addEventListener('resize', updateScrollProgress);

if (typedRoleEl) {
  const words = ['Developer', 'Problem Solver', 'AI Enthusiast'];
  let wordIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const tick = () => {
    const current = words[wordIndex];
    if (deleting) {
      charIndex -= 1;
    } else {
      charIndex += 1;
    }

    typedRoleEl.textContent = current.slice(0, Math.max(charIndex, 0));

    let delay = deleting ? 55 : 90;
    if (!deleting && charIndex === current.length) {
      delay = 1300;
      deleting = true;
    } else if (deleting && charIndex <= 0) {
      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      delay = 350;
    }

    window.setTimeout(tick, delay);
  };

  tick();
}

const counters = document.querySelectorAll('.count-up');
const counterObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) {
        return;
      }

      const el = entry.target;
      const target = Number(el.dataset.target || '0');
      const decimals = Number(el.dataset.decimals || '0');
      const duration = 1400;
      const start = performance.now();

      const animate = now => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = target * eased;
        el.textContent = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));

        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };

      requestAnimationFrame(animate);
      counterObserver.unobserve(el);
    });
  },
  { threshold: 0.5 }
);

counters.forEach(counter => counterObserver.observe(counter));

if (cursorGlowEl) {
  let pointerX = 0;
  let pointerY = 0;
  let glowX = 0;
  let glowY = 0;

  const animateGlow = () => {
    glowX += (pointerX - glowX) * 0.15;
    glowY += (pointerY - glowY) * 0.15;
    cursorGlowEl.style.left = `${glowX}px`;
    cursorGlowEl.style.top = `${glowY}px`;
    requestAnimationFrame(animateGlow);
  };

  window.addEventListener('mousemove', event => {
    pointerX = event.clientX;
    pointerY = event.clientY;
  });

  animateGlow();
}

if (particleCanvas) {
  const ctx = particleCanvas.getContext('2d');
  const particleCount = 44;
  let particles = [];

  const resizeCanvas = () => {
    particleCanvas.width = window.innerWidth;
    particleCanvas.height = window.innerHeight;
  };

  const createParticles = () => {
    particles = Array.from({ length: particleCount }, () => ({
      x: Math.random() * particleCanvas.width,
      y: Math.random() * particleCanvas.height,
      r: Math.random() * 1.8 + 0.6,
      vx: (Math.random() - 0.5) * 0.35,
      vy: (Math.random() - 0.5) * 0.35
    }));
  };

  const drawParticles = () => {
    if (!ctx) {
      return;
    }

    ctx.clearRect(0, 0, particleCanvas.width, particleCanvas.height);

    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0 || p.x > particleCanvas.width) {
        p.vx *= -1;
      }

      if (p.y < 0 || p.y > particleCanvas.height) {
        p.vy *= -1;
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(160, 210, 255, 0.75)';
      ctx.fill();
    });

    for (let i = 0; i < particles.length; i += 1) {
      for (let j = i + 1; j < particles.length; j += 1) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist < 125 && ctx) {
          ctx.beginPath();
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.strokeStyle = `rgba(120, 170, 255, ${0.12 - dist / 1200})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(drawParticles);
  };

  resizeCanvas();
  createParticles();
  drawParticles();
  window.addEventListener('resize', () => {
    resizeCanvas();
    createParticles();
  });
}

const themeButtons = document.querySelectorAll('.theme-dot');
const savedTheme = localStorage.getItem('portfolio-theme');
const initialTheme = savedTheme || 'ocean';

const applyTheme = theme => {
  if (theme === 'ocean') {
    document.body.removeAttribute('data-theme');
  } else {
    document.body.setAttribute('data-theme', theme);
  }

  themeButtons.forEach(btn => {
    btn.classList.toggle('active', btn.dataset.theme === theme);
  });

  localStorage.setItem('portfolio-theme', theme);
};

if (themeButtons.length > 0) {
  applyTheme(initialTheme);

  themeButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.theme || 'ocean');
    });
  });
}

const revealEls = document.querySelectorAll(".reveal");
const navLinks = document.querySelectorAll('.nav a, .mobile-dock a');
const sectionEls = document.querySelectorAll('main section[id], header[id]');
const tiltCards = document.querySelectorAll('.project-card, .skill-group, .journey-card, .contact-grid article');

const io = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        io.unobserve(entry.target);
      }
    });
  },
  {
    threshold: 0.15,
    rootMargin: "0px 0px -40px 0px"
  }
);

revealEls.forEach(el => io.observe(el));

const setActiveLink = id => {
  navLinks.forEach(link => {
    const isActive = link.getAttribute('href') === `#${id}`;
    link.classList.toggle('active', isActive);
  });
};

const sectionObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        setActiveLink(entry.target.id);
      }
    });
  },
  {
    rootMargin: '-35% 0px -45% 0px',
    threshold: 0.1
  }
);

sectionEls.forEach(section => {
  if (section.id) {
    sectionObserver.observe(section);
  }
});

if (window.matchMedia('(min-width: 981px)').matches) {
  tiltCards.forEach(card => {
    card.addEventListener('mousemove', event => {
      const rect = card.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      const rotateY = ((x / rect.width) - 0.5) * 8;
      const rotateX = (0.5 - (y / rect.height)) * 8;
      card.style.transform = `perspective(900px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}
