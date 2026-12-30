import { Link } from 'react-router';
import { PRODUCT_CATALOG } from '../data/productCatalog';
import { orderReference } from '../utils/orderReference';
import styles from './OrderItem.module.css';

const statusLabels = {
  pending: 'Pendiente',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
}

function CardIcon({ path }) {
  return (
    <svg className={styles.icon} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  )
}

function OrderItem({ order, onToggleStatus, onCancelOrder }) {
  const isPending = order.status === 'pending'
  const isDelivered = order.status === 'delivered'
  const reference = orderReference(order.id)
  const dialNumber = order.customerPhone.replace(/[\s().-]/g, '')

  function confirmCancellation() {
    if (window.confirm(`¿Cancelar el pedido ${reference} de ${order.customerName}?`)) {
      onCancelOrder(order.id)
    }
  }

  return (
    <details className={styles.card} name="recogidas">
      <summary className={styles.summary}>
        <span className={styles.identity}>
          <span className={styles.metadata}><span className={styles.srOnly}>Pedido </span>{reference}</span>
          <strong className={styles.customer}>{order.customerName}</strong>
          <span className={styles.pickupTime}>
            <CardIcon path="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l3 2" />
            <span className={styles.srOnly}>Hora de recogida:</span>
            <time dateTime={order.pickupTime}>{order.pickupTime}</time>
          </span>
          {order.isExtra && <span className={styles.metadata}>Pedido Extra</span>}
        </span>
        <span className={styles.badge} data-status={order.status}>
          {isDelivered && <CardIcon path="m5 12 4 4L19 6" />}
          {statusLabels[order.status]}
        </span>
        <CardIcon path="m6 9 6 6 6-6" />
      </summary>

      <div className={styles.content}>
        <a className={styles.phone} href={`tel:${dialNumber}`} aria-label={`Llamar a ${order.customerName}: ${order.customerPhone}`}>
          <CardIcon path="M7 3H4a1 1 0 0 0-1 1c0 9.4 7.6 17 17 17a1 1 0 0 0 1-1v-3l-5-1.6-2 2a13 13 0 0 1-6.4-6.4l2-2L7 3Z" />
          {order.customerPhone}
        </a>
        <div>
          <h2 className={styles.productHeading}>Productos</h2>
          <dl>
            {order.products.map(({ productId, quantity }) => (
              <div className={styles.product} key={productId}>
                <dt>{PRODUCT_CATALOG.find((product) => product.id === productId).name}</dt>
                <dd>×{quantity}</dd>
              </div>
            ))}
          </dl>
        </div>
        {order.notes && <p><strong className={styles.noteLabel}>Nota:</strong> {order.notes}</p>}
        {(isPending || isDelivered) && (
          <div className={styles.actions}>
            {isPending && (
              <Link className={styles.button} to={`/pedidos/${order.id}/editar`}>
                <CardIcon path="m14 6 4 4M4 20l5-1 11-11a1.4 1.4 0 0 0 0-2l-2-2a1.4 1.4 0 0 0-2 0L5 15l-1 5Z" />
                Editar
              </Link>
            )}
            <button type="button" className={`${styles.button} ${styles.primary}`} onClick={() => onToggleStatus(order.id)}>
              {isPending ? 'Marcar entregado' : 'Marcar pendiente'}
            </button>
            {isPending && (
              <button type="button" className={styles.button} onClick={confirmCancellation}>
                <CardIcon path="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9l6 6m0-6-6 6" />
                Cancelar pedido
              </button>
            )}
          </div>
        )}
      </div>
    </details>
  )
}

export default OrderItem
