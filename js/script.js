document.addEventListener('DOMContentLoaded', () => {
  // Smooth scroll to projects
  const myWorkLink = document.getElementById('my-work-link');
  const myWorkSection = document.getElementById('my-work-section');
  if (myWorkLink && myWorkSection) {
    myWorkLink.addEventListener('click', (e) => {
      e.preventDefault();
      myWorkSection.scrollIntoView({ behavior: 'smooth' });
    });
  }

  // Dark / Light mode toggle
  const themeToggle = document.getElementById('theme-toggle');
  const savedTheme = localStorage.getItem('portfolio-theme');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
  }

  const updateThemeLabel = () => {
    if (!themeToggle) return;
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    const label = themeToggle.querySelector('.button-text');
    if (label) {
      label.textContent = isDark ? 'Light' : 'Dark';
    }
    themeToggle.setAttribute('aria-pressed', String(isDark));
  };
  updateThemeLabel();

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      if (isDark) {
        document.documentElement.removeAttribute('data-theme');
        localStorage.setItem('portfolio-theme', 'light');
      } else {
        document.documentElement.setAttribute('data-theme', 'dark');
        localStorage.setItem('portfolio-theme', 'dark');
      }
      updateThemeLabel();
    });
  }

  // Copy email button
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-email') || 'ragunathravi73@gmail.com';
      const label = copyEmailBtn.querySelector('.button-text');
      try {
        await navigator.clipboard.writeText(email);
        if (label) {
          const original = label.textContent;
          label.textContent = 'Copied!';
          setTimeout(() => {
            label.textContent = original;
          }, 1800);
        }
      } catch {
        window.location.href = `mailto:${email}`;
      }
    });
  }

  // Project category filter + scroll-driven horizontal track
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = Array.from(document.querySelectorAll('.project-card'));
  const workSection = document.getElementById('my-work-section');
  const projectsViewport = document.getElementById('projects-viewport');
  const projectsTrack = document.getElementById('projects-track');
  const projectsHProgress = document.getElementById('projects-h-progress');

  if (filterButtons.length > 0 && projectCards.length > 0 && workSection && projectsViewport && projectsTrack) {
    let activeFilter = 'all';
    let maxTranslate = 0;
    let hTicking = false;

    const updateHorizontalScroll = () => {
      hTicking = false;
      if (window.innerWidth <= 800 || maxTranslate <= 0) {
        projectsTrack.style.transform = 'translate3d(0, 0, 0)';
        if (projectsHProgress) projectsHProgress.style.width = '0%';
        return;
      }

      const sectionTop = workSection.offsetTop - 84;
      const progress = Math.min(1, Math.max(0, (window.scrollY - sectionTop) / maxTranslate));
      projectsTrack.style.transform = `translate3d(${-progress * maxTranslate}px, 0, 0)`;
      if (projectsHProgress) {
        projectsHProgress.style.width = `${progress * 100}%`;
      }
    };

    const updateHorizontalBounds = () => {
      if (window.innerWidth <= 800) {
        workSection.style.height = '';
        maxTranslate = 0;
        updateHorizontalScroll();
        return;
      }

      maxTranslate = Math.max(0, projectsTrack.scrollWidth - projectsViewport.clientWidth);
      workSection.style.height = maxTranslate > 0 ? `${window.innerHeight + maxTranslate}px` : '';
      updateHorizontalScroll();
    };

    const applyFilter = () => {
      projectCards.forEach((card) => {
        const categories = (card.getAttribute('data-category') || '').split(' ');
        const match = activeFilter === 'all' || categories.includes(activeFilter);
        card.classList.toggle('is-hidden', !match);
      });
      updateHorizontalBounds();
    };

    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeFilter = btn.getAttribute('data-filter') || 'all';
        filterButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');
        applyFilter();
      });
    });

    window.addEventListener('scroll', () => {
      if (!hTicking) {
        window.requestAnimationFrame(updateHorizontalScroll);
        hTicking = true;
      }
    }, { passive: true });

    window.addEventListener('resize', updateHorizontalBounds);
    applyFilter();
  }

  // Scroll progress bar
  const scrollProgress = document.getElementById('scroll-progress');
  if (scrollProgress) {
    let ticking = false;
    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      scrollProgress.style.width = `${pct}%`;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(updateProgress);
        ticking = true;
      }
    }, { passive: true });
    updateProgress();
  }

  // Subtle section reveal on scroll
  const revealSections = document.querySelectorAll('.reveal');
  if (revealSections.length > 0 && 'IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    revealSections.forEach((el) => revealObserver.observe(el));
  } else {
    revealSections.forEach((el) => el.classList.add('is-visible'));
  }

  // Active nav link highlighting
  const navLinks = document.querySelectorAll('.nav-link');
  const trackedSections = ['about-section', 'experience-section', 'my-work-section', 'skills-section']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if (navLinks.length > 0 && trackedSections.length > 0 && 'IntersectionObserver' in window) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const activeId = entry.target.id;
          navLinks.forEach((link) => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${activeId}`);
          });
        }
      });
    }, { rootMargin: '-35% 0px -55% 0px' });

    trackedSections.forEach((sec) => navObserver.observe(sec));
  }

  // Tabular metric count-up on scroll
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const metricEls = document.querySelectorAll('.editorial-metric[data-count]');
  if (metricEls.length > 0 && !prefersReducedMotion && 'IntersectionObserver' in window) {
    const metricObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseFloat(el.getAttribute('data-count'));
        const decimals = parseInt(el.getAttribute('data-decimals') || '0', 10);
        const suffix = el.getAttribute('data-suffix') || '';
        const duration = 520;
        const start = performance.now();

        const step = (now) => {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = `${(target * eased).toFixed(decimals)}${suffix}`;
          if (t < 1) {
            requestAnimationFrame(step);
          } else {
            el.textContent = `${target.toFixed(decimals)}${suffix}`;
          }
        };
        requestAnimationFrame(step);
        observer.unobserve(el);
      });
    }, { threshold: 0.35 });

    metricEls.forEach((el) => metricObserver.observe(el));
  }

  // Subtle latent-space dot-matrix canvas in hero
  const canvas = document.getElementById('latent-canvas');
  const heroSection = document.getElementById('portfolio-header');
  if (canvas && heroSection && !prefersReducedMotion) {
    const ctx = canvas.getContext('2d');
    const NODE_COUNT = 26;
    const LINK_DIST = 115;
    let nodes = [];
    let pointer = { x: -9999, y: -9999 };
    let rafId = null;
    let heroVisible = true;

    const initNodes = () => {
      const rect = heroSection.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      nodes = Array.from({ length: NODE_COUNT }, () => ({
        x: Math.random() * rect.width,
        y: Math.random() * rect.height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
      }));
    };

    const draw = () => {
      if (!heroVisible) {
        rafId = null;
        return;
      }
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
      const rgb = isDark ? '244, 244, 244' : '20, 20, 20';

      ctx.clearRect(0, 0, w, h);

      for (let i = 0; i < nodes.length; i += 1) {
        const n = nodes[i];
        n.x += n.vx;
        n.y += n.vy;
        if (n.x < 0 || n.x > w) n.vx *= -1;
        if (n.y < 0 || n.y > h) n.vy *= -1;

        const dxP = pointer.x - n.x;
        const dyP = pointer.y - n.y;
        const distP = Math.hypot(dxP, dyP);
        if (distP < 140 && distP > 1) {
          n.x += (dxP / distP) * 0.16;
          n.y += (dyP / distP) * 0.16;
        }

        ctx.fillStyle = `rgba(${rgb}, 0.18)`;
        ctx.beginPath();
        ctx.arc(n.x, n.y, 1.6, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < nodes.length; j += 1) {
          const m = nodes[j];
          const dist = Math.hypot(n.x - m.x, n.y - m.y);
          if (dist < LINK_DIST) {
            const alpha = (1 - dist / LINK_DIST) * 0.12;
            ctx.strokeStyle = `rgba(${rgb}, ${alpha.toFixed(3)})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(n.x, n.y);
            ctx.lineTo(m.x, m.y);
            ctx.stroke();
          }
        }
      }

      rafId = requestAnimationFrame(draw);
    };

    initNodes();
    draw();

    window.addEventListener('resize', initNodes);
    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
    });
    heroSection.addEventListener('mouseleave', () => {
      pointer.x = -9999;
      pointer.y = -9999;
    });

    if ('IntersectionObserver' in window) {
      const heroObserver = new IntersectionObserver((entries) => {
        heroVisible = entries[0].isIntersecting;
        if (heroVisible && !rafId) draw();
      }, { threshold: 0.05 });
      heroObserver.observe(heroSection);
    }
  }

  // Command Palette (Ctrl+K / Cmd+K)
  const cmdPalette = document.getElementById('cmd-palette');
  const cmdInput = document.getElementById('cmd-input');
  const cmdList = document.getElementById('cmd-list');
  const cmdKBtn = document.getElementById('cmd-k-btn');

  if (cmdPalette && cmdInput && cmdList) {
    const commands = [
      { tag: 'Project', label: 'Kokoro-82M-Tamil (24 kHz TTS)', run: () => { window.location.href = './project-pages/kokoro-82m-tamil.html'; } },
      { tag: 'Dataset', label: 'UltraChat 200K Tamil Omni (A2A)', run: () => { window.open('https://huggingface.co/datasets/ragunath-ravi/ultrachat-tamil-audio2audio', '_blank', 'noopener'); } },
      { tag: 'App', label: 'Prepdesk (Android Study Planner)', run: () => { window.location.href = './project-pages/prepdesk.html'; } },
      { tag: 'Project', label: 'HCAT-FusionNet (MICCAI 2025)', run: () => { window.location.href = './project-pages/hcat-fusionnet.html'; } },
      { tag: 'Project', label: 'VNet-Mamba (Vesuvius 3D CT)', run: () => { window.location.href = './project-pages/vnet-mamba.html'; } },
      { tag: 'Dataset', label: 'Open Math Reasoning (CoT Split)', run: () => { window.open('https://huggingface.co/datasets/ragunath-ravi/processed_cot_dataset', '_blank', 'noopener'); } },
      { tag: 'Section', label: 'Jump to About & Education', run: () => { document.getElementById('about-section')?.scrollIntoView({ behavior: 'smooth' }); } },
      { tag: 'Section', label: 'Jump to Experience & Achievements', run: () => { document.getElementById('experience-section')?.scrollIntoView({ behavior: 'smooth' }); } },
      { tag: 'Section', label: 'Jump to Projects & Datasets', run: () => { document.getElementById('my-work-section')?.scrollIntoView({ behavior: 'smooth' }); } },
      { tag: 'Section', label: 'Jump to Skills & Certifications', run: () => { document.getElementById('skills-section')?.scrollIntoView({ behavior: 'smooth' }); } },
      { tag: 'Action', label: 'Copy Email (ragunathravi73@gmail.com)', run: () => { copyEmailBtn?.click(); } },
      { tag: 'Action', label: 'Toggle Dark / Light Mode', run: () => { themeToggle?.click(); } },
    ];

    let filtered = [...commands];
    let selectedIndex = 0;

    const closePalette = () => {
      cmdPalette.hidden = true;
      cmdInput.value = '';
    };

    const renderCommands = () => {
      const q = cmdInput.value.trim().toLowerCase();
      filtered = commands.filter((c) => c.label.toLowerCase().includes(q) || c.tag.toLowerCase().includes(q));
      if (selectedIndex >= filtered.length) selectedIndex = Math.max(0, filtered.length - 1);

      cmdList.innerHTML = '';
      if (filtered.length === 0) {
        const empty = document.createElement('li');
        empty.className = 'cmd-item';
        empty.textContent = 'No matching commands';
        cmdList.appendChild(empty);
        return;
      }

      filtered.forEach((cmd, idx) => {
        const li = document.createElement('li');
        li.className = `cmd-item${idx === selectedIndex ? ' is-selected' : ''}`;
        li.setAttribute('role', 'option');
        li.setAttribute('aria-selected', String(idx === selectedIndex));
        li.innerHTML = `<span>${cmd.label}</span><span class="cmd-item-tag">${cmd.tag}</span>`;
        li.addEventListener('click', () => {
          closePalette();
          cmd.run();
        });
        cmdList.appendChild(li);
      });
    };

    const openPalette = () => {
      cmdPalette.hidden = false;
      selectedIndex = 0;
      renderCommands();
      cmdInput.focus();
    };

    if (cmdKBtn) {
      cmdKBtn.addEventListener('click', openPalette);
    }

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (cmdPalette.hidden) openPalette();
        else closePalette();
      } else if (e.key === 'Escape' && !cmdPalette.hidden) {
        closePalette();
      }
    });

    cmdPalette.addEventListener('click', (e) => {
      if (e.target === cmdPalette) closePalette();
    });

    cmdInput.addEventListener('input', () => {
      selectedIndex = 0;
      renderCommands();
    });

    cmdInput.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (filtered.length > 0) {
          selectedIndex = (selectedIndex + 1) % filtered.length;
          renderCommands();
        }
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (filtered.length > 0) {
          selectedIndex = (selectedIndex - 1 + filtered.length) % filtered.length;
          renderCommands();
        }
      } else if (e.key === 'Enter' && filtered[selectedIndex]) {
        e.preventDefault();
        const cmd = filtered[selectedIndex];
        closePalette();
        cmd.run();
      }
    });
  }
});
