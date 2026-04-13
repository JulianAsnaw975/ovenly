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
const cartCountNodes = document.querySelectorAll('.js-cart-count');

function updateCartCount() {
  if (cartCountNodes.length === 0) {
    return;
  }

  let cart = [];

  try {
    const parsed = JSON.parse(localStorage.getItem('ovenly-cart') || '[]');
    cart = Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    cart = [];
  }

  const totalItems = cart.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
  cartCountNodes.forEach((node) => {
    node.textContent = String(totalItems);
  });
}

updateCartCount();

window.addEventListener('storage', updateCartCount);
window.addEventListener('cart-updated', updateCartCount);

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
