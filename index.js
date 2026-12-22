let lastTrigger = null;

function openModal(id) {
  const modal = document.getElementById(id);
  lastTrigger = document.activeElement;
  modal.classList.remove('hidden');
  void modal.offsetWidth; // force layout so the fade-in transition plays
  modal.classList.remove('opacity-0', 'pointer-events-none');
  document.body.style.overflow = 'hidden';

  const panel = modal.querySelector('.case-panel');
  modal.querySelectorAll('video[autoplay]').forEach(video => video.play().catch(() => {}));

  if (panel) {
    panel.scrollTop = 0;
    modal.querySelector('button[aria-label="Close"]')?.focus();
  }
}

function closeModal(modal) {
  modal.classList.add('opacity-0', 'pointer-events-none');
  modal.querySelectorAll('video').forEach(video => video.pause());
  document.body.style.overflow = '';
  lastTrigger?.focus?.({ preventScroll: true });
}

document.querySelectorAll('[data-case]').forEach(trigger => {
  trigger.addEventListener('click', () => openModal(trigger.dataset.case));
});

// Watercolor mosaic: place each painting in the shortest column, then let tiles in
// shorter columns grow a little (cropping slightly) so every column ends on the same line.
// Without JS the gallery falls back to plain CSS columns.
const gallery = document.querySelector('.painting-gallery');
const paintingFigures = gallery ? [...gallery.querySelectorAll('figure')] : [];
let galleryColumnCount = 0;

function layoutGallery() {
  const count = window.matchMedia('(min-width: 640px)').matches ? 3 : 2;
  if (!gallery || count === galleryColumnCount) return;
  galleryColumnCount = count;

  gallery.className = 'painting-gallery flex items-stretch gap-4';
  gallery.replaceChildren();

  const columns = Array.from({ length: count }, () => {
    const el = document.createElement('div');
    el.className = 'flex-1 min-w-0 flex flex-col gap-4';
    gallery.append(el);
    return { el, height: 0 };
  });

  paintingFigures.forEach(figure => {
    const img = figure.querySelector('img');
    const ratio = img.getAttribute('height') / img.getAttribute('width');
    const button = figure.querySelector('button');

    figure.className = 'grow flex flex-col';
    button.classList.add('relative', 'grow');
    button.style.aspectRatio = `${img.getAttribute('width')} / ${img.getAttribute('height')}`;
    img.classList.remove('h-auto');
    img.classList.add('absolute', 'inset-0', 'h-full', 'object-cover');

    const shortest = columns.reduce((a, b) => (b.height < a.height ? b : a));
    shortest.el.append(figure);
    shortest.height += ratio + 0.15; // + caption and gap, relative to column width
  });
}

layoutGallery();
window.addEventListener('resize', layoutGallery);

const paintings = paintingFigures.map(figure => figure.querySelector('.painting-thumb'));
const paintingModal = document.getElementById('painting-modal');
let paintingIndex = 0;

function showPainting(index) {
  paintingIndex = (index + paintings.length) % paintings.length;
  const { full, title } = paintings[paintingIndex].dataset;
  const img = document.getElementById('painting-modal-img');
  // Hide until the new painting has loaded so the previous one never flashes
  img.style.opacity = '0';
  img.onload = () => { img.style.opacity = '1'; };
  img.src = full;
  if (img.complete && img.naturalWidth) img.style.opacity = '1';
  img.alt = `${title}, watercolor painting`;
  document.getElementById('painting-modal-title').textContent = title;
}

paintings.forEach((thumb, i) => {
  thumb.addEventListener('click', () => {
    showPainting(i);
    openModal('painting-modal');
  });
});

document.querySelectorAll('.painting-step').forEach(button => {
  button.addEventListener('click', () => showPainting(paintingIndex + Number(button.dataset.step)));
});

