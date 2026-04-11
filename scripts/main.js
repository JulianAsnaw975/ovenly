const navToggleButton = document.querySelector('.nav-toggle');
const navigationMenu = document.querySelector('.site-nav');

if (navToggleButton && navigationMenu) {
  navToggleButton.addEventListener('click', () => {
    const isExpanded = navToggleButton.getAttribute('aria-expanded') === 'true';
    navToggleButton.setAttribute('aria-expanded', String(!isExpanded));
    navigationMenu.classList.toggle('open');
  });

  navigationMenu.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      navToggleButton.setAttribute('aria-expanded', 'false');
      navigationMenu.classList.remove('open');
    });
  });
}

const revealTargets = document.querySelectorAll('[data-reveal]');

if (revealTargets.length > 0) {
  const observer = new IntersectionObserver(
    (entries, watcher) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add('is-visible');
        watcher.unobserve(entry.target);
      });
    },
    { threshold: 0.18 },
  );

  revealTargets.forEach((item) => observer.observe(item));
}

const yearNode = document.querySelector('.js-year');

if (yearNode) {
  yearNode.textContent = String(new Date().getFullYear());
}

const contactForm = document.querySelector('#contact-form');
const formStatus = document.querySelector('#form-status');

if (contactForm && formStatus) {
  contactForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!contactForm.checkValidity()) {
      formStatus.textContent = 'Please complete all required fields.';
      return;
    }

    formStatus.textContent = 'Thanks! Your message has been recorded.';
    contactForm.reset();
  });
}
