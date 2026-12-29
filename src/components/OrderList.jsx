import { useRef, useState } from 'react';
import OrderItem from './OrderItem';
import styles from './OrderList.module.css';

const statusFilters = [
  ['all', 'Todos'],
  ['pending', 'Pendientes'],
  ['delivered', 'Entregados'],
];

const normalize = (value) => value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
const digits = (value) => value.replace(/\D/g, '');
const orderReference = (id) => `#${String(id).padStart(3, '0')}`;

function OrderList({ orders, onToggleStatus, selectedDate, setSelectedDate }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [statusUpdate, setStatusUpdate] = useState('');
  const searchInput = useRef(null);
  const activeFilter = useRef(null);

  const query = normalize(search.trim());
  const phoneQuery = /^[+\d\s().-]+$/.test(query) ? digits(query) : '';
  const ordersForDate = orders.filter((order) => order.pickupDate === selectedDate);

  const filteredOrders = ordersForDate.filter((order) => {
    if (filter !== 'all' && order.status !== filter) {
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
  const [emptyHeading, emptyCopy] = !selectedDate
    ? ['Selecciona una fecha']
    : hasOrders
      ? ['No hay coincidencias', 'Prueba otra búsqueda o quita los filtros de esta fecha.']
      : ['No hay pedidos para esta fecha', 'Elige otra fecha de recogida.'];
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
    setStatusUpdate(`Pedido ${orderReference(orderId)} marcado como ${pending ? 'pendiente' : 'entregado'}.${disappears ? ' Ya no aparece con este filtro.' : ''}`);
  }

  return (
    <div className="orders-list">
      <div className={styles.fields}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="orders-date">Fecha de recogida</label>
          <div className={styles.dateField}>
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
            {hasOrders && (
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
          />
        ))}
      </section>
      <p className={styles.srOnly} role="status">{statusUpdate || emptyUpdate}</p>
    </div>
  );
}

export default OrderList;
