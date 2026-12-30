import { useState } from 'react';
import './App.css'
import OrderForm from './components/OrderForm';
import EditOrder from './components/EditOrder';
import OrderList from './components/OrderList';
import DailyProductCounts from './components/DailyProductCounts';
import { calculateChickenQuantity } from './utils/productQuantities';
import { Route, Routes, NavLink } from 'react-router';

let nextOrderId = 1

function AppScreen({ eyebrow, title, children }) {
  return (
    <section className="app-screen" aria-labelledby="app-screen-title">
      <header className="app-screen-heading">
        <p className="app-screen-eyebrow">{eyebrow}</p>
        <h1 id="app-screen-title">{title}</h1>
      </header>
      <div className="app-screen-body">{children}</div>
    </section>
  )
}

function App() {

  const [orders, setOrders] = useState([])

  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  });

  // Previsión de pollos extra por fecha: fecha → cantidad prevista.
  const [extrasByDate, setExtrasByDate] = useState({})

  const getOrderedExtraChickenForDate = (date, excludedOrderId) => {
    const sameDateExtras = orders.filter((order) =>
      order.isExtra && order.pickupDate === date && order.id !== excludedOrderId && order.status !== 'cancelled'
    )
    return calculateChickenQuantity(sameDateExtras)
  }

  const getExtraChickenError = (orderData, excludedOrderId) => {
    const requestedExtraChicken = orderData.isExtra ? calculateChickenQuantity([orderData]) : 0

    if (requestedExtraChicken > 0) {
      const { pickupDate } = orderData

      if (!Object.hasOwn(extrasByDate, pickupDate)) {
        return 'Configura los pollos extra para esta fecha antes de guardar el pedido'
      }

      const plannedExtraChicken = extrasByDate[pickupDate]
      const availableExtraChicken = plannedExtraChicken - getOrderedExtraChickenForDate(pickupDate, excludedOrderId)

      if (requestedExtraChicken > availableExtraChicken) {
        return 'No quedan suficientes pollos extra para este pedido'
      }
    }
  }

  const handleCreateOrder = (orderData) => {
    const message = getExtraChickenError(orderData)
    if (message) return { saved: false, message }

    const newOrder = {
      id: nextOrderId,
      ...orderData,
      status: 'pending',
    }

    setOrders((currentOrders) => [...currentOrders, newOrder])
    nextOrderId++;
    return { saved: true }
  }

  const handleUpdateOrder = (orderId, orderData) => {
    const message = getExtraChickenError(orderData, orderId)
    if (message) return { saved: false, message }

    setOrders((currentOrders) => currentOrders.map((order) => (
      order.id === orderId ? { ...order, ...orderData, id: order.id, status: order.status } : order
    )))
    setSelectedDate(orderData.pickupDate)
    return { saved: true }
  }

  const handleToggleStatus = (orderId) => {
    setOrders((currentOrders) => currentOrders.map((order) => {
      if (order.id !== orderId || order.status === 'cancelled') {
        return order
      }

      return {
        ...order,
        status: order.status === 'pending' ? 'delivered' : 'pending'
      }
    }))
  }

  const handleCancelOrder = (orderId) => {
    setOrders((currentOrders) => currentOrders.map((order) => {
      if (order.id !== orderId || order.status !== 'pending') {
        return order
      }

      return {
        ...order,
        status: 'cancelled'
      }
    }))
  }

  const handleSaveExtras = (date, quantity) => {
    const orderedExtraChicken = getOrderedExtraChickenForDate(date)

    if (quantity < orderedExtraChicken) {
      return {
        saved: false,
        message: `Ya hay pedidos extra para esta fecha. Introduce al menos ${Math.ceil(orderedExtraChicken)}.`,
      }
    }

    setExtrasByDate((currentExtrasByDate) => ({
      ...currentExtrasByDate,
      [date]: quantity,
    }))
    return { saved: true }
  }

  const handleResetExtras = (date) => {
    if (getOrderedExtraChickenForDate(date) > 0) return

    setExtrasByDate((currentExtrasByDate) => {
      const nextExtrasByDate = { ...currentExtrasByDate }
      delete nextExtrasByDate[date]
      return nextExtrasByDate
    })
  }

  return (
    <div className='app-layout'>
      <header className="app-header">
        <div className="app-wordmark">
          <span className="app-mark" aria-hidden="true">O</span>
          <strong>OrderGo</strong>
        </div>
        <small>TOT A L'AST</small>
      </header>

      <main>
        <Routes>
          <Route path="/" element={
            <AppScreen key="orders" eyebrow="Recogidas" title="Pedidos">
              <OrderList
                orders={orders}
                onToggleStatus={handleToggleStatus}
                onCancelOrder={handleCancelOrder}
                selectedDate={selectedDate}
                setSelectedDate={setSelectedDate}
              />
            </AppScreen>
          } />

          <Route path="/pedidos/nuevo" element={
            <AppScreen key="new-order" eyebrow="Toma de pedidos" title="Nuevo pedido">
              <OrderForm onSaveOrder={handleCreateOrder} />
            </AppScreen>
          } />

          <Route path="/resumen" element={
            <AppScreen key="summary" eyebrow="Planificación" title="Resumen">
              <DailyProductCounts
                orders={orders}
                extrasByDate={extrasByDate}
                onSaveExtras={handleSaveExtras}
                onDeleteExtras={handleResetExtras}
                selectedDate={selectedDate}
                setSelectedDate={setSelectedDate}
              />
            </AppScreen>
          } />
          <Route path='/pedidos/:orderId/editar' element={
            <AppScreen key="edit-order" eyebrow="Gestión de pedidos" title="Editar pedido">
              <EditOrder orders={orders} onUpdateOrder={handleUpdateOrder} />
            </AppScreen>
          } />
        </Routes>

      </main>

      <footer className="app-footer">
        <nav className="app-nav" aria-label="Navegación principal">
          <NavLink to="/pedidos/nuevo">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 5v14M5 12h14" />
            </svg>
            Nuevo pedido
          </NavLink>
          <NavLink to="/" end>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <rect x="5" y="4" width="14" height="16" rx="2" />
              <path d="M8 9h8m-8 4h8m-8 4h5" />
            </svg>
            Pedidos
          </NavLink>
          <NavLink to="/resumen">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 20h16M7 16v-5m5 5V5m5 11V8" />
            </svg>
            Resumen
          </NavLink>
        </nav>
      </footer>
    </div>
  )
}

export default App
