const STORAGE_KEY = 'mi-vehiculo.documents.v1';
const SETTINGS_KEY = 'mi-vehiculo.settings.v1';
const DB_NAME = 'mi-vehiculo-files';
const DB_STORE = 'attachments';
const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const today = new Date();
today.setHours(0, 0, 0, 0);
const createId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
const dateAt = (offset) => { const value = new Date(today); value.setDate(value.getDate() + offset); return value.toISOString().slice(0, 10); };
const seed = [
  { id: 'soat', type: 'SOAT', issuer: 'Aseguradora de ejemplo', expiry: dateAt(12), fileId: null, createdAt: Date.now() - 1000 },
  { id: 'license', type: 'Licencia de conducción', issuer: 'Secretaría de Movilidad', expiry: dateAt(410), fileId: null, createdAt: Date.now() - 2000 },
  { id: 'property', type: 'Tarjeta de propiedad', issuer: 'RUNT', expiry: dateAt(900), fileId: null, createdAt: Date.now() - 3000 },
  { id: 'inspection', type: 'Revisión técnico-mecánica', issuer: 'CDA Calle 80', expiry: dateAt(165), fileId: null, createdAt: Date.now() - 4000 },
];
let documents = readDocuments();
let filter = 'Todos';
let search = '';
let sortAscending = true;
let selectedFile = null;
let activeDocumentId = null;
let toastTimer;

function readDocuments() {
  try {
    const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
    return Array.isArray(value) ? value : seed;
  } catch (error) {
    console.error('No se pudieron leer los documentos guardados.', error);
    return seed;
  }
}

function persistDocuments() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(documents)); }
  catch (error) { console.error('No se pudieron guardar los documentos.', error); showToast('No fue posible guardar los cambios.'); }
}

function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(DB_STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('No se pudo abrir el almacenamiento local.'));
  });
}

async function saveAttachment(id, file) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, 'readwrite');
    tx.objectStore(DB_STORE).put(file, id);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { const error = tx.error ?? new Error('No se pudo guardar el archivo.'); db.close(); reject(error); };
  });
}

async function getAttachment(id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, 'readonly');
    const request = tx.objectStore(DB_STORE).get(id);
    request.onsuccess = () => { db.close(); resolve(request.result ?? null); };
    request.onerror = () => { const error = request.error ?? new Error('No se pudo abrir el archivo.'); db.close(); reject(error); };
  });
}

async function removeAttachment(id) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(DB_STORE, 'readwrite');
    tx.objectStore(DB_STORE).delete(id);
    tx.oncomplete = () => { db.close(); resolve(); };
    tx.onerror = () => { const error = tx.error ?? new Error('No se pudo eliminar el archivo.'); db.close(); reject(error); };
  });
}

function daysUntil(date) {
  const target = new Date(`${date}T00:00:00`);
  return Math.ceil((target.getTime() - today.getTime()) / 86_400_000);
}

function statusOf(doc) {
  if (!doc.expiry) return 'Vigente';
  const days = daysUntil(doc.expiry);
  if (days < 0) return 'Vencido';
  if (days <= 30) return 'Por vencer';
  return 'Vigente';
}

