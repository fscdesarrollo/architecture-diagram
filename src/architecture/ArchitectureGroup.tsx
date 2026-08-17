import { memo } from 'react';
import { type NodeProps } from '@xyflow/react';
import { getGroupTheme } from '../theme/groupThemes';
import type { ArchitectureGroupData } from './layoutArchitecture';

export const ArchitectureGroup = memo(function ArchitectureGroup({
  data,
}: NodeProps & { data: ArchitectureGroupData }) {
  const theme = getGroupTheme(data.themeKey);

  return (
    <div
      className="arch-lane"
      style={{ background: theme.background, borderColor: theme.border }}
    >
      <div
        className="arch-lane__header"
        style={{
          background: theme.headerBg,
          color: theme.headerText,
          borderColor: theme.border,
        }}
      >
        {data.label}
      </div>
    </div>
  );
});
