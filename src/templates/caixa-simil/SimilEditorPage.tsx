import { useEffect, useReducer, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Eye,
  ExternalLink,
  FileText,
  Info,
  Printer,
} from "lucide-react";
import { Link } from "react-router";
import { similEditorReducer, createSimilEditorState } from "./editor-state";
import { SimilFieldControl } from "./SimilFieldControl";
import { SimilDialogHost } from "./SimilDialogHost";
import { similSections } from "./fields";
import type {
  DialogFieldDefinition,
  JsonValue,
  SimilFieldDefinition,
  TemplateSectionDefinition,
} from "./types";

function groupFields(fields: readonly SimilFieldDefinition[]) {
  const groups = new Map<string, SimilFieldDefinition[]>();

  for (const field of fields) {
    const key = field.source.group || "Dados da seção";
    const current = groups.get(key);
    if (current) current.push(field);
    else groups.set(key, [field]);
  }

  return Array.from(groups, ([title, groupedFields]) => ({
    title,
    fields: groupedFields,
  }));
}

function isFilled(value: JsonValue | undefined): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value === "string") return value.trim().length > 0;
  if (typeof value === "number") return Number.isFinite(value);
  if (typeof value === "boolean") return true;
  if (Array.isArray(value)) return value.length > 0;
  return Object.keys(value).length > 0;
}

const editorSections: readonly TemplateSectionDefinition[] = similSections;

function isFieldVisible(field: SimilFieldDefinition, values: Record<string, JsonValue | undefined>): boolean {
  if (field.hidden) return false;
  const condition = field.visibleWhen;
  if (!condition) return true;

  const current = values[condition.fieldId];
  switch (condition.operator) {
    case "equals":
      return current === condition.value;
    case "notEquals":
      return current !== condition.value;
    case "includes":
      return Array.isArray(current)
        ? current.includes(condition.value as JsonValue)
        : typeof current === "string" && current.includes(String(condition.value ?? ""));
    case "notEmpty":
      return current !== undefined && current !== null && String(current).trim() !== "";
    default:
      return true;
  }
}

function formatPreviewValue(value: JsonValue | undefined): string {
  if (value === undefined || value === null || value === "") return "—";
  if (typeof value === "boolean") return value ? "Sim" : "Não";
  if (typeof value === "string" || typeof value === "number") return String(value);
  if (Array.isArray(value)) return value.map((item) => formatPreviewValue(item)).join(", ");
  return Object.entries(value)
    .map(([key, item]) => `${key}: ${formatPreviewValue(item)}`)
    .join(" · ");
}

