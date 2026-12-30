import { OrbitScene, type Scene } from './OrbitScene';
import type { ReactNode } from 'react';

export function PageIntro({
  scene,
  label,
  title,
  subtitle,
  children,
}: {
  scene: Scene;
  label: ReactNode;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <header className="site-page-intro sky-band">
      <OrbitScene scene={scene} />
      <div className="site-topic-label">{label}</div>
      <h1 className="page-title">{title}</h1>
      {subtitle && <p>{subtitle}</p>}
      {children}
    </header>
  );
}
