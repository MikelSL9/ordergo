import { useState } from "react"
import { calculateChickenQuantity, calculateProductQuantity } from '../utils/productQuantities'

function DailyProductCounts({ orders, extrasByDate, onSaveExtras, onDeleteExtras }) {


  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });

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

    const { saved, message } = onSaveExtras(selectedDate, quantity)

    if (!saved) {
      setExtrasError(message)
      return
    }

    setExtrasError('')
    setIsEditingExtras(false)

  }

  return (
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
          <section className="daily-counts-panel" aria-labelledby="daily-orders-title">
            <h2 id="daily-orders-title">Resumen de pedidos</h2>
            <dl>
              <div><dt>Total de pedidos</dt><dd>{dailyOrders.length}</dd></div>
              <div><dt>Costillares</dt><dd>{calculateProductQuantity(dailyOrders, 'costillar')}</dd></div>
              <div><dt>Conejos</dt><dd>{calculateProductQuantity(dailyOrders, 'conejo')}</dd></div>
            </dl>
            <h3>Pedidos extra</h3>
            <dl>
              <div><dt>Total de pedidos extra</dt><dd>{extraDailyOrders.length}</dd></div>
            </dl>
          </section>

          <section className="daily-counts-panel" aria-labelledby="daily-chickens-title">
            <h2 id="daily-chickens-title">Resumen de pollos</h2>
            <dl>
              <div><dt>Reservados</dt><dd><strong>{reservedChickenQuantity}</strong></dd></div>
              <div><dt>Extras pedidos</dt><dd><strong>{extraChickenQuantity}</strong></dd></div>
              <div><dt>Extras previstos</dt><dd><strong>{isExtrasConfigured ? extrasByDate[selectedDate] : 'Sin configurar'}</strong></dd></div>
              <div><dt>Extras disponibles</dt><dd><strong>{isExtrasConfigured ? extrasByDate[selectedDate] - extraChickenQuantity : 'Sin configurar'}</strong></dd></div>
            </dl>

            {isEditingExtras ? (
              <form onSubmit={handleSaveExtras} noValidate>
                <div className="daily-counts-field">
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
                  {extrasError && <p id="preparedExtrasError" className="form-error" role="alert">{extrasError}</p>}
                </div>
                <div className="daily-counts-actions">
                  <button type="submit">Guardar</button>
                  <button type="button" onClick={handleCancelExtrasEditor}>
                    Cancelar
                  </button>
                </div>
              </form>
            ) : (
              <div className="daily-counts-actions">
                <button type="button" onClick={handleOpenExtrasEditor}>
                  {isExtrasConfigured ? 'Editar extras' : 'Configurar extras'}
                </button>
                {isExtrasConfigured &&
                  <button type="button" onClick={handleResetClick}>
                    Restablecer
                  </button>
                }
              </div>
            )}
          </section>
        </>)}
    </section>



  )
}
export default DailyProductCounts
