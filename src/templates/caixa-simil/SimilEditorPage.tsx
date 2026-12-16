import { useEffect, useReducer, useRef, useState } from "react";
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
import { SimilOriginalDocumentPreview, openSimilOriginalPreviewWindow } from "./SimilOriginalDocumentPreview";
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
  const expandedSectionsBeforePreviewRef = useRef<string[]>(editorSections.map((section) => section.id));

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
    expandedSectionsBeforePreviewRef.current = expandedSections;
    setPreviewMode(true);
    setExpandedSections([]);
    window.dispatchEvent(new CustomEvent("hmhub:sidebar-collapse"));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function leavePreview() {
    setPreviewMode(false);
    setExpandedSections(expandedSectionsBeforePreviewRef.current);
    window.dispatchEvent(new CustomEvent("hmhub:sidebar-restore"));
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
              <button type="button" className="button button-outline" onClick={() => openSimilOriginalPreviewWindow(editor.values, editor.photos)}>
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
            <span className="simil-progress-count">
              <span className="simil-progress-count-detail">{filledFieldCount}/{visibleFields.length} · </span>
              <span>{completionPercentage}%</span>
            </span>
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
                onClick={() => {
                  setActiveSection(section.id);
                  setExpandedSections((current) =>
                    current.includes(section.id) ? current : [...current, section.id],
                  );
                }}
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
              <span className="simil-preview-eyebrow">DOCUMENTO ORIGINAL · CAIXA SIMIL</span>
              <h2>Pré-visualização do laudo</h2>
              <p>Documento renderizado pelo HTML original, com os dados atuais do formulário.</p>
            </div>
            <button
              type="button"
              className="button button-outline"
              onClick={() => {
                const frame = document.querySelector<HTMLIFrameElement>(".simil-original-preview-frame");
                frame?.contentWindow?.focus();
                frame?.contentWindow?.print();
              }}
            >
              <Printer size={15} /> Imprimir / Salvar PDF
            </button>
          </div>
          <SimilOriginalDocumentPreview
            className="simil-original-preview-frame"
            values={editor.values}
            photos={editor.photos}
          />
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