function openDocumentPreview(
  sections: readonly TemplateSectionDefinition[],
  values: Record<string, JsonValue | undefined>,
  photos: readonly { id: string; caption: string; previewUrl?: string }[],
) {
  const popup = window.open("", "_blank");
  if (!popup) {
    window.alert("O navegador bloqueou a nova janela. Permita pop-ups para este endereço e tente novamente.");
    return;
  }

  const escapeHtml = (value: string) =>
    value.replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[character] ?? character);

  const sectionMarkup = sections.map((section) => {
    const fields = section.fields.filter((field) => {
      if (field.hidden) return false;
      const value = values[field.id];
      if (field.visibleWhen) {
        const current = values[field.visibleWhen.fieldId];
        if (field.visibleWhen.operator === "equals" && current !== field.visibleWhen.value) return false;
        if (field.visibleWhen.operator === "notEquals" && current === field.visibleWhen.value) return false;
        if (field.visibleWhen.operator === "notEmpty" && (current === undefined || current === null || String(current).trim() === "")) return false;
        if (field.visibleWhen.operator === "includes") {
          const matches = Array.isArray(current)
            ? current.includes(field.visibleWhen.value as JsonValue)
            : typeof current === "string" && current.includes(String(field.visibleWhen.value ?? ""));
          if (!matches) return false;
        }
      }
      return value !== undefined && value !== null && value !== "";
    });

    if (!fields.length) return "";

    return `
      <section class="document-section">
        <h2>${escapeHtml(section.title)}</h2>
        <div class="document-fields">
          ${fields.map((field) => `
            <div class="document-field">
              <strong>${escapeHtml(field.label)}</strong>
              <span>${escapeHtml(formatPreviewValue(values[field.id]))}</span>
            </div>
          `).join("")}
        </div>
      </section>
    `;
  }).join("");

  const photoMarkup = photos.length
    ? `<section class="document-section">
        <h2>Relatório fotográfico</h2>
        <div class="photos-grid">
          ${photos.map((photo, index) => `
            <figure>
              ${photo.previewUrl ? `<img src="${escapeHtml(photo.previewUrl)}" alt="Fotografia ${index + 1}">` : ""}
              <figcaption>${escapeHtml(photo.caption || `Fotografia ${index + 1}`)}</figcaption>
            </figure>
          `).join("")}
        </div>
      </section>`
    : "";

  popup.document.write(`<!doctype html>
    <html lang="pt-BR">
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width,initial-scale=1">
        <title>Pré-visualização — Laudo SIMIL CAIXA</title>
        <style>
          :root { --caixa-blue:#001E62; --caixa-orange:#FF7500; --ink:#171717; --line:#343434; }
          * { box-sizing:border-box; }
          body { margin:0; padding:24px; background:#e9eef2; color:var(--ink); font-family:Arial,sans-serif; }
          .toolbar { position:sticky; top:0; z-index:2; display:flex; justify-content:flex-end; margin:-24px -24px 24px; padding:12px 24px; border-bottom:1px solid #c9d1d7; background:rgba(255,255,255,.96); }
          button { border:0; border-radius:4px; padding:9px 14px; color:white; background:var(--caixa-blue); font-weight:700; cursor:pointer; }
          main { width:min(100%,210mm); margin:0 auto; }
          .page { min-height:250mm; margin:0 auto 20px; padding:12mm; background:white; box-shadow:0 2px 14px #0002; }
          .brand-line { margin:-12mm -12mm 8mm; padding:8mm 12mm 3mm; border-top:7px solid var(--caixa-blue); border-bottom:2px solid var(--caixa-orange); }
          .brand-name { color:var(--caixa-blue); font-size:22px; font-weight:800; letter-spacing:.3px; }
          .brand-name span { color:var(--caixa-orange); }
          .brand-subtitle { margin-top:3px; color:var(--caixa-blue); font-size:9px; font-weight:700; letter-spacing:1px; }
          .document-title { margin:0 0 3mm; color:var(--caixa-blue); font-size:16px; font-weight:800; }
          .document-meta { display:grid; grid-template-columns:repeat(4,1fr); border:1px solid var(--line); font-size:9px; }
          .document-meta div { padding:7px; border-right:1px solid var(--line); }
          .document-meta div:last-child { border-right:0; }
          .document-meta strong { display:block; margin-bottom:3px; font-size:8px; }
          .document-section { margin-top:7mm; break-inside:avoid; }
          .document-section h2 { margin:0 0 2mm; padding:2mm 2.5mm; color:white; background:var(--caixa-blue); font-size:10px; text-transform:uppercase; }
          .document-fields { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); border-top:1px solid var(--line); border-left:1px solid var(--line); }
          .document-field { min-height:12mm; padding:2mm; border-right:1px solid var(--line); border-bottom:1px solid var(--line); overflow-wrap:anywhere; font-size:9px; }
          .document-field strong { display:block; margin-bottom:4px; font-size:8px; }
          .photos-grid { display:grid; grid-template-columns:1fr 1fr; gap:6mm; }
          figure { margin:0; border:1px solid var(--line); break-inside:avoid; }
          figure img { display:block; width:100%; height:65mm; object-fit:contain; }
          figcaption { min-height:9mm; padding:2mm; border-top:1px solid var(--line); font-size:9px; }
          .notice { margin-top:8mm; padding:3mm; border-left:3px solid var(--caixa-orange); background:#f4f7fa; color:#4b5864; font-size:9px; }
          @media print { @page {size:A4 portrait;margin:0} body{padding:0;background:white} .toolbar{display:none} .page{width:210mm;min-height:297mm;margin:0;box-shadow:none} }
          @media(max-width:700px) { body{padding:10px} .document-fields{grid-template-columns:repeat(2,minmax(0,1fr))} .document-meta{grid-template-columns:repeat(2,1fr)} .page{padding:7mm} }
        </style>
      </head>
      <body>
        <div class="toolbar"><button onclick="window.print()">Imprimir / Salvar PDF</button></div>
        <main>
          <article class="page">
            <header class="brand-line">
              <div class="brand-name">CAIXA <span>ECONÔMICA FEDERAL</span></div>
              <div class="brand-subtitle">MODELO SIMIL · UNIDADE ISOLADA CONSTRUÇÃO</div>
            </header>
            <h1 class="document-title">LAUDO DE AVALIAÇÃO</h1>
            <div class="document-meta">
              <div><strong>Modelo</strong>Simplificado de uso restrito</div>
              <div><strong>Grupo</strong>Unidade Isolada Construção</div>
              <div><strong>Grau de sigilo</strong>${escapeHtml(formatPreviewValue(values.sigilo))}</div>
              <div><strong>OS nº / Versão</strong>${escapeHtml(formatPreviewValue(values.modeloNo))} ${escapeHtml(formatPreviewValue(values.versao))}</div>
            </div>
            ${sectionMarkup}
            ${photoMarkup}
            <div class="notice">Pré-visualização preliminar. A composição paginada e a equivalência visual integral dependem da implementação do renderizador CAIXA original.</div>
          </article>
        </main>
      </body>
    </html>`);
  popup.document.close();
}

