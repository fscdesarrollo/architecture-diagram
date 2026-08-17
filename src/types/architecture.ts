export interface ArchitectureGroup {
  id: string;
  name: string;
  /** Short label used in the canvas legend when it differs from the group name */
  legend?: string;
  /** Palette key; falls back to the group id */
  theme?: string;
}

export interface ArchitectureNodeLink {
  label: string;
  /** External URL — rendered as a link */
  url?: string;
  /** Plain value — rendered as a read-only key/value row */
  value?: string;
}

export interface ArchitectureNode {
  id: string;
  name: string;
  group?: string;
  type: string;
  icon?: string;
  /** Short text shown inside the node card */
  subtitle?: string;
  /** Longer text rendered under the node card, inside the swimlane */
  caption?: string;
  /** Full description shown in the details panel */
  description?: string;
  technology?: string;
  environment?: string;
  owner?: string;
  dataDomain?: string;
  criticality?: string;
  lastUpdated?: string;
  links?: ArchitectureNodeLink[];
  /** Small diamond connector placed in the gap between two swimlanes */
  junction?: boolean;
  /** Future-state node (dashed styling) */
  future?: boolean;
}

export interface ArchitectureConnection {
  from: string;
  to: string;
  label?: string;
  type?: string;
  future?: boolean;
}

export interface ArchitectureDefinition {
  name: string;
  description?: string;
  direction: 'left-to-right' | 'top-to-bottom';
  groups: ArchitectureGroup[];
  nodes: ArchitectureNode[];
  connections: ArchitectureConnection[];
  environment?: string;
  owner?: string;
  dataDomain?: string;
  criticality?: string;
  lastUpdated?: string;
  /** Node selected when the architecture is opened */
  focus?: string;
}

export interface SelectedNodeDetails {
  id: string;
  name: string;
  type: string;
  icon: string;
  description?: string;
  technology?: string;
  environment?: string;
  owner?: string;
  dataDomain?: string;
  criticality?: string;
  lastUpdated?: string;
  links?: ArchitectureNodeLink[];
  groupName?: string;
}
