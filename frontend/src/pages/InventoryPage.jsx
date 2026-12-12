import { useState } from 'react'
import { materialCategories } from '../lib/appData.js'
import { EmptyState } from '../components/common.jsx'
import Icon from '../components/Icon.jsx'

export default function InventoryPage({ materials, onMovement, onHistory, onEdit, onDelete }) {
  const [categoryFilter, setCategoryFilter] = useState('all')
  const visibleMaterials = categoryFilter === 'all' ? materials : materials.filter((material) => (material.category || 'Other') === categoryFilter)
  return <section className="panel data-panel">
    <div className="inventory-summary">
      <div><span className="inventory-summary-number">{materials.length}</span><span className="inventory-summary-label"> tracked materials</span>
      </div><div><span className="inventory-legend"><i className="legend-good" /> In stock</span><span className="inventory-legend"><i className="legend-low" /> Reorder needed</span>
      </div></div><div className="inventory-category-filter"><label htmlFor="material-category-filter">Category</label><select id="material-category-filter" value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}><option value="all">All categories</option>{materialCategories.map((category) => <option key={category}>{category}</option>)}</select>
      </div>{visibleMaterials.length ? 
      <div className="table-scroll"><table className="data-table inventory-table"><thead><tr><th>MATERIAL</th><th>CATEGORY</th><th>ON HAND</th><th>LEAD TIME</th><th>SUPPLIER</th><th>STATUS</th><th>ACTIONS</th></tr></thead><tbody>{visibleMaterials.map((material) => <tr key={material.id}><td><strong>{material.name}</strong><small>{material.sku || `Unit: ${material.unit}`}</small></td><td>{material.category || 'Other'}</td><td><strong className={material.is_low_stock ? 'stock-low' : ''}>{material.stock_quantity} <span>{material.unit}</span></strong><small>Min {material.minimum_stock}{material.maximum_stock !== null ? ` · Max ${material.maximum_stock}` : ''}</small></td><td>{material.lead_time_days} days</td><td>{material.supplier || '—'}</td><td><span className={`inventory-status ${material.is_low_stock ? 'inventory-status-low' : ''}`}><i />{material.is_low_stock ? 'Reorder' : 'In stock'}</span></td><td>
        <div className="row-actions"><button className="small-action" onClick={() => onMovement(material, 'received')}>Receive</button><button className="icon-button table-edit" onClick={() => onHistory(material)} title="Stock history"><Icon name="clock" size={15} /></button><button className="icon-button table-edit" onClick={() => onEdit(material)} title="Edit material"><Icon name="edit" size={15} /></button><button className="icon-button table-edit" onClick={() => onDelete(material)} title="Delete material" aria-label={`Delete ${material.name}`}><Icon name="close" size={15} /></button>
        </div></td></tr>)}</tbody></table></div> : <EmptyState title={categoryFilter === 'all' ? "Inventory is ready for your materials" : "No materials in this category yet"} detail="Add a material to track quantities and reorder points." />}</section>
}
