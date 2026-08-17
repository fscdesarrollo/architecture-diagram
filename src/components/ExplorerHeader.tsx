import { useEffect, useRef, useState } from 'react';
import { useReactFlow, useStore } from '@xyflow/react';
import { ARCHITECTURES, VIEWS, type ArchitectureCatalogItem, type ThemeMode } from '../catalog';

interface ExplorerHeaderProps {
  architectures?: readonly ArchitectureCatalogItem[];
  activeId: string;
  architectureName: string;
  viewName: string;
  theme: ThemeMode;
  onArchitectureChange: (id: string) => void;
  onViewChange: (view: string) => void;
  onAutoLayout: () => void;
  onToggleTheme: () => void;
}

export function ExplorerHeader({
  architectures = ARCHITECTURES,
  activeId,
  architectureName,
  viewName,
  theme,
  onArchitectureChange,
  onViewChange,
  onAutoLayout,
  onToggleTheme,
}: ExplorerHeaderProps) {
  const { fitView, zoomIn, zoomOut } = useReactFlow();
  const zoom = useStore((state) => state.transform[2]);

  return (
    <header className="topbar">
      <div className="topbar__brand">
        <span className="topbar__logo" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <rect x="1.5" y="1.5" width="5.6" height="5.6" rx="1.4" fill="#fff" />
            <rect x="8.9" y="1.5" width="5.6" height="5.6" rx="1.4" fill="#fff" opacity=".65" />
            <rect x="1.5" y="8.9" width="5.6" height="5.6" rx="1.4" fill="#fff" opacity=".65" />
            <rect x="8.9" y="8.9" width="5.6" height="5.6" rx="1.4" fill="#fff" />
          </svg>
        </span>
        <span className="topbar__name">Architecture Explorer</span>
      </div>

      <div className="topbar__selects">
        <HeaderSelect
          value={architectureName}
          selectedId={activeId}
          options={architectures.map((item) => ({ id: item.id, label: item.label }))}
          onSelect={onArchitectureChange}
          ariaLabel="Select architecture"
        />
        <HeaderSelect
          value={`View: ${viewName}`}
          selectedId={viewName}
          options={VIEWS.map((view) => ({ id: view, label: view }))}
          onSelect={onViewChange}
          ariaLabel="Select view"
        />
      </div>

      <div className="topbar__tools">
        <button
          type="button"
          className="topbar__btn"
          onClick={() => fitView({ padding: 0.16, duration: 320 })}
        >
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="5.6" stroke="currentColor" strokeWidth="1.3" />
            <circle cx="8" cy="8" r="1.6" fill="currentColor" />
            <path d="M8 .8v2.2M8 13v2.2M.8 8H3M13 8h2.2" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
          Fit View
        </button>
        <button type="button" className="topbar__btn" onClick={onAutoLayout}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none">
            <path
              d="M13.4 6.8A5.5 5.5 0 0 0 3.4 4.9M2.6 9.2a5.5 5.5 0 0 0 10 1.9"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            />
            <path d="M13.8 3.2v3.6h-3.6M2.2 12.8V9.2h3.6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          Auto Layout
        </button>

        <div className="topbar__zoom">
          <button type="button" onClick={() => zoomOut({ duration: 160 })} aria-label="Zoom out">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M2.5 6h7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </button>
          <span className="topbar__zoom-value">{Math.round(zoom * 100)}%</span>
          <button type="button" onClick={() => zoomIn({ duration: 160 })} aria-label="Zoom in">
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
              <path d="M6 2.5v7M2.5 6h7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <button
          type="button"
          className="topbar__theme"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? (
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
              <path
                d="M13.2 9.6A5.4 5.4 0 0 1 6.4 2.8a5.6 5.6 0 1 0 6.8 6.8Z"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg width="15" height="15" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.25" />
              <path
                d="M8 1.4v1.7M8 12.9v1.7M1.4 8h1.7M12.9 8h1.7M3.3 3.3l1.2 1.2M11.5 11.5l1.2 1.2M3.3 12.7l1.2-1.2M11.5 4.5l1.2-1.2"
                stroke="currentColor"
                strokeWidth="1.25"
                strokeLinecap="round"
              />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}

interface HeaderSelectProps {
  value: string;
  selectedId: string;
  options: { id: string; label: string }[];
  onSelect: (id: string) => void;
  ariaLabel: string;
}

function HeaderSelect({ value, selectedId, options, onSelect, ariaLabel }: HeaderSelectProps) {
  const [open, setOpen] = useState(false);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (container.current && !container.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div className="select" ref={container}>
      <button
        type="button"
        className="select__button"
        aria-label={ariaLabel}
        aria-expanded={open}
        onClick={() => setOpen((current) => !current)}
      >
        <span>{value}</span>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
          <path d="M3.2 4.6 6 7.4l2.8-2.8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open && (
        <ul className="select__menu" role="listbox">
          {options.map((option) => (
            <li key={option.id}>
              <button
                type="button"
                role="option"
                aria-selected={option.id === selectedId}
                className={`select__option${option.id === selectedId ? ' select__option--active' : ''}`}
                onClick={() => {
                  onSelect(option.id);
                  setOpen(false);
                }}
              >
                {option.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
