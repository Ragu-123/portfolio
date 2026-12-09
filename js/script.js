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

  // Project category filter
  const filterButtons = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');
  if (filterButtons.length > 0 && projectCards.length > 0) {
    filterButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-filter');
        filterButtons.forEach((b) => b.classList.remove('is-active'));
        btn.classList.add('is-active');

        projectCards.forEach((card) => {
          const categories = (card.getAttribute('data-category') || '').split(' ');
          if (selected === 'all' || categories.includes(selected)) {
            card.classList.remove('is-hidden');
          } else {
            card.classList.add('is-hidden');
          }
        });
      });
    });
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
});
