import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  MiniMap,
  Panel,
  ReactFlow,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
  useReactFlow,
  useStore,
  type Node,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import type { ThemeMode } from '../catalog';
import { getTechnologyLabel } from '../icons/iconRegistry';
import { getGroupTheme } from '../theme/groupThemes';
import type {
  ArchitectureDefinition,
  ArchitectureNode as ArchitectureNodeModel,
  SelectedNodeDetails,
} from '../types/architecture';
import { ArchitectureDetails } from './ArchitectureDetails';
import { ArchitectureEdge } from './ArchitectureEdge';
import { ArchitectureGroup } from './ArchitectureGroup';
import { ArchitectureJunction } from './ArchitectureJunction';
import { ArchitectureNode } from './ArchitectureNode';
import { DiagramOverlays } from './DiagramOverlays';
import { buildFlowElements } from './layoutArchitecture';
import { loadArchitectureFromUrl } from './loadArchitecture';

const nodeTypes = {
  architectureNode: ArchitectureNode,
  architectureGroup: ArchitectureGroup,
  architectureJunction: ArchitectureJunction,
};

const edgeTypes = {
  architectureEdge: ArchitectureEdge,
};

type InteractionMode = 'pan' | 'select';

function toDetails(
  node: ArchitectureNodeModel,
  architecture: ArchitectureDefinition,
  groupNames: Map<string, string>,
): SelectedNodeDetails {
  return {
    id: node.id,
    name: node.name,
    type: node.type,
    icon: node.icon ?? 'placeholder',
    description: node.description ?? node.caption ?? node.subtitle,
    links: node.links,
    groupName: node.group ? groupNames.get(node.group) : undefined,
    technology: getTechnologyLabel(node.icon, node.technology),
    environment: node.environment ?? architecture.environment,
    owner: node.owner ?? architecture.owner,
    dataDomain: node.dataDomain ?? architecture.dataDomain,
    criticality: node.criticality ?? architecture.criticality,
    lastUpdated: node.lastUpdated ?? architecture.lastUpdated,
  };
}

interface DiagramCanvasProps {
  architecture: ArchitectureDefinition;
  viewName: string;
  theme: ThemeMode;
  layoutKey: number;
  onNodeSelect?: (details: SelectedNodeDetails | null) => void;
}

