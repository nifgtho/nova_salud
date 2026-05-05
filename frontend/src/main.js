import { api } from './api.js';

const user = JSON.parse(localStorage.getItem('botica_user') || 'null');
if (!user) window.location.href = '/';

const state = {
  activeSection: 'dashboard',
  search: '',
  summary: null,
  products: [],
  categories: [],
  alerts: [],
  sales: [],
  tickets: []
};

const sectionMeta = {
  dashboard: { title: 'Dashboard', description: 'Resumen general del sistema y monitoreo rápido.' },
  inventario: { title: 'Inventario', description: 'CRUD completo para productos del inventario.' },
  categorias: { title: 'Categorías', description: 'Administra las categorías disponibles para tus productos.' },
  alertas: { title: 'Alertas', description: 'Gestiona alertas de stock, sistema, ventas y vencimiento.' },
  ventas: { title: 'Ventas', description: 'Registra, edita y elimina ventas con su detalle completo.' },
  atencion: { title: 'Atención al cliente', description: 'Gestiona consultas, respuestas y estados de atención.' }
};

const refs = {
  toast: document.querySelector('#toast'),
  userName: document.querySelector('#userName'),
  pageTitle: document.querySelector('#pageTitle'),
  pageDescription: document.querySelector('#pageDescription'),
  totalProductos: document.querySelector('#totalProductos'),
  alertasStock: document.querySelector('#alertasStock'),
  ventasMes: document.querySelector('#ventasMes'),
  ingresosMes: document.querySelector('#ingresosMes'),
  atencionesPendientes: document.querySelector('#atencionesPendientes'),
  criticalStockRows: document.querySelector('#criticalStockRows'),
  recentSalesRows: document.querySelector('#recentSalesRows'),
  searchInput: document.querySelector('#searchInput'),
  productRows: document.querySelector('#productRows'),
  categoryRows: document.querySelector('#categoryRows'),
  alertRows: document.querySelector('#alertRows'),
  saleRows: document.querySelector('#saleRows'),
  ticketRows: document.querySelector('#ticketRows'),
  productForm: document.querySelector('#productForm'),
  categoryForm: document.querySelector('#categoryForm'),
  alertForm: document.querySelector('#alertForm'),
  saleForm: document.querySelector('#saleForm'),
  ticketForm: document.querySelector('#ticketForm'),
  saleDetailRows: document.querySelector('#saleDetailRows'),
  saleTotalText: document.querySelector('#saleTotalText'),
  productModalTitle: document.querySelector('#productModalTitle'),
  categoryModalTitle: document.querySelector('#categoryModalTitle'),
  alertModalTitle: document.querySelector('#alertModalTitle'),
  saleModalTitle: document.querySelector('#saleModalTitle'),
  ticketModalTitle: document.querySelector('#ticketModalTitle'),
  productCategorySelect: document.querySelector('#productCategorySelect'),
  alertProductSelect: document.querySelector('#alertProductSelect'),
  logoutBtn: document.querySelector('#logoutBtn')
};

function showToast(message) {
  refs.toast.textContent = message;
  refs.toast.classList.add('show');
  setTimeout(() => refs.toast.classList.remove('show'), 2600);
}

function formatCurrency(value) {
  return new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' }).format(Number(value || 0));
}

