import { useState } from "react"

function calculateProductQuantity(orders, productId) {
  const productQuantity = orders.reduce((total, order) => {
    const orderProduct = order.products.find(
      (product) => product.productId === productId
    )

    if (!orderProduct) {
      return total
    }

    return total + orderProduct.quantity
  }, 0)

  return productQuantity
}

function calculateChickenQuantity(orders) {
  return calculateProductQuantity(orders, 'pollo-entero') + calculateProductQuantity(orders, 'medio-pollo') / 2
}

function DailyProductCounts({ orders, extrasByDate, onSaveExtras, onDeleteExtras }) {


  const [selectedDate, setSelectedDate] = useState('');
  const [isEditingExtras, setIsEditingExtras] = useState(false)
  const [extrasError, setExtrasError] = useState('')

  const dailyOrders = orders.filter((order) => {
    return order.pickupDate === selectedDate
  })

  const normalDailyOrders = dailyOrders.filter((order) => {
    return !order.isExtra
  })

  const extraDailyOrders = dailyOrders.filter((order) => {
    return order.isExtra
  })

  const reservedChickenQuantity = calculateChickenQuantity(normalDailyOrders)
  const extraChickenQuantity = calculateChickenQuantity(extraDailyOrders)

  const isExtrasConfigured = Object.hasOwn(extrasByDate, selectedDate)

  function handleOpenExtrasEditor() {
    setExtrasError('')
    setIsEditingExtras(true)
  }

  function handleCancelExtrasEditor() {
    setExtrasError('')
    setIsEditingExtras(false)
  }

  function handleResetClick() {
    const isConfirmed = window.confirm(
      `¿Quieres quitar la configuración de extras del día ${selectedDate}? Los pedidos existentes se conservarán.`
    )

    if (!isConfirmed) {
      return
    }

    onDeleteExtras(selectedDate)
  }

  function handleSaveExtras(event) {
    event.preventDefault()
    const quantity = event.currentTarget.elements.namedItem('preparedExtrasInput').valueAsNumber

    if (!Number.isInteger(quantity) || quantity < 0) {
      setExtrasError('Introduce una cantidad entera igual o mayor que cero.')
      return
    }

    onSaveExtras(selectedDate, quantity)
    setExtrasError('')
    setIsEditingExtras(false)

  }

  return (
    <>
      <section className="daily-counts-list">
        <label htmlFor="selectedDate">Selecciona una fecha:</label>
        <input
          type="date"
          id='selectedDate'
          name='selectedDate'
          value={selectedDate}
          onChange={(event) => {
            setSelectedDate(event.target.value)
            setIsEditingExtras(false)
            setExtrasError('')
          }
          }
        />

        {selectedDate && (
          <>
            <p>La fecha seleccionada es: {selectedDate}</p>

            <h2>Resumen de pedidos</h2>
            <p>Total de pedidos: {dailyOrders.length} </p>
            <p>Medios pollos: {calculateProductQuantity(dailyOrders, 'medio-pollo')}</p>
            <p>Costillares: {calculateProductQuantity(dailyOrders, 'costillar')}</p>
            <p>Conejos: {calculateProductQuantity(dailyOrders, 'conejo')}</p>

            <h2>Pedidos extra</h2>
            <p>Total de pedidos extra: {extraDailyOrders.length}</p>

            <h2>Resumen de pollos</h2>

            <p>Reservados: <strong>{reservedChickenQuantity}</strong></p>
            <p>Extras pedidos: <strong>{extraChickenQuantity}</strong></p>
            <p>Extras previstos: <strong>{isExtrasConfigured ? extrasByDate[selectedDate] : 'Sin configurar'}</strong></p>
            <p>Extras disponibles: <strong>{isExtrasConfigured ? extrasByDate[selectedDate] - extraChickenQuantity : 'Sin configurar'}</strong></p>

            {isEditingExtras ? (
              <form onSubmit={handleSaveExtras} noValidate>
                <label htmlFor="preparedExtrasInput">Extras previstos</label>
                <input
                  type="number"
                  id="preparedExtrasInput"
                  name="preparedExtrasInput"
                  min="0"
                  step="1"
                  defaultValue={isExtrasConfigured ? extrasByDate[selectedDate] : 0}
                  aria-invalid={Boolean(extrasError)}
                  aria-describedby={extrasError ? 'preparedExtrasError' : undefined}
                />
                {extrasError && <p id="preparedExtrasError" role="alert">{extrasError}</p>}
                <button type="submit">Guardar</button>
                <button type="button" onClick={handleCancelExtrasEditor}>
                  Cancelar
                </button>
              </form>
            ) : (
              <>
                <button type="button" onClick={handleOpenExtrasEditor}>
                  {isExtrasConfigured ? 'Editar extras' : 'Configurar extras'}
                </button>
                {isExtrasConfigured &&
                  <button type="button" onClick={handleResetClick}>
                    Restablecer
                  </button>
                }
              </>
            )}
          </>)}
      </section>

    </>

  )
}
export default DailyProductCounts