function DiagramCanvas({
  architecture,
  viewName,
  theme,
  layoutKey,
  onNodeSelect,
}: DiagramCanvasProps) {
  const { fitView, zoomIn, zoomOut } = useReactFlow();
  const canvasWidth = useStore((state) => state.width);
  const canvasHeight = useStore((state) => state.height);
  const [selected, setSelected] = useState<SelectedNodeDetails | null>(null);
  const [mode, setMode] = useState<InteractionMode>('pan');
  const [locked, setLocked] = useState(false);

  const initial = useMemo(() => buildFlowElements(architecture), [architecture]);
  const [nodes, setNodes, onNodesChange] = useNodesState(initial.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initial.edges);

  const groupNames = useMemo(
    () => new Map(architecture.groups.map((group) => [group.id, group.name])),
    [architecture.groups],
  );

  const nodesById = useMemo(
    () => new Map(architecture.nodes.map((node) => [node.id, node])),
    [architecture.nodes],
  );

  const select = useCallback(
    (nodeId: string | null) => {
      setNodes((current) =>
        current.map((node) => ({ ...node, selected: node.id === nodeId })),
      );

      const model = nodeId ? nodesById.get(nodeId) : undefined;
      const details = model ? toDetails(model, architecture, groupNames) : null;
      setSelected(details);
      onNodeSelect?.(details);
    },
    [architecture, groupNames, nodesById, onNodeSelect, setNodes],
  );

  useEffect(() => {
    const { nodes: nextNodes, edges: nextEdges } = buildFlowElements(architecture);
    const focusId =
      architecture.focus ??
      architecture.nodes.find((node) => !node.junction && node.type === 'processing')?.id ??
      architecture.nodes.find((node) => !node.junction)?.id ??
      null;

    setNodes(nextNodes.map((node) => ({ ...node, selected: node.id === focusId })));
    setEdges(nextEdges);

    const model = focusId ? nodesById.get(focusId) : undefined;
    const details = model ? toDetails(model, architecture, groupNames) : null;
    setSelected(details);
    onNodeSelect?.(details);
  }, [architecture, layoutKey, groupNames, nodesById, onNodeSelect, setEdges, setNodes]);

  // Re-fit whenever the diagram or the available canvas area changes, so the
  // last swimlane never ends up behind the details panel.
  useEffect(() => {
    if (!canvasWidth || !canvasHeight) return;
    const frame = requestAnimationFrame(() => fitView({ padding: 0.11 }));
    return () => cancelAnimationFrame(frame);
  }, [architecture, layoutKey, canvasWidth, canvasHeight, fitView]);

  const minimapNodeColor = useCallback((node: Node) => {
    if (node.type === 'architectureGroup') {
      return getGroupTheme(String(node.data.themeKey ?? '')).legendColor;
    }
    if (node.type === 'architectureJunction') return '#cbd5e1';
    return '#94a3b8';
  }, []);

  const handleNodeClick = useCallback(
    (_event: unknown, node: Node) => {
      if (node.type !== 'architectureNode') return;
      select(node.id);
    },
    [select],
  );

  return (
    <div className="canvas-shell">
      <div className="canvas">
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodeClick={handleNodeClick}
          onPaneClick={() => select(null)}
          fitView
          fitViewOptions={{ padding: 0.11 }}
          minZoom={0.3}
          maxZoom={2}
          colorMode={theme}
          nodesConnectable={false}
          nodesDraggable={false}
          elementsSelectable={!locked}
          zoomOnScroll={!locked}
          zoomOnPinch={!locked}
          zoomOnDoubleClick={!locked}
          panOnDrag={locked ? false : mode === 'pan'}
          selectionOnDrag={!locked && mode === 'select'}
          proOptions={{ hideAttribution: true }}
          deleteKeyCode={null}
        >
          <Panel position="top-left" className="tool-rail">
            <ToolButton
              label="Pan"
              active={mode === 'pan' && !locked}
              onClick={() => {
                setLocked(false);
                setMode('pan');
              }}
            >
              <path
                d="M5.3 7.1V4.3a1.15 1.15 0 0 1 2.3 0v2.3M7.6 6.4V3.5a1.15 1.15 0 0 1 2.3 0v3M9.9 6.6V4.9a1.15 1.15 0 0 1 2.3 0v3.9c0 2.4-1.7 4.2-4 4.2h-.6c-1.7 0-3-1.1-3.4-2.7l-.7-2.5a1.1 1.1 0 0 1 2.1-.6l.3 1"
                stroke="currentColor"
                strokeWidth="1.15"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </ToolButton>
            <ToolButton
              label="Box select"
              active={mode === 'select' && !locked}
              onClick={() => {
                setLocked(false);
                setMode('select');
              }}
            >
              <path
                d="M2.6 5.4V3.6a1 1 0 0 1 1-1h1.8M10.6 2.6h1.8a1 1 0 0 1 1 1v1.8M13.4 10.6v1.8a1 1 0 0 1-1 1h-1.8M5.4 13.4H3.6a1 1 0 0 1-1-1v-1.8"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                fill="none"
              />
            </ToolButton>
            <ToolButton label="Zoom to fit" onClick={() => fitView({ padding: 0.16, duration: 300 })}>
              <circle cx="7.2" cy="7.2" r="4.4" stroke="currentColor" strokeWidth="1.25" fill="none" />
              <path d="M10.6 10.6 13.4 13.4M5.4 7.2h3.6" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            </ToolButton>
            <ToolButton label="Reset layout" onClick={() => fitView({ padding: 0.16, duration: 300 })}>
              <path
                d="M3 9.6 6.2 12.8M3 9.6l3.2-3.2M3 9.6h7.4a2.6 2.6 0 0 0 2.6-2.6V3.2"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                fill="none"
              />
            </ToolButton>
            <ToolButton
              label={locked ? 'Unlock canvas' : 'Lock canvas'}
              active={locked}
              onClick={() => setLocked((current) => !current)}
            >
              <rect x="3.6" y="7" width="8.8" height="6.2" rx="1.4" stroke="currentColor" strokeWidth="1.25" fill="none" />
              <path
                d={locked ? 'M5.8 7V5.2a2.2 2.2 0 0 1 4.4 0V7' : 'M5.8 7V5.2a2.2 2.2 0 0 1 4.4 0v.8'}
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
                fill="none"
              />
            </ToolButton>
          </Panel>

          <MiniMap
            position="bottom-left"
            className="canvas-minimap"
            pannable
            zoomable
            offsetScale={0}
            nodeStrokeWidth={0}
            nodeBorderRadius={3}
            nodeColor={minimapNodeColor}
            maskColor={theme === 'dark' ? 'rgba(9,14,25,.6)' : 'rgba(241,245,249,.55)'}
          />

          <Panel position="bottom-right" className="zoom-rail">
            <button type="button" onClick={() => zoomIn({ duration: 160 })} aria-label="Zoom in">
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <path d="M7 2.6v8.8M2.6 7h8.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </button>
            <button type="button" onClick={() => zoomOut({ duration: 160 })} aria-label="Zoom out">
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <path d="M2.6 7h8.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => fitView({ padding: 0.16, duration: 300 })}
              aria-label="Fit view"
            >
              <svg width="13" height="13" viewBox="0 0 14 14" fill="none">
                <path
                  d="M5.6 2.4H2.4v3.2M8.4 2.4h3.2v3.2M8.4 11.6h3.2V8.4M5.6 11.6H2.4V8.4"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </Panel>
        </ReactFlow>

        <DiagramOverlays architecture={architecture} viewName={viewName} />
      </div>

      <ArchitectureDetails details={selected} onClose={() => select(null)} />
    </div>
  );
}

