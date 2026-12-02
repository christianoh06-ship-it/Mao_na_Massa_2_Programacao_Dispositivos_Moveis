const API_URL = 'http://localhost:3000';

const listElement = document.querySelector('#orders-list');
const countElement = document.querySelector('#result-count');
const feedbackElement = document.querySelector('#feedback');

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[character]);
}

function money(value) {
  return Number(value).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function date(value) {
  if (!value) return '—';
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

function showFeedback(message, kind = 'info') {
  feedbackElement.className = `alert alert-${kind}`;
  feedbackElement.textContent = message;
}

function relatedRecord(records, id) {
  return records.find((record) => String(record.id) === String(id));
}

function renderOrders(data) {
  const { orders, vehicles, models, brands, colors, customers, items, services } = data;
  countElement.textContent = `${orders.length} ${orders.length === 1 ? 'ordem encontrada' : 'ordens encontradas'}`;

  if (orders.length === 0) {
    listElement.innerHTML = '<div class="col-12"><div class="empty-state p-4 p-lg-5 text-center"><h3 class="h5">Nenhuma ordem aberta</h3><p class="text-secondary mb-0">Quando houver ordens com status ABERTA, elas aparecerão aqui.</p></div></div>';
    return;
  }

  listElement.innerHTML = orders.map((order) => {
    const vehicle = relatedRecord(vehicles, order.id_veiculo);
    const model = vehicle && relatedRecord(models, vehicle.id_modelo);
    const brand = model && relatedRecord(brands, model.id_marca);
    const color = vehicle && relatedRecord(colors, vehicle.id_cor);
    const customer = vehicle && relatedRecord(customers, vehicle.id_cliente);
    const orderItems = items.filter((item) => String(item.id_ordem_servico) === String(order.id));

    const vehicleTitle = [brand?.nome, model?.descricao].filter(Boolean).join(' ') || 'Veículo sem modelo relacionado';
    const vehicleDescription = vehicle
      ? [vehicle.placa, color?.nome].filter(Boolean).join(' · ')
      : 'Veículo não encontrado';

    const serviceMarkup = orderItems.length
      ? orderItems.map((item) => {
          const service = relatedRecord(services, item.id_servico);
          return `<li class="service-item py-3"><div class="d-flex justify-content-between gap-3"><strong>${escapeHtml(service?.descricao || 'Serviço não encontrado')}</strong><span class="text-nowrap">${money(item.valorServico)}</span></div>${item.observacoes ? `<p class="service-note mb-0 mt-1">${escapeHtml(item.observacoes)}</p>` : ''}</li>`;
        }).join('')
      : '<li class="py-3 text-secondary">Nenhum item relacionado encontrado.</li>';

    return `<div class="col-12 col-lg-6">
      <article class="card order-card"><div class="card-body d-flex flex-column">
        <div class="d-flex justify-content-between align-items-start gap-3 mb-3">
          <div><p class="detail-label mb-1">Ordem de serviço</p><h3 class="h4 order-number mb-0">#${escapeHtml(order.id)}</h3></div>
          <span class="badge rounded-pill badge-open">${escapeHtml(order.status)}</span>
        </div>
        <div class="row g-3 mb-3">
          <div class="col-6"><div class="detail-label">Agenda</div><div class="detail-value">${date(order.agenda)}</div></div>
          <div class="col-6"><div class="detail-label">Total</div><div class="detail-value">${money(order.total)}</div></div>
          <div class="col-6"><div class="detail-label">Desconto</div><div class="detail-value">${money(order.desconto)}</div></div>
          <div class="col-6"><div class="detail-label">Cliente</div><div class="detail-value">${escapeHtml(customer?.nome || 'Cliente não encontrado')}</div></div>
        </div>
        <div class="rounded-3 p-3 mb-3 bg-light">
          <div class="detail-label">Veículo</div><div class="detail-value">${escapeHtml(vehicleTitle)}</div>
          <div>${escapeHtml(vehicleDescription)}</div>
          ${vehicle?.observacoes ? `<div class="service-note mt-1">${escapeHtml(vehicle.observacoes)}</div>` : ''}
          ${customer?.celular ? `<div class="service-note mt-1">${escapeHtml(customer.celular)}</div>` : ''}
        </div>
        <div class="detail-label mb-1">Itens da ordem</div>
        <ul class="list-unstyled service-list mb-3">${serviceMarkup}</ul>
        <div class="d-flex flex-column flex-sm-row gap-2 mt-auto">
          <button class="btn btn-success action-button" data-order-id="${escapeHtml(order.id)}" data-status="FECHADA">Marcar como FECHADA</button>
          <button class="btn btn-outline-danger action-button" data-order-id="${escapeHtml(order.id)}" data-status="CANCELADA">Cancelar ordem</button>
        </div>
      </div></article>
    </div>`;
  }).join('');

  listElement.querySelectorAll('button[data-order-id]').forEach((button) => {
    button.addEventListener('click', () => updateOrder(button.dataset.orderId, button.dataset.status));
  });
}

async function loadOrders() {
  countElement.textContent = 'Carregando ordens…';
  listElement.innerHTML = '';
  feedbackElement.classList.add('d-none');
  try {
    const [ordersResponse, vehiclesResponse, modelsResponse, brandsResponse, colorsResponse, customersResponse, itemsResponse, servicesResponse] = await Promise.all([
      axios.get(`${API_URL}/ordens_servico`, { params: { status: 'ABERTA' } }),
      axios.get(`${API_URL}/veiculos`),
      axios.get(`${API_URL}/modelos`),
      axios.get(`${API_URL}/marcas`),
      axios.get(`${API_URL}/cores`),
      axios.get(`${API_URL}/clientes`),
      axios.get(`${API_URL}/itens_os`),
      axios.get(`${API_URL}/servicos`)
    ]);

    renderOrders({
      orders: ordersResponse.data,
      vehicles: vehiclesResponse.data,
      models: modelsResponse.data,
      brands: brandsResponse.data,
      colors: colorsResponse.data,
      customers: customersResponse.data,
      items: itemsResponse.data,
      services: servicesResponse.data
    });
  } catch (error) {
    countElement.textContent = 'Não foi possível carregar as ordens.';
    listElement.innerHTML = '<div class="col-12"><div class="empty-state p-4"><h3 class="h5">API indisponível</h3><p class="mb-0">Confira se o JSON Server está rodando em http://localhost:3000 e tente atualizar a lista.</p></div></div>';
    showFeedback('Falha ao consultar os dados. Confira o terminal do JSON Server e a conexão com a internet para carregar Bootstrap e Axios.', 'danger');
    console.error(error);
  }
}

async function updateOrder(id, nextStatus) {
  try {
    const order = (await axios.get(`${API_URL}/ordens_servico/${encodeURIComponent(id)}`)).data;
    const confirmation = nextStatus === 'FECHADA'
      ? `Atualizar a ordem #${id} para FECHADA? O projeto usa esse status como provável equivalente de conclusão; confirme essa interpretação com o professor.`
      : `Atualizar a ordem #${id} para CANCELADA?`;

    if (!window.confirm(confirmation)) return;

    await axios.put(`${API_URL}/ordens_servico/${encodeURIComponent(id)}`, { ...order, status: nextStatus });
    await loadOrders();
    showFeedback(`Ordem #${id} atualizada para ${nextStatus}.`, 'success');
  } catch (error) {
    showFeedback(`Não foi possível atualizar a ordem #${id}. Confira se o JSON Server está em execução.`, 'danger');
    console.error(error);
  }
}

document.querySelector('#refresh-button').addEventListener('click', loadOrders);
loadOrders();
