import { currency, statusClass, statusLabels } from '../lib/appData.js'
import { EmptyState, StatCard } from '../components/common.jsx'
import Icon from '../components/Icon.jsx'

const stages = Object.keys(statusLabels)

export default function DashboardPage({ dashboard, orders, materials, reports, openOrder, goTo }) {
  const stats = dashboard?.stats || {}
  const statusTotals = new Map((reports?.orders_by_status || []).map(({ status, total }) => [status, total]))
  const maxStatus = Math.max(1, ...statusTotals.values())
  const recentOrders = orders.slice(0, 5)
  const topProducts = reports?.top_products || []

  return <div className="dashboard-overview">
    <section className="stat-grid dashboard-kpis">
      <StatCard label="Payments this month" value={stats.payments_this_month == null ? '—' : currency.format(stats.payments_this_month)} note="Recorded down payments" icon="chart" tone="blue" />
      <StatCard label="Active orders" value={stats.active_orders ?? '—'} note="Jobs still in progress" icon="receipt" tone="green" />
      <StatCard label="Pending orders" value={stats.pending_orders ?? '—'} note="Waiting to start" icon="clock" tone="amber" />
      <StatCard label="In production" value={stats.in_production ?? '—'} note="Moving through the shop" icon="layers" tone="purple" />
    </section>

    <section className="dashboard-summary-grid">
      <div className="panel dashboard-panel dashboard-status-panel">
        <div className="panel-heading"><div><p className="section-kicker">WORK IN PROGRESS</p><h2>Order status</h2></div></div>
        <div className="dashboard-status-list">{stages.map((stage) => {
          const total = statusTotals.get(stage) || 0
          return <div className="dashboard-status-row" key={stage}>
            <span className={`dashboard-status-dot dashboard-status-${stage}`} />
            <span className="dashboard-status-label">{statusLabels[stage]}</span>
            <span className="dashboard-status-track"><i className={`dashboard-status-bar dashboard-status-bar-${stage}`} style={{ width: `${total ? Math.max(4, total / maxStatus * 100) : 0}%` }} /></span>
            <strong>{total}</strong>
          </div>
        })}</div>
      </div>

      <div className="panel dashboard-panel dashboard-stock-panel">
        <div className="panel-heading"><div><p className="section-kicker">INVENTORY ALERTS</p><h2>Low stock</h2></div><span className="dashboard-count">{stats.low_stock_materials ?? materials.length}</span></div>
        {materials.length ? <div className="dashboard-stock-list">{materials.slice(0, 3).map((material) => <div className="dashboard-stock-row" key={material.id}>
          <span className="dashboard-stock-dot" />
          <span className="dashboard-stock-name">{material.name}<small>Reorder at {material.reorder_point} {material.unit}</small></span>
          <strong>{material.stock_quantity} {material.unit}</strong>
        </div>)}</div> : <div className="dashboard-empty-stock"><Icon name="check" size={16} /> All materials are stocked</div>}
        <button className="text-button dashboard-stock-link" onClick={() => goTo('alerts')}>Reorder alerts <Icon name="arrow" size={14} /></button>
      </div>
    </section>

    <section className="dashboard-lower-grid">
      <div className="panel dashboard-panel dashboard-recent-panel">
        <div className="panel-heading"><div><p className="section-kicker">LATEST CUSTOMER JOBS</p><h2>Recent orders</h2></div></div>
        {recentOrders.length ? <div className="dashboard-order-list">{recentOrders.map((order) => <button className="dashboard-order-row" key={order.id} onClick={() => openOrder(order)}>
          <span className="dashboard-order-number">{order.order_number}</span>
          <span className="dashboard-order-product"><strong>{order.product_name}</strong><small>{order.customer_name} · {order.quantity} pcs</small></span>
          <span className={statusClass(order.status)}>{order.status_label}</span>
          <Icon name="chevron" size={14} />
        </button>)}</div> : <EmptyState title="No orders yet" detail="Create your first customer order to get started." />}
      </div>

      <div className="panel dashboard-panel dashboard-products-panel">
        <div className="panel-heading"><div><p className="section-kicker">MOST POPULAR</p><h2>Top products</h2></div><Icon name="box" size={16} /></div>
        {topProducts.length ? <div className="dashboard-product-list">{topProducts.slice(0, 5).map((product, index) => <div className="dashboard-product-row" key={product.product_name}>
          <span className="dashboard-product-rank">{String(index + 1).padStart(2, '0')}</span>
          <span className="dashboard-product-name"><strong>{product.product_name}</strong><small>{product.orders_count} orders</small></span>
          <strong className="dashboard-product-quantity">{product.quantity}<small> pcs</small></strong>
        </div>)}</div> : <EmptyState title="No products yet" detail="Product rankings appear as orders come in." />}
      </div>
    </section>

    <div className="dashboard-overdue">
      <Icon name="clock" size={16} />
      <span><strong>{stats.overdue_orders || 0} orders past their promised date</strong><small>Keep customers in the loop if a job needs extra time.</small></span>
    </div>
  </div>
}
