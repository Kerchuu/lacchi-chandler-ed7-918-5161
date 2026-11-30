'use strict';

const categories = {
  arts: 'Arts & culture',
  outdoors: 'Outdoors',
  family: 'Family',
};

const events = [
  {
    title: 'Courtyard Art Walk', category: 'arts', date: '2026-12-05', day: 'Sat, Dec 5 · 4–7 p.m.',
    location: 'Downtown Chandler', admission: 'Free',
    summary: 'Explore small outdoor exhibits and meet local makers on a self-guided walk.',
    access: 'Use the step-free courtyard entrance from the street. Seating is available near the check-in area.',
  },
  {
    title: 'Desert Birds at Dawn', category: 'outdoors', date: '2026-12-06', day: 'Sun, Dec 6 · 8–9 a.m.',
    location: 'Southeast Chandler', admission: 'Free · Sample registration',
    summary: 'Join a quiet morning walk to look for birds near the water and along desert trails.',
    access: 'The first half mile follows a compacted path. An accessible viewing area is available at the meeting point.',
  },
  {
    title: 'Family Story Trail', category: 'family', date: '2026-12-12', day: 'Sat, Dec 12 · 10–11:30 a.m.',
    location: 'West Chandler', admission: 'Free',
    summary: 'Follow short story stops, try a take-home activity and explore the park at your own pace.',
    access: 'Story stops have large print. The route is paved with benches and accessible restrooms nearby.',
  },
];

const districts = { west: 'West Chandler', airpark: 'Airpark Area', downtown: 'Downtown' };
const types = { industrial: 'Industrial', office: 'Office', retail: 'Retail' };
const properties = [
  { name: 'Copperline Commerce Center', type: 'industrial', district: 'west', area: 62000, zoning: 'Light industrial', access: 'Sample highway and freight connections', utilities: 'Sample three-phase service and fiber', status: 'Available' },
  { name: 'Juniper Technology Park', type: 'industrial', district: 'airpark', area: 41000, zoning: 'Employment / flex', access: 'Sample access via an industrial collector road', utilities: 'Sample fiber and municipal water', status: 'Available' },
  { name: 'Ocotillo Exchange', type: 'office', district: 'downtown', area: 28500, zoning: 'Mixed-use employment', access: 'Sample downtown transit and pedestrian access', utilities: 'Sample dual fiber and municipal water', status: 'Available' },
  { name: 'Cactus Courtyard', type: 'retail', district: 'downtown', area: 8400, zoning: 'Neighborhood commercial', access: 'Sample storefront access and shared parking', utilities: 'Sample standard commercial electric and fiber', status: 'Available' },
];

const byId = (id) => document.getElementById(id);
const storageKey = 'lacchi-chandler-published-v1';
const dialog = byId('detail-dialog');
const editor = byId('draft-form');
const titleInput = byId('draft-title');
const summaryInput = byId('draft-summary');
const accessInput = byId('draft-access');
const publishButton = byId('publish-draft');
const preview = byId('draft-preview');
let previouslyFocused = null;
let previewEvent = null;
let publishedEvent = readPublished();
let activeProperty = null;

function make(tag, content, className) {
  const element = document.createElement(tag);
  if (content) element.textContent = content;
  if (className) element.className = className;
  return element;
}

function readPublished() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && typeof saved.title === 'string' && typeof saved.summary === 'string' && typeof saved.access === 'string') {
      return staffEvent(saved.title, saved.summary, saved.access);
    }
  } catch {
    // The prototype can still publish for the current page when local storage is unavailable.
  }
  return null;
}

function savePublished(event) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(event));
    return true;
  } catch {
    return false;
  }
}

function staffEvent(title, summary, access) {
  return {
    title, summary, access, category: 'outdoors', date: '2026-12-12', day: 'Sat, Dec 12 · 1–2 p.m.',
    location: 'Northeast Chandler', admission: 'Free',
  };
}

function infoList(rows) {
  const list = make('dl', '', 'details');
  for (const [label, value] of rows) list.append(make('dt', label), make('dd', value));
  return list;
}

function action(label, accessibleName, onClick) {
  const button = make('button', label, 'text-button');
  button.type = 'button';
  button.setAttribute('aria-label', accessibleName);
  button.addEventListener('click', onClick);
  return button;
}

