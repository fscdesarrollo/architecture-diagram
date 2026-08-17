import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { getIconPath } from '../icons/iconRegistry';
import type { ArchitectureNodeData } from './layoutArchitecture';

export const ArchitectureNode = memo(function ArchitectureNode({
  data,
  selected,
}: NodeProps & { data: ArchitectureNodeData }) {
  const iconPath = getIconPath(data.icon);
  const handleStyle = { top: data.cardHeight / 2 };

  const className = [
    'arch-node',
    `arch-node--${data.variant}`,
    data.future ? 'arch-node--future' : '',
    selected ? 'arch-node--selected' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={className}>
      <Handle type="target" position={Position.Left} className="arch-handle" style={handleStyle} />
      <div className="arch-node__card" style={{ height: data.cardHeight }}>
        <span className="arch-node__icon">
          <img src={iconPath} alt="" width={data.variant === 'wide' ? 30 : 28} />
        </span>
        <span className="arch-node__text">
          <span className="arch-node__name">{data.label}</span>
          {data.subtitle && <span className="arch-node__subtitle">{data.subtitle}</span>}
        </span>
      </div>
      {data.caption && <p className="arch-node__caption">{data.caption}</p>}
      <Handle type="source" position={Position.Right} className="arch-handle" style={handleStyle} />
    </div>
  );
});
