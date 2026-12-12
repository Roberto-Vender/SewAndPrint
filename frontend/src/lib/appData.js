export const navigation = [
  { id: 'dashboard', label: 'Dashboard', icon: 'grid', group: 'WORKSPACE' },
  { id: 'orders', label: 'Orders', icon: 'receipt' },
  { id: 'tickets', label: 'Job tickets', icon: 'ticket' },
  { id: 'production', label: 'Production queue', icon: 'layers' },
  { id: 'tracking', label: 'Order tracking', icon: 'route', group: 'MANAGE' },
  { id: 'inventory', label: 'Inventory', icon: 'box' },
  { id: 'alerts', label: 'Reorder alerts', icon: 'bell' },
  { id: 'reports', label: 'Reports', icon: 'chart' },
]

export const statusLabels = {
  pending: 'Pending',
  sewing: 'Sewing',
  printing: 'Printing & pressing',
  quality_check: 'Quality check',
  packing: 'Packing',
  completed: 'Completed',
}

export const statusFlow = {
  sew_and_print: ['pending', 'sewing', 'printing', 'quality_check', 'packing', 'completed'],
  print_only: ['pending', 'printing', 'quality_check', 'packing', 'completed'],
}


export const materialCatalog = {
  'Fabrics (Tela)': ['Jersey Fabric', 'Cotton', 'Polyester', 'Spandex / Lycra', 'Fleece', 'Denim', 'Rib Knit', 'Canvas'],
  'Sewing Supplies': ['Sewing Thread', 'Machine Needles', 'Elastic Bands', 'Zippers', 'Buttons', 'Fabric Lining', 'Velcro', 'Interfacing', 'Lace', 'Ribbons', 'Snaps', 'Fabric Labels', 'Bias Tape', 'Overlock Thread'],
  'Sewing Equipment': ['Sewing Machine', 'Overlock Machine', 'Fabric Scissors', 'Measuring Tape', "Tailor's Chalk", 'Ruler', 'Cutting Mat', 'Iron'],
  'Printing Materials': ['Plastisol Ink', 'Water-Based Ink', 'Sublimation Ink', 'DTF Ink', 'Heat Transfer Vinyl (HTV)', 'Sublimation Paper', 'Transfer Film (DTF Film)', 'Screen Printing Emulsion', 'Screen Printing Mesh', 'Screen Printing Squeegee', 'Heat Transfer Paper'],
  'Printing Equipment': ['Sublimation Printer', 'DTF Printer', 'Heat Press Machine', 'Screen Printing Machine', 'Vinyl Cutter', 'Ink Mixing Tools'],
  'Packaging Materials': ['Plastic Packaging Bags', 'Garment Bags', 'Product Tags', 'Stickers', 'Packing Tape', 'Shipping Pouches', 'Carton Boxes'],
  'Other Accessories': ['Jersey Number Prints', 'Jersey Name Prints', 'Team Logos', 'Embroidery Patches', 'Drawstrings', 'Neck Labels', 'Size Labels', 'Care Labels'],
  Other: [],
}
export const materialCategories = Object.keys(materialCatalog)

export const currency = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', maximumFractionDigits: 0 })

export function todayInput() {
  const date = new Date()
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export function dateLabel(value, options = { month: 'short', day: 'numeric', year: 'numeric' }) {
  if (!value) return '—'
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`)
  return Number.isNaN(date.valueOf()) ? '—' : date.toLocaleDateString('en-PH', options)
}

export function statusClass(status) {
  return `status-pill status-${status || 'pending'}`
}

export async function api(path, options = {}) {
  const headers = new Headers(options.headers || {})
  const isForm = options.body instanceof FormData
  if (options.body && !isForm && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json')
  headers.set('Accept', 'application/json')
  const accessToken = sessionStorage.getItem('ticketflow_admin_token')
  if (accessToken && path !== '/login') headers.set('Authorization', `Bearer ${accessToken}`)
  const response = await fetch(`/api${path}`, { ...options, headers })
  if (response.status === 401 && path !== '/login') {
    sessionStorage.removeItem('ticketflow_admin_token')
    window.location.reload()
  }
  if (response.status === 204) return null
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    const validationMessage = payload.errors && Object.values(payload.errors).flat()[0]
    if (response.status >= 500) {
      throw new Error('The server could not complete that action. Check the backend database connection.')
    }
    throw new Error(validationMessage || payload.message || 'Something went wrong. Please try again.')
  }
  return payload
}

export function records(payload) {
  return Array.isArray(payload?.data) ? payload.data : Array.isArray(payload) ? payload : []
}

export function isOverdue(order) {
  return order.status !== 'completed' && order.promised_at < todayInput()
}

export function nextStatusLabel(order) {
  const flow = statusFlow[order.order_type] || statusFlow.print_only
  const nextStatus = flow[flow.indexOf(order.status) + 1]
  return nextStatus ? `Move to ${statusLabels[nextStatus]}` : 'Completed'
}

export function pageTitle(page) {
  return ({ dashboard: 'Good morning, owner', orders: 'Orders', tickets: 'Job tickets', production: 'Production queue', tracking: 'Order tracking', inventory: 'Inventory', alerts: 'Reorder alerts', reports: 'Reports' })[page] || 'Dashboard'
}

export function pageSubtitle(page) {
  return ({ dashboard: 'Here is what is happening around your shop today.', orders: 'Create and manage every customer order in one place.', tickets: 'Production-ready details for every customer job.', production: 'Orders are sorted by down payment time, first come, first served.', tracking: 'Follow every job from the first stitch to customer pickup.', inventory: 'Keep materials, stock movements, and reorder points up to date.', alerts: 'Materials at or below their calculated reorder point.', reports: 'A clear look at orders, production, and shop activity.' })[page] || ''
}

export const jerseySizes = ['YS', 'YM', 'YL', 'XS', 'S', 'M', 'L', 'XL', '2XL', '3XL']
export const emptyJersey = () => ({ neck_style: 'V-neck', sizes: Object.fromEntries(jerseySizes.map((size) => [size, { quantity: 0, numbers: '' }])) })

export function normalizeJersey(jersey) {
  const sizes = Object.fromEntries(jerseySizes.map((size) => {
    const value = jersey.sizes?.[size]
    return [size, typeof value === 'object' && value !== null
      ? { quantity: Number(value.quantity || 0), numbers: value.numbers || '' }
      : { quantity: Number(value || 0), numbers: '' }]
  }))

  if (jersey.numbers) {
    const firstSized = jerseySizes.find((size) => sizes[size].quantity > 0)
    if (firstSized && !sizes[firstSized].numbers) sizes[firstSized].numbers = jersey.numbers
  }

  return { neck_style: jersey.neck_style || 'V-neck', sizes }
}