interface ToolButtonProps {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: ReactNode;
}

function ToolButton({ label, active = false, onClick, children }: ToolButtonProps) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={`tool-rail__btn${active ? ' tool-rail__btn--active' : ''}`}
      onClick={onClick}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        {children}
      </svg>
    </button>
  );
}

export interface ArchitectureDiagramProps {
  architecture?: ArchitectureDefinition;
  source?: string;
  viewName?: string;
  theme?: ThemeMode;
  layoutKey?: number;
  skipProvider?: boolean;
  onNodeSelect?: (details: SelectedNodeDetails | null) => void;
}

export function ArchitectureDiagram({
  architecture: architectureProp,
  source,
  viewName = 'Data Flow',
  theme = 'light',
  layoutKey = 0,
  skipProvider = false,
  onNodeSelect,
}: ArchitectureDiagramProps) {
  const [architecture, setArchitecture] = useState<ArchitectureDefinition | null>(
    architectureProp ?? null,
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(source && !architectureProp));

  useEffect(() => {
    if (architectureProp) {
      setArchitecture(architectureProp);
      setError(null);
      setLoading(false);
      return;
    }

    if (!source) {
      setError('ArchitectureDiagram requires either an architecture or a source prop.');
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);

    loadArchitectureFromUrl(source)
      .then((data) => {
        if (cancelled) return;
        setArchitecture(data);
        setError(null);
      })
      .catch((cause: Error) => {
        if (cancelled) return;
        setError(cause.message);
        setArchitecture(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [architectureProp, source]);

  if (loading) return <div className="canvas-status">Loading architecture…</div>;
  if (error) return <div className="canvas-status canvas-status--error">{error}</div>;
  if (!architecture) return <div className="canvas-status">No architecture loaded.</div>;

  const canvas = (
    <DiagramCanvas
      architecture={architecture}
      viewName={viewName}
      theme={theme}
      layoutKey={layoutKey}
      onNodeSelect={onNodeSelect}
    />
  );

  return skipProvider ? canvas : <ReactFlowProvider>{canvas}</ReactFlowProvider>;
}
