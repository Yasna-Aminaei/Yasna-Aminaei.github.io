(() => {
  const navigationEntry = performance.getEntriesByType?.('navigation')?.[0];
  const isRefresh = navigationEntry?.type === 'reload' || (!navigationEntry && performance.navigation?.type === 1);
  const previewTarget = location.search.startsWith('?') ? location.search.slice(1) : '';
  const previewPageMatch = previewTarget.match(/\/([^/?#]+\.html)(?:[?#]|$)/i);
  const currentFile = previewPageMatch?.[1] || location.pathname.split('/').pop() || 'index.html';
  const isHome = currentFile.toLowerCase() === 'index.html' || currentFile === '';
  if (isRefresh && !isHome) {
    if (previewPageMatch) {
      const homeTarget = previewTarget.replace(/\/[^/?#]+\.html(?=[?#]|$)/i, '/index.html');
      window.location.replace(`${location.origin}/?${homeTarget}`);
    } else {
      window.location.replace('index.html');
    }
    return;
  }

  const loaderStarted = performance.now();
  const loader = document.createElement('div');
  loader.className = 'site-loader';
  loader.setAttribute('role', 'status');
  loader.setAttribute('aria-label', 'Loading Yasna website');
  loader.innerHTML = '<div class="loader-orbit"><span></span><span></span><span></span></div><span class="loader-wordmark">Yasna</span><span class="loader-caption">Loading the research space</span>';
  document.documentElement.classList.add('is-loading');
  document.body.prepend(loader);
  let loaderHidden = false;
  const hideLoader = () => {
    if (loaderHidden) return;
    loaderHidden = true;
    const remaining = Math.max(0, 720 - (performance.now() - loaderStarted));
    window.setTimeout(() => {
      loader.classList.add('is-hidden');
      document.documentElement.classList.remove('is-loading');
      window.setTimeout(() => loader.remove(), 520);
    }, remaining);
  };
  window.addEventListener('load', hideLoader, {once: true});
  window.setTimeout(hideLoader, 2400);

  const body = document.body;
  const menu = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  const themeButtons = document.querySelectorAll('.theme-toggle');

  if (localStorage.getItem('yasna-theme') === 'dark') body.classList.add('dark');
  themeButtons.forEach(button => button.addEventListener('click', () => {
    body.classList.toggle('dark');
    localStorage.setItem('yasna-theme', body.classList.contains('dark') ? 'dark' : 'light');
  }));
  const referenceNav = document.querySelector('.reference-nav');
  if (referenceNav) {
    [['photos.html', 'Photos'], ['contact.html', 'Contact']].forEach(([href, label]) => {
      const alreadyPresent = [...referenceNav.querySelectorAll('a')].some(link => {
        const linkHref = link.getAttribute('href') || '';
        const linkLabel = (link.textContent || '').trim();
        return linkLabel === label || linkHref === href || linkHref.endsWith(`/${href}`);
      });
      if (!alreadyPresent) {
        const link = document.createElement('a');
        link.href = href;
        link.textContent = label;
        referenceNav.insertBefore(link, referenceNav.querySelector('.theme-toggle'));
      }
    });
  }
  if (menu && nav) menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  });
  document.querySelectorAll('[data-year]').forEach(node => node.textContent = new Date().getFullYear());

  const filters = document.querySelectorAll('.filter');
  const search = document.querySelector('#publication-search');
  const rows = document.querySelectorAll('.publication-item');
  const empty = document.querySelector('#empty-state');
  function filterPublications() {
    if (!rows.length) return;
    const active = document.querySelector('.filter.active')?.dataset.filter || 'all';
    const query = (search?.value || '').trim().toLowerCase();
    let visible = 0;
    rows.forEach(row => {
      const matchesType = active === 'all' || row.dataset.type === active;
      const matchesSearch = !query || row.dataset.search.includes(query);
      row.hidden = !(matchesType && matchesSearch);
      if (!row.hidden) visible++;
    });
    if (empty) empty.hidden = visible > 0;
  }
  filters.forEach(filter => filter.addEventListener('click', () => {
    filters.forEach(item => item.classList.remove('active'));
    filter.classList.add('active');
    filterPublications();
  }));
  search?.addEventListener('input', filterPublications);

  const readingFilters = document.querySelectorAll('[data-reading-filter]');
  const readingSearch = document.querySelector('#reading-search');
  const readingRows = document.querySelectorAll('[data-reading-type]');
  const readingEmpty = document.querySelector('[data-reading-empty]');
  const readingCount = document.querySelector('[data-reading-count]');
  function filterReading() {
    if (!readingRows.length) return;
    const active = document.querySelector('[data-reading-filter].active')?.dataset.readingFilter || 'all';
    const query = (readingSearch?.value || '').trim().toLowerCase();
    let visible = 0;
    readingRows.forEach(row => {
      const matchesType = active === 'all' || row.dataset.readingType === active;
      const matchesSearch = !query || row.dataset.readingSearch.includes(query);
      row.hidden = !(matchesType && matchesSearch);
      if (!row.hidden) visible++;
    });
    if (readingEmpty) readingEmpty.hidden = visible > 0;
    if (readingCount) readingCount.textContent = String(visible).padStart(2, '0');
  }
  readingFilters.forEach(filter => filter.addEventListener('click', () => {
    readingFilters.forEach(item => item.classList.remove('active'));
    filter.classList.add('active');
    filterReading();
  }));
  readingSearch?.addEventListener('input', filterReading);
  filterReading();

  async function syncPublications() {
    if (!rows.length) return;
    try {
      const response = await fetch('/api/publications');
      if (!response.ok) return;
      const items = await response.json();
      items.forEach((item, index) => {
        const row = rows[index];
        if (!row) return;
        row.dataset.type = item.type;
        row.dataset.search = `${item.title} ${item.venue}`.toLowerCase();
        row.querySelector('.publication-meta').textContent = `${item.year} · ${item.type} · ${item.venue}`;
        row.querySelector('h2').textContent = item.title;
      });
      filterPublications();
    } catch { /* Static HTML remains usable when opened without the server. */ }
  }
  syncPublications();

  const photoGrid = document.querySelector('[data-photo-grid]');
  const photoCount = document.querySelector('[data-photo-count]');
  const photoLoadError = document.querySelector('[data-photo-load-error]');
  document.querySelector('[data-photo-view="grid-2"]')?.remove();
  const viewOptions = document.querySelectorAll('[data-photo-view]:not([data-photo-view="grid-2"])');
  const cardView = document.querySelector('[data-photo-view="grid-3"]');
  const listView = document.querySelector('[data-photo-view="list"]');
  if (cardView) cardView.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"></rect><rect x="14" y="3" width="7" height="7" rx="1"></rect><rect x="3" y="14" width="7" height="7" rx="1"></rect><rect x="14" y="14" width="7" height="7" rx="1"></rect></svg><span class="view-option-label">Cards</span>';
  if (listView) listView.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13"></path><circle cx="3.5" cy="6" r="1"></circle><circle cx="3.5" cy="12" r="1"></circle><circle cx="3.5" cy="18" r="1"></circle></svg><span class="view-option-label">List</span>';
  const savedPhotoView = localStorage.getItem('yasna-photo-view');
  let photoButtons = [];

  if (photoGrid && savedPhotoView && ['grid-3', 'list'].includes(savedPhotoView)) {
    photoGrid.className = `photo-grid ${savedPhotoView}`;
    viewOptions.forEach(option => option.classList.toggle('active', option.dataset.photoView === savedPhotoView));
  }
  viewOptions.forEach(option => option.addEventListener('click', () => {
    if (!photoGrid) return;
    const view = option.dataset.photoView;
    photoGrid.className = `photo-grid ${view}`;
    viewOptions.forEach(item => item.classList.toggle('active', item === option));
    localStorage.setItem('yasna-photo-view', view);
  }));

  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  const renderPhotos = photos => {
    if (!photoGrid) return;
    photoGrid.innerHTML = photos.map((photo, index) => `<figure class="photo-card"><button type="button" class="photo-open" data-photo-index="${index}" data-photo-src="${escapeHtml(photo.src)}" data-photo-alt="${escapeHtml(photo.alt)}"><img src="${escapeHtml(photo.src)}" alt="${escapeHtml(photo.alt)}" loading="lazy"><span class="photo-veil"></span></button><figcaption><span class="photo-label">${escapeHtml(photo.label)}</span><strong>${escapeHtml(photo.title)}</strong><span>${escapeHtml(photo.description)}</span></figcaption></figure>`).join('');
    photoButtons = [...photoGrid.querySelectorAll('.photo-open')];
    if (photoCount) photoCount.textContent = `${photos.length} photo${photos.length === 1 ? '' : 's'}`;
  };

  const loadPhotos = async () => {
    if (!photoGrid) return;
    try {
      const response = await fetch('photos.json', { cache: 'no-store' });
      if (!response.ok) throw new Error('Unable to load photos');
      const photos = await response.json();
      if (!Array.isArray(photos)) throw new Error('Invalid photo data');
      renderPhotos(photos);
    } catch {
      if (photoLoadError) photoLoadError.hidden = false;
      if (photoCount) photoCount.textContent = 'Photos unavailable';
    }
  };
  loadPhotos();

  const lightbox = document.querySelector('[data-photo-lightbox]');
  const lightboxImage = document.querySelector('[data-lightbox-image]');
  const lightboxCounter = document.querySelector('[data-lightbox-counter]');
  let activePhotoIndex = 0;

  const updateLightbox = index => {
    if (!lightbox || !lightboxImage || !photoButtons.length) return;
    activePhotoIndex = (index + photoButtons.length) % photoButtons.length;
    const button = photoButtons[activePhotoIndex];
    lightboxImage.src = button.dataset.photoSrc;
    lightboxImage.alt = button.dataset.photoAlt || '';
    lightboxImage.classList.remove('is-zoomed');
    if (lightboxCounter) lightboxCounter.textContent = `${activePhotoIndex + 1} / ${photoButtons.length}`;
  };

  const closeLightbox = () => {
    if (lightbox) lightbox.hidden = true;
    document.body.classList.remove('lightbox-open');
  };

  photoGrid?.addEventListener('click', event => {
    const button = event.target.closest('.photo-open');
    if (!button || !lightbox) return;
    updateLightbox(Number(button.dataset.photoIndex || 0));
    lightbox.hidden = false;
    document.body.classList.add('lightbox-open');
  });

  document.querySelector('[data-lightbox-close]')?.addEventListener('click', closeLightbox);
  document.querySelector('[data-lightbox-prev]')?.addEventListener('click', () => updateLightbox(activePhotoIndex - 1));
  document.querySelector('[data-lightbox-next]')?.addEventListener('click', () => updateLightbox(activePhotoIndex + 1));
  document.querySelector('[data-lightbox-zoom]')?.addEventListener('click', () => lightboxImage?.classList.toggle('is-zoomed'));

  document.querySelector('[data-lightbox-save]')?.addEventListener('click', () => {
    if (!lightboxImage?.src) return;
    const link = document.createElement('a');
    link.href = lightboxImage.src;
    link.download = `yasna-photo-${activePhotoIndex + 1}.jpg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
  });

  document.querySelector('[data-lightbox-print]')?.addEventListener('click', () => {
    if (!lightboxImage?.src) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;
    const safeAlt = lightboxImage.alt.replace(/[&<>\"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '\"': '&quot;' }[character]));
    printWindow.document.write(`<html><head><title>Yasna photo ${activePhotoIndex + 1}</title><style>body{margin:0;display:grid;place-items:center;min-height:100vh;background:#fff}img{max-width:95vw;max-height:95vh;object-fit:contain}</style></head><body><img src="${lightboxImage.src}" alt="${safeAlt}"></body></html>`);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  });

  lightbox?.addEventListener('click', event => { if (event.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', event => {
    if (!lightbox || lightbox.hidden) return;
    if (event.key === 'Escape') closeLightbox();
    if (event.key === 'ArrowLeft') updateLightbox(activePhotoIndex - 1);
    if (event.key === 'ArrowRight') updateLightbox(activePhotoIndex + 1);
  });

  const form = document.querySelector('#contact-form');
  form?.addEventListener('submit', async event => {
    event.preventDefault();
    const data = new FormData(form);
    const status = form.querySelector('.form-status');
    const button = form.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    if (status) status.textContent = 'Sending securely…';
    try {
      const response = await fetch('/api/contact', {method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify({name:data.get('name'), email:data.get('email'), message:data.get('message'), website:data.get('website')})});
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Unable to send');
      form.reset();
      if (status) status.textContent = 'Thanks — your message has been received.';
    } catch (error) {
      const subject = encodeURIComponent(`Hello Yasna — ${data.get('name')}`);
      const bodyText = encodeURIComponent(`${data.get('message')}\n\nFrom: ${data.get('name')} (${data.get('email')})`);
      window.location.href = `mailto:hello@yasna.example?subject=${subject}&body=${bodyText}`;
      if (status) status.textContent = 'The server is unavailable, so an email draft was opened instead.';
    } finally { if (button) button.disabled = false; }
  });
})();
