export function calculateProductQuantity(orders, productId) {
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

export function calculateChickenQuantity(orders) {
  return calculateProductQuantity(orders, 'pollo-entero') + calculateProductQuantity(orders, 'medio-pollo') / 2
}
