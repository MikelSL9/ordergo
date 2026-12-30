import { useRef, useState } from 'react';
import { orderReference } from '../utils/orderReference';
import OrderItem from './OrderItem';
import styles from './OrderList.module.css';

const statusFilters = [
  ['all', 'Todos'],
  ['pending', 'Pendientes'],
  ['delivered', 'Entregados'],
  ['cancelled', 'Cancelados'],
];

function normalize(value) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLowerCase();
}

const digits = (value) => value.replace(/\D/g, '');

function OrderList({ orders, onToggleStatus, onCancelOrder, selectedDate, setSelectedDate }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [statusUpdate, setStatusUpdate] = useState('');
  const searchInput = useRef(null);
  const activeFilter = useRef(null);

  const query = normalize(search.trim());
  const phoneQuery = /^[+\d\s().-]+$/.test(query) ? digits(query) : '';
  const ordersForDate = orders.filter((order) => order.pickupDate === selectedDate);

  const filteredOrders = ordersForDate.filter((order) => {
    const matchesStatus = filter === 'all' ? order.status !== 'cancelled' : order.status === filter;
    if (!matchesStatus) {
      return false;
    }

    if (
      !query ||
      normalize(order.customerName).includes(query) ||
      orderReference(order.id).includes(query)
    ) {
      return true;
    }

    const phone = digits(order.customerPhone);
    const fullPhone = phone.length === 9 ? `34${phone}` : phone;

    return phoneQuery && fullPhone.includes(phoneQuery);
  });

  const hasOrders = ordersForDate.length > 0;
  const hasFilters = filter !== 'all' || query !== '';
  let emptyHeading;
  let emptyCopy;
  if (!selectedDate) {
    emptyHeading = 'Selecciona una fecha';
  } else if (hasOrders && !hasFilters) {
    emptyHeading = 'No hay pedidos activos para esta fecha';
    emptyCopy = 'Consulta el filtro Cancelados para ver los pedidos cancelados.';
  } else if (hasOrders) {
    emptyHeading = 'No hay coincidencias';
    emptyCopy = 'Prueba otra búsqueda o quita los filtros de esta fecha.';
  } else {
    emptyHeading = 'No hay pedidos para esta fecha';
    emptyCopy = 'Elige otra fecha de recogida.';
  }

  const emptyUpdate = filteredOrders.length === 0
    ? `${emptyHeading}.${emptyCopy ? ` ${emptyCopy}` : ''}`
    : '';

  function updateDate(value) {
    setSelectedDate(value);
    setStatusUpdate('');
  }

  function updateSearch(value) {
    setSearch(value);
    setStatusUpdate('');
  }

  function clearSearch() {
    updateSearch('');
    searchInput.current.focus();
  }

  function updateFilter(value) {
    setFilter(value);
    setStatusUpdate('');
  }

  function toggleStatus(orderId) {
    const order = ordersForDate.find((order) => order.id === orderId);
    if (!order) return;

    const pending = order.status !== 'pending';
    const disappears = filter !== 'all';
    if (disappears) activeFilter.current.focus();
    onToggleStatus(orderId);
    const reference = orderReference(orderId);
    const status = pending ? 'pendiente' : 'entregado';
    const filterNotice = disappears ? ' Ya no aparece con este filtro.' : '';
    setStatusUpdate(`Pedido ${reference} marcado como ${status}.${filterNotice}`);
  }

  function cancelOrder(orderId) {
    activeFilter.current.focus();
    onCancelOrder(orderId);
    setStatusUpdate(`Pedido ${orderReference(orderId)} cancelado. Ya no aparece con este filtro.`);
  }

  return (
    <div className="orders-list">
      <div className={styles.fields}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="orders-date">Fecha de recogida</label>
          <div>
            <input
              type="date"
              id="orders-date"
              value={selectedDate}
              onChange={(event) => updateDate(event.target.value)}
            />
          </div>
        </div>
        <div className={styles.field} role="search" aria-labelledby="order-search-label">
          <label className={styles.label} id="order-search-label" htmlFor="order-search">Buscar pedido</label>
          <div className={styles.searchField}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="6" />
              <path d="m16 16 4 4" />
            </svg>
            <input
              ref={searchInput}
              id="order-search"
              type="text"
              inputMode="search"
              placeholder="Nombre, teléfono o ID"
              aria-describedby="order-search-scope"
              autoComplete="off"
              value={search}
              onChange={(event) => updateSearch(event.target.value)}
            />
            {search !== '' && (
              <button type="button" className={styles.clearSearch} aria-label="Borrar búsqueda" onClick={clearSearch}>
                <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
              </button>
            )}
          </div>
          <p className={styles.srOnly} id="order-search-scope">Busca por nombre, teléfono o ID en la fecha seleccionada.</p>
        </div>
        <div className={styles.filters} role="group" aria-label="Estado del pedido">
          {statusFilters.map(([value, label]) => (
            <button
              key={value}
              ref={filter === value ? activeFilter : null}
              type="button"
              aria-pressed={filter === value}
              onClick={() => updateFilter(value)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <section className={styles.results} aria-label="Pedidos de la fecha seleccionada">
        {filteredOrders.length === 0 && (
          <div className={styles.empty}>
            <h2>{emptyHeading}</h2>
            {emptyCopy && <p>{emptyCopy}</p>}
            {hasOrders && hasFilters && (
              <button type="button" onClick={() => { updateFilter('all'); clearSearch(); }}>
                Quitar filtros
              </button>
            )}
          </div>
        )}
        {filteredOrders.map((order) => (
          <OrderItem
            key={order.id}
            order={order}
            onToggleStatus={toggleStatus}
            onCancelOrder={cancelOrder}
          />
        ))}
      </section>
      <p className={styles.srOnly} role="status">{statusUpdate || emptyUpdate}</p>
    </div>
  );
}

export default OrderList;
