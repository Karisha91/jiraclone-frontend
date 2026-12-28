import * as React from 'react';

export interface AppShellProps {
  sidebar: React.ReactNode;
  children: React.ReactNode;
}

export function AppShell({ sidebar, children }: AppShellProps) {
  return (
    <div className="jc-shell">
      {sidebar}
      <main className="jc-shell__panel">{children}</main>
    </div>
  );
}
