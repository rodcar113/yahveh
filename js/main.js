/**
 * YHWH Grupo Inmobiliario — Main Interactive Script
 * Pure ES6+, lightweight, GPU-friendly scroll reveal & financial simulator.
 */

document.addEventListener('DOMContentLoaded', () => {
  const WHATSAPP_NUMBER = '528333233760';

  const UNITS_DATA = [
    { name: 'Casa 1 ($2,590,000 MXN)', price: 2590000, area: '123.03 m²' },
    { name: 'Casas 2 & 3 ($2,250,000 MXN)', price: 2250000, area: '112.65 m²' },
    { name: 'Casa 4 ($2,490,000 MXN)', price: 2490000, area: '118.68 m²' }
  ];

  // 1. Navbar & Scroll Progress
  const navbar = document.getElementById('navbar');
  const scrollProgress = document.getElementById('scrollProgress');

  const handleScroll = () => {
    const scrollY = window.scrollY;
    if (navbar) {
      navbar.classList.toggle('is-scrolled', scrollY > 36);
    }
    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      scrollProgress.style.width = `${pct}%`;
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // 2. Mobile Navigation Drawer
  const navToggle = document.getElementById('navToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerClose = document.getElementById('drawerClose');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const drawerLinks = document.querySelectorAll('.mobile-drawer__link');

  const toggleDrawer = (open) => {
    if (!mobileDrawer || !navToggle) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    navToggle.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
  };

  navToggle?.addEventListener('click', () => toggleDrawer(true));
  drawerClose?.addEventListener('click', () => toggleDrawer(false));
  drawerBackdrop?.addEventListener('click', () => toggleDrawer(false));
  drawerLinks.forEach((link) => {
    link.addEventListener('click', () => toggleDrawer(false));
  });

  // 3. Scroll Reveal (IntersectionObserver) & Counters
  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const delay = Number(entry.target.dataset.delay || 0);
          setTimeout(() => {
            entry.target.classList.add('is-visible');
          }, delay);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealObserver.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  const counters = document.querySelectorAll('[data-counter]');
  if (counters.length && 'IntersectionObserver' in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.dataset.counter);
          const duration = 900;
          const start = performance.now();

          const tick = (now) => {
            const progress = Math.min(1, (now - start) / duration);
            const eased = 1 - Math.pow(1 - progress, 3);
            el.textContent = Math.round(target * eased);
            if (progress < 1) requestAnimationFrame(tick);
          };
          requestAnimationFrame(tick);
          observer.unobserve(el);
        });
      },
      { threshold: 0.4 }
    );
    counters.forEach((c) => counterObserver.observe(c));
  }

  // 4. Interactive Payment Simulator
  const simUnit = document.getElementById('simUnit');
  const simToggleBtns = document.querySelectorAll('.sim-toggle__btn');
  const simTotal = document.getElementById('simTotal');
  const simDown = document.getElementById('simDown');
  const simDownLabel = document.getElementById('simDownLabel');
  const simBalance = document.getElementById('simBalance');
  const simBalanceLabel = document.getElementById('simBalanceLabel');
  const simCta = document.getElementById('simCta');

  let currentScheme = 'contado';

  const formatMXN = (amount) =>
    new Intl.NumberFormat('es-MX', {
      style: 'currency',
      currency: 'MXN',
      maximumFractionDigits: 0
    }).format(amount) + ' MXN';

  const updateSimulator = () => {
    if (!simUnit) return;
    const unit = UNITS_DATA[Number(simUnit.value)] || UNITS_DATA[1];
    const isContado = currentScheme === 'contado';
    const pct = isContado ? 0.4 : 0.1;
    const downPayment = unit.price * pct;
    const balance = unit.price - downPayment;

    simTotal.textContent = formatMXN(unit.price);
    simDownLabel.textContent = isContado ? 'Enganche Inicial (40%)' : 'Apartado / Enganche Ref. (10%)';
    simDown.textContent = formatMXN(downPayment);
    simBalanceLabel.textContent = isContado ? 'Saldo en Parcialidades' : 'Monto a Financiar (90%)';
    simBalance.textContent = formatMXN(balance);
  };

  simUnit?.addEventListener('change', updateSimulator);
  simToggleBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      simToggleBtns.forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      currentScheme = btn.dataset.scheme || 'contado';
      updateSimulator();
    });
  });

  // Sync Simulator -> Contact Form
  const leadUnit = document.getElementById('leadUnit');
  const leadPayment = document.getElementById('leadPayment');

  simCta?.addEventListener('click', () => {
    const unit = UNITS_DATA[Number(simUnit?.value || 1)];
    if (leadUnit && unit) leadUnit.value = unit.name;
    if (leadPayment) {
      leadPayment.value =
        currentScheme === 'contado'
          ? 'Contado (40% enganche + parcialidades)'
          : 'Crédito Bancario';
    }
  });

  // Unit Card Buttons -> Select Unit & Scroll to Contact
  document.querySelectorAll('.select-unit-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const unitValue = btn.dataset.unit;
      const calcIndex = btn.dataset.calcIndex;
      if (simUnit && calcIndex !== undefined) {
        simUnit.value = calcIndex;
        updateSimulator();
      }
      if (leadUnit && unitValue) {
        leadUnit.value = unitValue;
      }
      document.getElementById('contacto')?.scrollIntoView({ behavior: 'smooth' });
      document.getElementById('leadName')?.focus({ preventScroll: true });
    });
  });

  updateSimulator();

  // 5. Modals (Flyer & Privacy)
  const flyerModal = document.getElementById('flyerModal');
  const privacyModal = document.getElementById('privacyModal');
  const openFlyerBtn = document.getElementById('openFlyerBtn');
  const openPrivacyBtn = document.getElementById('openPrivacyBtn');

  const openModal = (modal) => {
    if (!modal) return;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeAllModals = () => {
    [flyerModal, privacyModal].forEach((m) => {
      if (!m) return;
      m.classList.remove('is-open');
      m.setAttribute('aria-hidden', 'true');
    });
    if (!mobileDrawer?.classList.contains('is-open')) {
      document.body.style.overflow = '';
    }
  };

  openFlyerBtn?.addEventListener('click', () => openModal(flyerModal));
  openPrivacyBtn?.addEventListener('click', () => openModal(privacyModal));

  document.querySelectorAll('[data-close-modal]').forEach((el) => {
    el.addEventListener('click', closeAllModals);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeAllModals();
      toggleDrawer(false);
    }
  });

  // 6. Contact Form -> Validation & WhatsApp Redirect
  const contactForm = document.getElementById('contactForm');
  const formFeedback = document.getElementById('formFeedback');

  contactForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('leadName')?.value.trim();
    const phone = document.getElementById('leadPhone')?.value.trim();
    const unit = leadUnit?.value || 'Condominio Horizontal Calle E';
    const payment = leadPayment?.value || 'Por definir';
    const message = document.getElementById('leadMessage')?.value.trim();

    if (!name || !phone) {
      if (formFeedback) {
        formFeedback.textContent = 'Por favor ingresa tu nombre y teléfono para continuar.';
      }
      return;
    }

    const text = [
      'Hola YHWH Grupo Inmobiliario, solicito información para agendar visita:',
      `• Nombre: ${name}`,
      `• Teléfono: ${phone}`,
      `• Interés: ${unit}`,
      `• Esquema: ${payment}`,
      message ? `• Comentario: ${message}` : ''
    ]
      .filter(Boolean)
      .join('\n');

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
    if (formFeedback) {
      formFeedback.textContent = 'Abriendo WhatsApp con tu solicitud preparada...';
    }
    window.open(url, '_blank', 'noopener');
  });
});
