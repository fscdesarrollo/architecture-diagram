export interface ArchitectureCatalogItem {
  id: string;
  label: string;
  source: string;
}

export const ARCHITECTURES: readonly ArchitectureCatalogItem[] = [
  { id: 'terminal-report', label: 'Terminal Report', source: '/architecture/terminal-report.yaml' },
  { id: 'ic1-report', label: 'IC.1 Report', source: '/architecture/ic1-report.yaml' },
  { id: 'ic6-report', label: 'IC.6 Report', source: '/architecture/ic6-report.yaml' },
  {
    id: 'credit-allocation',
    label: 'Credit Allocation',
    source: '/architecture/credit-allocation.yaml',
  },
  {
    id: 'vessel-visit-management',
    label: 'Vessel Visit Management',
    source: '/architecture/vessel-visit-management.yaml',
  },
];

export const VIEWS = ['Data Flow', 'Technology', 'Delivery'] as const;

export type ThemeMode = 'light' | 'dark';
