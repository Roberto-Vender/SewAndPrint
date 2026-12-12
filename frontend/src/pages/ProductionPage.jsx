import { dateLabel, statusClass, nextStatusLabel } from '../lib/appData.js'
import { EmptyState } from '../components/common.jsx'
import Icon from '../components/Icon.jsx'

export default function ProductionPage({ orders, advanceOrder, openOrder }) {
  return <><div className="queue-banner"><span className="queue-token"><Icon name="layers" size={19} /></span>
  <div><strong>First in, first out</strong><small>Jobs with earlier down payment times are placed first in the queue.</small>
  </div><span className="queue-total">{orders.length} ACTIVE JOBS</span>
  </div>{orders.length ? <section className="queue-list">{orders.map((order, index) => <article className="queue-card" key={order.id}>
    <div className="queue-rank">{String(index + 1).padStart(2, '0')}<small>IN LINE</small>
    </div><div className="queue-body"><div className="queue-title"><button onClick={() => openOrder(order)}>{order.product_name}</button><span className={statusClass(order.status)}>{order.status_label}</span>
    </div><p>{order.order_number} <span>·</span> {order.customer_name} <span>·</span> {order.quantity} pieces</p>
    <div className="queue-meta"><span><Icon name="clock" size={13} /> Deposit {order.deposit_received_at ? dateLabel(order.deposit_received_at) : 'not recorded'}</span><span>Promised {dateLabel(order.promised_at)}</span>{order.status === 'pending' && <span className={order.has_stock_issues || !order.stock_check_complete ? 'queue-stock-short' : 'queue-stock-ready'}><Icon name={order.has_stock_issues || !order.stock_check_complete ? 'alert' : 'check'} size={12} />{!order.stock_check_complete ? 'Materials not checked' : order.has_stock_issues ? 'Material short' : 'Materials ready'}</span>}
    </div></div><button className="button button-outline queue-action" onClick={() => advanceOrder(order)}>{nextStatusLabel(order)} <Icon name="arrow" size={14} /></button></article>)}</section> : 
    <div className="panel"><EmptyState title="The production queue is clear" detail="New orders will appear here, prioritized by down payment time." />
    </div>}</>
}
