import Icon from './Icon.jsx'

export function EmptyState({ title, detail }) {
  return <div className="empty-state"><span className="empty-mark"><Icon name="layers" size={18} /></span><strong>{title}</strong><p>{detail}</p></div>
}

export function Modal({ children, onClose, wide = false }) {
  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><div className={`modal-card ${wide ? 'modal-wide' : ''}`} role="dialog" aria-modal="true">{children}</div></div>
}

export function ModalHeader({ kicker, title, onClose }) {
  return <div className="modal-header"><div><p className="section-kicker">{kicker}</p><h2>{title}</h2></div><button className="icon-button modal-close" type="button" onClick={onClose} aria-label="Close"><Icon name="close" size={18} /></button></div>
}

export function ModalFooter({ onClose, saving, label }) {
  return <div className="modal-footer"><button className="button button-quiet" type="button" onClick={onClose}>Cancel</button><button className="button button-primary" type="submit" disabled={saving}>{saving && <span className="button-spinner" />}{saving ? 'Saving...' : label}</button></div>
}

export function Field({ label, required, wide, children }) {
  return <label className={`form-field ${wide ? 'field-wide' : ''}`}><span>{label}{required && <i> *</i>}</span>{children}</label>
}

export function StatCard({ label, value, note, icon, tone }) {
  return <div className="stat-card"><div className={`stat-icon stat-${tone}`}><Icon name={icon} size={17} /></div><p className="stat-label">{label}</p><strong className="stat-value">{value}</strong><small className="stat-note">{note}</small><span className={`stat-orbit orbit-${tone}`} /></div>
}

