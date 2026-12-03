document.documentElement.classList.add('js');

const reducedMotionQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
const reducedMotion = Boolean(reducedMotionQuery && reducedMotionQuery.matches);

const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const header = document.querySelector('.site-header');

function setMenuOpen(isOpen) {
  if (!menuButton || !navLinks) return;
  navLinks.classList.toggle('is-open', isOpen);
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
}

if (menuButton && navLinks) {
  menuButton.addEventListener('click', function () {
    setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true');
  });

  navLinks.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function () {
      setMenuOpen(false);
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && navLinks.classList.contains('is-open')) {
      setMenuOpen(false);
      menuButton.focus();
    }
  });

  document.addEventListener('click', function (event) {
    if (
      navLinks.classList.contains('is-open') &&
      !navLinks.contains(event.target) &&
      !menuButton.contains(event.target)
    ) {
      setMenuOpen(false);
    }
  });
}

const skillFilterGroup = document.querySelector('.skills-filters');
const skillFilters = skillFilterGroup ? Array.from(skillFilterGroup.querySelectorAll('[data-skill-filter]')) : [];
const skillPanels = Array.from(document.querySelectorAll('[data-skill-category]'));
const skillsStatus = document.getElementById('skills-status');

if (skillFilterGroup && skillFilters.length && skillPanels.length) {
  skillFilterGroup.hidden = false;

  skillFilters.forEach(function (button) {
    button.addEventListener('click', function () {
      const selectedCategory = button.getAttribute('data-skill-filter');
      let visibleCount = 0;

      skillFilters.forEach(function (filterButton) {
        const isActive = filterButton === button;
        filterButton.classList.toggle('is-active', isActive);
        filterButton.setAttribute('aria-pressed', String(isActive));
      });

      skillPanels.forEach(function (panel) {
        const shouldShow = selectedCategory === 'all' || panel.getAttribute('data-skill-category') === selectedCategory;
        panel.hidden = !shouldShow;
        panel.classList.toggle('filter-in', shouldShow && selectedCategory !== 'all');
        if (shouldShow) visibleCount += 1;
      });

      if (skillsStatus) {
        const categoryName = button.textContent.trim();
        skillsStatus.textContent = selectedCategory === 'all'
          ? 'Showing all skill categories.'
          : 'Showing ' + categoryName + ', ' + visibleCount + ' category.';
      }
    });
  });
}

const floatingTools = Array.from(document.querySelectorAll('.floating-tool'));
floatingTools.forEach(function (tool) {
  tool.addEventListener('click', function () {
    const shouldSelect = tool.getAttribute('aria-pressed') !== 'true';

    floatingTools.forEach(function (candidate) {
      candidate.setAttribute('aria-pressed', String(candidate === tool && shouldSelect));
    });
  });
});

function animateResultCounters(panel) {
  if (!panel || reducedMotion || !window.requestAnimationFrame || !window.Intl) return;
  const numberFormat = new Intl.NumberFormat('en-US');

  panel.querySelectorAll('[data-count]').forEach(function (counter) {
    if (counter.dataset.counted === 'true') return;
    const finalValue = Number(counter.getAttribute('data-count'));
    if (!Number.isFinite(finalValue)) return;

    counter.dataset.counted = 'true';
    const duration = 1350;
    let startTime = null;

    function drawCount(now) {
      if (startTime === null) startTime = now;
      const progress = Math.min((now - startTime) / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      counter.textContent = numberFormat.format(Math.round(finalValue * easedProgress));

      if (progress < 1) {
        window.requestAnimationFrame(drawCount);
      } else {
        counter.textContent = numberFormat.format(finalValue);
      }
    }

    window.requestAnimationFrame(drawCount);
  });
}

const revealElements = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        if (entry.target.classList.contains('results-panel')) animateResultCounters(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -24px 0px' });

  revealElements.forEach(function (element) {
    revealObserver.observe(element);
  });
} else {
  revealElements.forEach(function (element) {
    element.classList.add('is-visible');
  });
  animateResultCounters(document.querySelector('.results-panel'));
}

const sections = Array.from(document.querySelectorAll('main section[id]'));
const sectionLinks = navLinks ? Array.from(navLinks.querySelectorAll('a[href^="#"]')) : [];

function updateActiveLink() {
  if (!sections.length || !sectionLinks.length) return;
  const offset = (header ? header.offsetHeight : 0) + 120;
  const marker = window.scrollY + offset;
  let currentId = sections[0].id;

  sections.forEach(function (section) {
    if (section.offsetTop <= marker) currentId = section.id;
  });

  sectionLinks.forEach(function (link) {
    if (link.getAttribute('href') === '#' + currentId) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  });
}

let scrollScheduled = false;
window.addEventListener('scroll', function () {
  if (scrollScheduled) return;
  scrollScheduled = true;
  window.requestAnimationFrame(function () {
    updateActiveLink();
    scrollScheduled = false;
  });
}, { passive: true });
window.addEventListener('hashchange', updateActiveLink);
updateActiveLink();

const year = document.getElementById('year');
if (year) year.textContent = String(new Date().getFullYear());

const rotatingRole = document.getElementById('rotating-role');
const roles = ['SOCIAL MEDIA MANAGER', 'CONTENT CREATOR', 'ADMIN ASSISTANT'];

if (rotatingRole && !reducedMotion) {
  let roleIndex = 0;
  let characterCount = roles[0].length;
  let deleting = true;

  function typeRole() {
    const role = roles[roleIndex];
    characterCount += deleting ? -1 : 1;
    rotatingRole.textContent = role.slice(0, characterCount);

    if (deleting && characterCount <= 0) {
      deleting = false;
      roleIndex = (roleIndex + 1) % roles.length;
      window.setTimeout(typeRole, 260);
      return;
    }

    if (!deleting && characterCount >= roles[roleIndex].length) {
      deleting = true;
      window.setTimeout(typeRole, 1500);
      return;
    }

    window.setTimeout(typeRole, deleting ? 38 : 70);
  }

  window.setTimeout(typeRole, 2200);
}

const contactForm = document.getElementById('contact-form');
const formStatus = document.getElementById('form-status');
const contactEmail = 'leoishereforyou15@gmail.com';

if (contactForm) {
  contactForm.addEventListener('submit', function (event) {
    event.preventDefault();

    if (!contactForm.checkValidity()) {
      contactForm.reportValidity();
      return;
    }

    const formData = new FormData(contactForm);
    const name = String(formData.get('name') || '').trim();
    const email = String(formData.get('email') || '').trim();
    const message = String(formData.get('message') || '').trim();
    const subject = 'Project inquiry from ' + name;
    const body = 'Name: ' + name + '\nEmail: ' + email + '\n\nProject details:\n' + message;
    const query = new URLSearchParams({ subject: subject, body: body }).toString();

    if (formStatus) {
      formStatus.textContent = 'Opening your email app with a draft addressed to Leo.';
    }
    window.location.href = 'mailto:' + contactEmail + '?' + query;
  });
}

const cursorGlow = document.querySelector('.cursor-glow');
if (cursorGlow && window.matchMedia('(pointer: fine)').matches && !reducedMotion) {
  document.addEventListener('pointermove', function (event) {
    cursorGlow.style.left = event.clientX + 'px';
    cursorGlow.style.top = event.clientY + 'px';
  }, { passive: true });
}
