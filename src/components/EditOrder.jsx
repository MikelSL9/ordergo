import { useNavigate, useParams } from 'react-router';
import OrderForm from './OrderForm';

function EditOrder({ orders, onUpdateOrder }) {
  const navigate = useNavigate()
  const { orderId } = useParams()
  const id = Number(orderId)
  const order = orders.find((item) => item.id === id)

  if (!order) {
    return <p>No se encontró el pedido.</p>
  }

  if (order.status !== 'pending') {
    return <p>Marca el pedido como pendiente antes de editarlo.</p>
  }

  const handleSaveChanges = (orderData) => {
    const result = onUpdateOrder(order.id, orderData)
    if (result.saved) navigate('/', { replace: true })
    return result
  }

  return <OrderForm key={order.id} initialOrder={order} onSaveOrder={handleSaveChanges} />
}

export default EditOrder
