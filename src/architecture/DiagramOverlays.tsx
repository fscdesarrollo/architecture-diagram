import { getIconPath, getTechnologyIcon, getTechnologyLabel } from '../icons/iconRegistry';
import { getGroupTheme } from '../theme/groupThemes';
import type { ArchitectureDefinition } from '../types/architecture';

interface DiagramOverlaysProps {
  architecture: ArchitectureDefinition;
  viewName: string;
}

export function DiagramOverlays({ architecture, viewName }: DiagramOverlaysProps) {
  const technologies = Array.from(
    architecture.nodes
      .filter((node) => !node.junction)
      .reduce((accumulator, node) => {
        const label = getTechnologyLabel(node.icon, node.technology);
        if (!accumulator.has(label)) {
          accumulator.set(label, getTechnologyIcon(label, node.icon));
        }
        return accumulator;
      }, new Map<string, string>())
      .entries(),
  );

  return (
    <>
      <div className="canvas-title">
        <h2>{architecture.name} – Architecture</h2>
        <p>{viewName} View</p>
      </div>

      <div className="canvas-cards">
        <section className="canvas-card">
          <h3 className="canvas-card__title">Legend</h3>
          <ul className="canvas-card__list">
            {architecture.groups.map((group) => {
              const theme = getGroupTheme(group.theme ?? group.id);
              return (
                <li key={group.id}>
                  <span
                    className="canvas-card__swatch"
                    style={{ background: theme.legendColor, borderColor: theme.legendBorder }}
                  />
                  {group.legend ?? group.name}
                </li>
              );
            })}
          </ul>
        </section>

        <section className="canvas-card">
          <h3 className="canvas-card__title">Technologies</h3>
          <ul className="canvas-card__list">
            {technologies.map(([label, icon]) => (
              <li key={label}>
                <img src={getIconPath(icon)} alt="" width={15} height={15} />
                {label}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
