import { statusClass, dateLabel } from '../lib/appData.js'
import { EmptyState } from '../components/common.jsx'
import Icon from '../components/Icon.jsx'

export default function TicketsPage({ orders, search, setSearch, openOrder }) {
  return <><div className="ticket-toolbar">
    <div className="search-box"><Icon name="search" size={17} /><input placeholder="Find a ticket..." value={search} onChange={(event) => setSearch(event.target.value)} />
    </div><span className="subtle-count">{orders.length} {orders.length === 1 ? 'ticket' : 'tickets'}</span>
    </div>{orders.length ? <div className="ticket-grid">{orders.map((order) => <button className="job-ticket" key={order.id} onClick={() => openOrder(order)}>
      <div className="ticket-topline"><span className="ticket-brand">CUSTOM SEW AND PRINTS <small>JOB TICKET</small></span><span className={statusClass(order.status)}>{order.status_label}</span>
      </div><div className="ticket-number">{order.order_number}<span>#{String(order.id).padStart(3, '0')}</span>
      </div><div className="ticket-product"><strong>{order.product_name}</strong><span>{order.order_type_label}</span>
      </div><div className="ticket-details"><div><small>CUSTOMER</small><strong>{order.customer_name}</strong>
      </div><div><small>QUANTITY</small><strong>{order.quantity} pieces</strong>
      </div><div><small>PROMISED DATE</small><strong>{dateLabel(order.promised_at)}</strong>
      </div></div><div className="ticket-footer"><span>{order.design_notes ? 'Design notes attached' : 'No design notes'}</span><Icon name="arrow" size={15} />
      </div></button>)}</div> : <div className="panel"><EmptyState title="No job tickets yet" detail="Create an order and its job ticket will be ready here." />
      </div>}</>
}
