import { memo } from 'react';
import { Handle, Position } from '@xyflow/react';
import { JUNCTION_SIZE } from './layoutArchitecture';

export const ArchitectureJunction = memo(function ArchitectureJunction() {
  return (
    <div className="arch-junction" style={{ width: JUNCTION_SIZE, height: JUNCTION_SIZE }}>
      <Handle type="target" position={Position.Left} className="arch-handle" />
      <span className="arch-junction__shape" />
      <Handle type="source" position={Position.Right} className="arch-handle" />
    </div>
  );
});
