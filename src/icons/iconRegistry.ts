const ICON_BASE = '/icons';

export const iconRegistry: Record<string, string> = {
  database: `${ICON_BASE}/database.svg`,
  databricks: `${ICON_BASE}/databricks.svg`,
  'azure-sql': `${ICON_BASE}/azure-sql.svg`,
  'azure-data-factory': `${ICON_BASE}/azure-data-factory.svg`,
  'azure-storage': `${ICON_BASE}/azure-storage.svg`,
  'azure-data-lake': `${ICON_BASE}/azure-data-lake.svg`,
  'azure-devops': `${ICON_BASE}/azure-devops.svg`,
  'power-bi': `${ICON_BASE}/power-bi.svg`,
  'power-automate': `${ICON_BASE}/power-automate.svg`,
  sharepoint: `${ICON_BASE}/sharepoint.svg`,
  file: `${ICON_BASE}/file.svg`,
  globe: `${ICON_BASE}/globe.svg`,
  placeholder: `${ICON_BASE}/placeholder.svg`,
};

const TECHNOLOGY_LABELS: Record<string, string> = {
  database: 'Azure SQL',
  databricks: 'Databricks',
  'azure-sql': 'Azure SQL',
  'azure-data-factory': 'Azure Data Factory',
  'azure-storage': 'Azure Storage',
  'azure-data-lake': 'Azure Data Lake',
  'azure-devops': 'Azure DevOps',
  'power-bi': 'Power BI',
  'power-automate': 'Power Automate',
  sharepoint: 'SharePoint',
  file: 'Excel',
  globe: 'External',
};

/** Icon used to represent a technology in the legend, when it differs from the node icon */
const TECHNOLOGY_ICONS: Record<string, string> = {
  'Azure SQL': 'azure-sql',
};

export function getIconPath(iconName?: string): string {
  if (!iconName) return iconRegistry.placeholder;
  return iconRegistry[iconName] ?? iconRegistry.placeholder;
}

export function getTechnologyLabel(iconName?: string, explicit?: string): string {
  if (explicit) return explicit;
  if (!iconName) return 'Unknown';
  return TECHNOLOGY_LABELS[iconName] ?? iconName;
}

export function getTechnologyIcon(technology: string, fallbackIcon?: string): string {
  return TECHNOLOGY_ICONS[technology] ?? fallbackIcon ?? 'placeholder';
}

export function isAzureDevOpsLink(label: string): boolean {
  return /devops/i.test(label);
}
