import { MarkerType, type Edge, type Node } from '@xyflow/react';
import type {
  ArchitectureConnection,
  ArchitectureDefinition,
  ArchitectureNode,
} from '../types/architecture';

export const WIDE_NODE_WIDTH = 152;
export const COMPACT_NODE_WIDTH = 106;
export const CARD_HEIGHT = 58;
export const CARD_HEIGHT_COMPACT = 76;
export const CAPTION_HEIGHT = 70;
export const NODE_GAP_Y = 30;
export const NODE_GAP_X = 22;
export const GROUP_HEADER_HEIGHT = 32;
export const GROUP_PADDING_X = 18;
export const GROUP_PADDING_TOP = 18;
export const GROUP_PADDING_BOTTOM = 22;
export const GROUP_GAP = 32;
export const JUNCTION_SIZE = 22;
/** Swimlanes stretch to at least this content height so nodes spread out evenly. */
export const MIN_CONTENT_HEIGHT = 360;
/** Upper bound for the gap introduced by that stretching. */
export const MAX_STRETCH_GAP = 62;

export type NodeVariant = 'wide' | 'compact';

export interface ArchitectureNodeData extends Record<string, unknown> {
  label: string;
  icon?: string;
  type: string;
  subtitle?: string;
  caption?: string;
  variant: NodeVariant;
  cardHeight: number;
  future?: boolean;
}

export interface ArchitectureGroupData extends Record<string, unknown> {
  label: string;
  themeKey: string;
}

export interface ArchitectureEdgeData extends Record<string, unknown> {
  label?: string;
  future?: boolean;
  connectionType?: string;
}

interface PlacedNode {
  id: string;
  x: number;
  y: number;
  width: number;
  cardHeight: number;
}

/** Orders nodes so a connected chain reads left to right. */
function orderByFlow(nodes: ArchitectureNode[], connections: ArchitectureConnection[]): ArchitectureNode[] {
  const ids = new Set(nodes.map((node) => node.id));
  const incoming = new Map<string, number>(nodes.map((node) => [node.id, 0]));
  const outgoing = new Map<string, string[]>(nodes.map((node) => [node.id, []]));

  for (const connection of connections) {
    if (!ids.has(connection.from) || !ids.has(connection.to)) continue;
    incoming.set(connection.to, (incoming.get(connection.to) ?? 0) + 1);
    outgoing.get(connection.from)?.push(connection.to);
  }

  const byId = new Map(nodes.map((node) => [node.id, node]));
  const queue = nodes.filter((node) => (incoming.get(node.id) ?? 0) === 0).map((node) => node.id);
  const ordered: ArchitectureNode[] = [];
  const seen = new Set<string>();

  while (queue.length > 0) {
    const id = queue.shift()!;
    if (seen.has(id)) continue;
    seen.add(id);

    const node = byId.get(id);
    if (node) ordered.push(node);

    for (const next of outgoing.get(id) ?? []) {
      const remaining = (incoming.get(next) ?? 1) - 1;
      incoming.set(next, remaining);
      if (remaining <= 0) queue.push(next);
    }
  }

  for (const node of nodes) {
    if (!seen.has(node.id)) ordered.push(node);
  }

  return ordered;
}

