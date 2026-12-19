import { useState } from 'react';
import { Link } from 'react-router';
import { PRODUCT_CATALOG, CATEGORY_LABELS } from '../data/productCatalog';
import styles from './OrderForm.module.css';

const productGroups = new Map()
for (const product of PRODUCT_CATALOG) {
  if (!productGroups.has(product.category)) productGroups.set(product.category, [])
  productGroups.get(product.category).push(product)
}

const dateShortcuts = [
  { offset: 0, label: 'Hoy' },
  { offset: 1, label: 'Mañana' },
]

function getLocalDate(offset) {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

function OrderForm({ onSaveOrder, initialOrder }) {

  const initialQuantityValues = initialOrder
    ? Object.fromEntries(initialOrder.products.map(({ productId, quantity }) => [`quantity-${productId}`, quantity]))
    : {}

  const [errors, setErrors] = useState({
    name: false,
    phone: false,
    pickupDate: false,
    pickupTime: false,
    products: false,
    quantities: false
  })
  const [saveError, setSaveError] = useState('')
  const [saveConfirmation, setSaveConfirmation] = useState('')
  // Keep the native inputs as the source of truth for submission and reset.
  const [pickupDate, setPickupDate] = useState(initialOrder?.pickupDate ?? '')
  const [quantityValues, setQuantityValues] = useState(initialQuantityValues)

  const updateInputFeedback = (input) => {
    setSaveConfirmation('')
    if (input.name === 'pickupDate') setPickupDate(input.value)
    if (input.name.startsWith('quantity-')) {
      const quantity = Number(input.value)
      setQuantityValues((current) => ({ ...current, [input.name]: quantity }))
    }
  }

  const selectDate = (form, offset) => {
    const input = form.elements.namedItem('pickupDate')
    input.value = getLocalDate(offset)
    updateInputFeedback(input)
  }

  const adjustQuantity = (form, inputName, adjustment) => {
    const input = form.elements.namedItem(inputName)
    const quantity = Number(input.value)
    input.value = String(Math.max(0, (Number.isInteger(quantity) ? quantity : 0) + adjustment))
    updateInputFeedback(input)
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    setSaveError('')
    setSaveConfirmation('')

    const form = event.currentTarget
    const formData = new FormData(form)

    const trimmedName = formData.get('name').trim()
    const trimmedPhone = formData.get('phone').trim()
    const trimmedNotes = formData.get('notes').trim()

    const productsWithQuantity = PRODUCT_CATALOG.map((product) => {
      const inputName = `quantity-${product.id}`
      const quantity = Number(formData.get(inputName))

      return {
        productId: product.id,
        quantity: quantity
      }
    })

    const invalidQuantity = productsWithQuantity.find((product) => !Number.isInteger(product.quantity) || product.quantity < 0)
    const hasInvalidQuantity = Boolean(invalidQuantity)

    const selectedProducts = productsWithQuantity.filter((product) => product.quantity > 0)

    const nextErrors = {
      name: !trimmedName,
      phone: !trimmedPhone,
      pickupDate: !formData.get('pickupDate'),
      pickupTime: !formData.get('pickupTime'),
      products: selectedProducts.length === 0 && !hasInvalidQuantity,
      quantities: hasInvalidQuantity
    }

    setErrors(nextErrors)

    const firstInvalidField = ['name', 'phone', 'pickupDate', 'pickupTime'].find((name) => nextErrors[name])
    if (firstInvalidField || nextErrors.products || nextErrors.quantities) {
      const inputName = firstInvalidField ?? `quantity-${invalidQuantity?.productId ?? PRODUCT_CATALOG[0].id}`
      form.elements.namedItem(inputName).focus()
      return
    }

    const orderData = {
      customerName: trimmedName,
      customerPhone: trimmedPhone,
      pickupDate: formData.get('pickupDate'),
      pickupTime: formData.get('pickupTime'),
      isExtra: formData.has('extra'),
      products: selectedProducts,
      notes: trimmedNotes
    }

    const { saved, message } = onSaveOrder(orderData)

    if (!saved) {
      setSaveError(message)
      return
    }

    if (initialOrder) return

    form.reset()
    setPickupDate('')
    setQuantityValues({})
    setSaveConfirmation('Pedido creado')
  }

  const productError = errors.quantities ? 'Cantidad inválida' : errors.products ? 'Selecciona al menos un producto' : ''

  return (
    <form className={styles.form} onSubmit={handleSubmit} onChange={(event) => updateInputFeedback(event.target)} noValidate>
      <div className={styles.fields}>
        <section className={styles.band} aria-labelledby="customer-heading">
          <h2 id="customer-heading"><span className={styles.index} aria-hidden="true">01</span> Cliente</h2>
          <div className={styles.fieldGroup}>
            <div className={styles.field}>
              <label htmlFor="name">Nombre completo</label>
              <input type="text" id="name" name="name" required
                defaultValue={initialOrder?.customerName}
                aria-invalid={errors.name || undefined}
                aria-describedby={errors.name ? 'name-error' : undefined}
              />
              {errors.name && <p className={styles.error} id="name-error">El nombre es obligatorio</p>}
            </div>
            <div className={styles.field}>
              <label htmlFor="phone">Teléfono</label>
              <input type="tel" id="phone" name="phone" required
                defaultValue={initialOrder?.customerPhone}
                aria-invalid={errors.phone || undefined}
                aria-describedby={errors.phone ? 'phone-error' : undefined}
              />
              {errors.phone && <p className={styles.error} id="phone-error">El teléfono es obligatorio</p>}
            </div>
          </div>
        </section>

        <section className={styles.band} aria-labelledby="pickup-heading">
          <h2 id="pickup-heading"><span className={styles.index} aria-hidden="true">02</span> Recogida</h2>
          <div className={styles.shortcuts} role="group" aria-label="Atajos de fecha">
            {dateShortcuts.map(({ offset, label }) => (
              <button type="button" key={offset} aria-pressed={pickupDate === getLocalDate(offset)}
                onClick={(event) => selectDate(event.currentTarget.form, offset)}
              >
                {label}
              </button>
            ))}
          </div>
          <div className={styles.dateTime}>
            <div className={styles.field}>
              <label htmlFor="pickupDate">Fecha</label>
              <input type="date" id="pickupDate" name="pickupDate" required
                defaultValue={initialOrder?.pickupDate}
                aria-invalid={errors.pickupDate || undefined}
                aria-describedby={errors.pickupDate ? 'pickup-date-error' : undefined}
              />
              {errors.pickupDate && <p className={styles.error} id="pickup-date-error">La fecha es obligatoria</p>}
            </div>
            <div className={styles.field}>
              <label htmlFor="pickupTime">Hora</label>
              <input type="time" id="pickupTime" name="pickupTime" required
                defaultValue={initialOrder?.pickupTime}
                aria-invalid={errors.pickupTime || undefined}
                aria-describedby={errors.pickupTime ? 'pickup-time-error' : undefined}
              />
              {errors.pickupTime && <p className={styles.error} id="pickup-time-error">La hora es obligatoria</p>}
            </div>
          </div>
        </section>

        <section className={styles.band} aria-labelledby="products-heading">
          <h2 id="products-heading"><span className={styles.index} aria-hidden="true">03</span> Productos</h2>
          {productError && <p className={styles.error} id="products-error">{productError}</p>}
          {[...productGroups].map(([category, products]) => (
            <section className={styles.category} key={category} aria-labelledby={`category-${category}`}>
              <h3 id={`category-${category}`}>{CATEGORY_LABELS[category] ?? category}</h3>
              <div className={styles.catalog}>
                {products.map((product) => {
                  const inputName = `quantity-${product.id}`
                  const quantity = quantityValues[inputName] ?? 0
                  return (
                    <div className={styles.product} data-selected={quantity > 0 || undefined} key={product.id}>
                      <label htmlFor={inputName}>{product.name}</label>
                      <div className={styles.quantity}>
                        <button type="button" aria-label={`Quitar una unidad de ${product.name}`}
                          disabled={!Number.isInteger(quantity) || quantity <= 0}
                          onClick={(event) => adjustQuantity(event.currentTarget.form, inputName, -1)}
                        >
                          −
                        </button>
                        <input type="number" id={inputName} name={inputName} min="0" step="1"
                          inputMode="numeric" defaultValue={initialQuantityValues[inputName] ?? 0}
                          aria-describedby={productError ? 'products-error' : undefined}
                        />
                        <button type="button" aria-label={`Añadir una unidad de ${product.name}`}
                          onClick={(event) => adjustQuantity(event.currentTarget.form, inputName, 1)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          ))}
          <div className={`${styles.field} ${styles.details}`}>
            <label htmlFor="notes">Notas <small>Opcional</small></label>
            <textarea id="notes" name="notes" rows="2" defaultValue={initialOrder?.notes} />
          </div>
          <label className={styles.extra}>
            <input type="checkbox" id="extra" name="extra" aria-describedby="extra-hint" defaultChecked={initialOrder?.isExtra} />
            Pedido extra
          </label>
          <p className={styles.hint} id="extra-hint">Si el pedido extra incluye pollo, se comprueba la previsión de la fecha de recogida.</p>
        </section>
      </div>
      <div className={styles.actions}>
        {saveError && <p className={styles.notice} role="alert">{saveError}</p>}
        <div className={styles.notice} role="status">{saveConfirmation}</div>
        <div className={styles.actionButtons}>
          <button className={styles.primary} type="submit">
            {initialOrder ? 'Guardar cambios' : 'Guardar pedido'}
          </button>
          {initialOrder && <Link className={styles.cancel} to="/">Cancelar</Link>}
        </div>
      </div>
    </form>
  )
}

export default OrderForm
