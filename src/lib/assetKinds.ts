export const ASSET_KINDS = [
  { value: 'home', label: 'Home' },
  { value: 'garden', label: 'Garden' },
  { value: 'vehicle', label: 'Car or vehicle' },
  { value: 'rental', label: 'Rental property' },
  { value: 'other', label: 'Other' },
] as const

export function kindLabel(kind: string): string {
  return ASSET_KINDS.find((k) => k.value === kind)?.label ?? kind
}

export type CategoryKey =
  | 'insurance'
  | 'bills'
  | 'jobs'
  | 'work'
  | 'services'
  | 'items'
  | 'reminders'
  | 'compliance'
  | 'suppliers'
  | 'documents'
  | 'details'

export interface CategoryDef {
  key: CategoryKey
  label: string
  hint: string
}

const cat = (key: CategoryKey, label: string, hint: string): CategoryDef => ({ key, label, hint })

/** Which categories each type of asset shows. */
const CATEGORIES: Record<string, CategoryDef[]> = {
  home: [
    cat('insurance', 'Insurance', 'Buildings, contents'),
    cat('bills', 'Bills', 'Utilities, council tax, broadband'),
    cat('work', 'Jobs and projects', 'Work done and planned'),
    cat('items', 'Appliances and warranties', 'Boiler, appliances'),
    cat('services', 'Servicing and checks', 'Boiler service, chimney, dates'),
    cat('suppliers', 'Suppliers', 'Tradesmen and contractors'),
    cat('documents', 'Documents', 'Receipts, certificates'),
    cat('details', 'Details', 'Name, address, notes'),
  ],
  garden: [
    cat('jobs', 'Jobs and projects', 'Trees, fencing, landscaping'),
    cat('items', 'Equipment and warranties', 'Mower, furniture'),
    cat('reminders', 'Seasonal maintenance', 'Recurring jobs and dates'),
    cat('suppliers', 'Suppliers', 'Tradesmen and contractors'),
    cat('documents', 'Documents', 'Receipts, certificates'),
    cat('details', 'Details', 'Name, notes'),
  ],
  vehicle: [
    cat('insurance', 'Insurance', 'Policy and renewal'),
    cat('bills', 'Tax and running costs', 'Road tax, tyres, charging'),
    cat('jobs', 'Servicing and repairs', 'Services, MOT, repairs'),
    cat('items', 'Vehicle and warranty', 'Make, model, warranty'),
    cat('reminders', 'MOT and service dates', 'Upcoming dates'),
    cat('suppliers', 'Suppliers', 'Tradesmen and contractors'),
    cat('documents', 'Documents', 'Receipts, certificates'),
    cat('details', 'Details', 'Registration, notes'),
  ],
  rental: [
    cat('insurance', 'Landlord insurance', 'Policy and renewal'),
    cat('bills', 'Bills, agent and fees', 'Service charge, agent fees'),
    cat('jobs', 'Repairs and jobs', 'Marked as rental expenses'),
    cat('compliance', 'Compliance', 'Gas safety, electrical, EPC'),
    cat('reminders', 'Reminders', 'Upcoming dates'),
    cat('suppliers', 'Suppliers', 'Tradesmen and contractors'),
    cat('documents', 'Documents', 'Receipts, certificates'),
    cat('details', 'Details', 'Address, agent, notes'),
  ],
  other: [
    cat('insurance', 'Insurance', 'Policies'),
    cat('bills', 'Bills', 'Bills and subscriptions'),
    cat('jobs', 'Jobs and projects', 'Work done and planned'),
    cat('items', 'Items and warranties', 'Equipment, warranties'),
    cat('reminders', 'Reminders', 'Upcoming dates'),
    cat('suppliers', 'Suppliers', 'Tradesmen and contractors'),
    cat('documents', 'Documents', 'Receipts, certificates'),
    cat('details', 'Details', 'Name, notes'),
  ],
}

export function categoriesFor(kind: string): CategoryDef[] {
  return CATEGORIES[kind] ?? CATEGORIES.other
}

export function categoryPath(key: CategoryKey, assetId: string): string {
  switch (key) {
    case 'insurance':
      return `/policies?asset=${assetId}`
    case 'bills':
      return `/bills?asset=${assetId}`
    case 'jobs':
      return `/jobs?asset=${assetId}&status=all`
    case 'work':
      return `/jobs?asset=${assetId}&status=all&kind=work`
    case 'services':
      return `/servicing?asset=${assetId}`
    case 'items':
      return `/items?asset=${assetId}`
    case 'reminders':
      return `/reminders?asset=${assetId}`
    case 'compliance':
      return `/documents?asset=${assetId}&kind=certificate`
    case 'suppliers':
      return `/suppliers?asset=${assetId}`
    case 'documents':
      return `/documents?asset=${assetId}`
    case 'details':
      return `/asset/${assetId}/details`
  }
}