export function buildFlowElements(architecture: ArchitectureDefinition): {
  nodes: Node[];
  edges: Edge[];
} {
  const junctions = architecture.nodes.filter((node) => node.junction);
  const placedNodes = architecture.nodes.filter((node) => !node.junction);

  const nodesByGroup = new Map<string, ArchitectureNode[]>(
    architecture.groups.map((group) => [group.id, []]),
  );
  for (const node of placedNodes) {
    if (node.group) nodesByGroup.get(node.group)?.push(node);
  }

  // Pass 1 — measure every swimlane so they can share a common height.
  const measurements = architecture.groups.map((group) => {
    const groupNodes = nodesByGroup.get(group.id) ?? [];
    const intraConnections = architecture.connections.filter(
      (connection) =>
        groupNodes.some((node) => node.id === connection.from) &&
        groupNodes.some((node) => node.id === connection.to),
    );

    const horizontal = groupNodes.length > 1 && intraConnections.length > 0;
    const variant: NodeVariant = horizontal ? 'compact' : 'wide';
    const nodeWidth = horizontal ? COMPACT_NODE_WIDTH : WIDE_NODE_WIDTH;
    const cardHeight = horizontal ? CARD_HEIGHT_COMPACT : CARD_HEIGHT;
    const hasCaption = groupNodes.some((node) => Boolean(node.caption));
    const blockHeight = cardHeight + (hasCaption ? CAPTION_HEIGHT : 0);

    const contentWidth = horizontal
      ? groupNodes.length * nodeWidth + Math.max(groupNodes.length - 1, 0) * NODE_GAP_X
      : nodeWidth;
    const contentHeight = horizontal
      ? blockHeight
      : groupNodes.length * blockHeight + Math.max(groupNodes.length - 1, 0) * NODE_GAP_Y;

    return {
      group,
      groupNodes: horizontal ? orderByFlow(groupNodes, intraConnections) : groupNodes,
      horizontal,
      variant,
      nodeWidth,
      cardHeight,
      blockHeight,
      contentWidth,
      contentHeight,
    };
  });

  const contentHeight = Math.max(
    MIN_CONTENT_HEIGHT,
    ...measurements.map((entry) => entry.contentHeight),
  );
  const groupHeight =
    contentHeight + GROUP_HEADER_HEIGHT + GROUP_PADDING_TOP + GROUP_PADDING_BOTTOM;

  // Pass 2 — place swimlanes and their nodes.
  const flowNodes: Node[] = [];
  const absolute = new Map<string, PlacedNode>();
  let offsetX = 0;

  for (const entry of measurements) {
    const groupWidth = entry.contentWidth + GROUP_PADDING_X * 2;
    const themeKey = entry.group.theme ?? entry.group.id;

    flowNodes.push({
      id: `group-${entry.group.id}`,
      type: 'architectureGroup',
      position: { x: offsetX, y: 0 },
      data: { label: entry.group.name, themeKey } satisfies ArchitectureGroupData,
      style: { width: groupWidth, height: groupHeight },
      selectable: false,
      draggable: false,
      focusable: false,
      zIndex: 0,
    });

    // Stacked lanes spread their nodes so every swimlane reads at the same rhythm.
    const count = entry.groupNodes.length;
    const blocksHeight = count * entry.blockHeight;
    const gap =
      entry.horizontal || count < 2
        ? NODE_GAP_Y
        : Math.min(
            MAX_STRETCH_GAP,
            Math.max(NODE_GAP_Y, (contentHeight - blocksHeight) / (count - 1)),
          );
    const clusterHeight = entry.horizontal
      ? entry.contentHeight
      : blocksHeight + (count - 1) * gap;
    const clusterTop =
      GROUP_HEADER_HEIGHT + GROUP_PADDING_TOP + (contentHeight - clusterHeight) / 2;

    entry.groupNodes.forEach((node, index) => {
      const x = entry.horizontal
        ? GROUP_PADDING_X + index * (entry.nodeWidth + NODE_GAP_X)
        : GROUP_PADDING_X;
      const y = entry.horizontal ? clusterTop : clusterTop + index * (entry.blockHeight + gap);

      flowNodes.push({
        id: node.id,
        type: 'architectureNode',
        parentId: `group-${entry.group.id}`,
        extent: 'parent',
        position: { x, y },
        style: { width: entry.nodeWidth },
        draggable: false,
        data: {
          label: node.name,
          icon: node.icon,
          type: node.type,
          subtitle: node.subtitle,
          caption: node.caption,
          variant: entry.variant,
          cardHeight: entry.cardHeight,
          future: node.future,
        } satisfies ArchitectureNodeData,
        zIndex: 3,
      });

      absolute.set(node.id, {
        id: node.id,
        x: offsetX + x,
        y,
        width: entry.nodeWidth,
        cardHeight: entry.cardHeight,
      });
    });

    offsetX += groupWidth + GROUP_GAP;
  }

  // Pass 3 — drop junction diamonds into the gap between the lanes they bridge.
  for (const junction of junctions) {
    const sources = architecture.connections
      .filter((connection) => connection.to === junction.id)
      .map((connection) => absolute.get(connection.from))
      .filter((node): node is PlacedNode => Boolean(node));
    const targets = architecture.connections
      .filter((connection) => connection.from === junction.id)
      .map((connection) => absolute.get(connection.to))
      .filter((node): node is PlacedNode => Boolean(node));

    const neighbours = [...sources, ...targets];
    if (neighbours.length === 0) continue;

    const leftEdge = sources.length
      ? Math.max(...sources.map((node) => node.x + node.width))
      : Math.min(...targets.map((node) => node.x)) - GROUP_GAP;
    const rightEdge = targets.length
      ? Math.min(...targets.map((node) => node.x))
      : Math.max(...sources.map((node) => node.x + node.width)) + GROUP_GAP;

    const centerY =
      neighbours.reduce((total, node) => total + node.y + node.cardHeight / 2, 0) /
      neighbours.length;

    flowNodes.push({
      id: junction.id,
      type: 'architectureJunction',
      position: {
        x: (leftEdge + rightEdge) / 2 - JUNCTION_SIZE / 2,
        y: centerY - JUNCTION_SIZE / 2,
      },
      data: { label: junction.name },
      draggable: false,
      selectable: false,
      focusable: false,
      zIndex: 3,
    });
  }

  const edges: Edge[] = architecture.connections.map((connection, index) => ({
    id: `edge-${index}-${connection.from}-${connection.to}`,
    source: connection.from,
    target: connection.to,
    type: 'architectureEdge',
    data: {
      label: connection.label,
      future: connection.future,
      connectionType: connection.type,
    } satisfies ArchitectureEdgeData,
    markerEnd: {
      type: MarkerType.ArrowClosed,
      width: 16,
      height: 16,
      color: connection.future ? '#c3ccd8' : '#64748b',
    },
    zIndex: 1,
  }));

  return { nodes: flowNodes, edges };
}
