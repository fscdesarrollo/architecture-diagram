import { useEffect, useMemo, useState } from 'react';
import { ReactFlowProvider } from '@xyflow/react';
import { ArchitectureDiagram } from './architecture';
import { AppSidebar } from './components/AppSidebar';
import { ExplorerHeader } from './components/ExplorerHeader';
import { ARCHITECTURES, type ThemeMode } from './catalog';

export default function App() {
  const [activeId, setActiveId] = useState(ARCHITECTURES[0].id);
  const [collapsed, setCollapsed] = useState(false);
  const [viewName, setViewName] = useState('Data Flow');
  const [theme, setTheme] = useState<ThemeMode>('light');
  const [layoutKey, setLayoutKey] = useState(0);

  const active = useMemo(
    () => ARCHITECTURES.find((item) => item.id === activeId) ?? ARCHITECTURES[0],
    [activeId],
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <ReactFlowProvider>
      <div className="app">
        <ExplorerHeader
          activeId={active.id}
          architectureName={active.label}
          viewName={viewName}
          theme={theme}
          onArchitectureChange={setActiveId}
          onViewChange={setViewName}
          onAutoLayout={() => setLayoutKey((key) => key + 1)}
          onToggleTheme={() => setTheme((current) => (current === 'light' ? 'dark' : 'light'))}
        />
        <div className="app__body">
          <AppSidebar
            activeId={active.id}
            collapsed={collapsed}
            onSelect={setActiveId}
            onToggleCollapse={() => setCollapsed((current) => !current)}
          />
          <main className="app__main">
            <ArchitectureDiagram
              key={active.id}
              source={active.source}
              viewName={viewName}
              theme={theme}
              layoutKey={layoutKey}
              skipProvider
            />
          </main>
        </div>
      </div>
    </ReactFlowProvider>
  );
}