function emptyMessage(group) {
  return make('p', `No ${group} match these filters. Try widening your search.`, 'empty');
}

function eventCard(event) {
  const card = make('article', '', 'event-card');
  const frame = make('div', '', 'event-photo');
  const photo = make('img');
  photo.src = `assets/${event.category}.webp`;
  photo.alt = '';
  photo.loading = 'lazy';
  photo.width = 720;
  photo.height = 480;
  frame.append(photo);
  const body = make('div', '', 'event-content');
  body.append(
    make('p', categories[event.category], 'eyebrow'),
    make('h3', event.title),
    make('p', event.day),
    make('p', event.summary),
    action('View event details', `View event: ${event.title}`, () => openEvent(event)),
  );
  card.append(frame, body);
  return card;
}

function renderEvents() {
  const category = byId('event-category').value;
  const when = byId('event-when').value;
  const current = publishedEvent ? [...events, publishedEvent] : events;
  const matches = current.filter((event) => {
    const dateMatches = when === 'all' || (when === 'weekend' && event.date <= '2026-12-06') || (when === 'month' && event.date.startsWith('2026-12'));
    return dateMatches && (category === 'all' || event.category === category);
  });
  byId('event-count').textContent = `${matches.length} sample ${matches.length === 1 ? 'event' : 'events'}`;
  byId('event-results').replaceChildren(...(matches.length ? matches.map(eventCard) : [emptyMessage('events')]));
}

function areaFor(area) {
  return `${area.toLocaleString('en-US')} sq ft`;
}

function propertyCard(property) {
  const item = make('article', '', 'property-card');
  const name = make('div');
  name.append(make('p', districts[property.district], 'eyebrow'), make('h3', property.name));
  const facts = make('div');
  facts.append(make('p', areaFor(property.area), 'property-area'), make('p', types[property.type]));
  item.append(name, facts, action('View property', `View property: ${property.name}`, () => openProperty(property)));
  return item;
}

function renderProperties() {
  const type = byId('property-type').value;
  const district = byId('property-district').value;
  const size = byId('property-size').value;
  const matches = properties.filter((property) => {
    const propertySize = property.area < 20000 ? 'small' : property.area < 50000 ? 'medium' : 'large';
    return (type === 'all' || property.type === type) && (district === 'all' || property.district === district) && (size === 'all' || propertySize === size);
  });
  byId('property-count').textContent = `${matches.length} sample ${matches.length === 1 ? 'property' : 'properties'}`;
  byId('property-results').replaceChildren(...(matches.length ? matches.map(propertyCard) : [emptyMessage('properties')]));
}

function openDialog(label, title, content) {
  previouslyFocused = document.activeElement;
  byId('dialog-label').textContent = label;
  byId('dialog-title').textContent = title;
  byId('dialog-body').replaceChildren(...content);
  dialog.showModal();
}

function openEvent(event) {
  byId('packet-actions').hidden = true;
  openDialog(`${categories[event.category]} · Sample event`, event.title, [
    make('p', event.summary),
    infoList([['When', event.day], ['Location', event.location], ['Admission', event.admission], ['Accessibility', event.access]]),
  ]);
}

function openProperty(property) {
  activeProperty = property;
  byId('packet-actions').hidden = false;
  byId('packet-request').hidden = false;
  byId('packet-form').reset();
  byId('packet-form').hidden = true;
  byId('packet-confirmation').hidden = true;
  byId('packet-confirmation').replaceChildren();
  openDialog(`${types[property.type]} · Fictional listing`, property.name, [
    infoList([
      ['District', districts[property.district]], ['Area', areaFor(property.area)], ['Status', property.status], ['Zoning', property.zoning], ['Access', property.access], ['Utilities', property.utilities],
    ]),
  ]);
}

function showPreview(event) {
  preview.replaceChildren(
    make('h3', event.title),
    make('p', event.summary),
    infoList([['When', event.day], ['Location', event.location], ['Accessibility', event.access]]),
  );
  byId('preview-placeholder').hidden = true;
  preview.hidden = false;
}

function routeFromHash() {
  const hash = location.hash.slice(1);
  return hash === 'business' || hash === 'staff' ? hash : 'visit';
}

