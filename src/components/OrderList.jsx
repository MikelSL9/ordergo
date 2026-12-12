import OrderItem from './OrderItem';

function OrderList({ orders, onToggleStatus, selectedDate, setSelectedDate }) {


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
        ordersForDate.map((order) => (
          <OrderItem
            key={order.id}
            order={order}
            onToggleStatus={onToggleStatus}
          />
        ))
      )}
    </section>
  )
}
export default OrderList
