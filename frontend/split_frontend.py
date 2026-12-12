from pathlib import Path
import re
import json

root = Path(__file__).parent / "src"
source_path = root / "App.jsx"
source = source_path.read_text(encoding="utf-8")

def block(name):
    start_match = re.search(rf"^function {name}\(", source, re.M)
    if not start_match:
        raise ValueError(f"Missing function {name}")
    start = start_match.start()
    next_match = re.search(r"^function \w+\(", source[start_match.end():], re.M)
    end = start_match.end() + next_match.start() if next_match else len(source)
    return source[start:end].rstrip()

def export_function(name):
    return block(name).replace(f"function {name}(", f"export default function {name}(", 1)

def write(relative, content):
    print(json.dumps({"path": relative, "content": content.rstrip() + "\n"}))

data_start = source.index("const navigation =")
icon_start = source.index("function Icon(")
data = source[data_start:icon_start].rstrip()
data = re.sub(r"^(const|function) ", r"export \1 ", data, flags=re.M)
for helper_name in ("isOverdue", "nextStatusLabel", "normalizeJersey", "pageTitle", "pageSubtitle"):
    data += "\n\n" + block(helper_name)
    data = data.replace(f"function {helper_name}(", f"export function {helper_name}(", 1)
jersey_const_start = source.index("const jerseySizes =")
normalize_start = source.index("function normalizeJersey(")
jersey_const = source[jersey_const_start:normalize_start].rstrip()
jersey_const = re.sub(r"^const ", "export const ", jersey_const, flags=re.M)
data = data.replace(block("normalizeJersey"), "")
data += "\n\n" + jersey_const
write("lib/appData.js", data)

write("components/Icon.jsx", "import React from 'react'\n\n" + export_function("Icon"))

common_imports = "import Icon from './Icon.jsx'\n"
for name in ("EmptyState", "Modal", "ModalHeader", "ModalFooter", "Field"):
    common_imports += "\n" + block(name).replace(f"function {name}(", f"export function {name}(", 1) + "\n"
write("components/common.jsx", common_imports)

page_specs = {
    "pages/DashboardPage.jsx": ("DashboardPage", "currency, dateLabel, statusClass", "Icon, EmptyState"),
    "pages/OrdersPage.jsx": ("OrdersPage", "dateLabel, statusClass, isOverdue", "Icon, EmptyState"),
    "pages/TicketsPage.jsx": ("TicketsPage", "statusClass, dateLabel", "Icon, EmptyState"),
    "pages/ProductionPage.jsx": ("ProductionPage", "statusFlow, statusLabels, dateLabel, statusClass, nextStatusLabel", "Icon, EmptyState"),
    "pages/TrackingPage.jsx": ("TrackingPage", "statusLabels, dateLabel, statusClass", ""),
    "pages/InventoryPage.jsx": ("InventoryPage", "materialCategories, dateLabel", "Icon, EmptyState"),
    "pages/AlertsPage.jsx": ("AlertsPage", "", "Icon, EmptyState"),
    "pages/ReportsPage.jsx": ("ReportsPage", "statusLabels, currency", "Icon, EmptyState"),
}
for path, (name, data_imports, common_imports) in page_specs.items():
    imports = ""
    if data_imports:
        imports += f"import {{ {data_imports} }} from '../lib/appData.js'\n"
    if common_imports:
        imports += f"import {{ {common_imports} }} from '../components/common.jsx'\n"
    if "Icon" in common_imports.split(", ") if common_imports else False:
        imports += "import Icon from '../components/Icon.jsx'\n"
    write(path, imports + "\n" + export_function(name))

form_imports = """import { useEffect, useState } from 'react'
import { currency, dateLabel, materialCategories, materialCatalog, normalizeJersey, statusClass, todayInput, jerseySizes, emptyJersey, api } from '../lib/appData.js'
import Icon from './Icon.jsx'
import { EmptyState, Field, Modal, ModalFooter, ModalHeader } from './common.jsx'

"""
forms = "\n\n".join(export_function(name) for name in ("OrderForm", "MaterialForm", "MovementForm", "StockHistory", "OrderDetail"))
write("components/forms.jsx", form_imports + forms)

app = block("App")
app_imports = """import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'
import './theme.css'
import './system.css'
import './palette.css'
import { navigation, statusFlow, statusLabels, api, records, pageTitle, pageSubtitle, todayInput, dateLabel, statusClass } from './lib/appData.js'
import Icon from './components/Icon.jsx'
import { AlertsPage, DashboardPage, InventoryPage, OrdersPage, ProductionPage, ReportsPage, TicketsPage, TrackingPage } from './pages/index.js'
import { MaterialForm, MovementForm, OrderDetail, OrderForm, StockHistory } from './components/forms.js'

"""
app = app.replace("function App()", "export default function App()", 1)
write("App.jsx", app_imports + app)

index_exports = "\n".join(f"export {{ default as {name} }} from './{name}.jsx'" for name in ("AlertsPage", "DashboardPage", "InventoryPage", "OrdersPage", "ProductionPage", "ReportsPage", "TicketsPage", "TrackingPage"))
write("pages/index.js", index_exports)
