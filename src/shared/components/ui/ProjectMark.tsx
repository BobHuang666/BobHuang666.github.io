import { BookMarked, Dna, Contact, Layers, PenTool, type LucideIcon } from 'lucide-react';

const marks: Record<string, LucideIcon> = {
  'ink-ruler': PenTool,
  'aicv-resume': Contact,
  'igem-wiki': Dna,
  ledger: BookMarked,
};

/** 项目切换器、技术列表和详情页使用同一标志。 */
export function ProjectMark({ id }: { id: string }) {
  const Icon = marks[id] ?? Layers;
  return <span className="project-mark" aria-hidden="true"><Icon size={22} strokeWidth={1.8} /></span>;
}