function formatDate(value) {
  if (!value) return 'Sin vencimiento';
  return new Intl.DateTimeFormat('es-CO', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${value}T12:00:00`));
}

function relativeDate(value) {
  if (!value) return 'Sin vencimiento';
  const days = daysUntil(value);
  if (days < 0) return `Venció hace ${Math.abs(days)} días`;
  if (days === 0) return 'Vence hoy';
  if (days === 1) return 'Vence mañana';
  return `Vence en ${days} días`;
}

function badgeClass(status) {
  return status === 'Vigente' ? 'good' : status === 'Por vencer' ? 'warning' : 'expired';
}

function documentIcon(type) {
  const content = type.toLowerCase().includes('licencia')
    ? '<circle cx="12" cy="8" r="3"/><path d="M5 20a7 7 0 0 1 14 0M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z"/>'
    : type.toLowerCase().includes('propiedad')
      ? '<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm7 0v5h5M9 13h6m-6 4h6"/>'
      : type.toLowerCase().includes('técnico') || type.toLowerCase().includes('tecnico')
        ? '<path d="m5 12 4 4L19 6"/><circle cx="12" cy="12" r="9"/>'
        : '<path d="M7 3h7l5 5v12a1 1 0 0 1-1 1H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm7 0v5h5M9 13h6m-6 4h6"/>';
  return `<svg viewBox="0 0 24 24" aria-hidden="true">${content}</svg>`;
}

function sortedDocs(list) {
  return [...list].sort((a, b) => sortAscending ? (a.expiry || '9999').localeCompare(b.expiry || '9999') : (b.expiry || '').localeCompare(a.expiry || ''));
}

function rowMarkup(doc) {
  const status = statusOf(doc);
  return `<article class="doc-row" role="button" tabindex="0" data-id="${escapeAttr(doc.id)}" aria-label="${escapeAttr(`${doc.type}, ${status}, ${formatDate(doc.expiry)}`)}"><span class="doc-icon">${documentIcon(doc.type)}</span><span class="doc-main"><strong>${escapeHTML(doc.type)}</strong><span class="doc-subtitle">${escapeHTML(doc.issuer)}${doc.fileId ? ' · Archivo adjunto' : ''}</span></span><span class="doc-end"><span class="badge ${badgeClass(status)}">${status}</span><span class="doc-date">${formatDate(doc.expiry)}</span></span></article>`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
const escapeAttr = escapeHTML;

function render() {
  const active = sortedDocs(documents.filter((doc) => {
    const matchesFilter = filter === 'Todos' || statusOf(doc) === filter;
    const matchesSearch = `${doc.type} ${doc.issuer}`.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  }));
  $('#all-documents').innerHTML = active.length ? active.map(rowMarkup).join('') : '<div class="empty-state">No encontramos documentos con esos filtros.</div>';
  $('#home-documents').innerHTML = sortedDocs(documents).slice(0, 3).map(rowMarkup).join('') || '<div class="empty-state">Agrega tu primer documento para tenerlo a mano.</div>';
  $('#list-count').textContent = `${active.length} ${active.length === 1 ? 'documento' : 'documentos'}`;
  $$('.filter-chip').forEach((chip) => { const selected = chip.dataset.filter === filter; chip.classList.toggle('selected', selected); chip.setAttribute('aria-pressed', String(selected)); });
  const upcoming = sortedDocs(documents.filter((doc) => doc.expiry && daysUntil(doc.expiry) >= 0 && daysUntil(doc.expiry) <= 30));
  const expired = documents.filter((doc) => statusOf(doc) === 'Vencido').length;
  const valid = documents.filter((doc) => statusOf(doc) !== 'Vencido').length;
  $('#valid-count').textContent = String(valid);
  $('#soon-card').hidden = upcoming.length === 0;
  if (upcoming[0]) {
    $('#soon-title').textContent = `${upcoming.length} ${upcoming.length === 1 ? 'documento' : 'documentos'} por vencer`;
    $('#soon-description').textContent = `${upcoming[0].type} · ${relativeDate(upcoming[0].expiry).toLowerCase()}`;
    $('.open-document').dataset.id = upcoming[0].id;
  }
  if (expired) {
    $('#status-title').textContent = 'Revisa tus documentos';
  } else {
    $('#status-title').textContent = 'Estado de tus documentos';
  }
  renderTimeline();
}

function renderTimeline() {
  const ordered = sortedDocs(documents.filter((doc) => doc.expiry && daysUntil(doc.expiry) >= 0));
  $('#timeline').innerHTML = ordered.length ? ordered.map((doc) => {
    const date = new Date(`${doc.expiry}T12:00:00`);
    const status = statusOf(doc);
    return `<div class="timeline-item ${status === 'Por vencer' ? 'warning' : ''}"><div class="timeline-date"><strong>${new Intl.DateTimeFormat('es-CO', { day: '2-digit' }).format(date)}</strong><span>${new Intl.DateTimeFormat('es-CO', { month: 'short' }).format(date).replace('.', '')}</span></div><i class="timeline-dot"></i><article class="timeline-card"><strong>${escapeHTML(doc.type)}</strong><span>${relativeDate(doc.expiry)} · ${escapeHTML(doc.issuer)}</span></article></div>`;
  }).join('') : '<div class="empty-state">Aún no hay fechas de vencimiento próximas.</div>';
}

function showToast(message) {
  const toast = $('#toast');
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
}

function navigate(tab) {
  $$('.screen').forEach((screen) => screen.classList.toggle('active', screen.id === `screen-${tab}`));
  $$('.nav-item').forEach((button) => {
    const active = button.dataset.tab === tab;
    button.classList.toggle('active', active);
    if (active) button.setAttribute('aria-current', 'page'); else button.removeAttribute('aria-current');
  });
  $('.fab').hidden = tab === 'recordatorios';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function openAddModal() {
  selectedFile = null;
  $('#document-form').reset();
  delete $('#document-form').dataset.editId;
  $('#doc-file').required = false;
  $('#modal-title').textContent = 'Agregar documento';
  $('#upload-title').textContent = 'Adjunta una foto o PDF';
  $('#upload-subtitle').textContent = 'Se guarda de forma privada en este dispositivo';
  $('#form-error').textContent = '';
  $('#document-modal').showModal();
}

async function openDetail(id) {
  const doc = documents.find((item) => item.id === id);
  if (!doc) return;
  activeDocumentId = id;
  const status = statusOf(doc);
  const detail = $('#detail-body');
  detail.innerHTML = `<div class="modal-handle"></div><div class="detail-top"><span class="doc-icon">${documentIcon(doc.type)}</span><div><h2 id="detail-title">${escapeHTML(doc.type)}</h2><p>${escapeHTML(doc.issuer)}</p></div></div><div class="detail-meta"><span>Estado</span><strong><span class="badge ${badgeClass(status)}">${status}</span></strong></div><div class="detail-meta"><span>Vencimiento</span><strong>${formatDate(doc.expiry)}</strong></div><div class="detail-meta"><span>Tiempo restante</span><strong>${relativeDate(doc.expiry)}</strong></div>${doc.fileId ? '<div id="file-preview-container"></div>' : '<p class="doc-subtitle">No hay archivo adjunto. Puedes agregarlo al editar este documento.</p>'}<div class="detail-actions"><button type="button" data-action="edit-doc">Editar fecha y datos</button><button class="danger" type="button" data-action="delete-doc">Eliminar</button></div>`;
  $('#detail-modal').showModal();
  if (doc.fileId) {
    try {
      const file = await getAttachment(doc.fileId);
      if (file && activeDocumentId === id) {
        const url = URL.createObjectURL(file);
        const container = $('#file-preview-container');
        if (!container) { URL.revokeObjectURL(url); return; }
        if (file.type.startsWith('image/')) container.innerHTML = `<img class="file-preview" src="${url}" alt="Archivo de ${escapeAttr(doc.type)}"><a class="file-link" href="${url}" download="${escapeAttr(file.name || `${doc.type}.jpg`)}">Descargar archivo</a>`;
        else container.innerHTML = `<a class="file-link" href="${url}" target="_blank" rel="noopener">Abrir PDF · ${escapeHTML(file.name || 'documento.pdf')}</a>`;
        detail.querySelector('.detail-actions')?.setAttribute('data-file-url', url);
      }
    } catch (error) { console.error(error); showToast('No pudimos abrir el archivo guardado.'); }
  }
}

function closeDetail() {
  const url = $('.detail-actions')?.dataset.fileUrl;
  if (url) URL.revokeObjectURL(url);
  $('#detail-modal').close();
}

async function saveForm(event) {
  event.preventDefault();
  const errorBox = $('#form-error');
  const expiry = $('#doc-expiry').value;
  if (expiry && daysUntil(expiry) < 0) { errorBox.textContent = 'La fecha de vencimiento debe ser hoy o una fecha futura.'; return; }
  const id = createId();
  const fileId = selectedFile ? createId() : null;
  try {
    if (selectedFile && fileId) await saveAttachment(fileId, selectedFile);
    const doc = { id, type: $('#doc-type').value, issuer: $('#doc-name').value.trim(), expiry, fileId, createdAt: Date.now() };
    documents = [...documents, doc];
    persistDocuments();
    $('#document-modal').close();
    render();
    showToast('Documento guardado en este dispositivo.');
  } catch (error) {
    console.error('No se pudo guardar el documento.', error);
    if (fileId) await removeAttachment(fileId).catch((cleanupError) => console.error(cleanupError));
    errorBox.textContent = 'No se pudo guardar. Revisa el espacio disponible e inténtalo de nuevo.';
  }
}

async function deleteActiveDocument() {
  const doc = documents.find((item) => item.id === activeDocumentId);
  if (!doc || !window.confirm(`¿Eliminar ${doc.type} de este dispositivo?`)) return;
  if (doc.fileId) await removeAttachment(doc.fileId);
  documents = documents.filter((item) => item.id !== activeDocumentId);
  persistDocuments();
  closeDetail();
  render();
  showToast('Documento eliminado.');
}

async function activateReminders() {
  const switchButton = $('#reminder-toggle');
  if (switchButton.getAttribute('aria-checked') === 'true') {
    switchButton.setAttribute('aria-checked', 'false');
    try { localStorage.setItem(SETTINGS_KEY, 'false'); } catch (error) { console.error(error); }
    showToast('Recordatorios desactivados.');
    return;
  }
  if ('Notification' in window && Notification.permission === 'default') {
    try { await Notification.requestPermission(); }
    catch (error) { console.error('El navegador no permitió solicitar notificaciones.', error); }
  }
  switchButton.setAttribute('aria-checked', 'true');
  try { localStorage.setItem(SETTINGS_KEY, 'true'); } catch (error) { console.error(error); }
  const notified = dispatchDueNotifications();
  showToast(notified ? 'Aviso enviado para tus próximos vencimientos.' : 'Avisos activados. Revisa las fechas en esta app.');
}

function dispatchDueNotifications() {
  if (!('Notification' in window) || Notification.permission !== 'granted' || localStorage.getItem(SETTINGS_KEY) !== 'true') return 0;
  let sent = 0;
  documents.filter((doc) => doc.expiry && daysUntil(doc.expiry) >= 0 && daysUntil(doc.expiry) <= 30).forEach((doc) => {
    const marker = `mi-vehiculo.notice.${doc.id}.${doc.expiry}`;
    if (localStorage.getItem(marker)) return;
    try {
      new Notification(`${doc.type} por vencer`, { body: `${relativeDate(doc.expiry)} · ${doc.issuer}`, icon: './icon.svg', tag: marker });
      localStorage.setItem(marker, 'true');
      sent += 1;
    } catch (error) { console.error('No se pudo mostrar una notificación.', error); }
  });
  return sent;
}

document.addEventListener('click', async (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;
  const tab = target.closest('[data-tab]');
  if (tab) { navigate(tab.dataset.tab); return; }
  const row = target.closest('.doc-row');
  if (row) { await openDetail(row.dataset.id); return; }
  const action = target.closest('[data-action]')?.dataset.action;
  if (action === 'add') openAddModal();
  if (action === 'close-modal') $('#document-modal').close();
  if (action === 'delete-doc') await deleteActiveDocument();
  if (action === 'edit-doc') {
    const doc = documents.find((item) => item.id === activeDocumentId);
    if (doc) {
      closeDetail();
      openAddModal();
      $('#doc-type').value = doc.type;
      $('#doc-name').value = doc.issuer;
      $('#doc-expiry').value = doc.expiry;
      $('#modal-title').textContent = 'Agregar documento';
      const submit = $('#document-form');
      submit.dataset.editId = doc.id;
      $('#doc-file').required = false;
    }
  }
  if (action === 'sort') { sortAscending = !sortAscending; $('.sort-button').innerHTML = `${sortAscending ? 'Más próximos' : 'Más lejanos'} <span aria-hidden="true">⌄</span>`; render(); }
  if (action === 'notifications') { navigate('recordatorios'); }
});

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Enter' && event.key !== ' ') return;
  const row = event.target instanceof Element ? event.target.closest('.doc-row') : null;
  if (row) { event.preventDefault(); openDetail(row.dataset.id); }
});

$$('.filter-chip').forEach((chip) => chip.addEventListener('click', () => { filter = chip.dataset.filter; render(); }));
$('#search-input').addEventListener('input', (event) => { search = event.target.value.trim(); render(); });
$('#doc-file').addEventListener('change', (event) => {
  const file = event.target.files?.[0] ?? null;
  if (!file) return;
  if (file.size > 15 * 1024 * 1024) { event.target.value = ''; selectedFile = null; $('#form-error').textContent = 'El archivo debe pesar menos de 15 MB.'; return; }
  selectedFile = file;
  $('#form-error').textContent = '';
  $('#upload-title').textContent = file.name;
  $('#upload-subtitle').textContent = `${(file.size / 1024 / 1024).toFixed(1)} MB · guardado solo en este dispositivo`;
});
$('#document-form').addEventListener('submit', async (event) => {
  const form = event.currentTarget;
  if (!form.dataset.editId) { await saveForm(event); return; }
  event.preventDefault();
  const doc = documents.find((item) => item.id === form.dataset.editId);
  if (!doc) { form.dataset.editId = ''; return; }
  const expiry = $('#doc-expiry').value;
  if (expiry && daysUntil(expiry) < 0) { $('#form-error').textContent = 'La fecha debe ser hoy o una fecha futura.'; return; }
  const replacementFileId = selectedFile ? createId() : doc.fileId;
  try {
    if (selectedFile) await saveAttachment(replacementFileId, selectedFile);
    documents = documents.map((item) => item.id === doc.id ? { ...item, type: $('#doc-type').value, issuer: $('#doc-name').value.trim(), expiry, fileId: replacementFileId } : item);
    if (selectedFile && doc.fileId) await removeAttachment(doc.fileId);
    persistDocuments();
    delete form.dataset.editId;
    $('#doc-file').required = false;
    $('#document-modal').close();
    render();
    showToast('Documento actualizado.');
  } catch (error) { console.error(error); $('#form-error').textContent = 'No se pudieron guardar los cambios.'; }
});
$('#reminder-toggle').addEventListener('click', activateReminders);
$('#document-modal').addEventListener('click', (event) => { if (event.target === event.currentTarget) event.currentTarget.close(); });
$('#document-modal').addEventListener('close', () => { delete $('#document-form').dataset.editId; $('#doc-file').required = false; });
$('#detail-modal').addEventListener('click', (event) => { if (event.target === event.currentTarget) closeDetail(); });

const reminderEnabled = localStorage.getItem(SETTINGS_KEY) === 'true';
$('#reminder-toggle').setAttribute('aria-checked', String(reminderEnabled));
$('#welcome-date').textContent = new Intl.DateTimeFormat('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }).format(today).toUpperCase();
render();
dispatchDueNotifications();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('./sw.js').catch((error) => console.error('No se pudo registrar el modo sin conexión.', error));
}