document.addEventListener('keydown', e => {
  const paintingOpen = !paintingModal.classList.contains('opacity-0');
  if (paintingOpen && e.key === 'ArrowLeft') showPainting(paintingIndex - 1);
  if (paintingOpen && e.key === 'ArrowRight') showPainting(paintingIndex + 1);
});

document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  document.querySelectorAll('#photo-modal, #resume-modal, #painting-modal, .case-modal').forEach(modal => {
    if (!modal.classList.contains('opacity-0')) closeModal(modal);
  });
});

document.querySelectorAll('#photo-modal, #resume-modal, #painting-modal, .case-modal').forEach(modal => {
  modal.addEventListener('transitionend', e => {
    if (e.target === modal && e.propertyName === 'opacity' && modal.classList.contains('opacity-0')) {
      modal.classList.add('hidden');
      if (modal === paintingModal) document.getElementById('painting-modal-img').removeAttribute('src');
    }
  });
});

const nav = document.querySelector('nav');
const navBar = nav.firstElementChild;
const navLinks = document.querySelectorAll('nav a[href^="#"]');

// Mobile menu
const menuToggle = document.getElementById('menu-toggle');
const mobileMenu = document.getElementById('mobile-menu');
const menuBars = menuToggle.querySelectorAll('.menu-bar');

function setMenu(open) {
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  mobileMenu.classList.toggle('grid-rows-[1fr]', open);
  mobileMenu.classList.toggle('grid-rows-[0fr]', !open);
  menuBars[0].classList.toggle('translate-y-[6.5px]', open);
  menuBars[0].classList.toggle('rotate-45', open);
  menuBars[1].classList.toggle('opacity-0', open);
  menuBars[2].classList.toggle('-translate-y-[6.5px]', open);
  menuBars[2].classList.toggle('-rotate-45', open);
}

const menuIsOpen = () => menuToggle.getAttribute('aria-expanded') === 'true';

menuToggle.addEventListener('click', () => setMenu(!menuIsOpen()));
mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('click', e => {
  if (menuIsOpen() && !nav.contains(e.target)) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menuIsOpen()) setMenu(false);
});
window.matchMedia('(min-width: 1024px)').addEventListener('change', e => {
  if (e.matches) setMenu(false);
});

const targets = new Map();
navLinks.forEach(link => {
  const target = document.querySelector(link.getAttribute('href'));
  if (target) targets.set(link, target);
});

navLinks.forEach(link => {
  link.addEventListener('click', e => {
    e.preventDefault();
    const target = targets.get(link);
    if (!target) return;

    const targetTop = target.getBoundingClientRect().top + window.scrollY - navBar.offsetHeight - 16;
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  });
});

const roles = [
  "Designer and engineer based in Brooklyn",
  "Painting major turned coder",
  "Bread baker and watercolor enthusiast"
];

const roleEl = document.getElementById('role-text');
let roleIndex = 0;

function typeRole(text, i = 0) {
  if (i === 0) roleEl.textContent = '';
  if (i < text.length) {
    roleEl.textContent += text[i];
    setTimeout(() => typeRole(text, i + 1), 50);
  } else {
    setTimeout(eraseRole, 1000);
  }
}

function eraseRole() {
  const text = roleEl.textContent;
  if (text.length > 0) {
    roleEl.textContent = text.slice(0, -1);
    setTimeout(eraseRole, 20);
  } else {
    roleIndex = (roleIndex + 1) % roles.length;
    setTimeout(() => typeRole(roles[roleIndex]), 400);
  }
}

typeRole(roles[roleIndex]);

// Sidebar watercolor: move the hover spotlight with the cursor
const sidebar = document.querySelector('aside');
const watercolorReveal = sidebar?.querySelector('.watercolor-reveal');

sidebar?.addEventListener('pointermove', e => {
  if (e.pointerType !== 'mouse' || !watercolorReveal) return;
  const rect = sidebar.getBoundingClientRect();
  watercolorReveal.style.setProperty('--x', `${e.clientX - rect.left}px`);
  watercolorReveal.style.setProperty('--y', `${e.clientY - rect.top}px`);
});
