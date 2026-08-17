import { ARCHITECTURES, type ArchitectureCatalogItem } from '../catalog';

interface AppSidebarProps {
  items?: readonly ArchitectureCatalogItem[];
  activeId: string;
  collapsed: boolean;
  onSelect: (id: string) => void;
  onToggleCollapse: () => void;
}

export function AppSidebar({
  items = ARCHITECTURES,
  activeId,
  collapsed,
  onSelect,
  onToggleCollapse,
}: AppSidebarProps) {
  return (
    <aside className={`sidebar${collapsed ? ' sidebar--collapsed' : ''}`}>
      <div className="sidebar__body">
        {!collapsed && <h2 className="sidebar__title">Architectures</h2>}
        <nav className="sidebar__nav">
          {items.map((item) => (
            <button
              key={item.id}
              type="button"
              title={item.label}
              className={`sidebar__item${item.id === activeId ? ' sidebar__item--active' : ''}`}
              onClick={() => onSelect(item.id)}
            >
              <span className="sidebar__item-icon" aria-hidden="true">
                <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
                  <rect x="1.4" y="2.6" width="5" height="4.2" rx="1.1" stroke="currentColor" strokeWidth="1.15" />
                  <rect x="9.6" y="2.6" width="5" height="4.2" rx="1.1" stroke="currentColor" strokeWidth="1.15" />
                  <rect x="5.5" y="9.6" width="5" height="4.2" rx="1.1" stroke="currentColor" strokeWidth="1.15" />
                  <path d="M3.9 6.8v1.2h8.2V6.8M8 8v1.6" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
                </svg>
              </span>
              {!collapsed && <span className="sidebar__item-label">{item.label}</span>}
            </button>
          ))}
        </nav>
      </div>

      <div className="sidebar__footer">
        <button
          type="button"
          className="sidebar__collapse"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path
              d={collapsed ? 'M6.2 3.4 10.8 8l-4.6 4.6' : 'M9.8 3.4 5.2 8l4.6 4.6'}
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {!collapsed && <span>Collapse</span>}
        </button>

        {!collapsed && (
          <div className="sidebar__note">
            <strong>Architecture as Code</strong>
            <p>Diagrams are generated from YAML files and version controlled in Azure DevOps.</p>
            <img src="/icons/azure-devops.svg" alt="Azure DevOps" width={20} height={20} />
          </div>
        )}
      </div>
    </aside>
  );
}