function escapeHtml(text) {
  return String(text ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function badgeClass(value) {
  const key = String(value || '').toLowerCase();
  if (['activo', 'activa', 'emitida', 'completado', 'disponible'].includes(key)) return 'badge-success';
  if (['alta', 'pendiente', 'en_atencion', 'reposicion'].includes(key)) return 'badge-danger';
  return 'badge-warning';
}

function openModal(id) {
  document.getElementById(id)?.classList.add('show');
}

function closeModal(id) {
  document.getElementById(id)?.classList.remove('show');
}

function fillCategoryOptions() {
  const options = ['<option value="">Sin categoría</option>']
    .concat(state.categories.map((item) => `<option value="${item.id_categoria}">${escapeHtml(item.nombre)}</option>`))
    .join('');
  refs.productCategorySelect.innerHTML = options;
}

function fillAlertProductOptions() {
  const options = ['<option value="">Sin producto</option>']
    .concat(state.products.map((item) => `<option value="${item.id_producto}">${escapeHtml(item.nombre)}</option>`))
    .join('');
  refs.alertProductSelect.innerHTML = options;
}

function productOptionsHtml(selectedValue = '') {
  return ['<option value="">Selecciona producto</option>']
    .concat(state.products.map((item) => `<option value="${item.id_producto}" ${String(selectedValue) === String(item.id_producto) ? 'selected' : ''}>${escapeHtml(item.nombre)} - ${formatCurrency(item.precio)}</option>`))
    .join('');
}

function updateSaleTotal() {
  const rows = [...refs.saleDetailRows.querySelectorAll('.detail-row')];
  const total = rows.reduce((sum, row) => {
    const qty = Number(row.querySelector('[name="cantidad"]').value || 0);
    const price = Number(row.querySelector('[name="precio_unitario"]').value || 0);
    const subtotal = qty * price;
    row.querySelector('.detail-subtotal').textContent = formatCurrency(subtotal);
    return sum + subtotal;
  }, 0);
  refs.saleTotalText.textContent = formatCurrency(total);
}

function createDetailRow(detail = {}) {
  const div = document.createElement('div');
  div.className = 'detail-row';
  div.innerHTML = `
    <div class="form-group">
      <label>Producto</label>
      <select name="id_producto">${productOptionsHtml(detail.id_producto)}</select>
    </div>
    <div class="form-group">
      <label>Cantidad</label>
      <input name="cantidad" type="number" min="1" value="${Number(detail.cantidad || 1)}" />
    </div>
    <div class="form-group">
      <label>Precio unitario</label>
      <input name="precio_unitario" type="number" step="0.01" value="${Number(detail.precio_unitario || 0)}" />
    </div>
    <div class="form-group subtotal-box">
      <label>Subtotal</label>
      <div class="inline-subtotal detail-subtotal">${formatCurrency(detail.subtotal || 0)}</div>
    </div>
    <button type="button" class="btn btn-danger-light remove-detail-btn"><i class="fa-solid fa-trash"></i></button>
  `;

  const select = div.querySelector('[name="id_producto"]');
  const priceInput = div.querySelector('[name="precio_unitario"]');
  const qtyInput = div.querySelector('[name="cantidad"]');

  select.addEventListener('change', () => {
    const product = state.products.find((item) => String(item.id_producto) === select.value);
    if (product) priceInput.value = product.precio;
    updateSaleTotal();
  });

  priceInput.addEventListener('input', updateSaleTotal);
  qtyInput.addEventListener('input', updateSaleTotal);
  div.querySelector('.remove-detail-btn').addEventListener('click', () => {
    div.remove();
    updateSaleTotal();
  });

  refs.saleDetailRows.appendChild(div);
  updateSaleTotal();
}

function renderDashboard() {
  const summary = state.summary || {};
  refs.totalProductos.textContent = summary.totalProductos || 0;
  refs.alertasStock.textContent = summary.alertasStock || 0;
  refs.ventasMes.textContent = summary.ventasMes || 0;
  refs.ingresosMes.textContent = formatCurrency(summary.ingresosMes || 0);
  refs.atencionesPendientes.textContent = summary.atencionesPendientes || 0;

  refs.criticalStockRows.innerHTML = (summary.criticalStock || []).length
    ? summary.criticalStock.map((item) => `
      <tr>
        <td>${escapeHtml(item.nombre)}</td>
        <td>${item.stock_actual}</td>
        <td>${item.stock_minimo}</td>
      </tr>`).join('')
    : '<tr><td colspan="3">No hay productos críticos.</td></tr>';

  refs.recentSalesRows.innerHTML = (summary.recentSales || []).length
    ? summary.recentSales.map((item) => `
      <tr>
        <td>#${item.id_venta}</td>
        <td>${escapeHtml(item.cliente_nombre || 'Sin cliente')}</td>
        <td>${formatCurrency(item.total)}</td>
        <td><span class="badge ${badgeClass(item.estado)}">${escapeHtml(item.estado)}</span></td>
      </tr>`).join('')
    : '<tr><td colspan="4">No hay ventas recientes.</td></tr>';
}

function renderProducts() {
  const search = state.search.toLowerCase();
  const filtered = state.products.filter((item) => `${item.nombre} ${item.categoria || ''}`.toLowerCase().includes(search));
  refs.productRows.innerHTML = filtered.length
    ? filtered.map((item) => `
      <tr>
        <td>${item.id_producto}</td>
        <td>${escapeHtml(item.nombre)}</td>
        <td>${escapeHtml(item.categoria || 'Sin categoría')}</td>
        <td>${formatCurrency(item.precio)}</td>
        <td>${item.stock_actual} / mín. ${item.stock_minimo}</td>
        <td><span class="badge ${badgeClass(item.condicion_stock === 'REPOSICION' ? 'pendiente' : item.estado)}">${item.condicion_stock === 'REPOSICION' ? 'Reposición' : escapeHtml(item.estado)}</span></td>
        <td>
          <div class="action-group">
            <button class="btn btn-light action-btn" data-entity="product" data-action="edit" data-id="${item.id_producto}"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-danger-light action-btn" data-entity="product" data-action="delete" data-id="${item.id_producto}"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>`).join('')
    : '<tr><td colspan="7">No se encontraron productos.</td></tr>';
}

function renderCategories() {
  refs.categoryRows.innerHTML = state.categories.length
    ? state.categories.map((item) => `
      <tr>
        <td>${item.id_categoria}</td>
        <td>${escapeHtml(item.nombre)}</td>
        <td>${escapeHtml(item.descripcion || '-')}</td>
        <td><span class="badge ${badgeClass(item.estado)}">${escapeHtml(item.estado)}</span></td>
        <td>${item.total_productos}</td>
        <td>
          <div class="action-group">
            <button class="btn btn-light action-btn" data-entity="category" data-action="edit" data-id="${item.id_categoria}"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-danger-light action-btn" data-entity="category" data-action="delete" data-id="${item.id_categoria}"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>`).join('')
    : '<tr><td colspan="6">No hay categorías registradas.</td></tr>';
}

function renderAlerts() {
  refs.alertRows.innerHTML = state.alerts.length
    ? state.alerts.map((item) => `
      <tr>
        <td>${item.id_alerta}</td>
        <td>${escapeHtml(item.titulo)}</td>
        <td>${escapeHtml(item.tipo)}</td>
        <td><span class="badge ${badgeClass(item.prioridad)}">${escapeHtml(item.prioridad)}</span></td>
        <td>${escapeHtml(item.producto_nombre || 'Sin producto')}</td>
        <td><span class="badge ${badgeClass(item.estado)}">${escapeHtml(item.estado)}</span></td>
        <td>
          <div class="action-group">
            <button class="btn btn-light action-btn" data-entity="alert" data-action="edit" data-id="${item.id_alerta}"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-danger-light action-btn" data-entity="alert" data-action="delete" data-id="${item.id_alerta}"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>`).join('')
    : '<tr><td colspan="7">No hay alertas registradas.</td></tr>';
}

function renderSales() {
  refs.saleRows.innerHTML = state.sales.length
    ? state.sales.map((item) => `
      <tr>
        <td>#${item.id_venta}</td>
        <td>${escapeHtml(item.cliente_nombre || 'Sin cliente')}</td>
        <td>${new Date(item.fecha_venta).toLocaleString('es-PE')}</td>
        <td>${formatCurrency(item.total)}</td>
        <td><span class="badge ${badgeClass(item.estado)}">${escapeHtml(item.estado)}</span></td>
        <td>${item.total_items}</td>
        <td>
          <div class="action-group">
            <button class="btn btn-light action-btn" data-entity="sale" data-action="edit" data-id="${item.id_venta}"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-danger-light action-btn" data-entity="sale" data-action="delete" data-id="${item.id_venta}"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>`).join('')
    : '<tr><td colspan="7">No hay ventas registradas.</td></tr>';
}

function renderTickets() {
  refs.ticketRows.innerHTML = state.tickets.length
    ? state.tickets.map((item) => `
      <tr>
        <td>${item.id_atencion}</td>
        <td>${escapeHtml(item.nombre_cliente)}</td>
        <td>${escapeHtml(item.dni_cliente || '-')}</td>
        <td>${escapeHtml(item.telefono || '-')}</td>
        <td><span class="badge ${badgeClass(item.estado)}">${escapeHtml(item.estado)}</span></td>
        <td>${escapeHtml(item.motivo_consulta)}</td>
        <td>
          <div class="action-group">
            <button class="btn btn-light action-btn" data-entity="ticket" data-action="edit" data-id="${item.id_atencion}"><i class="fa-solid fa-pen"></i></button>
            <button class="btn btn-danger-light action-btn" data-entity="ticket" data-action="delete" data-id="${item.id_atencion}"><i class="fa-solid fa-trash"></i></button>
          </div>
        </td>
      </tr>`).join('')
    : '<tr><td colspan="7">No hay registros de atención.</td></tr>';
}

function renderAll() {
  fillCategoryOptions();
  fillAlertProductOptions();
  renderDashboard();
  renderProducts();
  renderCategories();
  renderAlerts();
  renderSales();
  renderTickets();
}

async function loadAllData() {
  const [summary, products, categories, alerts, sales, tickets] = await Promise.all([
    api.getSummary(),
    api.getProducts(state.search),
    api.getCategories(),
    api.getAlerts(),
    api.getSales(),
    api.getTickets()
  ]);
  state.summary = summary;
  state.products = products;
  state.categories = categories;
  state.alerts = alerts;
  state.sales = sales;
  state.tickets = tickets;
  renderAll();
}

function switchSection(section) {
  state.activeSection = section;
  document.querySelectorAll('.menu-link').forEach((btn) => btn.classList.toggle('active', btn.dataset.section === section));
  document.querySelectorAll('.section-view').forEach((view) => view.classList.remove('active-view'));
  document.querySelector(`#section-${section}`)?.classList.add('active-view');
  refs.pageTitle.textContent = sectionMeta[section].title;
  refs.pageDescription.textContent = sectionMeta[section].description;
}

function serializeForm(form) {
  return Object.fromEntries(new FormData(form).entries());
}

function resetProductForm() {
  refs.productForm.reset();
  refs.productForm.elements.id_producto.value = '';
  refs.productModalTitle.textContent = 'Nuevo producto';
}

function resetCategoryForm() {
  refs.categoryForm.reset();
  refs.categoryForm.elements.id_categoria.value = '';
  refs.categoryModalTitle.textContent = 'Nueva categoría';
}

function resetAlertForm() {
  refs.alertForm.reset();
  refs.alertForm.elements.id_alerta.value = '';
  refs.alertModalTitle.textContent = 'Nueva alerta';
}

function resetSaleForm() {
  refs.saleForm.reset();
  refs.saleForm.elements.id_venta.value = '';
  refs.saleModalTitle.textContent = 'Nueva venta';
  refs.saleDetailRows.innerHTML = '';
  createDetailRow();
}

function resetTicketForm() {
  refs.ticketForm.reset();
  refs.ticketForm.elements.id_atencion.value = '';
  refs.ticketModalTitle.textContent = 'Nueva atención';
}

async function handleDelete(entity, id) {
  if (!window.confirm('¿Seguro que deseas eliminar este registro?')) return;
  const actions = {
    product: () => api.deleteProduct(id),
    category: () => api.deleteCategory(id),
    alert: () => api.deleteAlert(id),
    sale: () => api.deleteSale(id),
    ticket: () => api.deleteTicket(id)
  };
  await actions[entity]();
  showToast('Registro eliminado correctamente.');
  await loadAllData();
}

function fillProductForm(item) {
  resetProductForm();
  refs.productModalTitle.textContent = 'Editar producto';
  Object.entries(item).forEach(([key, value]) => {
    if (refs.productForm.elements[key]) refs.productForm.elements[key].value = value ?? '';
  });
  openModal('productModal');
}

function fillCategoryForm(item) {
  resetCategoryForm();
  refs.categoryModalTitle.textContent = 'Editar categoría';
  Object.entries(item).forEach(([key, value]) => {
    if (refs.categoryForm.elements[key]) refs.categoryForm.elements[key].value = value ?? '';
  });
  openModal('categoryModal');
}

function fillAlertForm(item) {
  resetAlertForm();
  refs.alertModalTitle.textContent = 'Editar alerta';
  Object.entries(item).forEach(([key, value]) => {
    if (refs.alertForm.elements[key]) refs.alertForm.elements[key].value = value ?? '';
  });
  openModal('alertModal');
}

async function fillSaleForm(id) {
  resetSaleForm();
  refs.saleModalTitle.textContent = 'Editar venta';
  const sale = await api.getSaleById(id);
  refs.saleForm.elements.id_venta.value = sale.id_venta;
  refs.saleForm.elements.cliente_nombre.value = sale.cliente_nombre || '';
  refs.saleForm.elements.cliente_documento.value = sale.cliente_documento || '';
  refs.saleForm.elements.fecha_venta.value = sale.fecha_venta ? new Date(new Date(sale.fecha_venta).getTime() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 16) : '';
  refs.saleForm.elements.estado.value = sale.estado || 'emitida';
  refs.saleForm.elements.observaciones.value = sale.observaciones || '';
  refs.saleDetailRows.innerHTML = '';
  sale.detalles.forEach((detail) => createDetailRow(detail));
  updateSaleTotal();
  openModal('saleModal');
}

function fillTicketForm(item) {
  resetTicketForm();
  refs.ticketModalTitle.textContent = 'Editar atención';
  Object.entries(item).forEach(([key, value]) => {
    if (refs.ticketForm.elements[key]) refs.ticketForm.elements[key].value = value ?? '';
  });
  openModal('ticketModal');
}

function collectSaleDetails() {
  return [...refs.saleDetailRows.querySelectorAll('.detail-row')].map((row) => ({
    id_producto: row.querySelector('[name="id_producto"]').value,
    cantidad: row.querySelector('[name="cantidad"]').value,
    precio_unitario: row.querySelector('[name="precio_unitario"]').value
  })).filter((item) => item.id_producto && Number(item.cantidad) > 0);
}

async function submitProductForm(event) {
  event.preventDefault();
  const payload = serializeForm(refs.productForm);
  const id = payload.id_producto;
  delete payload.id_producto;
  if (id) await api.updateProduct(id, payload);
  else await api.createProduct(payload);
  closeModal('productModal');
  resetProductForm();
  showToast('Producto guardado correctamente.');
  await loadAllData();
}

async function submitCategoryForm(event) {
  event.preventDefault();
  const payload = serializeForm(refs.categoryForm);
  const id = payload.id_categoria;
  delete payload.id_categoria;
  if (id) await api.updateCategory(id, payload);
  else await api.createCategory(payload);
  closeModal('categoryModal');
  resetCategoryForm();
  showToast('Categoría guardada correctamente.');
  await loadAllData();
}

async function submitAlertForm(event) {
  event.preventDefault();
  const payload = serializeForm(refs.alertForm);
  const id = payload.id_alerta;
  delete payload.id_alerta;
  if (id) await api.updateAlert(id, payload);
  else await api.createAlert(payload);
  closeModal('alertModal');
  resetAlertForm();
  showToast('Alerta guardada correctamente.');
  await loadAllData();
}

async function submitSaleForm(event) {
  event.preventDefault();
  const payload = serializeForm(refs.saleForm);
  const id = payload.id_venta;
  delete payload.id_venta;
  payload.id_usuario = user.id_usuario;
  payload.detalles = collectSaleDetails();
  if (!payload.detalles.length) throw new Error('Debes agregar al menos un producto a la venta.');
  if (id) await api.updateSale(id, payload);
  else await api.createSale(payload);
  closeModal('saleModal');
  resetSaleForm();
  showToast('Venta guardada correctamente.');
  await loadAllData();
}

async function submitTicketForm(event) {
  event.preventDefault();
  const payload = serializeForm(refs.ticketForm);
  const id = payload.id_atencion;
  delete payload.id_atencion;
  payload.id_usuario_atendio = user.id_usuario;
  if (id) await api.updateTicket(id, payload);
  else await api.createTicket(payload);
  closeModal('ticketModal');
  resetTicketForm();
  showToast('Atención guardada correctamente.');
  await loadAllData();
}

refs.userName.textContent = user?.nombre_completo || user?.nombre_usuario || 'Administrador';
refs.searchInput?.addEventListener('input', async (event) => {
  state.search = event.target.value.trim();
  state.products = await api.getProducts(state.search);
  renderProducts();
});
refs.logoutBtn?.addEventListener('click', () => {
  localStorage.removeItem('botica_user');
  window.location.href = '/';
});

document.querySelectorAll('.menu-link').forEach((btn) => btn.addEventListener('click', () => switchSection(btn.dataset.section)));
document.querySelectorAll('.modal-close').forEach((btn) => btn.addEventListener('click', () => closeModal(btn.dataset.modal)));
document.querySelectorAll('.modal').forEach((modal) => modal.addEventListener('click', (event) => {
  if (event.target === modal) closeModal(modal.id);
}));

document.querySelector('#openProductModalBtn')?.addEventListener('click', () => { resetProductForm(); openModal('productModal'); });
document.querySelector('#openCategoryModalBtn')?.addEventListener('click', () => { resetCategoryForm(); openModal('categoryModal'); });
document.querySelector('#openAlertModalBtn')?.addEventListener('click', () => { resetAlertForm(); openModal('alertModal'); });
document.querySelector('#openSaleModalBtn')?.addEventListener('click', () => { resetSaleForm(); openModal('saleModal'); });
document.querySelector('#openTicketModalBtn')?.addEventListener('click', () => { resetTicketForm(); openModal('ticketModal'); });
document.querySelector('#addDetailRowBtn')?.addEventListener('click', () => createDetailRow());

refs.productForm?.addEventListener('submit', (event) => submitProductForm(event).catch((error) => showToast(error.message)));
refs.categoryForm?.addEventListener('submit', (event) => submitCategoryForm(event).catch((error) => showToast(error.message)));
refs.alertForm?.addEventListener('submit', (event) => submitAlertForm(event).catch((error) => showToast(error.message)));
refs.saleForm?.addEventListener('submit', (event) => submitSaleForm(event).catch((error) => showToast(error.message)));
refs.ticketForm?.addEventListener('submit', (event) => submitTicketForm(event).catch((error) => showToast(error.message)));

document.body.addEventListener('click', async (event) => {
  const button = event.target.closest('.action-btn');
  if (!button) return;
  const { entity, action, id } = button.dataset;
  try {
    if (action === 'delete') {
      await handleDelete(entity, id);
      return;
    }
    if (entity === 'product') fillProductForm(state.products.find((item) => String(item.id_producto) === id));
    if (entity === 'category') fillCategoryForm(state.categories.find((item) => String(item.id_categoria) === id));
    if (entity === 'alert') fillAlertForm(state.alerts.find((item) => String(item.id_alerta) === id));
    if (entity === 'sale') await fillSaleForm(id);
    if (entity === 'ticket') fillTicketForm(state.tickets.find((item) => String(item.id_atencion) === id));
  } catch (error) {
    showToast(error.message);
  }
});

switchSection('dashboard');
resetProductForm();
resetCategoryForm();
resetAlertForm();
resetSaleForm();
resetTicketForm();
loadAllData().catch((error) => showToast(error.message || 'No se pudo cargar la información.'));
