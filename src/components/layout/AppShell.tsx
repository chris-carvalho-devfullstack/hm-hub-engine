
import { useEffect, useRef, useState } from "react";
import type { UIEvent } from "react";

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
  PanelLeftClose,
  PanelLeftOpen,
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

type SidebarContentProps = {
  onNavigate: () => void;
  collapsed: boolean;
  onToggle: () => void;
  toggleVisible: boolean;
  navigationIsScrolling: boolean;
  scrollThumbTop: number;
  scrollThumbHeight: number;
  onNavigationScroll: (event: UIEvent<HTMLElement>) => void;
};

function SidebarContent({
  onNavigate,
  collapsed,
  onToggle,
  toggleVisible,
  navigationIsScrolling,
  scrollThumbTop,
  scrollThumbHeight,
  onNavigationScroll,
}: SidebarContentProps) {
  return (
    <>
      <div className="sidebar-brand">
        <Brand />
      </div>

      <div className="sidebar-navigation-wrap">
        <nav
          id="primary-navigation"
          className="side-navigation"
          aria-label="Navegação principal"
          onScroll={onNavigationScroll}
        >
          {navGroups.map((group) => (
            <div className="nav-group" key={group.label}>
              <div className="nav-group-label">
                {group.label}
              </div>

              {group.items.map(({ label, to, icon: Icon, end }) => (
                <NavLink
                  key={to}
                  to={to}
                  end={end}
                  title={label}
                  aria-label={label}
                  onClick={onNavigate}
                  className={({ isActive }) =>
                    `nav-item${isActive ? " is-active" : ""}`
                  }
                >
                  <Icon size={19} strokeWidth={1.8} />

                  <span>{label}</span>

                  {to === "/laudos" && (
                    <span className="nav-count">12</span>
                  )}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div
          className={`sidebar-scrollbar${
            navigationIsScrolling ? " is-visible" : ""
          }`}
          aria-hidden="true"
        >
          <div
            className="sidebar-scrollbar-thumb"
            style={{
              height: `${scrollThumbHeight}px`,
              transform: `translateY(${scrollThumbTop}px)`,
            }}
          />
        </div>
      </div>

      <div className="sidebar-bottom">
        <div
          className="sidebar-help"
          title="Seus documentos protegidos"
        >
          <div className="help-icon">
            <ShieldCheck size={19} />
          </div>

          <div>
            <strong>Seus documentos protegidos</strong>
            <span>Área de trabalho privada</span>
          </div>
        </div>

        <button
          type="button"
          className={`sidebar-toggle sidebar-toggle-bottom${
            toggleVisible ? " is-visible" : ""
          }`}
          aria-label={
            collapsed
              ? "Expandir menu lateral"
              : "Recolher menu lateral"
          }
          aria-expanded={!collapsed}
          aria-controls="primary-navigation"
          title={
            collapsed
              ? "Expandir menu"
              : "Recolher menu"
          }
          onClick={onToggle}
        >
          {collapsed ? (
            <PanelLeftOpen size={18} strokeWidth={2} />
          ) : (
            <PanelLeftClose size={18} strokeWidth={2} />
          )}

          <span>
            {collapsed ? "Expandir menu" : "Recolher menu"}
          </span>
        </button>
      </div>
    </>
  );
}

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);

  const [sidebarCollapsed, setSidebarCollapsed] = useState(true);

  // Visibilidade do botão de recolhimento.
  const [toggleVisible, setToggleVisible] = useState(false);

  // Indicador de rolagem.
  const [navigationIsScrolling, setNavigationIsScrolling] =
    useState(false);

  const [scrollThumbTop, setScrollThumbTop] = useState(0);

  const [scrollThumbHeight, setScrollThumbHeight] =
    useState(28);

  const scrollTimerRef = useRef<number | null>(null);
  const sidebarCollapsedRef = useRef(sidebarCollapsed);
  const mobileOpenRef = useRef(mobileOpen);
  const sidebarWasExpandedBeforePreviewRef = useRef(false);
  const mobileWasOpenBeforePreviewRef = useRef(false);

  useEffect(() => {
    sidebarCollapsedRef.current = sidebarCollapsed;
  }, [sidebarCollapsed]);

  useEffect(() => {
    mobileOpenRef.current = mobileOpen;
  }, [mobileOpen]);

  useEffect(() => {
    function collapseForIntegratedPreview() {
      sidebarWasExpandedBeforePreviewRef.current = !sidebarCollapsedRef.current;
      mobileWasOpenBeforePreviewRef.current = mobileOpenRef.current;

      if (!sidebarCollapsedRef.current) setSidebarCollapsed(true);
      if (mobileOpenRef.current) setMobileOpen(false);
    }

    function restoreAfterIntegratedPreview() {
      if (sidebarWasExpandedBeforePreviewRef.current) {
        setSidebarCollapsed(false);
      }
      if (mobileWasOpenBeforePreviewRef.current) {
        setMobileOpen(true);
      }

      sidebarWasExpandedBeforePreviewRef.current = false;
      mobileWasOpenBeforePreviewRef.current = false;
    }

    window.addEventListener("hmhub:sidebar-collapse", collapseForIntegratedPreview);
    window.addEventListener("hmhub:sidebar-restore", restoreAfterIntegratedPreview);

    return () => {
      window.removeEventListener("hmhub:sidebar-collapse", collapseForIntegratedPreview);
      window.removeEventListener("hmhub:sidebar-restore", restoreAfterIntegratedPreview);
    };
  }, []);

  const location = useLocation();

  const currentTitle =
    pageNames[location.pathname] ?? "HMHub Engenharia";

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  function closeMobileMenu() {
    setMobileOpen(false);
  }

  function openMobileMenu() {
    setMobileOpen(true);
  }

  // O botão acompanha o hover da sidebar.
  function handleSidebarMouseEnter() {
    setToggleVisible(true);
  }

  function handleSidebarMouseLeave() {
    setToggleVisible(false);
  }

  // Não existe mais bloqueio após clicar.
  // O botão permanece visível enquanto o cursor
  // estiver sobre a sidebar.
  function toggleSidebar() {
    setSidebarCollapsed((current) => !current);
  }

  // Calcula a posição e o tamanho da barra de rolagem.
  function handleNavigationScroll(
    event: UIEvent<HTMLElement>
  ) {
    const element = event.currentTarget;

    const {
      scrollTop,
      scrollHeight,
      clientHeight,
    } = element;

    if (scrollHeight <= clientHeight) {
      setNavigationIsScrolling(false);
      return;
    }

    const thumbHeight = Math.min(
      clientHeight,
      Math.max(
        26,
        (clientHeight / scrollHeight) * clientHeight
      )
    );

    const maxScroll = scrollHeight - clientHeight;

    const maxThumbTop = clientHeight - thumbHeight;

    const thumbTop =
      maxScroll > 0
        ? (scrollTop / maxScroll) * maxThumbTop
        : 0;

    setScrollThumbHeight(thumbHeight);
    setScrollThumbTop(thumbTop);

    setNavigationIsScrolling(true);

    if (scrollTimerRef.current !== null) {
      window.clearTimeout(scrollTimerRef.current);
    }

    scrollTimerRef.current = window.setTimeout(() => {
      setNavigationIsScrolling(false);
      scrollTimerRef.current = null;
    }, 1200);
  }

  return (
    <div
      className={`app-shell${
        sidebarCollapsed ? " sidebar-is-collapsed" : ""
      }`}
    >
      <div
        className={`sidebar-backdrop${
          mobileOpen ? " is-visible" : ""
        }`}
        onClick={closeMobileMenu}
        aria-hidden="true"
      />

      <aside
        className={`sidebar${
          mobileOpen ? " sidebar-open" : ""
        }`}
        onMouseEnter={handleSidebarMouseEnter}
        onMouseLeave={handleSidebarMouseLeave}
      >
        <SidebarContent
          onNavigate={closeMobileMenu}
          collapsed={sidebarCollapsed}
          onToggle={toggleSidebar}
          toggleVisible={toggleVisible}
          navigationIsScrolling={navigationIsScrolling}
          scrollThumbTop={scrollThumbTop}
          scrollThumbHeight={scrollThumbHeight}
          onNavigationScroll={handleNavigationScroll}
        />
      </aside>

      <div className="app-main">
        <header className="topbar">
          <button
            type="button"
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
              type="button"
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
