(() => {
  const { element, icon, text, records, externalUrl, imageUrl, assetUrl, externalLink, image,
    projectVisual, projectCard, tagList, entryList } = components;
  const profile = portfolio.profile || {};
  const site = portfolio.site || {};
  const get = (id) => document.getElementById(id);
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const name = text(profile.name);
  const profession = text(profile.profession, 'Public Health Graduate');
  const description = text(profile.description);
  const socials = [
    ['Facebook', 'facebook'], ['LinkedIn', 'linkedin'], ['Twitter', 'twitter'], ['GitHub', 'github'],
  ].map(([label, key]) => [label, key, externalUrl(profile[key])]);

  function renderProfile() {
    const wordmark = get('wordmark');
    const brand = Array.isArray(profile.brand) ? profile.brand.map((part) => text(part)).filter(Boolean) : [];
    const mark = brand.length ? brand : (name ? name.split(/\s+/) : ['Public Health', 'Portfolio']);
    wordmark.replaceChildren(mark[0]);
    if (mark.length > 1) wordmark.append(' ', element('span', '', mark.slice(1).join(' ')));
    get('profile-name').textContent = name || profession;
    const role = get('profile-role');
    role.textContent = profession;
    role.hidden = !name;
    const specialization = get('profile-specialization');
    specialization.textContent = text(profile.specialization);
    specialization.hidden = !specialization.textContent;
    get('profile-description').textContent = description;
    const bio = get('about-description');
    const paragraphs = Array.isArray(profile.about) ? profile.about : [profile.about];
    for (const paragraph of paragraphs) {
      if (text(paragraph)) bio.append(element('p', '', text(paragraph)));
    }
    bio.hidden = !bio.childElementCount;
    get('footer-name').textContent = name || 'Public Health Portfolio';
    get('footer-year').textContent = new Date().getFullYear();

    const frame = get('portrait-frame');
    const fallback = element('span');
    fallback.setAttribute('role', 'img');
    fallback.setAttribute('aria-label', 'Profile image unavailable');
    fallback.append(icon('image'));
    frame.append(fallback);
    const url = imageUrl(profile.image);
    if (url) {
      fallback.hidden = true;
      const photo = image(url, text(profile.imageAlt, name ? 'Profile photo of ' + name : 'Profile photo'), { priority: true });
      photo.addEventListener('error', () => { fallback.hidden = false; }, { once: true });
      frame.append(photo);
    }
  }

  function renderMetadata() {
    document.title = name ? name + ' | Public Health Portfolio' : 'Public Health Portfolio';
    const summary = text(site.description, description);
    for (const selector of ['[property="og:title"]', '[name="twitter:title"]']) {
      document.querySelector('meta' + selector).content = document.title;
    }
    if (summary) {
      for (const selector of ['[name="description"]', '[property="og:description"]', '[name="twitter:description"]']) {
        document.querySelector('meta' + selector).content = summary;
      }
    }
    const url = externalUrl(site.url);
    const sameAs = socials.map((social) => social[2]).filter(Boolean);
    const person = { '@context': 'https://schema.org', '@type': 'Person', jobTitle: profession };
    if (name) person.name = name;
    if (description) person.description = description;
    if (url) person.url = url;
    if (sameAs.length) person.sameAs = sameAs;
    get('person-data').textContent = JSON.stringify(person);
  }

  function contactLink(label, href, className) {
    if (href.startsWith('https:')) return externalLink(label, href, className);
    const link = element('a', className, label);
    link.href = href;
    const domainStart = label.lastIndexOf('@') + 1;
    if (href.startsWith('mailto:') && domainStart > 0) {
      link.replaceChildren(label.slice(0, domainStart), element('wbr'), label.slice(domainStart));
    }
    return link;
  }

  function contactRow(label, symbol, value, href) {
    const row = element('li');
    const badge = element('span', 'contact-icon');
    badge.append(icon(symbol));
    const content = element('div');
    content.append(element('span', 'contact-label', label));
    const detail = href
      ? contactLink(value, href, 'contact-value')
      : element('span', 'contact-value', value || 'Not listed yet');
    if (href?.startsWith('https:')) detail.setAttribute('aria-label', value + ' on ' + label);
    detail.classList.toggle('muted', !value);
    content.append(detail);
    row.append(badge, content);
    return row;
  }

  function renderContact() {
    const email = text(profile.email);
    const [local, domain] = email.split('@');
    const validEmail = /^[^\s@]+@(?:[\w-]+\.)+[a-z\d-]+$/i.test(email);
    const mail = validEmail ? 'mailto:' + encodeURIComponent(local) + '@' + domain : '';
    const phone = text(profile.phone);
    const dialNumber = phone.replace(/[\s().-]/g, '');
    const call = /^\+?\d{5,15}$/.test(dialNumber) ? 'tel:' + dialNumber : '';
    const linkedin = externalUrl(profile.linkedin);
    const location = text(profile.location);
    const shortcuts = get('profile-socials');
    for (const [label, symbol, href] of [...socials, ['Email', 'mail', mail], ['Phone', 'phone', call]]) {
      if (!href) continue;
      const link = contactLink('', href, 'social-item');
      if (href.startsWith('https:')) link.dataset.network = symbol;
      link.title = label;
      link.setAttribute('aria-label', label);
      link.append(icon(symbol));
      shortcuts.append(link);
    }
    shortcuts.hidden = !shortcuts.childElementCount;

    const sidebar = get('profile-contact');
    const contacts = get('contact-list');
    if (mail) sidebar.append(contactRow('Email', 'mail', email, mail));
    if (call) sidebar.append(contactRow('Phone', 'phone', phone, call));
    if (location) sidebar.append(contactRow('Location', 'pin', location));
    contacts.append(contactRow('Email', 'mail', mail ? email : '', mail));
    if (call) contacts.append(contactRow('Phone', 'phone', phone, call));
    contacts.append(
      contactRow('LinkedIn', 'linkedin', linkedin ? 'View profile' : '', linkedin),
      contactRow('Location', 'pin', location),
    );
    const intro = get('contact-intro');
    intro.textContent = text(portfolio.contact?.intro);
    intro.hidden = !intro.textContent;
  }

  function renderEntries() {
    const services = records(portfolio.services);
    if (!services.length) get('services').hidden = true;
    for (const [index, service] of services.entries()) {
      const card = element('article', 'detail-card service-card');
      const heading = element('h3', 'inline-icon');
      heading.append(icon(text(service.icon, 'spark'), 'card-icon'), text(service.title));
      card.classList.toggle('card-warm', index % 4 === 0 || index % 4 === 3);
      card.append(heading);
      if (text(service.description)) card.append(element('p', '', text(service.description)));
      get('service-list').append(card);
    }

    const experience = [...records(portfolio.work), ...records(portfolio.internships)];
    get('work-list').append(entryList(experience, 'No experience added yet.'));
    get('education-list').append(entryList(portfolio.education, 'No education added yet.'));
    const organizations = records(portfolio.organizations);
    if (organizations.length) {
      get('organizations-list').append(entryList(organizations));
      get('organizations').hidden = false;
    }
    const optional = [
      ['certifications', portfolio.certifications, 'View certificate'],
      ['achievements', portfolio.achievements, 'View achievement'],
    ];
    for (const [id, items, label] of optional) {
      if (!records(items).length) continue;
      get(id + '-list').append(entryList(items, '', label));
      get(id).hidden = false;
      get('credentials').hidden = false;
    }

    const skills = portfolio.skills ?? {};
    const technical = Array.isArray(skills.technical) ? skills.technical : [];
    const software = Array.isArray(skills.software) ? skills.software : [];
    const workTags = tagList([...new Set([...technical, ...software])]);
    const softTags = tagList(skills.soft);
    if (workTags) get('technical-list').append(workTags);
    if (softTags) get('soft-list').append(softTags);
    get('technical-list').parentElement.hidden = !workTags;
    get('soft-list').parentElement.hidden = !softTags;
    get('skills').hidden = !workTags && !softTags;

    const cvUrl = assetUrl(portfolio.cv?.file, 'documents', /\.pdf$/i);
    const action = get('profile-cv');
    if (cvUrl) {
      const link = element('a', 'button button-primary', 'Download Resume');
      link.href = cvUrl;
      link.download = '';
      link.prepend(icon('download'));
      action.append(link);
    } else {
      const link = element('a', 'button button-primary', 'View Resume');
      link.href = '#resume';
      link.dataset.route = '';
      link.prepend(icon('file'));
      action.append(link);
    }
  }

  function setupProjects() {
    const grid = get('project-grid');
    const filters = get('project-filters');
    const dialog = get('project-dialog');
    const dialogContent = get('dialog-content');
    let opener;

    function openProject(project, category, button) {
      opener = button;
      get('dialog-title').textContent = text(project.title);
      dialogContent.replaceChildren(element('p', 'project-category', text(project.type, category)));
      if (imageUrl(project.image)) dialogContent.append(projectVisual(project, true));
      const details = text(project.details, text(project.summary));
      const tags = tagList(project.tags);
      if (details) dialogContent.append(element('p', 'prose', details));
      const detailSections = records(project.detailSections);
      if (detailSections.length) {
        const sections = element('div', 'project-detail-sections');
        for (const item of detailSections) {
          const section = element('section', 'detail-card');
          const paragraph = element('p', 'prose', text(item.description));
          if (text(item.language)) paragraph.lang = item.language;
          const heading = element('h3', 'inline-icon');
          if (text(item.icon)) heading.append(icon(item.icon, 'card-icon'));
          heading.append(text(item.title));
          section.append(heading, paragraph);
          sections.append(section);
        }
        dialogContent.append(sections);
      }
      const gallery = element('div', 'project-gallery');
      for (const item of Array.isArray(project.gallery) ? project.gallery : []) {
        const url = imageUrl(item?.image);
        if (!url) continue;
        const figure = element('figure');
        const photo = image(url, text(item.imageAlt));
        if (text(item.imagePosition)) photo.style.objectPosition = item.imagePosition;
        photo.addEventListener('error', () => { figure.hidden = true; }, { once: true });
        figure.append(photo);
        if (text(item.caption)) figure.append(element('figcaption', '', text(item.caption)));
        gallery.append(figure);
      }
      if (gallery.childElementCount) dialogContent.append(gallery);
      if (tags) dialogContent.append(tags);
      const actions = element('div', 'dialog-actions');
      for (const [label, value] of [['View project', project.liveUrl], ['View source', project.sourceUrl]]) {
        const url = externalUrl(value);
        if (url) actions.append(externalLink(label, url, 'button button-secondary'));
      }
      if (actions.childElementCount) dialogContent.append(actions);
      dialog.showModal();
      document.documentElement.classList.add('modal-open');
    }

    get('dialog-close').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener('close', () => {
      if (dialog.open) return;
      document.documentElement.classList.remove('modal-open');
      opener?.focus({ preventScroll: true });
      dialogContent.replaceChildren();
    });

    const projects = records(portfolio.projects).map((project) => {
      const category = text(project.category, 'Other');
      return { category, card: projectCard(project, category, openProject) };
    });
    if (!projects.length) {
      grid.append(element('p', 'empty-message', 'No projects added yet.'));
      return;
    }
    function display(selection) {
      const visible = selection === null ? projects : projects.filter(({ category }) => selection === category);
      grid.replaceChildren(...visible.map(({ card }) => card));
      return visible.length;
    }
    display(null);

    const available = projects.map(({ category }) => category);
    const preferred = Array.isArray(portfolio.projectCategories) ? portfolio.projectCategories : [];
    const categories = [...new Set([...preferred, ...available])].filter((category) => available.includes(category));
    if (categories.length < 2) return;
    const buttons = [null, ...categories].map((category) => {
      const button = element('button', 'filter-button', category ?? 'All');
      button.type = 'button';
      button.setAttribute('aria-pressed', String(category === null));
      button.setAttribute('aria-controls', 'project-grid');
      button.addEventListener('click', () => {
        const visible = display(category);
        for (const filter of buttons) filter.setAttribute('aria-pressed', String(filter === button));
        get('project-count').textContent = visible + (visible === 1 ? ' project displayed.' : ' projects displayed.');
      });
      return button;
    });
    filters.append(...buttons);
    filters.hidden = false;
  }

  function setupTheme() {
    const toggle = get('theme-toggle');
    const root = document.documentElement;
    const storageKey = 'portfolio-theme';
    const systemTheme = matchMedia('(prefers-color-scheme: dark)');
    let saved;
    try { saved = localStorage.getItem(storageKey); } catch { /* The toggle still works in this page. */ }
    function applyTheme(dark) {
      root.dataset.theme = dark ? 'dark' : 'light';
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.replaceChildren(icon(dark ? 'sun' : 'moon'));
      document.querySelector('meta[name="theme-color"]').content = dark ? '#171a20' : '#f2f5f9';
    }
    toggle.addEventListener('click', () => {
      saved = root.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(saved === 'dark');
      try { localStorage.setItem(storageKey, saved); } catch { /* Storage is optional. */ }
    });
    function syncSystemTheme() {
      if (saved !== 'light' && saved !== 'dark') applyTheme(systemTheme.matches);
    }
    if (saved === 'light' || saved === 'dark') applyTheme(saved === 'dark');
    else syncSystemTheme();
    systemTheme.addEventListener('change', syncSystemTheme);
    toggle.hidden = false;
  }

  function setupNavigation() {
    const nav = get('site-nav');
    const links = [...nav.querySelectorAll('a')];
    const pages = [...document.querySelectorAll('[data-page]')];
    const workspace = document.querySelector('.workspace');
    let active;

    function scrollBehavior() {
      return reducedMotion.matches ? 'instant' : 'smooth';
    }

    function scrollToTop() {
      scrollTo({ top: 0, behavior: scrollBehavior() });
      get('wordmark').focus({ preventScroll: true });
    }

    function showPage(hash, options = {}) {
      const target = get(hash.slice(1));
      const page = target?.closest('[data-page]') || pages[0];
      const changed = active !== page;
      for (const panel of pages) {
        panel.hidden = panel !== page;
        if (changed) panel.classList.toggle('is-entering', panel === page);
      }
      active = page;
      for (const link of links) {
        if (link.hash === '#' + page.id) link.setAttribute('aria-current', 'page');
        else link.removeAttribute('aria-current');
      }
      if (options.top) {
        scrollToTop();
        return;
      }
      if (options.focus) get(page.getAttribute('aria-labelledby')).focus({ preventScroll: true });
      if (target && target !== page && target.closest('[data-page]') && target.getClientRects().length) {
        target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
      } else if (options.focus && page.getBoundingClientRect().top < 65) {
        page.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
      }
    }

    function navigate(event) {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      const link = event.currentTarget;
      if (link.hash === '#top') {
        scrollToTop();
        return;
      }
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      showPage(link.hash, { focus: true, top: link.hasAttribute('data-top') });
    }

    for (const link of [...links, ...document.querySelectorAll('[data-top], [data-route]')]) {
      link.addEventListener('click', navigate);
    }
    document.querySelector('.skip-link').addEventListener('click', (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      const main = get('main');
      main.focus({ preventScroll: true });
      main.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });
    });
    addEventListener('hashchange', () => {
      if (location.hash !== '#main') showPage(location.hash);
    });
    workspace.classList.add('is-enhanced');
    showPage(location.hash);
  }

  function setupCardReveals() {
    if (!('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (!reducedMotion.matches && !target.matches(':focus-within')) target.classList.add('is-revealing');
      }
    }, { threshold: .12 });

    for (const card of document.querySelectorAll('.service-card, .project-card, .entry-list > li, .contact-grid > li')) {
      observer.observe(card);
    }

    function clearReveal(event) {
      if (event.animationName === 'card-reveal') event.target.classList.remove('is-revealing');
    }
    document.addEventListener('animationend', clearReveal);
    document.addEventListener('animationcancel', clearReveal);
  }

  for (const node of document.querySelectorAll('[data-icon]')) node.append(icon(node.dataset.icon));
  renderProfile();
  renderMetadata();
  renderContact();
  renderEntries();
  setupProjects();
  setupTheme();
  setupNavigation();
  setupCardReveals();
})();
