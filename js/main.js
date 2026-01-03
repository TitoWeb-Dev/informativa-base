// js/main.js
// Espera a que el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {

  /* -------------------------
     1) FADE-IN (IntersectionObserver)
     Usa class="fade-in" en los elementos.
     Puedes añadir data-delay="0.2" para escalonar en segundos.
  ------------------------- */
  (function setupFadeIns() {
    const faders = document.querySelectorAll('.fade-in');
    if (!('IntersectionObserver' in window) || faders.length === 0) {
      // Fallback: mostrar todos si no hay soporte
      faders.forEach(el => el.classList.add('visible'));
      return;
    }

    const appearOptions = {
      threshold: 0.15,
      rootMargin: "0px 0px -10% 0px"
    };

    const appearOnScroll = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const delay = parseFloat(el.getAttribute('data-delay')) || 0;
          // aplicar delay si existe para escalonar
          if (delay > 0) {
            el.style.transitionDelay = `${delay}s`;
          }
          el.classList.add('visible');
          observer.unobserve(el);
        }
      });
    }, appearOptions);

    faders.forEach(fader => appearOnScroll.observe(fader));
  })();


  /* -------------------------
     2) HAMBURGER + NAV MENU
     .hamburger toggles .nav-menu.open
     Cierra el menú al clickear un enlace
  ------------------------- */
  (function setupHamburger() {
    const hamburger = document.querySelector('.hamburger');
    const navMenu = document.querySelector('.nav-menu');
    if (!hamburger || !navMenu) return;

    hamburger.addEventListener('click', () => {
      const open = navMenu.classList.toggle('open');
      hamburger.classList.toggle('open', open);

      // accesibilidad
      hamburger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });

    // Close menu when clicking a nav link (mobile)
    navMenu.addEventListener('click', (e) => {
      const target = e.target;
      if (target.tagName === 'A' && navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });

    // Optional: close menu on resize to desktop
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });
  })();


  /* -------------------------
     3) HIDE / SHOW HEADER ON SCROLL
     Oculta header al bajar, lo muestra al subir.
     Usa requestAnimationFrame para mejor performance.
  ------------------------- */
let lastScroll = 0;
const header = document.querySelector('header');

window.addEventListener('scroll', () => {
  const currentScroll = window.scrollY || window.pageYOffset;

  if (currentScroll <= 0) {
    header.classList.remove('hide');
    lastScroll = currentScroll;
    return;
  }

  if (currentScroll > lastScroll) {
    // Scroll hacia abajo → ocultar header
    header.classList.add('hide');
  } else {
    // Scroll hacia arriba → mostrar header
    header.classList.remove('hide');
  }

  lastScroll = currentScroll;
});



  /* -------------------------
     4) Small UX niceties:
       - Close mobile menu if user taps outside it (optional)
  ------------------------- */
  (function optionalClickOutsideToClose() {
    const navMenu = document.querySelector('.nav-menu');
    const hamburger = document.querySelector('.hamburger');
    if (!navMenu || !hamburger) return;

    document.addEventListener('click', (e) => {
      const isClickInside = navMenu.contains(e.target) || hamburger.contains(e.target);
      if (!isClickInside && navMenu.classList.contains('open')) {
        navMenu.classList.remove('open');
        hamburger.classList.remove('open');
        hamburger.setAttribute('aria-expanded', 'false');
      }
    });
  })();

}); // DOMContentLoaded

// Masonry grid: calcula rowSpan en CSS Grid con alta precisión
function initMasonryGallery() {
  const grid = document.querySelector('.gallery-grid');
  if (!grid) return;

  function compute() {
    const style = getComputedStyle(grid);
    const rowHeight = parseFloat(style.getPropertyValue('grid-auto-rows')); // ej 1
    const gap = parseFloat(style.getPropertyValue('gap')) || 18;

    const items = Array.from(grid.querySelectorAll('.gallery-item'));
    items.forEach(item => {
      const img = item.querySelector('img');
      if (!img) return;

      // medir altura final renderizada de la imagen
      const imgHeight = img.getBoundingClientRect().height;

      // si quieres forzar jerarquía desde data-size:
      const size = item.getAttribute('data-size'); // "lg"|"md"|"sm" opcional
      let multiplier = 1;
      if (size === 'lg') multiplier = 1.35;
      if (size === 'md') multiplier = 1.05;
      if (size === 'sm') multiplier = 0.9;

      const finalHeight = Math.max(1, imgHeight * multiplier);

      // calcular rowSpan (incluir gap en la fórmula)
      const rowSpan = Math.ceil((finalHeight + gap) / (rowHeight + gap));

      item.style.gridRowEnd = `span ${rowSpan}`;
    });
  }

  // espera a que todas las imágenes del grid carguen
  const imgs = Array.from(grid.querySelectorAll('img'));
  const promises = imgs.map(img => {
    if (img.complete) return Promise.resolve();
    return new Promise(resolve => { img.addEventListener('load', resolve); img.addEventListener('error', resolve); });
  });

  Promise.all(promises).then(() => {
    compute();
    // Recalcular al cambiar tamaño de ventana (debounce)
    let to;
    window.addEventListener('resize', () => {
      clearTimeout(to);
      to = setTimeout(() => compute(), 120);
    });
  });
}

// Llamar al iniciar
document.addEventListener('DOMContentLoaded', () => {
  initMasonryGallery();
});

