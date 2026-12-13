import { currency, statusLabels } from '../lib/appData.js'
import { EmptyState, StatCard } from '../components/common.jsx'
import Icon from '../components/Icon.jsx'

const orderTypeLabels = {
  sew_and_print: 'Sew and print',
  print_only: 'Print only',
}

export default function ReportsPage({ reports }) {
  const summary = reports?.summary || {}
  const statusRows = reports?.orders_by_status || []
  const orderTypeRows = reports?.orders_by_type || []
  const lowStockMaterials = reports?.low_stock_materials || []
  const maxStatus = Math.max(1, ...statusRows.map((row) => row.total))
  const maxOrderType = Math.max(1, ...orderTypeRows.map((row) => row.total))

  return <>
    <section className="stat-grid report-stats">
      <StatCard label="Orders this month" value={summary.orders_this_month ?? '—'} note="New customer jobs" icon="receipt" tone="green" />
      <StatCard label="Completed this month" value={summary.completed_this_month ?? '—'} note="Ready for customer pickup" icon="check" tone="blue" />
      <StatCard label="Payments received" value={summary.payments_this_month == null ? '—' : currency.format(summary.payments_this_month)} note="Recorded down payments" icon="chart" tone="purple" />
      <StatCard label="Past promised date" value={summary.overdue_orders ?? '—'} note="Active orders past due" icon="clock" tone="amber" />
    </section>

    <div className="reports-grid">
      <section className="panel report-panel">
        <div className="panel-heading"><div><p className="section-kicker">WORK IN PROGRESS</p><h2>Orders by stage</h2></div></div>
        <div className="bar-report">{statusRows.length ? statusRows.map((row) => <div className="bar-row" key={row.status}>
          <div className="bar-title"><span>{statusLabels[row.status] || row.status}</span><strong>{row.total}</strong></div>
          <div className="bar-track"><i className={`bar-${row.status}`} style={{ width: `${Math.max(4, row.total / maxStatus * 100)}%` }} /></div>
        </div>) : <EmptyState title="No order data yet" detail="Your order summary will appear here." />}</div>
      </section>

      <section className="panel report-panel">
        <div className="panel-heading"><div><p className="section-kicker">MOST POPULAR</p><h2>Top products</h2></div><Icon name="box" size={16} /></div>
        {reports?.top_products?.length ? <div className="product-rank-list">{reports.top_products.map((product, index) => <div className="product-rank" key={product.product_name}>
          <span className="rank-number">{String(index + 1).padStart(2, '0')}</span>
          <div><strong>{product.product_name}</strong><small>{product.orders_count} orders</small></div>
          <b>{product.quantity}<small> pcs</small></b>
        </div>)}</div> : <EmptyState title="No products to rank yet" detail="Orders will build this report over time." />}
      </section>

      <section className="panel report-panel">
        <div className="panel-heading"><div><p className="section-kicker">ORDER MIX</p><h2>Order types</h2></div><Icon name="layers" size={16} /></div>
        {orderTypeRows.length ? <div className="report-type-list">{orderTypeRows.map((row) => <div className="report-type-row" key={row.order_type}>
          <div className="report-type-title"><span>{orderTypeLabels[row.order_type] || row.order_type}</span><strong>{row.total}</strong></div>
          <div className="bar-track"><i className={`report-type-bar report-type-${row.order_type}`} style={{ width: `${Math.max(4, row.total / maxOrderType * 100)}%` }} /></div>
        </div>)}</div> : <EmptyState title="No order data yet" detail="Order type totals will appear here." />}
      </section>

      <section className="panel report-panel">
        <div className="panel-heading"><div><p className="section-kicker">INVENTORY ALERTS</p><h2>Materials to reorder</h2></div><span className="report-panel-count">{summary.low_stock_materials ?? 0}</span></div>
        {lowStockMaterials.length ? <div className="report-stock-list">{lowStockMaterials.map((material) => <div className="report-stock-row" key={material.id}>
          <span className="report-stock-dot" />
          <span className="report-stock-name"><strong>{material.name}</strong><small>Reorder at {material.reorder_point} {material.unit}</small></span>
          <b>{material.stock_quantity} {material.unit}</b>
        </div>)}</div> : <div className="report-stock-clear"><Icon name="check" size={16} /> No materials need reordering</div>}
      </section>
    </div>

    <div className="report-footnote"><Icon name="alert" size={15} /> Reports summarize orders, payments, production mix, and inventory records entered in this system.</div>
  </>
}
