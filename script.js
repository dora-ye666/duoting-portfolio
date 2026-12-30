/* 叶多婷 · 个人网站交互
   No dependencies. Progressive enhancement is handled in CSS. */
(() => {
  'use strict';

  const root = document.documentElement;
  const body = document.body;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const $ = (selector, context = document) => context.querySelector(selector);
  const $$ = (selector, context = document) => Array.from(context.querySelectorAll(selector));

  /* ---------- 1. Scroll reveal ---------- */
  const revealItems = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -7% 0px' });

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

  /* ---------- 2. Stat count-up ---------- */
  const formatCount = (value, decimals, pad) => {
    const formatted = decimals > 0 ? value.toFixed(decimals) : String(Math.round(value));
    return pad > 0 ? formatted.padStart(pad, '0') : formatted;
  };

  const animateCount = (el) => {
    const target = Number(el.dataset.count);
    const decimals = Number(el.dataset.decimals || 0);
    const pad = Number(el.dataset.pad || 0);
    const duration = 1400;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      el.textContent = formatCount(target * eased, decimals, pad);
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = formatCount(target, decimals, pad);
      }
    };

    el.textContent = formatCount(0, decimals, pad);
    requestAnimationFrame(step);
  };

  const counters = $$('[data-count]');
  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    const countObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.55 });
    counters.forEach((counter) => countObserver.observe(counter));
  }

  /* ---------- 3. Header, scroll progress, active nav ---------- */
  const header = $('#site-header');
  const progressBar = $('.scroll-progress');
  const toTop = $('#to-top');
  const heroSection = $('#about');
  const sections = $$('main [data-nav]');
  const navLinks = $$('[data-nav-target]');
  const sectionOffset = 0.34;

  const updateScrollUI = () => {
    const scrollTop = window.scrollY || root.scrollTop;
    const scrollable = root.scrollHeight - window.innerHeight;
    const ratio = scrollable > 0 ? Math.min(Math.max(scrollTop / scrollable, 0), 1) : 0;

    progressBar.style.setProperty('--scroll-progress', ratio.toFixed(4));
    toTop.style.setProperty('--scroll-deg', (ratio * 360).toFixed(1) + 'deg');
    if (heroSection) {
      const heroRect = heroSection.getBoundingClientRect();
      const heroProgress = Math.min(Math.max(-heroRect.top / Math.max(heroRect.height, 1), 0), 1);
      root.style.setProperty('--hero-parallax', heroProgress.toFixed(4));
    }
    header.classList.toggle('is-scrolled', scrollTop > 24);
    toTop.classList.toggle('is-visible', scrollTop > window.innerHeight * 0.72);

    let current = sections[0] ? sections[0].dataset.nav : '';
    const marker = scrollTop + window.innerHeight * sectionOffset;
    sections.forEach((section) => {
      const top = section.getBoundingClientRect().top + scrollTop;
      if (top <= marker) current = section.dataset.nav;
    });

    // At the very bottom, keep the last section highlighted.
    if (window.innerHeight + scrollTop >= root.scrollHeight - 3 && sections.length > 0) {
      current = sections[sections.length - 1].dataset.nav;
    }

    navLinks.forEach((link) => {
      const active = link.dataset.navTarget === current;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  let scrollTicking = false;
  const requestScrollUI = () => {
    if (scrollTicking) return;
    scrollTicking = true;
    requestAnimationFrame(() => {
      updateScrollUI();
      scrollTicking = false;
    });
  };

  window.addEventListener('scroll', requestScrollUI, { passive: true });
  window.addEventListener('resize', requestScrollUI);
  window.addEventListener('load', requestScrollUI);
  updateScrollUI();

  /* ---------- 4. Experience tabs (newest first) ---------- */
  const tablist = $('.role-tabs');
  const panelHost = $('.role-panels');
  const tabRecords = $$('.role-tab')
    .map((tab, index) => ({ tab, panel: $$('.role-panel')[index], start: tab.dataset.start || '' }))
    .filter((record) => record.panel);

  // Newest start date first; entries whose date is still unknown stay at the end.
  tabRecords.sort((a, b) => (b.start || '').localeCompare(a.start || ''));

  tabRecords.forEach((record, index) => {
    if (tablist) tablist.appendChild(record.tab);
    if (panelHost) panelHost.appendChild(record.panel);
    const order = String(index + 1).padStart(2, '0');
    const tabNumber = record.tab.querySelector('.role-tab__num');
    const panelNumber = record.panel.querySelector('.role-panel__index');
    if (tabNumber) tabNumber.textContent = order;
    if (panelNumber) panelNumber.textContent = order;
  });

  const tabs = tabRecords.map((record) => record.tab);
  const panels = tabRecords.map((record) => record.panel);

  const activateTab = (index, moveFocus = false) => {
    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === index;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && moveFocus) tab.focus();
    });

    panels.forEach((panel, panelIndex) => {
      panel.hidden = panelIndex !== index;
    });
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => activateTab(index));

    tab.addEventListener('keydown', (event) => {
      let nextIndex = null;
      switch (event.key) {
        case 'ArrowDown':
        case 'ArrowRight':
          nextIndex = (index + 1) % tabs.length;
          break;
        case 'ArrowUp':
        case 'ArrowLeft':
          nextIndex = (index - 1 + tabs.length) % tabs.length;
          break;
        case 'Home':
          nextIndex = 0;
          break;
        case 'End':
          nextIndex = tabs.length - 1;
          break;
        default:
          return;
      }
      event.preventDefault();
      activateTab(nextIndex, true);
    });
  });

  if (tabs.length) activateTab(0);

  /* ---------- 5. Practice award filters ---------- */
  const filterButtons = $$('.filter-btn[data-filter]');
  const awardCards = $$('[data-award-card]');
  const visibleCount = $('[data-visible-count]');

  const applyFilter = (filter) => {
    filterButtons.forEach((button) => {
      const active = button.dataset.filter === filter;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', String(active));
    });

    let count = 0;
    awardCards.forEach((card) => {
      const matches = filter === 'all' || card.dataset.level === filter;
      card.hidden = !matches;
      if (!matches) return;

      count += 1;
      // If a card was below the fold when a filter was chosen, make sure it
      // enters fully visible instead of waiting for the reveal observer.
      card.classList.add('is-visible');
      card.classList.remove('filter-in');
      void card.offsetWidth;
      card.classList.add('filter-in');
    });

    if (visibleCount) visibleCount.textContent = String(count);
  };

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => applyFilter(button.dataset.filter));
  });

  /* ---------- 6. Bulk certificate archive ---------- */
  const certificateGallery = $('[data-certificate-gallery]');
  const certificateEmpty = $('[data-certificate-empty]');
  const certificateToolbar = $('[data-certificate-toolbar]');
  const certificateFilters = $('[data-certificate-filters]');
  const certificateMore = $('[data-certificate-more]');
  const certificateTotalNodes = $$('[data-certificate-total]');
  const certificateStatNote = $('[data-certificate-stat-note]');

  const rawCertificates = Array.isArray(window.PORTFOLIO_CERTIFICATES)
    ? window.PORTFOLIO_CERTIFICATES
    : [];

  const certificates = rawCertificates
    .map((item, index) => {
      if (!item || typeof item !== 'object' || !item.image) return null;
      return {
        image: String(item.image).trim(),
        title: String(item.title || '证书 ' + (index + 1)).trim(),
        category: String(item.category || '荣誉证书').trim(),
        year: String(item.year || '').trim(),
        issuer: String(item.issuer || '').trim(),
        description: String(item.description || '').trim(),
        alt: String(item.alt || '').trim()
      };
    })
    .filter((item) => item && item.image);

  const setCertificateTotals = () => {
    certificateTotalNodes.forEach((node) => {
      node.textContent = certificates.length
        ? String(certificates.length).padStart(2, '0')
        : '—';
    });
    if (certificateStatNote) {
      certificateStatNote.textContent = certificates.length
        ? '可按类别筛选 · 点击放大'
        : '证书影像整理中';
    }
  };

  const certificateElement = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  if (certificateGallery) {
    const pageSize = 8;
    const cards = [];
    const categories = [];
    let activeCategory = 'all';
    let certificatesExpanded = false;

    setCertificateTotals();

    certificates.forEach((item) => {
      if (!categories.includes(item.category)) categories.push(item.category);
    });

    if (certificates.length > 0) {
      if (certificateEmpty) certificateEmpty.hidden = true;
      if (certificateToolbar) certificateToolbar.hidden = false;
      certificateGallery.hidden = false;
    }

    const buildCaption = (item) =>
      [item.category, item.year, item.issuer, item.description].filter(Boolean).join(' · ');

    certificates.forEach((item, index) => {
      const card = certificateElement('article', 'certificate-card');
      card.dataset.category = item.category;
      card.style.setProperty('--i', Math.min(index, 11));

      const button = certificateElement('button', 'certificate-card__button');
      button.type = 'button';
      button.dataset.lightbox = '';
      button.dataset.lightboxGroup = 'certificates';
      button.dataset.lightboxSrc = item.image;
      button.dataset.lightboxAlt = item.alt || (item.title + '证书图片' + (item.year ? '（' + item.year + '）' : ''));
      button.dataset.lightboxTitle = item.title;
      button.dataset.lightboxCaption = buildCaption(item);
      button.title = item.title;
      button.setAttribute('aria-haspopup', 'dialog');

      const media = certificateElement('span', 'certificate-card__media');
      const image = document.createElement('img');
      image.src = item.image;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      media.appendChild(image);

      const body = certificateElement('span', 'certificate-card__body');
      const title = certificateElement('span', 'certificate-card__title', item.title);
      const meta = certificateElement('span', 'certificate-card__meta');
      meta.appendChild(certificateElement('span', '', [item.category, item.year].filter(Boolean).join(' · ')));
      const arrow = certificateElement('i', '', '↗');
      arrow.setAttribute('aria-hidden', 'true');
      meta.appendChild(arrow);
      body.append(title, meta, certificateElement('span', 'sr-only', '查看大图'));

      button.append(media, body);
      card.appendChild(button);
      card.hidden = true;
      certificateGallery.appendChild(card);
      cards.push({ card, button, item });
    });

    const certificateFilterButtons = [];

    const addCertificateFilter = (value, label, count) => {
      if (!certificateFilters) return;
      const button = certificateElement('button', 'filter-btn certificate-filter-btn');
      button.type = 'button';
      button.dataset.certificateFilter = value;
      button.setAttribute('aria-pressed', String(value === 'all'));
      button.append(document.createTextNode(label + ' '));
      button.appendChild(certificateElement('span', '', String(count).padStart(2, '0')));
      certificateFilters.appendChild(button);
      certificateFilterButtons.push(button);
    };

    if (certificates.length > 0 && certificateFilters) {
      addCertificateFilter('all', '全部', certificates.length);
      categories.forEach((category) => {
        addCertificateFilter(
          category,
          category,
          certificates.filter((item) => item.category === category).length
        );
      });
    }

    const applyCertificateView = () => {
      let matched = 0;
      cards.forEach(({ card, item }) => {
        const match = activeCategory === 'all' || item.category === activeCategory;
        const allowed = match && (certificatesExpanded || matched < pageSize);
        card.hidden = !allowed;
        if (match) matched += 1;
      });

      certificateFilterButtons.forEach((button) => {
        const active = button.dataset.certificateFilter === activeCategory;
        button.classList.toggle('is-active', active);
        button.setAttribute('aria-pressed', String(active));
      });

      if (certificateMore) {
        const moreAvailable = matched > pageSize && !certificatesExpanded;
        certificateMore.hidden = !moreAvailable;
        certificateMore.textContent = moreAvailable ? '显示全部 ' + matched + ' 张' : '显示全部';
        certificateMore.setAttribute('aria-expanded', String(certificatesExpanded));
      }
    };

    certificateFilterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        activeCategory = button.dataset.certificateFilter;
        certificatesExpanded = false;
        applyCertificateView();
      });
    });

    if (certificateMore) {
      certificateMore.addEventListener('click', () => {
        let matched = 0;
        let firstNewCard = null;
        cards.forEach((entry) => {
          const match = activeCategory === 'all' || entry.item.category === activeCategory;
          if (!match) return;
          if (matched === pageSize) firstNewCard = entry;
          matched += 1;
        });
        certificatesExpanded = true;
        applyCertificateView();
        if (firstNewCard) {
          firstNewCard.button.focus({ preventScroll: true });
          firstNewCard.card.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'nearest' });
        }
      });
    }

    applyCertificateView();
  } else {
    setCertificateTotals();
  }

  /* ---------- 7. Club activity reels ---------- */
  const clubVideos = $$('.club-reel__video');

  clubVideos.forEach((video) => {
    const frame = video.closest('.club-reel__frame');
    const syncReelState = () => {
      if (frame) frame.classList.toggle('is-playing', !video.paused && !video.ended);
    };

    video.addEventListener('play', () => {
      clubVideos.forEach((otherVideo) => {
        if (otherVideo !== video && !otherVideo.paused) otherVideo.pause();
      });
      syncReelState();
    });
    video.addEventListener('pause', syncReelState);
    video.addEventListener('ended', syncReelState);
  });

  /* ---------- 8. Copy email ---------- */
  const toast = $('#toast');
  const copyButtons = $$('[data-copy-email]');
  const email = 'duotingye@163.com';
  let toastTimer = 0;

  const showToast = (message) => {
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('is-visible'), 2300);
  };

  const copyEmail = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(email);
      } else {
        const helper = document.createElement('textarea');
        helper.value = email;
        helper.setAttribute('readonly', '');
        helper.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
        body.appendChild(helper);
        helper.select();
        const copied = document.execCommand('copy');
        helper.remove();
        if (!copied) throw new Error('copy failed');
      }
      showToast('邮箱已复制：' + email);
    } catch (error) {
      showToast('复制失败，请手动选择邮箱 ' + email);
    }
  };

  copyButtons.forEach((button) => {
    button.addEventListener('click', copyEmail);
  });

  /* ---------- 9. Gentle pointer reactions (desktop only) ---------- */
  if (finePointer.matches && !reduceMotion.matches) {
    $$('[data-tilt]').forEach((element) => {
      let frame = 0;
      let pointerX = 0;
      let pointerY = 0;

      element.addEventListener('pointermove', (event) => {
        pointerX = event.clientX;
        pointerY = event.clientY;
        if (frame) return;
        frame = requestAnimationFrame(() => {
          frame = 0;
          const rect = element.getBoundingClientRect();
          const x = (pointerX - rect.left) / rect.width;
          const y = (pointerY - rect.top) / rect.height;
          const strength = Number(element.dataset.tilt) || 8;
          element.style.setProperty('--rx', ((0.5 - y) * strength).toFixed(2) + 'deg');
          element.style.setProperty('--ry', ((x - 0.5) * strength).toFixed(2) + 'deg');
          element.style.setProperty('--gx', (x * 100).toFixed(1) + '%');
          element.style.setProperty('--gy', (y * 100).toFixed(1) + '%');
        });
      });

      element.addEventListener('pointerleave', () => {
        if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
        element.style.setProperty('--rx', '0deg');
        element.style.setProperty('--ry', '0deg');
        element.style.setProperty('--gx', '62%');
        element.style.setProperty('--gy', '18%');
      });
    });

    $$('[data-magnetic]').forEach((element) => {
      element.addEventListener('pointermove', (event) => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width - 0.5;
        const y = (event.clientY - rect.top) / rect.height - 0.5;
        element.style.transform = 'translate3d(' + (x * 8).toFixed(2) + 'px,' + (y * 6).toFixed(2) + 'px,0)';
      });

      element.addEventListener('pointerleave', () => {
        element.style.transform = '';
      });

      element.addEventListener('blur', () => {
        element.style.transform = '';
      });
    });

    $$('[data-spotlight]').forEach((element) => {
      element.addEventListener('pointermove', (event) => {
        const rect = element.getBoundingClientRect();
        const x = (event.clientX - rect.left) / rect.width;
        const y = (event.clientY - rect.top) / rect.height;
        element.style.setProperty('--spot-x', (x * 100).toFixed(1) + '%');
        element.style.setProperty('--spot-y', (y * 100).toFixed(1) + '%');
      });

      element.addEventListener('pointerleave', () => {
        element.style.removeProperty('--spot-x');
        element.style.removeProperty('--spot-y');
      });
    });
  }
})();
