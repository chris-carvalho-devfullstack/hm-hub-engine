import {
  Blocks,
  Building2,
  Database,
  FilePlus2,
  Files,
  History,
  QrCode,
  Settings2,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import { Link } from "react-router";

const icons: Record<string, LucideIcon> = {
  "file-plus-2": FilePlus2,
  files: Files,
  blocks: Blocks,
  history: History,
  "qr-code": QrCode,
  database: Database,
  "settings-2": Settings2,
  "building-2": Building2,
};

type Props = {
  eyebrow: string;
  title: string;
  description: string;
  iconName: string;
  bullets: string[];
};

export function ModulePage({ eyebrow, title, description, iconName, bullets }: Props) {
  const Icon = icons[iconName] ?? ShieldCheck;
  return (
    <div className="page-stack">
      <section className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div></section>
      <section className="module-intro panel">
        <div className="module-icon"><Icon size={25} /></div>
        <div className="module-copy"><span className="module-label">ESTRUTURA INICIAL</span><h2>Módulo preparado para implementação</h2><p>Esta rota já faz parte da navegação do HMHub. As funcionalidades serão conectadas gradualmente ao banco Supabase e aos serviços documentais.</p></div>
      </section>
      <section className="panel module-checklist">
        <div className="panel-heading"><div><h2>Escopo deste módulo</h2><p>Itens previstos na especificação do HMHub Engenharia</p></div></div>
        <div className="checklist-items">{bullets.map((item) => <div className="checklist-item" key={item}><span><ShieldCheck size={16} /></span>{item}</div>)}</div>
      </section>
      <div className="module-next-step"><span>PRÓXIMO PASSO</span><p>Implementar os fluxos, estados e integração de dados mantendo o design system aprovado.</p><Link to="/" className="text-link">Voltar à dashboard</Link></div>
    </div>
  );
}
