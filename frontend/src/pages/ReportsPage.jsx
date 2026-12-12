import { statusLabels, currency } from '../lib/appData.js'
import { EmptyState, StatCard } from '../components/common.jsx'
import Icon from '../components/Icon.jsx'

export default function ReportsPage({ reports }) {
  const summary = reports?.summary || {}
  const statusRows = reports?.orders_by_status || []
  const maxStatus = Math.max(1, ...statusRows.map((row) => row.total))
  return <><section className="stat-grid report-stats"><StatCard label="Orders this month" value={summary.orders_this_month ?? '—'} note="New customer jobs" icon="receipt" tone="green" /><StatCard label="Completed this month" value={summary.completed_this_month ?? '—'} note="Ready for customer pickup" icon="check" tone="blue" /><StatCard label="Payments received" value={summary.payments_this_month == null ? '—' : currency.format(summary.payments_this_month)} note="Recorded down payments" icon="chart" tone="purple" /><StatCard label="Past promised date" value={summary.overdue_orders ?? '—'} note="Active orders past due" icon="clock" tone="amber" /></section>
  <div className="reports-grid"><section className="panel report-panel">
    <div className="panel-heading"><div><p className="section-kicker">WORK IN PROGRESS</p><h2>Orders by stage</h2>
    </div></div><div className="bar-report">{statusRows.length ? statusRows.map((row) => 
      <div className="bar-row" key={row.status}>
        <div className="bar-title"><span>{statusLabels[row.status] || row.status}</span><strong>{row.total}</strong>
        </div><div className="bar-track"><i className={`bar-${row.status}`} style={{ width: `${Math.max(4, row.total / maxStatus * 100)}%` }} />
        </div></div>) : <EmptyState title="No order data yet" detail="Your order summary will appear here." />}
        </div></section><section className="panel report-panel"><div className="panel-heading">
          <div><p className="section-kicker">MOST POPULAR</p><h2>Top products</h2></div>
          </div>{reports?.top_products?.length ? <div className="product-rank-list">{reports.top_products.map((product, index) => 
            <div className="product-rank" key={product.product_name}><span className="rank-number">{String(index + 1).padStart(2, '0')}</span>
            <div><strong>{product.product_name}</strong><small>{product.orders_count} orders</small>
            </div><b>{product.quantity}<small> pcs</small></b></div>)}
            </div> : <EmptyState title="No products to rank yet" detail="Orders will build this report over time." />}</section>
            </div><div className="report-footnote"><Icon name="alert" size={15} /> Reports use the orders, down payments, and inventory records entered in this system.
            </div></>
}
