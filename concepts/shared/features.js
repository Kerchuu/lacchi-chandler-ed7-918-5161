(() => {
  'use strict';

  const mount = document.getElementById('sample-tools');
  if (!mount) return;

  const categories = { arts: 'Arts & culture', outdoors: 'Outdoors', family: 'Family' };
  const types = { industrial: 'Industrial', office: 'Office', retail: 'Retail' };
  const districts = { west: 'West Chandler', airpark: 'Airpark Area', downtown: 'Downtown' };
  const events = [
    { title: 'Courtyard Art Walk', category: 'arts', date: '2026-12-05', day: 'Sat, Dec 5 · 4–7 p.m.', location: 'Downtown Chandler', admission: 'Free', summary: 'Explore small outdoor exhibits and meet local makers on a self-guided walk.', access: 'Use the step-free courtyard entrance from the street. Seating is available near the check-in area.' },
    { title: 'Desert Birds at Dawn', category: 'outdoors', date: '2026-12-06', day: 'Sun, Dec 6 · 8–9 a.m.', location: 'Southeast Chandler', admission: 'Free · Sample registration', summary: 'Join a quiet morning walk to look for birds near the water and along desert trails.', access: 'The first half mile follows a compacted path. An accessible viewing area is available at the meeting point.' },
    { title: 'Family Story Trail', category: 'family', date: '2026-12-12', day: 'Sat, Dec 12 · 10–11:30 a.m.', location: 'West Chandler', admission: 'Free', summary: 'Follow short story stops, try a take-home activity and explore the park at your own pace.', access: 'Story stops have large print. The route is paved with benches and accessible restrooms nearby.' },
  ];
  const properties = [
    { name: 'Copperline Commerce Center', type: 'industrial', district: 'west', area: 62000, zoning: 'Light industrial', access: 'Sample highway and freight connections', utilities: 'Sample three-phase service and fiber', status: 'Available' },
    { name: 'Juniper Technology Park', type: 'industrial', district: 'airpark', area: 41000, zoning: 'Employment / flex', access: 'Sample access via an industrial collector road', utilities: 'Sample fiber and municipal water', status: 'Available' },
    { name: 'Ocotillo Exchange', type: 'office', district: 'downtown', area: 28500, zoning: 'Mixed-use employment', access: 'Sample downtown transit and pedestrian access', utilities: 'Sample dual fiber and municipal water', status: 'Available' },
    { name: 'Cactus Courtyard', type: 'retail', district: 'downtown', area: 8400, zoning: 'Neighborhood commercial', access: 'Sample storefront access and shared parking', utilities: 'Sample standard commercial electric and fiber', status: 'Available' },
  ];

  const isVisit = mount.dataset.conceptTools === 'visit';
  const label = isVisit ? 'events' : 'properties';
  const singular = isVisit ? 'event' : 'property';
  const heading = make('h2', isVisit ? 'Chandler event calendar' : 'Chandler site finder', 'sample-heading');
  heading.id = 'sample-tools-heading';
  heading.tabIndex = -1;
  const guideHeading = make('h2', isVisit ? 'Visitor guide' : 'Business guide', 'sample-heading');
  guideHeading.id = 'sample-tools-guide-heading';
  guideHeading.tabIndex = -1;
  const status = make('p', '', 'sample-count');
  status.setAttribute('role', 'status');
  status.id = isVisit ? 'sample-event-count' : 'sample-property-count';
  const results = make('div', '', isVisit ? 'sample-event-list' : 'sample-property-list');
  results.id = isVisit ? 'sample-event-results' : 'sample-property-results';
  const group = make('div', '', 'sample-filters');
  group.setAttribute('role', 'group');
  group.setAttribute('aria-label', 'Filter ' + label);

  const fields = isVisit ? [
    ['sample-event-when', 'When', { all: 'Any date', weekend: 'December 5–6', month: 'December 2026' }],
    ['sample-event-category', 'Category', { all: 'All categories', ...categories }],
  ] : [
    ['sample-property-type', 'Property type', { all: 'All types', ...types }],
    ['sample-property-size', 'Floor area', { all: 'Any size', small: 'Under 20,000 sq ft', medium: '20,000–49,999 sq ft', large: '50,000+ sq ft' }],
    ['sample-property-district', 'District', { all: 'All districts', ...districts }],
  ];
  const controls = Object.fromEntries(fields.map(([id, field, options]) => [id, addFilter(id, field, options)]));
  const clear = make('button', 'Clear filters', 'sample-control sample-clear');
  clear.type = 'button';
  clear.id = 'sample-clear-filters';
  clear.setAttribute('aria-controls', results.id);
  clear.addEventListener('click', () => {
    resetFilters();
    render();
  });
  group.append(clear);

  const dialog = make('dialog', '', 'sample-detail');
  dialog.id = 'sample-detail';
  const dialogTitle = make('h2', '', 'sample-heading');
  dialogTitle.id = 'sample-detail-title';
  dialog.setAttribute('aria-labelledby', dialogTitle.id);
  const dialogType = make('p', '', 'sample-kicker');
  const dialogBody = make('div', '', 'sample-detail-body');
  const close = make('button', 'Close', 'sample-control sample-dialog-close');
  close.id = 'sample-detail-close';
  close.type = 'button';
  close.autofocus = true;
  close.addEventListener('click', () => dialog.close());
  dialog.append(close, dialogType, dialogTitle, dialogBody);
  let opener;
  dialog.addEventListener('close', () => opener?.focus());

  const intro = make('div', '', 'sample-intro');
  const introCopy = make('div');
  introCopy.append(
    make('p', 'Interactive prototype', 'sample-kicker'),
    heading,
    make('p', isVisit
      ? 'Filter fictional events by date or category. Open a listing for time, location and visitor access details.'
      : 'Filter fictional listings by type, size and district. Open a property to see site details and download its sample packet.'),
  );
  intro.append(introCopy, jump(isVisit ? 'Open the visitor guide' : 'Open the business guide', '#sample-tools-guide'));
  const guide = isVisit ? buildGuide([
    ['Things to do', 'Choose a morning outdoors, a family outing, or an evening with local art. Start with a category and compare what fits your plans.', [['Arts & culture', 'arts'], ['Outdoors', 'outdoors'], ['Family', 'family']]],
    ['Plan your trip', 'Before leaving, open your calendar listing to check when and where to go. Review route surfaces, seating and any accessibility details that affect your visit.', [['Check the calendar', 'all']]],
  ]) : buildGuide([
    ['Business resources', 'Before choosing a location, collect your floor-area needs, intended use, timeline and questions about zoning or utilities. The listings show where those details would appear.', [['Check industrial sites', 'industrial'], ['Check retail sites', 'retail']]],
    ['Market basics', 'Compare the same fields across districts to understand the sample inventory. These listings demonstrate the comparison workflow and should not be used to make a real location decision.', [['See the sample inventory', 'all']]],
  ]);

  mount.setAttribute('role', 'region');
  mount.setAttribute('aria-labelledby', heading.id);
  mount.append(intro, group, status, results, guide, dialog);
  render();

  document.addEventListener('click', (event) => {
    const anchor = event.target.closest('a');
    if (!anchor || event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
    const target = anchor.getAttribute('href');
    if (target !== '#sample-tools' && target !== '#sample-tools-guide') return;
    const preset = anchor.dataset.sampleFilter;
    if (preset === 'all' || Object.hasOwn(isVisit ? categories : types, preset)) {
      resetFilters();
      controls[isVisit ? 'sample-event-category' : 'sample-property-type'].value = preset;
      render();
    }
    requestAnimationFrame(() => (target === '#sample-tools' ? heading : guideHeading).focus({ preventScroll: true }));
  });

  function make(tag, content, className) {
    const element = document.createElement(tag);
    if (content) element.textContent = content;
    if (className) element.className = className;
    return element;
  }

  function jump(label, href, preset) {
    const link = make('a', label, 'sample-link');
    link.href = href;
    if (preset) link.dataset.sampleFilter = preset;
    return link;
  }

  function addFilter(id, label, options) {
    const field = make('label', label, 'sample-field');
    const control = make('select');
    control.id = id;
    control.setAttribute('aria-controls', results.id);
    for (const [value, text] of Object.entries(options)) {
      const option = make('option', text);
      option.value = value;
      control.append(option);
    }
    control.addEventListener('change', render);
    field.append(control);
    group.append(field);
    return control;
  }

  function resetFilters() {
    for (const field of Object.values(controls)) field.value = 'all';
  }

  function render() {
    const matches = isVisit ? events.filter(matchesEvent) : properties.filter(matchesProperty);
    status.textContent = matches.length + ' sample ' + (matches.length === 1 ? singular : label);
    const empty = make('p', 'No ' + label + ' match these filters. Try a different selection or clear the filters.', 'sample-empty');
    results.replaceChildren(...(matches.length ? matches.map(isVisit ? eventCard : propertyCard) : [empty]));
  }

  function matchesEvent(event) {
    const when = controls['sample-event-when'].value;
    const category = controls['sample-event-category'].value;
    const inWeekend = event.date >= '2026-12-05' && event.date <= '2026-12-06';
    const dateMatches = when === 'all' || (when === 'weekend' && inWeekend) || (when === 'month' && event.date.startsWith('2026-12'));
    return dateMatches && (category === 'all' || category === event.category);
  }

  function matchesProperty(property) {
    const type = controls['sample-property-type'].value;
    const district = controls['sample-property-district'].value;
    const size = controls['sample-property-size'].value;
    const propertySize = property.area < 20000 ? 'small' : property.area < 50000 ? 'medium' : 'large';
    return (type === 'all' || property.type === type) && (district === 'all' || property.district === district) && (size === 'all' || propertySize === size);
  }

  function areaText(area) {
    return area.toLocaleString('en-US') + ' sq ft';
  }

  function eventCard(event) {
    const article = make('article', '', 'sample-event');
    article.dataset.sampleCard = 'event';
    const photo = make('img', '', 'sample-event-photo');
    photo.alt = '';
    photo.src = '../../assets/' + event.category + '.webp';
    photo.loading = 'lazy';
    photo.width = 720;
    photo.height = 480;
    const copy = make('div', '', 'sample-event-copy');
    copy.append(make('p', categories[event.category] + ' · ' + event.location, 'sample-kicker'), make('h3', event.title), make('p', event.day, 'sample-card-time'), make('p', event.summary), detailButton('View event', event.title, () => openEvent(event)));
    article.append(photo, copy);
    return article;
  }

  function propertyCard(property) {
    const article = make('article', '', 'sample-property');
    article.dataset.sampleCard = 'property';
    const name = make('div');
    name.append(make('p', districts[property.district], 'sample-kicker'), make('h3', property.name));
    const stats = make('div', '', 'sample-property-stats');
    stats.append(make('strong', areaText(property.area)), make('span', types[property.type]));
    article.append(name, stats, detailButton('View property', property.name, () => openProperty(property)));
    return article;
  }

  function detailButton(label, title, open) {
    const button = make('button', label, 'sample-control');
    button.type = 'button';
    button.setAttribute('aria-label', label + ': ' + title);
    button.addEventListener('click', () => {
      opener = button;
      open();
    });
    return button;
  }

  function openEvent(event) {
    const rows = [['When', event.day], ['Location', event.location], ['Admission', event.admission], ['Accessibility', event.access]];
    showDetails(event.title, categories[event.category] + ' · Sample event', [make('p', event.summary), detailList(rows)]);
  }

  function openProperty(property) {
    const rows = [
      ['District', districts[property.district]], ['Area', areaText(property.area)], ['Status', property.status],
      ['Zoning', property.zoning], ['Access', property.access], ['Utilities', property.utilities],
    ];
    const packet = make('a', 'Download sample site packet', 'sample-control sample-packet');
    const documentLines = ['Sample site packet: ' + property.name, ...rows.map(([label, value]) => label + ': ' + value), '', 'Fictional property for prototype review.'];
    packet.id = 'sample-packet';
    packet.href = 'data:text/plain;charset=utf-8,' + encodeURIComponent(documentLines.join('\n'));
    packet.download = property.name.toLowerCase().replaceAll(' ', '-') + '-sample-site-packet.txt';
    showDetails(property.name, types[property.type] + ' · Fictional listing', [detailList(rows), packet]);
  }

  function showDetails(title, label, content) {
    dialogTitle.textContent = title;
    dialogType.textContent = label;
    dialogBody.replaceChildren(...content);
    dialog.showModal();
  }

  function detailList(rows) {
    const list = make('dl', '', 'sample-facts');
    for (const [label, value] of rows) {
      list.append(make('dt', label), make('dd', value));
    }
    return list;
  }

  function buildGuide(resources) {
    const guide = make('section', '', 'sample-guide');
    guide.id = 'sample-tools-guide';
    guide.setAttribute('aria-labelledby', guideHeading.id);
    const items = make('div', '', 'sample-guide-items');
    for (const [title, description, links] of resources) {
      const item = make('details');
      const actions = make('div', '', 'sample-guide-actions');
      actions.append(...links.map(([label, preset]) => jump(label, '#sample-tools', preset)));
      item.append(make('summary', title), make('p', description), actions);
      items.append(item);
    }
    guide.append(guideHeading, items);
    return guide;
  }
})();
