import { useState } from "react"

function calculateReservedProductQuantity(dailyOrders, productId) {
  const reservedProductCount = dailyOrders.reduce((total, order) => {
    const reservedProduct = order.products.find(
      (product) => product.productId === productId
    )

    if (!reservedProduct) {
      return total
    }

    return total + reservedProduct.quantity
  }, 0)

  return reservedProductCount
}

function DailyProductCounts({ orders }) {

  const [selectedDate, setSelectedDate] = useState('');

  const dailyOrders = orders.filter((order) => {
    return order.pickupDate === selectedDate
  })

  return (
    <>
      <section className="daily-counts-list">
        <label htmlFor="selectedDate">Selecciona una fecha:</label>
        <input
          type="date"
          id='selectedDate'
          name='selectedDate'
          value={selectedDate}
          onChange={(event) => setSelectedDate(event.target.value)}
        />

        {selectedDate && (
          <>
            <p>La fecha seleccionada es: {selectedDate}</p>
            <p>El total de pollos enteros reservados es de: {calculateReservedProductQuantity(dailyOrders, 'pollo-entero')}</p>
            <p>El total de medios pollos reservados es de: {calculateReservedProductQuantity(dailyOrders, 'medio-pollo')}</p>
            <p>El total de costillares reservados es de: {calculateReservedProductQuantity(dailyOrders, 'costillar')}</p>
            <p>El total de conejos reservados es de: {calculateReservedProductQuantity(dailyOrders, 'conejo')}</p>

            <h2>Pedidos: {dailyOrders.length} </h2>
          </>)}
      </section>

    </>

  )
}
export default DailyProductCounts