function fieldWidthClass(field: SimilFieldDefinition): string {
  if (field.layout?.fullWidth) return "col-span-1 sm:col-span-2 xl:col-span-6";

  const span = field.layout?.columnSpan ?? 2;
  const safeSpan = Math.max(1, Math.min(6, span));
  const responsiveSpan: Record<number, string> = {
    1: "xl:col-span-1",
    2: "xl:col-span-2",
    3: "xl:col-span-3",
    4: "xl:col-span-4",
    5: "xl:col-span-5",
    6: "xl:col-span-6",
  };
  return `col-span-1 sm:col-span-1 ${responsiveSpan[safeSpan]}`;
}

export function SimilEditorPage() {
  const [editor, dispatch] = useReducer(
    similEditorReducer,
    undefined,
    () => createSimilEditorState(),
  );
  const [activeDialog, setActiveDialog] = useState<DialogFieldDefinition | null>(null);
  const [activeSection, setActiveSection] = useState<string>(editorSections[0]?.id ?? "");
  const [expandedSections, setExpandedSections] = useState<string[]>(editorSections.map((section) => section.id));
  const [previewMode, setPreviewMode] = useState(false);
  const [progressPinned, setProgressPinned] = useState(false);

  useEffect(() => {
    const handleScroll = () => setProgressPinned(window.scrollY > 170);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const visibleFields = editorSections.flatMap((section) => section.fields).filter((field) => isFieldVisible(field, editor.values));
  const filledFieldCount = visibleFields.filter((field) => isFilled(editor.values[field.id])).length;
  const completionPercentage = visibleFields.length > 0
    ? Math.round((filledFieldCount / visibleFields.length) * 100)
    : 0;

  function changeField(fieldId: string, value: JsonValue | undefined) {
    dispatch({ type: "field/changed", fieldId, value });
  }

  function toggleSection(sectionId: string) {
    setExpandedSections((current) =>
      current.includes(sectionId) ? current.filter((id) => id !== sectionId) : [...current, sectionId],
    );
  }

  function enterPreview() {
    setPreviewMode(true);
    setExpandedSections([]);
    window.dispatchEvent(new CustomEvent("hmhub:sidebar-collapse"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function leavePreview() {
    setPreviewMode(false);
    setExpandedSections(editorSections.map((section) => section.id));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className={`page-stack simil-editor${previewMode ? " is-preview-mode" : ""}`}>
      <section className="simil-editor-heading flex flex-wrap items-start justify-between gap-4">
        <div>
          {!previewMode ? (
            <Link to="/templates" className="mb-3 inline-flex items-center gap-2 text-xs font-semibold text-[#52706a] hover:text-[#004541]">
              <ArrowLeft size={15} /> Voltar aos templates
            </Link>
          ) : null}
          <div className="eyebrow">NOVO DOCUMENTO · TEMPLATE CAIXA</div>
          <h1 className="font-[Wix_Madefor_Display] text-2xl font-bold tracking-tight text-[#0d1c2e]">
            SIMIL — Unidade Isolada Construção
          </h1>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#6f7d78]">
            {previewMode ? "Pré-visualização dos dados preenchidos no formulário." : "Preencha os dados da avaliação. Os campos calculados e os textos consolidados são atualizados pelo motor do template."}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#e2e9e6] bg-white px-3 py-2 text-[10px] font-medium text-[#687772]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d39a3f]" /> Rascunho nesta sessão
          </span>
          {previewMode ? (
            <button type="button" className="button button-outline" onClick={leavePreview}>
              <ArrowLeft size={15} /> Voltar ao formulário
            </button>
          ) : (
            <>
              <button type="button" className="button button-secondary" onClick={enterPreview}>
                <Eye size={16} /> Pré-visualizar nesta página
              </button>
              <button type="button" className="button button-outline" onClick={() => openDocumentPreview(editorSections, editor.values, editor.photos)}>
                <ExternalLink size={15} /> Nova janela
              </button>
              <Link to="/laudos" className="button button-outline">Sair do editor</Link>
            </>
          )}
        </div>
      </section>

      <section className={`simil-progress${progressPinned ? " is-pinned" : ""}`}>
        <div className="simil-progress-main">
          <div className="simil-progress-line">
            <span className="simil-progress-label"><ClipboardList size={15} /> {previewMode ? "Preenchimento do laudo" : "Progresso do preenchimento"}</span>
            <span className="simil-progress-count">{filledFieldCount}/{visibleFields.length} · {completionPercentage}%</span>
          </div>
          <div className="simil-progress-track">
            <div className="simil-progress-fill" style={{ width: `${completionPercentage}%` }} />
          </div>
        </div>
        {!progressPinned ? (
          <div className="simil-progress-hint">
            <Info size={14} />
            <span>{editor.revision} alteração(ões) nesta sessão · Salvamento automático ainda não conectado.</span>
          </div>
        ) : null}
      </section>

      {!previewMode ? (
      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="simil-section-sidebar rounded-lg border border-[#e1e8e5] bg-white p-3 shadow-sm xl:sticky xl:top-20">
          <div className="mb-2 px-2 py-1 text-[9px] font-bold tracking-[.12em] text-[#84918c]">
            SEÇÕES DO LAUDO
          </div>
          <nav className="grid grid-cols-2 gap-1 sm:grid-cols-3 xl:grid-cols-1" aria-label="Seções do formulário">
            {editorSections.map((section, index) => (
              <a
                key={section.id}
                href={`#simil-section-${section.id}`}
                onClick={() => setActiveSection(section.id)}
                className={`flex min-w-0 items-center gap-2 rounded-md px-2.5 py-2 text-left text-[11px] transition-colors ${activeSection === section.id ? "bg-[#e8f1ee] font-semibold text-[#004541]" : "text-[#687772] hover:bg-[#f4f7f6] hover:text-[#34443e]"}`}
              >
                <span className="grid h-5 w-5 shrink-0 place-items-center rounded border border-current/15 text-[9px] tabular-nums opacity-75">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0 flex-1 leading-snug">{section.title}</span>
                <ChevronRight size={13} className="hidden shrink-0 opacity-60 xl:block" />
              </a>
            ))}
          </nav>
          <div className="mt-4 border-t border-[#edf1ef] pt-3">
            <div className="flex items-center gap-2 text-[10px] font-semibold text-[#65736f]">
              <FileText size={14} />
              Template versionado
            </div>
            <p className="mt-1 text-[9px] leading-relaxed text-[#8a9691]">Identidade documental CAIXA preservada e separada da interface HMHub.</p>
          </div>
        </aside>

        <form className="min-w-0 space-y-5" onSubmit={(event) => event.preventDefault()}>
          {editorSections.map((section) => (
            <section
              id={`simil-section-${section.id}`}
              key={section.id}
              className="scroll-mt-24 overflow-hidden rounded-lg border border-[#e0e8e5] bg-white shadow-sm"
              onFocusCapture={() => setActiveSection(section.id)}
            >
              <header className="simil-section-header border-b border-[#e9efec] bg-[#fbfcfc] px-4 py-3.5 sm:px-5">
                <button
                  type="button"
                  className="simil-section-heading-button"
                  aria-expanded={expandedSections.includes(section.id)}
                  aria-controls={`simil-content-${section.id}`}
                  onClick={() => toggleSection(section.id)}
                >
                  <div>
                    <div className="text-[9px] font-bold tracking-[.12em] text-[#0f5e59]">SEÇÃO {String(section.order).padStart(2, "0")}</div>
                    <h2 className="mt-1 text-base font-semibold text-[#172b25]">{section.title}</h2>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[9px] text-[#89958f]">{section.fields.filter((field) => isFieldVisible(field, editor.values)).length} campos</span>
                    <ChevronDown size={17} className={`simil-section-chevron${expandedSections.includes(section.id) ? " is-expanded" : ""}`} />
                  </div>
                </button>
                {section.description && expandedSections.includes(section.id) ? <p className="mt-2 text-[11px] text-[#75817c]">{section.description}</p> : null}
              </header>

              {expandedSections.includes(section.id) ? (
              <div id={`simil-content-${section.id}`} className="space-y-5 p-4 sm:p-5">
                {groupFields(section.fields).map((group) => {
                  const groupFieldsVisible = group.fields.filter((field) => isFieldVisible(field, editor.values));
                  if (groupFieldsVisible.length === 0) return null;

                  return (
                    <div key={`${section.id}-${group.title}`}>
                      <h3 className="mb-3 border-b border-[#eef2f0] pb-2 text-[10px] font-bold tracking-[.06em] text-[#65756e]">
                        {group.title}
                      </h3>
                      <div className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2 xl:grid-cols-6">
                        {groupFieldsVisible.map((field) => (
                          <div key={field.id} className={fieldWidthClass(field)}>
                            <SimilFieldControl
                              field={field}
                              values={editor.values}
                              photos={editor.photos}
                              validationErrors={editor.validationErrors}
                              onValueChange={changeField}
                              onCoordinateChange={(fieldId, value) => dispatch({ type: "coordinate/changed", fieldId, value })}
                              onMultiSelectChange={(controlId, option, checked) => dispatch({ type: "multiselect/toggled", controlId, option, checked })}
                              onOpenDialog={setActiveDialog}
                              onPhotosAdded={(photos) => dispatch({ type: "photos/added", photos })}
                              onPhotoCaptionChange={(photoId, caption) => dispatch({ type: "photos/caption-changed", photoId, caption })}
                              onPhotoRemove={(photoId) => dispatch({ type: "photos/removed", photoId })}
                              onPhotoMove={(fromIndex, toIndex) => dispatch({ type: "photos/moved", fromIndex, toIndex })}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
              ) : null}
            </section>
          ))}

          <footer className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e0e8e5] bg-white px-4 py-3 text-[10px] text-[#7b8983]">
            <span>CAIXA SIMIL · Unidade Isolada Construção · formulário em edição local</span>
            <span className="font-mono tabular-nums">REV {String(editor.revision).padStart(4, "0")}</span>
          </footer>
        </form>
      </div>
      ) : (
        <section className="simil-inline-preview">
          <div className="simil-preview-toolbar">
            <div>
              <span className="simil-preview-eyebrow">DOCUMENTO · CAIXA SIMIL</span>
              <h2>Pré-visualização do laudo</h2>
            </div>
            <button type="button" className="button button-outline" onClick={() => window.print()}>
              <Printer size={15} /> Imprimir / Salvar PDF
            </button>
          </div>

          <article className="simil-preview-paper">
            <header className="simil-preview-brand">
              <div className="simil-caixa-wordmark">
                <span className="simil-caixa-symbol" aria-hidden="true">✚</span>
                <span>CAIXA</span>
              </div>
              <div className="simil-preview-brand-caption">ECONÔMICA FEDERAL</div>
            </header>

            <div className="simil-preview-document-heading">
              <div className="simil-preview-title-line">
                <strong>LAUDO DE AVALIAÇÃO</strong>
                <span>nº {formatPreviewValue(editor.values.modeloNo)} {formatPreviewValue(editor.values.versao)}</span>
              </div>
              <div className="simil-preview-meta-grid">
                <div><strong>Modelo</strong><span>Simplificado de uso restrito</span></div>
                <div><strong>Grupo</strong><span>Unidade Isolada Construção</span></div>
                <div><strong>Grau de sigilo</strong><span>{formatPreviewValue(editor.values.sigilo)}</span></div>
                <div><strong>Folha</strong><span>Prévia</span></div>
              </div>
            </div>

            {editorSections.map((section) => {
              const fields = section.fields.filter((field) =>
                isFieldVisible(field, editor.values) &&
                editor.values[field.id] !== undefined &&
                editor.values[field.id] !== null &&
                editor.values[field.id] !== ""
              );
              if (!fields.length) return null;
              return (
                <section className="simil-preview-document-section" key={section.id}>
                  <h3>{section.title}</h3>
                  <div className="simil-preview-fields">
                    {fields.map((field) => (
                      <div className="simil-preview-field" key={field.id}>
                        <strong>{field.label}</strong>
                        <span>{formatPreviewValue(editor.values[field.id])}</span>
                      </div>
                    ))}
                  </div>
                </section>
              );
            })}

            {editor.photos.length ? (
              <section className="simil-preview-document-section">
                <h3>Relatório fotográfico</h3>
                <div className="simil-preview-photo-grid">
                  {editor.photos.map((photo, index) => (
                    <figure key={photo.id}>
                      {photo.previewUrl ? <img src={photo.previewUrl} alt={`Fotografia ${index + 1}`} /> : null}
                      <figcaption>{photo.caption || `Fotografia ${index + 1}`}</figcaption>
                    </figure>
                  ))}
                </div>
              </section>
            ) : null}

            <p className="simil-preview-disclaimer">
              Pré-visualização preliminar. A composição paginada e a equivalência visual integral dependem da implementação do renderizador CAIXA original.
            </p>
          </article>
        </section>
      )}

      <SimilDialogHost
        field={activeDialog}
        state={editor}
        dispatch={dispatch}
        onClose={() => setActiveDialog(null)}
      />
    </div>
  );
}

export default SimilEditorPage;
