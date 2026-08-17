export interface GroupTheme {
  background: string;
  headerBg: string;
  headerText: string;
  border: string;
  legendColor: string;
  legendBorder: string;
}

const DEFAULT_THEME: GroupTheme = {
  background: '#f8fafc',
  headerBg: '#eef2f7',
  headerText: '#475569',
  border: '#dfe6ee',
  legendColor: '#e2e8f0',
  legendBorder: '#cbd5e1',
};

export const GROUP_THEMES: Record<string, GroupTheme> = {
  sources: {
    background: '#f4fbf6',
    headerBg: '#d8f0e2',
    headerText: '#14804a',
    border: '#cbe9d8',
    legendColor: '#d8f0e2',
    legendBorder: '#8fd7b0',
  },
  etl: {
    background: '#f6faff',
    headerBg: '#dbeafe',
    headerText: '#1d4ed8',
    border: '#cfe1fb',
    legendColor: '#dbeafe',
    legendBorder: '#93b8f5',
  },
  visualize: {
    background: '#fbf9ff',
    headerBg: '#ece7fd',
    headerText: '#6d28d9',
    border: '#e2dafb',
    legendColor: '#ece7fd',
    legendBorder: '#bda7f2',
  },
  deliver: {
    background: '#fffdf4',
    headerBg: '#fcf0c8',
    headerText: '#a16207',
    border: '#f7e6b4',
    legendColor: '#fcf0c8',
    legendBorder: '#efc95f',
  },
};

export function getGroupTheme(themeKey: string): GroupTheme {
  return GROUP_THEMES[themeKey] ?? DEFAULT_THEME;
}
