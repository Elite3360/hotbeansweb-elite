document.addEventListener('DOMContentLoaded', () => {
  // Theme toggle (default dark)
  const root = document.documentElement;
  const toggle = document.getElementById('themeToggle');
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme) root.setAttribute('data-theme', savedTheme);

  // Highlight active nav link based on current page
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('nav a[href]').forEach((link) => {
    const linkPath = link.getAttribute('href');
    if (linkPath && linkPath === currentPath) {
      link.classList.add('active');
      link.setAttribute('aria-current', 'page');
    } else {
      link.removeAttribute('aria-current');
    }
  });

  const updateToggleLabel = () => {
    const isLight = root.getAttribute('data-theme') === 'light';
    if (toggle) toggle.textContent = isLight ? 'Dark Mode' : 'Light Mode';
  };
  updateToggleLabel();

  if (toggle) {
    toggle.addEventListener('click', () => {
      const isLight = root.getAttribute('data-theme') === 'light';
      root.setAttribute('data-theme', isLight ? 'dark' : 'light');
      localStorage.setItem('theme', isLight ? 'dark' : 'light');
      updateToggleLabel();
    });
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Cursor glow (desktop only)
  if (!prefersReducedMotion && !('ontouchstart' in window)) {
    const glow = document.createElement('div');
    glow.className = 'cursor-glow';
    document.body.appendChild(glow);

    const moveGlow = (event) => {
      glow.style.left = `${event.clientX}px`;
      glow.style.top = `${event.clientY}px`;
      glow.classList.add('show');
    };

    window.addEventListener('mousemove', moveGlow, { passive: true });
    window.addEventListener('mouseleave', () => glow.classList.remove('show'));
    window.addEventListener('blur', () => glow.classList.remove('show'));
  }

  // Spotlight hover on cards/panels (desktop only)
  if (!prefersReducedMotion && !('ontouchstart' in window)) {
    const spotlightItems = document.querySelectorAll('.card, .panel, .stat-card, .stat, .icon-card, .timeline-item, .quote-card, .hero-card, .step');
    spotlightItems.forEach((item) => {
      const updateSpotlight = (event) => {
        const rect = item.getBoundingClientRect();
        const x = ((event.clientX - rect.left) / rect.width) * 100;
        const y = ((event.clientY - rect.top) / rect.height) * 100;
        const rotateX = ((y - 50) / 50) * -4;
        const rotateY = ((x - 50) / 50) * 4;
        item.style.setProperty('--x', `${x}%`);
        item.style.setProperty('--y', `${y}%`);
        item.style.setProperty('--rx', `${rotateX}deg`);
        item.style.setProperty('--ry', `${rotateY}deg`);
      };
      item.addEventListener('mousemove', updateSpotlight);
      item.addEventListener('mouseleave', () => {
        item.style.removeProperty('--x');
        item.style.removeProperty('--y');
        item.style.removeProperty('--rx');
        item.style.removeProperty('--ry');
      });
    });
  }

  // Scroll reveal (IntersectionObserver)
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReducedMotion) {
    revealEls.forEach(el => el.classList.add('in-view'));
  } else if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('in-view'));
  }

  // Count-up stats (lightweight)
  const counters = document.querySelectorAll('[data-countup]');
  const runCountUp = (el) => {
    if (el.dataset.animated) return;
    const target = parseInt(el.dataset.target || '0', 10);
    if (!Number.isFinite(target)) return;
    const suffix = el.dataset.suffix || '';
    const duration = 1200;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const value = Math.round(target * eased);
      el.textContent = `${value}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.dataset.animated = 'true';
      }
    };
    requestAnimationFrame(step);
  };

  if (counters.length) {
    if (prefersReducedMotion) {
      counters.forEach((el) => {
        const suffix = el.dataset.suffix || '';
        el.textContent = `${el.dataset.target || 0}${suffix}`;
      });
    } else if ('IntersectionObserver' in window) {
      const countObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCountUp(entry.target);
            countObserver.unobserve(entry.target);
          }
        });
      }, { threshold: 0.6 });
      counters.forEach(el => countObserver.observe(el));
    } else {
      counters.forEach(runCountUp);
    }
  }

  // Staggered reveal helpers
  document.querySelectorAll('.stagger').forEach((group) => {
    Array.from(group.children).forEach((child, index) => {
      child.style.setProperty('--i', index);
    });
  });

  // Scroll progress + back to top
  const progressBar = document.querySelector('.scroll-progress span');
  const backToTop = document.getElementById('backToTop');
  const nav = document.querySelector('nav');
  const handleScroll = () => {
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    if (progressBar) progressBar.style.width = `${progress}%`;
    if (backToTop) backToTop.classList.toggle('show', scrollTop > 500);
    if (nav) nav.classList.toggle('scrolled', scrollTop > 40);
  };
  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
    });
  }

  // Form validation
  const form = document.querySelector('#applicationForm');
  if (form) {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const errors = [];
      const name = form.querySelector('[name="fullName"]');
      const email = form.querySelector('[name="email"]');
      const qualification = form.querySelector('[name="qualification"]');
      const portfolio = form.querySelector('[name="portfolio"]');
      const consent = form.querySelector('[name="consent"]');

      const errorBox = form.querySelector('#formErrors');
      errorBox.innerHTML = '';

      if (!name.value.trim()) errors.push('Full name is required.');
      if (!email.value.match(/^\S+@\S+\.\S+$/)) errors.push('Enter a valid email address.');
      if (!qualification.value.trim()) errors.push('Qualification is required.');
      if (portfolio.value && !portfolio.value.match(/^https?:\/\//)) errors.push('Portfolio URL must start with http:// or https://');
      if (!consent.checked) errors.push('You must agree to the privacy notice.');

      if (errors.length) {
        errorBox.innerHTML = errors.map(e => `<div class="error">${e}</div>`).join('');
        return;
      }

      form.reset();
      const success = document.createElement('div');
      success.className = 'success';
      success.textContent = 'Application submitted successfully (demo).';
      errorBox.innerHTML = '';
      form.appendChild(success);
      setTimeout(() => success.remove(), 4000);
    });
  }
});
