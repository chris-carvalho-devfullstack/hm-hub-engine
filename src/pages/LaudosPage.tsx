import { ArrowRight, FileText, Filter, Plus, Search, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router";
import { useMemo, useState } from "react";
import { reports } from "../data/mock-data";

function Status({ value }: { value: string }) {
  const statusClass = value === "Concluído" ? "status-success" : value === "Publicado" ? "status-info" : "status-warning";
  return <span className={`status-pill ${statusClass}`}><i />{value}</span>;
}

export function LaudosPage() {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("Todos");
  const filtered = useMemo(() => reports.filter((item) => {
    const matchesQuery = `${item.id} ${item.title} ${item.property} ${item.client}`.toLowerCase().includes(query.toLowerCase());
    const matchesStatus = filter === "Todos" || item.status === filter;
    return matchesQuery && matchesStatus;
  }), [query, filter]);

  return (
    <div className="page-stack">
      <section className="page-heading">
        <div><div className="eyebrow">GESTÃO DOCUMENTAL</div><h1>Meus laudos</h1><p>Consulte, organize e continue a elaboração dos seus documentos.</p></div>
        <Link to="/laudos/novo" className="button button-primary"><Plus size={18} /> Novo laudo</Link>
      </section>
      <section className="panel list-panel">
        <div className="list-toolbar">
          <div className="search-field"><Search size={17} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por laudo, imóvel ou cliente..." /></div>
          <div className="filter-actions"><button className="button button-outline"><Filter size={16} /> Filtros</button><button className="button button-outline"><SlidersHorizontal size={16} /> Ordenar</button></div>
        </div>
        <div className="filter-tabs">{["Todos", "Em elaboração", "Concluído", "Publicado"].map((item) => <button key={item} className={filter === item ? "filter-tab active" : "filter-tab"} onClick={() => setFilter(item)}>{item}</button>)}</div>
        <div className="table-scroll"><table className="data-table laudos-table"><thead><tr><th>DOCUMENTO</th><th>IMÓVEL</th><th>CLIENTE</th><th>ATUALIZAÇÃO</th><th>STATUS</th><th /></tr></thead><tbody>
          {filtered.map((item) => <tr key={item.id}><td><div className="document-cell"><div className="document-icon"><FileText size={17} /></div><div><strong>{item.title}</strong><span>{item.id} · {item.template}</span></div></div></td><td>{item.property}</td><td>{item.client}</td><td className="date-cell">{item.updatedAt}</td><td><Status value={item.status} /></td><td><button className="table-action" aria-label="Abrir laudo"><ArrowRight size={17} /></button></td></tr>)}
          {filtered.length === 0 && <tr><td colSpan={6}><div className="empty-state">Nenhum laudo encontrado para os filtros selecionados.</div></td></tr>}
        </tbody></table></div>
        <div className="list-footer"><span>Exibindo {filtered.length} de {reports.length} registros demonstrativos</span><span>Página 1 de 1</span></div>
      </section>
    </div>
  );
}
