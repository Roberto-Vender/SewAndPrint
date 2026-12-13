import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'
import './theme.css'
import './system.css'
import './palette.css'
import { navigation, statusFlow, statusLabels, api, records, pageTitle, pageSubtitle, todayInput, dateLabel, currency } from './lib/appData.js'
import Icon from './components/Icon.jsx'
import { AlertsPage, DashboardPage, InventoryPage, OrdersPage, ProductionPage, ReportsPage, TicketsPage, TrackingPage } from './pages/index.js'
import { MaterialForm, MovementForm, OrderDetail, OrderForm, StockHistory } from './components/forms.jsx'
import { designColors } from './designColors.js'
import LoginPage from './components/LoginPage.jsx'

export default function App() {
  const [accessToken, setAccessToken] = useState(() => sessionStorage.getItem('ticketflow_admin_token'))

  function logIn(token) {
    sessionStorage.setItem('ticketflow_admin_token', token)
    setAccessToken(token)
  }

  function logOut() {
    sessionStorage.removeItem('ticketflow_admin_token')
    setAccessToken(null)
  }

  return accessToken ? <Workspace onLogout={logOut} /> : <LoginPage onLogin={logIn} />
}

function Workspace({ onLogout }) {
  const [page, setPage] = useState('dashboard')
  const [dashboard, setDashboard] = useState(null)
  const [orders, setOrders] = useState([])
  const [queue, setQueue] = useState([])
  const [materials, setMaterials] = useState([])
  const [reports, setReports] = useState(null)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [modal, setModal] = useState(null)
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [toast, setToast] = useState('')
  const [mobileNavOpen, setMobileNavOpen] = useState(false)

  const loadData = useCallback(async () => {
    const [dashboardData, orderData, queueData, materialData, reportData] = await Promise.all([
      api('/dashboard'), api('/orders'), api('/production-queue'), api('/materials', { cache: 'no-store' }), api('/reports'),
    ])
    setDashboard(dashboardData)
    setOrders(records(orderData))
    setQueue(records(queueData))
    setMaterials(records(materialData))
    setReports(reportData)
  }, [])

  useEffect(() => {
    let isActive = true

    async function initialize() {
      try {
        const [dashboardData, orderData, queueData, materialData, reportData] = await Promise.all([
          api('/dashboard'), api('/orders'), api('/production-queue'), api('/materials', { cache: 'no-store' }), api('/reports'),
        ])
        if (!isActive) return
        setDashboard(dashboardData)
        setOrders(records(orderData))
        setQueue(records(queueData))
        setMaterials(records(materialData))
        setReports(reportData)
      } catch (error) {
        if (isActive) setToast(error.message)
      } finally {
        if (isActive) setLoading(false)
      }
    }

    void initialize()

    return () => {
      isActive = false
    }
  }, [])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 3600)
    return () => window.clearTimeout(timer)
  }, [toast])

  const filteredOrders = useMemo(() => orders.filter((order) => {
    const matchesSearch = `${order.order_number} ${order.customer_name} ${order.product_name}`.toLowerCase().includes(search.toLowerCase())
    return matchesSearch && (filterStatus === 'all' || order.status === filterStatus)
  }), [orders, search, filterStatus])

  async function refresh() {
    try {
      await loadData()
    } catch (error) {
      setToast(error.message)
    }
  }

  function notify(message) {
    setToast(message)
  }

  async function saveOrder(formData, orderId = null) {
    const options = orderId
      ? { method: 'PATCH', body: JSON.stringify(formData) }
      : { method: 'POST', body: formData }
    if (orderId) await api(`/orders/${orderId}`, options)
    else await api('/orders', options)
    await refresh()
    setModal(null)
    setSelectedOrder(null)
    notify(orderId ? 'Order updated.' : 'New job ticket created.')
  }

  async function saveMaterial(formData, materialId = null) {
    await api(materialId ? `/materials/${materialId}` : '/materials', {
      method: materialId ? 'PATCH' : 'POST',
      body: JSON.stringify(formData),
    })
    await refresh()
    setModal(null)
    notify(materialId ? 'Material updated.' : 'Material added to inventory.')
  }

  async function deleteMaterial(material) {
    if (!window.confirm(`Delete ${material.name}? Materials with stock history or linked orders cannot be deleted.`)) return
    try {
      await api(`/materials/${material.id}`, { method: 'DELETE' })
      await refresh()
      notify('Material deleted.')
    } catch (error) { notify(error.message) }
  }

  async function recordMovement(material, formData) {
    const result = await api(`/materials/${material.id}/movements`, { method: 'POST', body: JSON.stringify(formData) })
    await refresh()
    if (result?.material) {
      setMaterials((current) => current.map((item) => item.id === material.id ? result.material : item))
    }
    setModal(null)
    notify(formData.type === 'received' ? 'Stock receipt recorded.' : 'Material usage recorded.')
  }

  async function advanceOrder(order) {
    const flow = statusFlow[order.order_type] || statusFlow.print_only
    const nextStatus = flow[flow.indexOf(order.status) + 1]
    if (!nextStatus) return
    const balanceDue = Number(order.balance_due ?? Math.max(0, Number(order.total_price || 0) - Number(order.down_payment || 0)))
    if (nextStatus === 'completed' && balanceDue > 0) {
      notify(`This order still has ${currency.format(balanceDue)} due. Open Edit details and update “Total paid to date” with all payments received. If the client has paid in full, enter the full order total before completing.`)
      return
    }
    try {
      const payload = await api(`/orders/${order.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus }),
      })
      await refresh()
      if (selectedOrder) setSelectedOrder(payload.data)
      notify(`Moved ${order.order_number} to ${statusLabels[nextStatus]}.`)
    } catch (error) {
      notify(error.message)
    }
  }

  async function markPaidAndComplete(order) {
    if (!window.confirm(`Confirm ${order.order_number} has been fully paid? This will record ${currency.format(order.total_price)} as paid and complete the order.`)) return
    try {
      await api(`/orders/${order.id}`, {
        method: 'PATCH',
        body: JSON.stringify({
          down_payment: Number(order.total_price),
          deposit_received_at: new Date().toISOString(),
        }),
      })
      const payload = await api(`/orders/${order.id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: 'completed' }),
      })
      await refresh()
      setSelectedOrder(payload.data)
      notify(`${order.order_number} marked fully paid and completed.`)
    } catch (error) {
      notify(error.message)
      await refresh()
    }
  }

  async function deleteOrder(order) {
    if (!window.confirm(`Delete ${order.order_number}? This cannot be undone.`)) return
    try {
      await api(`/orders/${order.id}`, { method: 'DELETE' })
      await refresh()
      setSelectedOrder(null)
      setModal(null)
      notify('Order deleted.')
    } catch (error) {
      notify(error.message)
    }
  }

  const lowStockMaterials = materials.filter((material) => material.is_low_stock)
  const currentPage = navigation.find((item) => item.id === page)
  const isNavyPage = page === 'dashboard' || page === 'reports'

  return (
    <div className="app-layout" style={designColors}>
      <aside className={`sidebar ${mobileNavOpen ? 'sidebar-open' : ''}`}>
        <div className="brand-lockup">
          <img className="brand-logo" src="/logo-light.png" alt="Custom Sew and Prints Cebu" />
          <button className="mobile-close icon-button" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation"><Icon name="close" /></button>
        </div>
        <nav className="side-nav">
          {navigation.map((item) => (
            <div key={item.id}>
              {item.group && <p className="nav-group">{item.group}</p>}
              <button className={`nav-link ${page === item.id ? 'nav-active' : ''}`} onClick={() => { setPage(item.id); setMobileNavOpen(false) }}>
                <Icon name={item.icon} size={17} /><span>{item.label}</span>
                {item.id === 'alerts' && lowStockMaterials.length > 0 && <b className="nav-count">{lowStockMaterials.length}</b>}
              </button>
            </div>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="owner-card"><div className="owner-avatar">O</div><div><strong>Shop owner</strong><small>Administrator</small></div><span className="online-dot" /></div>
          <div className="sidebar-footnote">Made for the work behind every stitch.</div>
        </div>
      </aside>

      {mobileNavOpen && <button className="nav-backdrop" onClick={() => setMobileNavOpen(false)} aria-label="Close navigation" />}

      <div className={`main-area ${isNavyPage ? 'navy-mode' : ''}`}>
        <header className={`topbar ${isNavyPage ? 'navy-topbar' : ''}`}>
          <button className="mobile-menu icon-button" onClick={() => setMobileNavOpen(true)} aria-label="Open navigation"><Icon name="menu" /></button>
          <div className="breadcrumbs"><span>Workspace</span><Icon name="chevron" size={13} /><strong>{currentPage?.label || 'Dashboard'}</strong></div>
          <div className="topbar-right"><span className="today-label"><Icon name="clock" size={15} /> {dateLabel(todayInput())}</span><button className="signout-button" onClick={onLogout}>Sign out</button><button className="topbar-avatar" title="Shop owner">O</button></div>
        </header>

        <main className="page-content">
          <div className="page-heading-row">
            <div><p className="page-eyebrow">{page === 'dashboard' ? 'SHOP OVERVIEW' : 'WORKSPACE / '+(currentPage?.label?.toUpperCase() || '')}</p><h1>{pageTitle(page)}</h1><p className="page-subtitle">{pageSubtitle(page)}</p></div>
            {page !== 'dashboard' && <div className="heading-actions">
              {page === 'orders' || page === 'tickets' ? <button className="button button-primary" onClick={() => setModal('new-order')}><Icon name="plus" size={17} /> New order</button> : null}
              {page === 'inventory' ? <button className="button button-primary" onClick={() => setModal('new-material')}><Icon name="plus" size={17} /> Add material</button> : null}
            </div>}
          </div>

          {loading ? <div className="loading-state"><div className="spinner" /> Loading shop data...</div> : <>
            {page === 'dashboard' && <DashboardPage dashboard={dashboard} orders={orders} materials={lowStockMaterials} reports={reports} openOrder={(order) => { setSelectedOrder(order); setModal('order-detail') }} goTo={setPage} />}
            {page === 'orders' && <OrdersPage orders={filteredOrders} search={search} setSearch={setSearch} filterStatus={filterStatus} setFilterStatus={setFilterStatus} openOrder={(order) => { setSelectedOrder(order); setModal('order-detail') }} />}
            {page === 'tickets' && <TicketsPage orders={filteredOrders} search={search} setSearch={setSearch} openOrder={(order) => { setSelectedOrder(order); setModal('order-detail') }} />}
            {page === 'production' && <ProductionPage orders={queue} advanceOrder={advanceOrder} openOrder={(order) => { setSelectedOrder(order); setModal('order-detail') }} />}
            {page === 'tracking' && <TrackingPage orders={orders} openOrder={(order) => { setSelectedOrder(order); setModal('order-detail') }} />}
            {page === 'inventory' && <InventoryPage materials={materials} onMovement={(material, type) => setModal({ type: 'movement', material, movementType: type })} onHistory={(material) => setModal({ type: 'history', material })} onEdit={(material) => setModal({ type: 'edit-material', material })} onDelete={deleteMaterial} />}
            {page === 'alerts' && <AlertsPage materials={lowStockMaterials} onMovement={(material) => setModal({ type: 'movement', material, movementType: 'received' })} />}
            {page === 'reports' && <ReportsPage reports={reports} />}
          </>}
        </main>
      </div>

      {modal === 'new-order' && <OrderForm materials={materials} onClose={() => setModal(null)} onSave={saveOrder} />}
      {modal === 'new-material' && <MaterialForm onClose={() => setModal(null)} onSave={saveMaterial} />}
      {modal?.type === 'edit-material' && <MaterialForm material={modal.material} onClose={() => setModal(null)} onSave={saveMaterial} />}
      {modal?.type === 'movement' && <MovementForm material={modal.material} initialType={modal.movementType} orders={orders.filter((order) => order.status !== 'completed')} onClose={() => setModal(null)} onSave={recordMovement} />}
      {modal?.type === 'history' && <StockHistory material={modal.material} onClose={() => setModal(null)} onUse={() => setModal({ type: 'movement', material: modal.material, movementType: 'used' })} />}
      {modal === 'order-detail' && selectedOrder && <OrderDetail order={orders.find((order) => order.id === selectedOrder.id) || selectedOrder} onClose={() => { setModal(null); setSelectedOrder(null) }} onAdvance={advanceOrder} onMarkPaidAndComplete={markPaidAndComplete} onDelete={deleteOrder} onEdit={(order) => setModal({ type: 'edit-order', order })} />}
      {modal?.type === 'edit-order' && <OrderForm order={modal.order} materials={materials} onClose={() => setModal('order-detail')} onSave={saveOrder} />}
      {toast && <div className="toast"><span className="toast-icon"><Icon name="check" size={15} /></span>{toast}<button onClick={() => setToast('')} aria-label="Dismiss message"><Icon name="close" size={15} /></button></div>}
    </div>
  )
}
