import { useState } from 'react';
import './App.css'
import OrderForm from './components/OrderForm';
import OrderList from './components/OrderList';
import DailyProductCounts from './components/DailyProductCounts';

let nextOrderId = 1

function App() {

  const [orders, setOrders] = useState([])
  const [extrasByDate, setExtrasByDate] = useState({})

  const handleCreateOrder = (orderData) => {
    const newOrder = {
      id: nextOrderId,
      ...orderData,
      status: 'pending',
    }

    setOrders((currentOrders) => [...currentOrders, newOrder])
    nextOrderId++;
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
    setExtrasByDate((currentExtrasByDate) => ({
      ...currentExtrasByDate,
      [date]: quantity,
    }))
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
