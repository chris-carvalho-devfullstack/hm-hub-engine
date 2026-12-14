
import { useState } from "react";
import {
  Bell,
  Blocks,
  Building2,
  ChevronDown,
  Database,
  FilePlus2,
  Files,
  FileText,
  History,
  LayoutDashboard,
  Menu,
  QrCode,
  Search,
  Settings2,
  ShieldCheck,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { NavLink, Outlet, useLocation } from "react-router";

type NavItem = {
  label: string;
  to: string;
  icon: LucideIcon;
  end?: boolean;
};

type NavGroup = {
  label: string;
  items: NavItem[];
};

const navGroups: NavGroup[] = [
  {
    label: "ESPAÇO DE TRABALHO",
    items: [
      { label: "Dashboard", to: "/", icon: LayoutDashboard, end: true },
      { label: "Meus laudos", to: "/laudos", icon: FileText },
      { label: "Novo laudo", to: "/laudos/novo", icon: FilePlus2 },
    ],
  },
  {
    label: "DOCUMENTOS",
    items: [
      { label: "Templates", to: "/templates", icon: Files },
      { label: "Gerador de templates", to: "/templates/novo", icon: Blocks },
      { label: "Versionamento", to: "/versionamento", icon: History },
      { label: "Publicações", to: "/publicacoes", icon: QrCode },
    ],
  },
  {
    label: "GESTÃO",
    items: [
      { label: "Cadastros", to: "/cadastros", icon: Database },
      { label: "Configurações", to: "/configuracoes", icon: Settings2 },
    ],
  },
];

const pageNames: Record<string, string> = {
  "/": "Dashboard",
  "/laudos": "Meus laudos",
  "/laudos/novo": "Novo laudo",
  "/templates": "Templates",
  "/templates/novo": "Gerador de templates",
  "/versionamento": "Versionamento",
  "/publicacoes": "Publicações",
  "/cadastros": "Cadastros",
  "/configuracoes": "Configurações",
};

function Brand() {
  return (
    <div className="brand-lockup">
      <div className="brand-mark">
        <Building2 size={21} strokeWidth={2.2} />
      </div>

      <div className="brand-text">
        <strong>HMHub</strong>
        <span>ENGENHARIA</span>
      </div>
    </div>
  );
}

function SidebarContent({
  onNavigate,
}: {
  onNavigate?: () => void;
}) {
  return (
    <>
      <div className="sidebar-brand">
        <Brand />
      </div>

      <div className="workspace-switcher">
        <div className="workspace-avatar">HM</div>

        <div className="workspace-copy">
          <strong>Meu escritório</strong>
          <span>Espaço de trabalho</span>
        </div>

        <ChevronDown size={15} className="muted-icon" />
      </div>

      <nav className="side-navigation" aria-label="Navegação principal">
        {navGroups.map((group) => (
          <div className="nav-group" key={group.label}>
            <div className="nav-group-label">{group.label}</div>

            {group.items.map(({ label, to, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  `nav-item${isActive ? " is-active" : ""}`
                }
              >
                <Icon size={18} strokeWidth={1.8} />

                <span>{label}</span>

                {to === "/laudos" && (
                  <span className="nav-count">12</span>
                )}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <div className="help-icon">
            <ShieldCheck size={17} />
          </div>

          <div>
            <strong>Seus documentos protegidos</strong>
            <span>Área de trabalho privada</span>
          </div>
        </div>

        <div className="sidebar-profile">
          <div className="profile-avatar">AD</div>

          <div className="profile-copy">
            <strong>Administrador</strong>
            <span>Conta de demonstração</span>
          </div>

          <ChevronDown size={15} className="muted-icon" />
        </div>
      </div>
    </>
  );
}

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const location = useLocation();

  const currentTitle =
    pageNames[location.pathname] ?? "HMHub Engenharia";

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  function openMobileMenu() {
    setMobileOpen(true);
  }

  return (
    <div className="app-shell">
      <div
        className={`sidebar-backdrop${mobileOpen ? " is-visible" : ""}`}
        onClick={closeMobileMenu}
      />

      <aside
        className={`sidebar${mobileOpen ? " sidebar-open" : ""}`}
      >
        <SidebarContent onNavigate={closeMobileMenu} />
      </aside>

      <div className="app-main">
        <header className="topbar">
          <button
            className="icon-button mobile-menu-trigger"
            aria-label="Abrir menu"
            aria-expanded={mobileOpen}
            onClick={openMobileMenu}
          >
            <Menu size={21} />
          </button>

          <div className="mobile-brand">
            <Brand />
          </div>

          <div className="topbar-context">
            <span>HMHub Engenharia</span>
            <span className="breadcrumb-divider">/</span>
            <strong>{currentTitle}</strong>
          </div>

          <div className="topbar-search">
            <Search size={17} />

            <input
              aria-label="Buscar"
              placeholder="Buscar laudos, imóveis, clientes..."
            />

            <kbd>⌘ K</kbd>
          </div>

          <div className="topbar-actions">
            <button
              className="icon-button notification-button"
              aria-label="Notificações"
            >
              <Bell size={19} />
              <i />
            </button>

            <div className="topbar-user">
              <div className="profile-avatar">AD</div>
              <ChevronDown size={14} className="muted-icon" />
            </div>
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>

        <footer className="app-footer">
          <span>HMHub Engenharia</span>
          <span>
            Ambiente de desenvolvimento · Dados demonstrativos
          </span>
        </footer>
      </div>
    </div>
  );
}
