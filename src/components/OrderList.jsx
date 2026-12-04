import OrderItem from './OrderItem';
import { useState } from 'react';

function OrderList({ orders, onToggleStatus }) {

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const year = String(today.getFullYear()).padStart(4, '0');
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });

  const ordersForDate = orders.filter((order) => order.pickupDate === selectedDate);

  return (
    <section className='orders-list'>
      <label htmlFor='ordersDate'>Fecha de recogida</label>
      <input
        type="date"
        id='ordersDate'
        name='selectedDate'
        value={selectedDate}
        onChange={(event) => {
          setSelectedDate(event.target.value)
        }}
      />
      {!selectedDate ? (
        <p>Selecciona una fecha</p>
      ) : ordersForDate.length === 0 ? (
        <p>No hay pedidos para esta fecha</p>
      ) : (
        <>
          <h2>Pedidos: </h2>
          {ordersForDate.map((order) => (
            <OrderItem
              key={order.id}
              order={order}
              onToggleStatus={onToggleStatus}
            />
          ))}
        </>
      )}
    </section>
  )
}
export default OrderList
