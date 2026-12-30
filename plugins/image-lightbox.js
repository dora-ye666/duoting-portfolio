/* Image Lightbox plugin · 零依赖图片灯箱
   Auto-binds every [data-lightbox] element by event delegation, so images added
   later (for example certificates) need no extra JavaScript. */
(() => {
  'use strict';

  if (window.PortfolioLightbox) return;

  const SELECTOR = '[data-lightbox]';
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  const readTrigger = (trigger) => {
    const thumbnail = trigger.tagName === 'IMG' ? trigger : trigger.querySelector('img');
    return {
      src: trigger.dataset.lightboxSrc || (thumbnail && (thumbnail.currentSrc || thumbnail.src)) || '',
      alt: trigger.dataset.lightboxAlt || (thumbnail && thumbnail.alt) || '',
      title: trigger.dataset.lightboxTitle || '图片预览',
      caption: trigger.dataset.lightboxCaption || '',
      group: trigger.dataset.lightboxGroup || ''
    };
  };

  let dialog = null;
  let imageEl = null;
  let titleEl = null;
  let captionEl = null;
  let counterEl = null;
  let prevBtn = null;
  let nextBtn = null;
  let zoomBtn = null;
  let closeBtn = null;

  const state = {
    group: [],
    index: 0,
    scale: 1,
    x: 0,
    y: 0,
    dragging: false,
    startX: 0,
    startY: 0,
    originX: 0,
    originY: 0,
    lastFocus: null
  };

  const getGroup = (trigger) => {
    const all = Array.from(document.querySelectorAll(SELECTOR));
    const groupName = trigger.dataset.lightboxGroup || '';
    if (!groupName) return [trigger];
    return all.filter((item) => item.dataset.lightboxGroup === groupName && item.getClientRects().length > 0);
  };

  const applyTransform = () => {
    if (!imageEl) return;
    imageEl.style.transform = state.scale === 1 ? '' : 'translate3d(' + state.x + 'px,' + state.y + 'px,0) scale(' + state.scale + ')';
    imageEl.classList.toggle('is-zoomed', state.scale > 1);
    imageEl.classList.toggle('is-dragging', state.dragging);
    zoomBtn.textContent = state.scale > 1 ? '− 还原' : '＋ 放大';
    zoomBtn.setAttribute('aria-label', state.scale > 1 ? '还原图片大小' : '放大图片');
    zoomBtn.setAttribute('aria-pressed', String(state.scale > 1));
  };

  const resetZoom = () => {
    state.scale = 1;
    state.x = 0;
    state.y = 0;
    state.dragging = false;
    applyTransform();
  };

  const showCurrent = () => {
    const trigger = state.group[state.index];
    if (!trigger) return;
    const item = readTrigger(trigger);
    imageEl.src = item.src;
    imageEl.alt = item.alt || item.title;
    titleEl.textContent = item.title;
    captionEl.textContent = item.caption;
    captionEl.hidden = !item.caption;
    if (item.caption) dialog.setAttribute('aria-describedby', 'lightbox-caption');
    else dialog.removeAttribute('aria-describedby');
    counterEl.textContent = String(state.index + 1).padStart(2, '0') + ' / ' + String(state.group.length).padStart(2, '0');
    const hasMultiple = state.group.length > 1;
    prevBtn.hidden = !hasMultiple;
    nextBtn.hidden = !hasMultiple;
    resetZoom();
  };

  const navigate = (direction) => {
    if (state.group.length < 2) return;
    state.index = (state.index + direction + state.group.length) % state.group.length;
    showCurrent();
  };

  const toggleZoom = () => {
    if (state.scale > 1) {
      resetZoom();
      return;
    }
    state.scale = 2.15;
    state.x = 0;
    state.y = 0;
    applyTransform();
  };

  const endDrag = (event) => {
    if (!state.dragging) return;
    state.dragging = false;
    try { imageEl.releasePointerCapture(event.pointerId); } catch (error) {}
    applyTransform();
  };

  const ensureDialog = () => {
    if (dialog) return;

    dialog = document.createElement('dialog');
    dialog.className = 'lightbox';
    dialog.id = 'image-lightbox';
    dialog.setAttribute('aria-labelledby', 'lightbox-title');
    dialog.innerHTML = [
      '<div class="lightbox__shell">',
      '  <div class="lightbox__bar">',
      '    <p class="lightbox__counter" aria-live="polite"></p>',
      '    <button class="lightbox__close" type="button"><span>关闭</span><kbd aria-hidden="true">Esc</kbd></button>',
      '  </div>',
      '  <div class="lightbox__viewport">',
      '    <button class="lightbox__nav lightbox__nav--prev" type="button" aria-label="上一张图片">←</button>',
      '    <img class="lightbox__img" id="lightbox-image" alt="" draggable="false">',
      '    <button class="lightbox__nav lightbox__nav--next" type="button" aria-label="下一张图片">→</button>',
      '  </div>',
      '  <div class="lightbox__footer">',
      '    <div class="lightbox__copy"><h2 class="lightbox__title" id="lightbox-title"></h2><p class="lightbox__caption" id="lightbox-caption"></p></div>',
      '    <button class="lightbox__zoom" type="button" aria-label="放大图片" aria-pressed="false">＋ 放大</button>',
      '  </div>',
      '</div>'
    ].join('');

    document.body.appendChild(dialog);

    imageEl = dialog.querySelector('.lightbox__img');
    titleEl = dialog.querySelector('.lightbox__title');
    captionEl = dialog.querySelector('.lightbox__caption');
    counterEl = dialog.querySelector('.lightbox__counter');
    prevBtn = dialog.querySelector('.lightbox__nav--prev');
    nextBtn = dialog.querySelector('.lightbox__nav--next');
    zoomBtn = dialog.querySelector('.lightbox__zoom');
    closeBtn = dialog.querySelector('.lightbox__close');

    closeBtn.addEventListener('click', () => dialog.close());
    prevBtn.addEventListener('click', () => navigate(-1));
    nextBtn.addEventListener('click', () => navigate(1));
    zoomBtn.addEventListener('click', toggleZoom);

    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('cancel', (event) => {
      event.preventDefault();
      dialog.close();
    });
    dialog.addEventListener('close', () => {
      document.documentElement.classList.remove('lightbox-open');
      resetZoom();
      if (state.lastFocus && state.lastFocus.isConnected) {
        state.lastFocus.focus({ preventScroll: true });
      }
    });

    imageEl.addEventListener('dblclick', toggleZoom);
    imageEl.addEventListener('pointerdown', (event) => {
      if (state.scale <= 1) return;
      event.preventDefault();
      state.dragging = true;
      state.startX = event.clientX;
      state.startY = event.clientY;
      state.originX = state.x;
      state.originY = state.y;
      imageEl.setPointerCapture(event.pointerId);
      applyTransform();
    });
    imageEl.addEventListener('pointermove', (event) => {
      if (!state.dragging) return;
      const maxX = imageEl.clientWidth * (state.scale - 1) / 2;
      const maxY = imageEl.clientHeight * (state.scale - 1) / 2;
      state.x = clamp(state.originX + event.clientX - state.startX, -maxX, maxX);
      state.y = clamp(state.originY + event.clientY - state.startY, -maxY, maxY);
      applyTransform();
    });
    imageEl.addEventListener('pointerup', endDrag);
    imageEl.addEventListener('pointercancel', endDrag);

    document.addEventListener('keydown', (event) => {
      if (!dialog.open) return;
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        navigate(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        navigate(1);
      } else if (event.key === '+' || event.key === '=') {
        event.preventDefault();
        if (state.scale === 1) toggleZoom();
      } else if (event.key === '-' || event.key === '0') {
        event.preventDefault();
        resetZoom();
      }
    });

    window.addEventListener('resize', () => {
      if (dialog.open) resetZoom();
    });
  };

  const openFrom = (trigger) => {
    const item = readTrigger(trigger);
    if (!item.src) return;
    ensureDialog();
    state.group = getGroup(trigger);
    state.index = Math.max(state.group.indexOf(trigger), 0);
    state.lastFocus = document.activeElement instanceof HTMLElement ? document.activeElement : trigger;
    showCurrent();

    if (typeof dialog.showModal === 'function') {
      dialog.showModal();
      document.documentElement.classList.add('lightbox-open');
      closeBtn.focus();
    } else {
      window.open(item.src, '_blank', 'noopener');
    }
  };

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target.closest(SELECTOR) : null;
    if (!target) return;
    event.preventDefault();
    openFrom(target);
  });

  window.PortfolioLightbox = {
    open: (trigger) => openFrom(trigger),
    close: () => { if (dialog && dialog.open) dialog.close(); }
  };
})();
