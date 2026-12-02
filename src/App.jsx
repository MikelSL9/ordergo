import { useState } from 'react';
import './App.css'
import OrderForm from './components/OrderForm';
import OrderList from './components/OrderList';
import DailyProductCounts from './components/DailyProductCounts';
import { calculateChickenQuantity } from './utils/productQuantities';

let nextOrderId = 1

function App() {

  const [orders, setOrders] = useState([])
  // Previsión de pollos extra por fecha: fecha → cantidad prevista.
  const [extrasByDate, setExtrasByDate] = useState({})

  const getOrderedExtraChickenForDate = (date) => {
    const sameDateExtras = orders.filter((order) => order.isExtra && order.pickupDate === date)
    return calculateChickenQuantity(sameDateExtras)
  }

  const handleCreateOrder = (orderData) => {
    const requestedExtraChicken = orderData.isExtra ? calculateChickenQuantity([orderData]) : 0

    if (requestedExtraChicken > 0) {
      const { pickupDate } = orderData

      if (!Object.hasOwn(extrasByDate, pickupDate)) {
        return { saved: false, message: 'Configura los pollos extra para esta fecha antes de guardar el pedido' }
      }

      const plannedExtraChicken = extrasByDate[pickupDate]
      const availableExtraChicken = plannedExtraChicken - getOrderedExtraChickenForDate(pickupDate)

      if (requestedExtraChicken > availableExtraChicken) {
        return { saved: false, message: 'No quedan suficientes pollos extra para este pedido' }
      }
    }

    const newOrder = {
      id: nextOrderId,
      ...orderData,
      status: 'pending',
    }

    setOrders((currentOrders) => [...currentOrders, newOrder])
    nextOrderId++;
    return { saved: true }
  }

  const handleToggleStatus = (orderId) => {
    setOrders((currentOrders) => currentOrders.map((order) => {
      if (order.id !== orderId) {
        return order
      }

      return {
        ...order,
        status: order.status === 'pending' ? 'delivered' : 'pending'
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
    setExtrasByDate((currentExtrasByDate) => {
      const nextExtrasByDate = { ...currentExtrasByDate }
      delete nextExtrasByDate[date]
      return nextExtrasByDate
    })
  }

  return (
    <main className='app'>
      <header className='app-header'>
        <h1>OrderGo</h1>
        <p>Gestión rápida de pedidos</p>
      </header>
      <OrderForm
        onCreateOrder={handleCreateOrder}
      />

      <OrderList
        orders={orders}
        onToggleStatus={handleToggleStatus}
      />
      <DailyProductCounts
        orders={orders}
        extrasByDate={extrasByDate}
        onSaveExtras={handleSaveExtras}
        onDeleteExtras={handleResetExtras}
      />
    </main>
  )
}

export default App
