import { dateLabel, statusClass, isOverdue, statusLabels } from '../lib/appData.js'
import { EmptyState } from '../components/common.jsx'
import Icon from '../components/Icon.jsx'

export default function OrdersPage({ orders, search, setSearch, filterStatus, setFilterStatus, openOrder }) {
  return <section className="panel data-panel">
    <div className="table-toolbar">
      <div className="search-box">
        <Icon name="search" size={17} /><input placeholder="Search order, customer, or product..." value={search} onChange={(event) => setSearch(event.target.value)} />
        </div><div className="toolbar-filters"><span className="filter-label">SHOW</span><select value={filterStatus} onChange={(event) => setFilterStatus(event.target.value)}><option value="all">All orders</option>{Object.entries(statusLabels).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
        </div></div><OrderTable orders={orders} onOpen={openOrder} /></section>
}

function OrderTable({ orders, onOpen }) {
  if (!orders.length) return <EmptyState title="No matching orders" detail="Try another search or create a new order." />

  return <div className="table-scroll"><table className="data-table"><thead><tr><th>JOB TICKET</th><th>CUSTOMER</th><th>TOTAL JERSEYS</th><th>DUE DATE</th><th>STATUS</th><th /></tr></thead><tbody>{orders.map((order) => <tr key={order.id} onClick={() => onOpen(order)}><td><strong className="order-number">{order.order_number}</strong><small>{order.order_type_label} · {order.product_name}</small></td><td><strong>{order.customer_name}</strong><small>{order.customer_phone || 'No phone added'}</small></td><td>{order.quantity}</td><td><span className={isOverdue(order) ? 'date-overdue' : ''}>{dateLabel(order.promised_at)}</span></td><td><span className={statusClass(order.status)}>{order.status_label}</span></td><td><Icon name="chevron" size={15} /></td></tr>)}</tbody></table></div>
}
