import yaml from 'js-yaml';
import type { ArchitectureDefinition } from '../types/architecture';

export async function loadArchitectureFromUrl(url: string): Promise<ArchitectureDefinition> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load architecture from ${url}: ${response.statusText}`);
  }
  return parseArchitectureYaml(await response.text());
}

export function parseArchitectureYaml(text: string): ArchitectureDefinition {
  const data = yaml.load(text) as ArchitectureDefinition;
  validateArchitecture(data);
  return data;
}

function validateArchitecture(data: ArchitectureDefinition): void {
  if (!data?.name) throw new Error('Architecture must have a name.');
  if (!data.direction) throw new Error('Architecture must have a direction.');
  if (!Array.isArray(data.groups)) throw new Error('Architecture must have groups.');
  if (!Array.isArray(data.nodes)) throw new Error('Architecture must have nodes.');
  if (!Array.isArray(data.connections)) throw new Error('Architecture must have connections.');

  const groupIds = new Set(data.groups.map((group) => group.id));
  const nodeIds = new Set(data.nodes.map((node) => node.id));

  for (const node of data.nodes) {
    if (node.junction) continue;
    if (!node.group) {
      throw new Error(`Node "${node.id}" must belong to a group.`);
    }
    if (!groupIds.has(node.group)) {
      throw new Error(`Node "${node.id}" references unknown group "${node.group}".`);
    }
  }

  for (const connection of data.connections) {
    if (!nodeIds.has(connection.from)) {
      throw new Error(`Connection references unknown source node "${connection.from}".`);
    }
    if (!nodeIds.has(connection.to)) {
      throw new Error(`Connection references unknown target node "${connection.to}".`);
    }
  }

  if (data.focus && !nodeIds.has(data.focus)) {
    throw new Error(`Architecture focus references unknown node "${data.focus}".`);
  }
}
