import { statusLabels, dateLabel } from '../lib/appData.js'

export default function TrackingPage({ orders, openOrder }) {
  const stages = ['pending', 'sewing', 'printing', 'quality_check', 'packing', 'completed']
  return <div className="tracking-grid">{stages.map((stage) => {
    const stagedOrders = orders.filter((order) => order.status === stage)
    return <section className="tracking-column" key={stage}>
      <div className="tracking-column-head"><span className={`stage-dot stage-${stage}`} /><strong>{statusLabels[stage]}</strong><span>{stagedOrders.length}</span>
      </div><div className="tracking-cards">{stagedOrders.map((order) => <button className="tracking-card" key={order.id} onClick={() => openOrder(order)}><span className="tracking-card-number">{order.order_number}</span><strong>{order.product_name}</strong><small>{order.customer_name}</small><span className="tracking-card-bottom">{order.quantity} pcs <span>Due {dateLabel(order.promised_at, { month: 'short', day: 'numeric' })}</span></span></button>)}{!stagedOrders.length && 
      <div className="stage-empty">No orders here</div>}
      </div></section>
  })}</div>
}
