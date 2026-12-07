const components = (() => {
  const paths = {
    home: 'm3 11 9-8 9 8m-2-2v12H5V9m4 12v-7h6v7',
    calendar: 'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM8 3v4m8-4v4M3 10h18m-13 5h.01m4 0h.01m4 0h.01',
    spark: 'M12 2v20M2 12h20M5 5l14 14m0-14L5 19',
    moon: 'M20.7 15.1A9 9 0 0 1 8.9 3.3a9 9 0 1 0 11.8 11.8Z',
    sun: 'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19m0-14-1.5 1.5m-11 11L5 19m7-12a5 5 0 1 0 0 10 5 5 0 0 0 0-10Z',
    close: 'm6 6 12 12M18 6 6 18',
    up: 'M12 20V4m-6 6 6-6 6 6',
    file: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Zm0 0v6h6M8 13h8m-8 4h5',
    pin: 'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0ZM12 7.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Z',
    image: 'M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Zm0 12 6-5 4 4 3-3 5 5M8 8h.01',
    github: 'M9 19c-4.5 1.4-4.5-2.4-6.3-2.9M15 22v-3.8a3.4 3.4 0 0 0-.9-2.6c3-.3 6.1-1.5 6.1-6.7a5.1 5.1 0 0 0-1.4-3.5 4.7 4.7 0 0 0-.1-3.5S17.5 1.5 15 3.2a13.5 13.5 0 0 0-6 0C6.5 1.5 5.3 1.9 5.3 1.9a4.7 4.7 0 0 0-.1 3.5 5.1 5.1 0 0 0-1.4 3.5c0 5.2 3.1 6.4 6.1 6.7a3.4 3.4 0 0 0-.9 2.6V22',
    linkedin: 'M3 9h4v12H3zM3 4.5a2 2 0 1 0 4 0 2 2 0 0 0-4 0ZM11 21V9h4v2a4 4 0 0 1 4-2c2 0 3 1.5 3 4v8h-4v-7a1.5 1.5 0 0 0-3 0v7Z',
    facebook: 'M14 21v-8h3l.5-4H14V7c0-1 .3-2 2-2h2V2h-3c-3 0-5 2-5 5v2H7v4h3v8Z',
    twitter: 'M22 5a8 8 0 0 1-2.3.6A4 4 0 0 0 21.5 3a8 8 0 0 1-2.6 1 4 4 0 0 0-6.8 3.6A11.5 11.5 0 0 1 3.8 3.5a4 4 0 0 0 1.3 5.4 4 4 0 0 1-1.8-.5c0 2 1.4 3.6 3.2 4a4 4 0 0 1-1.8.1 4 4 0 0 0 3.7 2.8A8 8 0 0 1 2 17.1a11.4 11.4 0 0 0 17.5-9.6V7A8 8 0 0 0 22 5Z',
    address: 'M6 3h14v18H6zM3 7h5M3 12h5m-5 5h5m8-4h-4a3 3 0 0 0-3 3h10a3 3 0 0 0-3-3Zm-2-7a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z',
    app: 'M3 4h18v16H3Zm8 5-3 3 3 3m2-6 3 3-3 3',
    design: 'M12 2a10 10 0 1 0 10 10 10 10 0 0 0-10-10ZM7 12h10M9 15c.5 1 1.5 1.5 3 1.5s2.5-.5 3-1.5',
    mentor: 'M8 4h13v12h-9m3 4h4m-2-4v4M5 9a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm-3 9a3 3 0 0 1 6 0v2H2Z',
    briefcase: 'M3 7h18v14H3zM8 7V4h8v3M3 13h18m-11 0v2h4v-2',
    compass: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm4 6-2 6-6 2 2-6Z',
    education: 'm2 9 10-5 10 5-10 5Zm4 2v6c3 3 9 3 12 0v-6m4-2v6',
    code: 'm8 6-6 6 6 6m8-12 6 6-6 6m-3-14-2 16',
    layers: 'm12 2 10 5-10 5L2 7Zm10 10-10 5-10-5m20 5-10 5-10-5',
    award: 'M12 3a6 6 0 1 0 0 12 6 6 0 0 0 0-12ZM8 14l-1 7 5-2 5 2-1-7',
    trophy: 'M8 3h8v8a4 4 0 0 1-8 0Zm4 12v5m-4 1h8M8 6H4v2a4 4 0 0 0 4 4m8-6h4v2a4 4 0 0 1-4 4',
    mail: 'M3 5h18v14H3Zm1 1 8 7 8-7',
    phone: 'M8 3H4c-1 0-1 2-1 3 0 8 7 15 15 15 1 0 3 0 3-1v-4l-5-2-2 3a12 12 0 0 1-7-7l3-2Z',
    download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
    shield: 'M12 2 4 5v6c0 5 3.2 8.5 8 11 4.8-2.5 8-6 8-11V5Zm-3 9 2 2 4-4',
    users: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-4M9 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8Zm7 0a4 4 0 0 1 0 8',
    chart: 'M3 3v18h18M8 16v-4m5 4V7m5 9v-7',
    clipboard: 'M9 4H5a1 1 0 0 0-1 1v15a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-4M9 2h6v5H9zM8 11h8m-8 4h8m-8 3h5',
    heartPulse: 'M20.3 4.7a5.5 5.5 0 0 0-7.8 0l-.5.5-.5-.5a5.5 5.5 0 0 0-7.8 7.8L12 21l8.3-8.5a5.5 5.5 0 0 0 0-7.8ZM3 12h5l2-3 3 6 2-3h6',
    microscope: 'M6 21h14m-9 0v-3m-4 0h8a5 5 0 0 0 0-10m-5 7H5m5-13 4 2-4 8-4-2Zm0 10-1 2',
    healthCross: 'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm7 5v8m-4-4h8',
    camera: 'M3 7h4l2-3h6l2 3h4a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Zm9 3a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z',
    ball: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 5 4 3-1.5 5h-5L8 10Zm0 0V2m4 8 5-1.5m-6.5 6.5 3 5m-8-5-3 5M8 10 3 8.5',
    search: 'M10 3a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm5 12 6 6',
    droplet: 'M12 2c3 4 7 8 7 12a7 7 0 0 1-14 0c0-4 4-8 7-12Zm-3 12a3 3 0 0 0 3 3',
  };
  const themes = { peach: 'code', sky: 'layers', sand: 'spark' };

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function icon(name, className) {
    const namespace = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(namespace, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '1.65');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    if (className) svg.classList.add(className);
    const path = document.createElementNS(namespace, 'path');
    path.setAttribute('d', Object.hasOwn(paths, name) ? paths[name] : paths.spark);
    if (name === 'facebook' || name === 'twitter') path.setAttribute('fill', 'currentColor');
    svg.append(path);
    return svg;
  }

  function text(value, fallback = '') {
    if (typeof value === 'number' && Number.isFinite(value)) return String(value);
    return typeof value === 'string' && value.trim() ? value.trim() : fallback;
  }

  function records(value) {
    return Array.isArray(value) ? value.filter((item) => item && text(item.title)) : [];
  }

  function externalUrl(value) {
    if (typeof value !== 'string') return '';
    try {
      const url = new URL(value);
      return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
    } catch {
      return '';
    }
  }

  function assetUrl(value, directory, extension) {
    const input = text(value).replace(/^\.\//, '');
    const prefix = `assets/${directory}/`;
    if (!input.startsWith(prefix) || /[?#\\]|%2f|%5c/i.test(input)) return '';
    try {
      const url = new URL(input, document.baseURI);
      const root = new URL(prefix, document.baseURI);
      return url.pathname.startsWith(root.pathname) && extension.test(url.pathname) ? url.href : '';
    } catch {
      return '';
    }
  }

  function externalLink(label, url, className) {
    const link = element('a', className, label);
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link;
  }

  function image(url, alt, options = {}) {
    const img = element('img');
    img.alt = alt;
    img.decoding = 'async';
    img.loading = options.priority ? 'eager' : 'lazy';
    if (options.priority) img.fetchPriority = 'high';
    img.addEventListener('error', () => img.remove(), { once: true });
    img.src = url;
    return img;
  }

  function imageUrl(value) {
    return assetUrl(value, 'images', /\.(?:avif|gif|jpe?g|png|svg|webp)$/i);
  }

  function projectVisual(project, forceImage = false) {
    const explicitCover = imageUrl(project.image);
    const fallback = !explicitCover && !forceImage && Array.isArray(project.gallery)
      ? project.gallery.find((item) => item?.fallbackCover && imageUrl(item.image))
      : null;
    const cover = fallback || project;
    const theme = Object.hasOwn(themes, project.theme) ? project.theme : 'peach';
    const visual = element('div', 'project-visual');
    visual.dataset.theme = theme;
    if (cover.format === 'tall') visual.classList.add('project-visual-tall');
    const preview = element('div', 'preview-window');
    preview.setAttribute('aria-hidden', 'true');
    preview.append(icon(text(project.icon, themes[theme])));
    visual.append(preview);
    const url = explicitCover || imageUrl(fallback?.image);
    if (url) {
      const photo = image(url, text(cover.imageAlt), { priority: forceImage });
      if (!forceImage && text(cover.imagePosition)) photo.style.objectPosition = cover.imagePosition;
      visual.append(photo);
    }
    return visual;
  }

  function projectCard(project, category, open) {
    const card = element('article', 'project-card');
    const body = element('div', 'project-body');
    const button = element('button', 'project-open');
    button.type = 'button';
    button.setAttribute('aria-haspopup', 'dialog');
    button.setAttribute('aria-label', `View project details for ${text(project.title)}`);
    button.addEventListener('click', () => open(project, category, button));
    const type = element('p', 'project-category inline-icon');
    if (text(project.icon)) type.append(icon(project.icon));
    type.append(text(project.type, category));
    body.append(element('h2', '', text(project.title)), type);
    const cue = element('span', 'project-cue', 'View details');
    cue.setAttribute('aria-hidden', 'true');
    body.append(cue);
    card.append(projectVisual(project), body, button);
    return card;
  }

  function tagList(tags, fallback) {
    const labels = Array.isArray(tags) ? tags.map((tag) => text(tag)).filter(Boolean) : [];
    if (labels.length === 0) return fallback ? element('p', 'empty-message', fallback) : null;
    const list = element('ul', 'tag-list');
    for (const label of labels) list.append(element('li', '', label));
    return list;
  }

  function entryList(items, fallback, linkLabel) {
    const entries = records(items);
    if (entries.length === 0) return element('p', 'empty-message', fallback);
    const list = element('ul', 'entry-list');
    for (const entry of entries) {
      const item = element('li');
      const photoUrl = imageUrl(entry.image);
      const content = photoUrl ? element('div') : item;
      if (text(entry.language)) content.lang = entry.language;
      const period = text(entry.period);
      const symbol = text(entry.icon);
      if (period || symbol) {
        const meta = element('div', 'entry-meta');
        if (symbol) meta.append(icon(symbol, 'card-icon'));
        if (period) {
          const date = element('p', 'entry-period');
          date.append(icon('calendar'), element('span', '', period));
          meta.append(date);
        }
        content.append(meta);
      }
      content.append(element('h3', '', text(entry.title)));
      const subtitle = text(entry.subtitle, text(entry.organization));
      if (subtitle) content.append(element('p', 'entry-subtitle', subtitle));
      if (text(entry.description)) content.append(element('p', 'prose', text(entry.description)));
      const url = externalUrl(entry.url);
      if (url && linkLabel) content.append(externalLink(linkLabel, url, 'entry-link'));
      if (photoUrl) {
        item.classList.add('entry-with-photo');
        const photo = image(photoUrl, text(entry.imageAlt));
        if (entry.format === 'tall') photo.classList.add('entry-photo-tall');
        if (text(entry.imagePosition)) photo.style.objectPosition = entry.imagePosition;
        if (text(entry.language)) photo.lang = entry.language;
        photo.addEventListener('error', () => item.classList.remove('entry-with-photo'), { once: true });
        item.append(content, photo);
      }
      list.append(item);
    }
    return list;
  }

  return { element, icon, text, records, externalUrl, imageUrl, assetUrl, externalLink, image, projectVisual, projectCard, tagList, entryList };
})();
