
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Clock3,
  FileCheck2,
  FileText,
  FolderKanban,
  Globe2,
  Plus,
  Search,
  Sparkles,
} from "lucide-react";

import { Link } from "react-router";
import { monthlyActivity, reports } from "../data/mock-data";

const stats = [
  {
    label: "Total de laudos",
    value: "128",
    note: "+12% em relação ao mês anterior",
    direction: "up",
    icon: FileText,
    tone: "teal",
  },
  {
    label: "Em elaboração",
    value: "08",
    note: "3 atualizados hoje",
    direction: "neutral",
    icon: Clock3,
    tone: "amber",
  },
  {
    label: "Concluídos",
    value: "96",
    note: "+8 documentos neste mês",
    direction: "up",
    icon: FileCheck2,
    tone: "green",
  },
  {
    label: "Publicados",
    value: "24",
    note: "5 acessos nesta semana",
    direction: "down",
    icon: Globe2,
    tone: "blue",
  },
] as const;

function StatusPill({ status }: { status: string }) {
  const className =
    status === "Concluído"
      ? "status-pill status-success"
      : status === "Publicado"
        ? "status-pill status-info"
        : "status-pill status-warning";

  return (
    <span className={className}>
      <i />
      {status}
    </span>
  );
}

export function DashboardPage() {
  return (
    <div className="page-stack">
      <section className="page-heading dashboard-heading">
        <div>
          <div className="eyebrow">
            SEGUNDA-FEIRA · 14 DE DEZEMBRO DE 2026
          </div>
          <h1>Visão geral</h1>
          <p>Acompanhe seus documentos e continue de onde parou.</p>
        </div>

        <Link to="/laudos/novo" className="button button-primary">
          <Plus size={18} />
          Novo laudo
        </Link>
      </section>

      <section className="stats-grid" aria-label="Indicadores">
        {stats.map(
          ({ label, value, note, direction, icon: Icon, tone }) => (
            <article className="stat-card" key={label}>
              <div className="stat-card-top">
                <span>{label}</span>
                <div className={`stat-icon stat-${tone}`}>
                  <Icon size={18} />
                </div>
              </div>

              <div className="stat-value-row">
                <strong>{value}</strong>

                {direction === "up" ? (
                  <span className="stat-trend trend-up">
                    <ArrowUpRight size={15} />
                    Positivo
                  </span>
                ) : direction === "down" ? (
                  <span className="stat-trend trend-down">
                    <ArrowDownRight size={15} />
                    Ativo
                  </span>
                ) : null}
              </div>

              <div className="stat-note">{note}</div>
            </article>
          ),
        )}
      </section>

      <section className="dashboard-grid dashboard-main-grid">
        <article className="panel activity-panel">
          <div className="panel-heading">
            <div>
              <h2>Atividade documental</h2>
              <p>Laudos elaborados nos últimos seis meses</p>
            </div>

            <button className="select-control">
              Últimos 6 meses
              <ArrowDownRight size={14} />
            </button>
          </div>

          <div className="chart-area">
            <div className="chart-y-labels">
              <span>20</span>
              <span>15</span>
              <span>10</span>
              <span>5</span>
              <span>0</span>
            </div>

            <div className="chart-plot">
              <div className="chart-grid-lines">
                <i />
                <i />
                <i />
                <i />
                <i />
              </div>

              <div className="chart-bars">
                {monthlyActivity.map((item) => (
                  <div className="chart-column" key={item.month}>
                    <div
                      className="bar-value"
                      style={{
                        height: `${(item.value / 20) * 100}%`,
                      }}
                    >
                      <span>{item.value}</span>
                    </div>

                    <span className="bar-label">{item.month}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="chart-legend">
            <span>
              <i />
              Laudos criados
            </span>

            <span className="chart-total">
              19 <small>em dezembro</small>
            </span>
          </div>
        </article>

        <article className="panel quick-panel">
          <div className="panel-heading">
            <div>
              <h2>Acesso rápido</h2>
              <p>Atalhos para tarefas frequentes</p>
            </div>

            <div className="panel-heading-icon">
              <Sparkles size={17} />
            </div>
          </div>

          <div className="quick-links">
            <Link to="/laudos/novo" className="quick-link">
              <div className="quick-link-icon quick-teal">
                <Plus size={18} />
              </div>
              <div>
                <strong>Criar novo laudo</strong>
                <span>Comece com um template</span>
              </div>
              <ArrowRight size={16} />
            </Link>

            <Link to="/templates" className="quick-link">
              <div className="quick-link-icon quick-slate">
                <FileText size={18} />
              </div>
              <div>
                <strong>Explorar templates</strong>
                <span>Consulte modelos disponíveis</span>
              </div>
              <ArrowRight size={16} />
            </Link>

            <Link to="/cadastros" className="quick-link">
              <div className="quick-link-icon quick-blue">
                <Search size={18} />
              </div>
              <div>
                <strong>Consultar cadastros</strong>
                <span>Imóveis, clientes e profissionais</span>
              </div>
              <ArrowRight size={16} />
            </Link>
          </div>
        </article>
      </section>

      <section className="panel recent-panel">
        <div className="panel-heading recent-heading">
          <div>
            <h2>Laudos recentes</h2>
            <p>Documentos acessados ou atualizados recentemente</p>
          </div>

          <Link to="/laudos" className="text-link">
            Ver todos
            <ArrowRight size={15} />
          </Link>
        </div>

        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>DOCUMENTO</th>
                <th>IMÓVEL</th>
                <th>CLIENTE</th>
                <th>ATUALIZADO</th>
                <th>STATUS</th>
                <th />
              </tr>
            </thead>

            <tbody>
              {reports.slice(0, 3).map((report) => (
                <tr key={report.id}>
                  <td>
                    <div className="document-cell">
                      <div className="document-icon">
                        <FileText size={17} />
                      </div>

                      <div>
                        <strong>{report.title}</strong>
                        <span>
                          {report.id} · {report.template}
                        </span>
                      </div>
                    </div>
                  </td>

                  <td>{report.property}</td>
                  <td>{report.client}</td>
                  <td className="date-cell">{report.updatedAt}</td>
                  <td>
                    <StatusPill status={report.status} />
                  </td>

                  <td>
                    <Link
                      to="/laudos"
                      className="table-action"
                      aria-label={`Abrir ${report.id}`}
                    >
                      <ArrowRight size={17} />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="continue-card">
        <div className="continue-icon">
          <FolderKanban size={21} />
        </div>

        <div className="continue-copy">
          <span>CONTINUE DE ONDE PAROU</span>
          <strong>Avaliação de unidade residencial</strong>
          <small>
            SIMIL-2026-0148 · Última edição hoje às 10:42
          </small>
        </div>

        <Link to="/laudos/novo" className="button button-secondary">
          Continuar edição
          <ArrowRight size={16} />
        </Link>
      </section>

      <p className="demo-note">
        Os indicadores e registros desta tela são dados demonstrativos da
        interface inicial.
      </p>
    </div>
  );
}
