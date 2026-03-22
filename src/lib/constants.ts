export const GARMENT_TYPES = [
  { value: 'tshirt', label: 'T-Shirt', icon: null },
  { value: 'hoodie', label: 'Hoodie', icon: null },
  { value: 'jacket', label: 'Jacket', icon: null },
  { value: 'trousers', label: 'Trousers', icon: null },
  { value: 'shorts', label: 'Shorts', icon: null },
  { value: 'dress', label: 'Dress', icon: null },
  { value: 'bag', label: 'Bag/Tote', icon: null },
  { value: 'other', label: 'Other', icon: null },
]

export const SAM_TABLE: Record<string, Record<string, { min: number; max: number }>> = {
  tshirt:   { simple: { min: 12, max: 18 }, mid: { min: 18, max: 25 }, complex: { min: 25, max: 35 } },
  hoodie:   { simple: { min: 30, max: 42 }, mid: { min: 35, max: 50 }, complex: { min: 52, max: 71 } },
  jacket:   { simple: { min: 45, max: 60 }, mid: { min: 60, max: 80 }, complex: { min: 80, max: 110 } },
  trousers: { simple: { min: 28, max: 40 }, mid: { min: 40, max: 55 }, complex: { min: 55, max: 75 } },
  shorts:   { simple: { min: 15, max: 22 }, mid: { min: 22, max: 32 }, complex: { min: 32, max: 45 } },
  dress:    { simple: { min: 25, max: 38 }, mid: { min: 38, max: 55 }, complex: { min: 55, max: 80 } },
  bag:      { simple: { min: 10, max: 18 }, mid: { min: 18, max: 30 }, complex: { min: 30, max: 50 } },
  other:    { simple: { min: 15, max: 25 }, mid: { min: 25, max: 40 }, complex: { min: 40, max: 65 } },
}

export const COMPLEXITY_MULTIPLIERS = {
  simple: 1.0,
  mid: 1.3,
  complex: 1.65,
}

export const DASHBOARD_NAV = [
  { href: '/dashboard/setup',        label: 'Setup',         icon: 'Settings' },
  { href: '/dashboard/garments',     label: 'Garments',      icon: 'Shirt' },
  { href: '/dashboard/materials',    label: 'Materials',     icon: 'Package' },
  { href: '/dashboard/pricing',      label: 'Pricing Rules', icon: 'DollarSign' },
  { href: '/dashboard/beta-trainer', label: 'Beta Trainer',  icon: 'FlaskConical', badge: 'BETA' },
  { href: '/dashboard/settings',     label: 'Settings',      icon: 'SlidersHorizontal' },
]