function showView(view, moveFocus) {
  for (const panel of document.querySelectorAll('[data-view]')) panel.hidden = panel.dataset.view !== view;
  for (const link of document.querySelectorAll('nav [data-route]')) {
    if (link.dataset.route === view) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  if (moveFocus) {
    window.scrollTo(0, 0);
    byId(`${view}-heading`).focus({ preventScroll: true });
  }
}

for (const id of ['event-category', 'event-when']) byId(id).addEventListener('change', renderEvents);
for (const id of ['property-type', 'property-size', 'property-district']) byId(id).addEventListener('change', renderProperties);

document.querySelectorAll('[data-route]').forEach((link) => {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    const route = link.dataset.route;
    if (`#${route}` !== location.hash) history.pushState(null, '', `#${route}`);
    showView(route, true);
  });
});
window.addEventListener('hashchange', () => showView(routeFromHash(), true));
byId('skip-link').addEventListener('click', (event) => {
  event.preventDefault();
  byId('main').focus();
});
byId('jump-events').addEventListener('click', (event) => {
  event.preventDefault();
  byId('events-heading').focus();
  byId('events').scrollIntoView();
});

byId('dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => previouslyFocused?.focus());
byId('packet-request').addEventListener('click', () => {
  byId('packet-form').hidden = false;
  byId('packet-request').hidden = true;
  byId('packet-email').focus();
});
byId('packet-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const confirmation = byId('packet-confirmation');
  const copy = `Sample site packet: ${activeProperty.name}\nDistrict: ${districts[activeProperty.district]}\nArea: ${areaFor(activeProperty.area)}\nZoning: ${activeProperty.zoning}\nAccess: ${activeProperty.access}\nUtilities: ${activeProperty.utilities}\nFictional property. Demo request only; no email was sent.`;
  const download = make('a', 'Download the sample site packet');
  download.href = `data:text/plain;charset=utf-8,${encodeURIComponent(copy)}`;
  download.download = 'sample-chandler-site-packet.txt';
  confirmation.replaceChildren(make('p', 'Sample packet ready. No email was sent.'), download);
  confirmation.hidden = false;
  byId('packet-form').reset();
  byId('packet-form').hidden = true;
  download.focus();
});

editor.addEventListener('input', () => {
  previewEvent = null;
  preview.hidden = true;
  byId('preview-placeholder').hidden = false;
  publishButton.disabled = true;
  byId('draft-state').textContent = 'Draft';
  byId('editor-status').textContent = '';
  for (const input of [titleInput, summaryInput, accessInput]) input.setCustomValidity('');
});
editor.addEventListener('submit', (event) => {
  event.preventDefault();
  const values = [titleInput.value.trim(), summaryInput.value.trim(), accessInput.value.trim()];
  titleInput.setCustomValidity(values[0] ? '' : 'Enter an event title.');
  summaryInput.setCustomValidity(values[1] ? '' : 'Enter an event summary.');
  accessInput.setCustomValidity(values[2].length >= 12 ? '' : 'Enter at least 12 characters of visitor access details.');
  if (!editor.reportValidity()) return;
  previewEvent = staffEvent(...values);
  showPreview(previewEvent);
  byId('draft-state').textContent = 'Ready to publish';
  byId('editor-status').textContent = 'Preview ready. Review the public listing, then publish the sample.';
  publishButton.disabled = false;
});
publishButton.addEventListener('click', () => {
  if (!previewEvent) return;
  publishedEvent = previewEvent;
  const stored = savePublished(publishedEvent);
  renderEvents();
  byId('draft-state').textContent = 'Published';
  byId('editor-status').textContent = stored ? 'Published to the sample calendar in this browser.' : 'Published to the sample calendar for this session.';
  byId('published-link').hidden = false;
  previewEvent = null;
  byId('published-link').focus();
  publishButton.disabled = true;
});

if (publishedEvent) {
  titleInput.value = publishedEvent.title;
  summaryInput.value = publishedEvent.summary;
  accessInput.value = publishedEvent.access;
  byId('draft-state').textContent = 'Published';
  byId('published-link').hidden = false;
  showPreview(publishedEvent);
}
renderEvents();
renderProperties();
showView(routeFromHash(), false);
