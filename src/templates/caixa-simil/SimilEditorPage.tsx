import { useEffect, useReducer, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  ClipboardList,
  Eye,
  EyeOff,
  FileText,
  Info,
  Maximize2,
  Minimize2,
  Printer,
  Trash2,
} from "lucide-react";
import { Link } from "react-router";
import "./SimilReportOnlyMode.css";
import {
  similEditorReducer,
  createSimilEditorState,
  type SimilEditorAction,
} from "./editor-state";
import { SimilFieldControl } from "./SimilFieldControl";
import { SimilDialogHost } from "./SimilDialogHost";
import { SimilDocumentPreview } from "./SimilDocumentPreview";
import { openSimilDocumentPreviewWindow } from "./simil-document-preview-renderer";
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

type SimilEditorPageAction =
  | SimilEditorAction
  | { readonly type: "form/reset" };

/** Mantém o reducer de domínio e acrescenta somente a ação de reset do editor. */
function similEditorPageReducer(
  state: ReturnType<typeof createSimilEditorState>,
  action: SimilEditorPageAction,
) {
  if (action.type === "form/reset") {
    return {
      ...createSimilEditorState(),
      revision: state.revision + 1,
    };
  }

  return similEditorReducer(state, action);
}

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

function fieldWidthClass(
  field: SimilFieldDefinition,
  previewMode: boolean,
): string {
  // Com a prévia aberta, o formulário usa exatamente duas colunas.
  // Os componentes dos campos não são modificados; apenas o contêiner muda.
  if (previewMode) {
    return field.layout?.fullWidth ? "col-span-2" : "col-span-1";
  }

  // Sem pré-visualização, mantém integralmente o layout original do editor.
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
    similEditorPageReducer,
    undefined,
    () => createSimilEditorState(),
  );
  const [activeDialog, setActiveDialog] = useState<DialogFieldDefinition | null>(null);
  const [activeSection, setActiveSection] = useState<string>(editorSections[0]?.id ?? "");
  const [expandedSections, setExpandedSections] = useState<string[]>(editorSections.map((section) => section.id));
  const [previewMode, setPreviewMode] = useState(false);
  const [reportOnlyMode, setReportOnlyMode] = useState(false);
  const [fullscreenMode, setFullscreenMode] = useState(false);
  const [clearConfirmOpen, setClearConfirmOpen] = useState(false);
  const [progressPinned, setProgressPinned] = useState(false);
  const progressSectionRef = useRef<HTMLElement | null>(null);
  const compactActions = progressPinned || fullscreenMode;

  useEffect(() => {
    // A barra compacta ativa exatamente quando sua posição natural
    // alcança o limite inferior da barra superior fixa (64px + 12px).
    const updatePinnedState = () => {
      const top = progressSectionRef.current?.getBoundingClientRect().top;
      const shouldPin = typeof top === "number" && window.scrollY > 0 && top <= 76;
      setProgressPinned((current) => current === shouldPin ? current : shouldPin);
    };

    updatePinnedState();
    window.addEventListener("scroll", updatePinnedState, { passive: true });
    window.addEventListener("resize", updatePinnedState);

    return () => {
      window.removeEventListener("scroll", updatePinnedState);
      window.removeEventListener("resize", updatePinnedState);
    };
  }, []);

  // Mantém o item ativo da navegação sincronizado com a seção que está
  // efetivamente visível. Observa a rolagem da página, do editor em tela cheia
  // e do formulário quando ele possui rolagem independente no modo de prévia.
  useEffect(() => {
    const editorElement =
      document.querySelector<HTMLElement>(".simil-editor");

    const formElement =
      editorElement?.querySelector<HTMLElement>(".simil-editor-form");

    const sectionElements = editorSections
      .map((section) =>
        document.getElementById(`simil-section-${section.id}`),
      )
      .filter((element): element is HTMLElement => element instanceof HTMLElement);

    let animationFrame = 0;

    function updateActiveSection() {
      const progressElement = progressSectionRef.current;
      const progressBottom =
        progressElement?.getBoundingClientRect().bottom ?? 0;

      const topbarBottom =
        document
          .querySelector<HTMLElement>(".topbar")
          ?.getBoundingClientRect().bottom ?? 0;

      // A linha de ativação fica logo abaixo do elemento fixo mais baixo.
      // No modo de tela cheia não há topbar; nesse caso, usa a barra de progresso.
      const activationLine = Math.max(progressBottom, topbarBottom) + 18;

      let currentSection = editorSections[0]?.id ?? "";

      for (const element of sectionElements) {
        const rect = element.getBoundingClientRect();

        if (rect.top <= activationLine) {
          currentSection = element.id.replace("simil-section-", "");
        } else {
          break;
        }
      }

      setActiveSection((previous) =>
        previous === currentSection ? previous : currentSection,
      );
    }

    function scheduleUpdate() {
      if (animationFrame !== 0) return;

      animationFrame = window.requestAnimationFrame(() => {
        animationFrame = 0;
        updateActiveSection();
      });
    }

    // A rolagem da página normal.
    window.addEventListener("scroll", scheduleUpdate, { passive: true });

    // A rolagem do contêiner do editor em tela cheia.
    editorElement?.addEventListener("scroll", scheduleUpdate, {
      passive: true,
    });

    // A rolagem própria do formulário quando a pré-visualização está aberta.
    formElement?.addEventListener("scroll", scheduleUpdate, {
      passive: true,
    });

    window.addEventListener("resize", scheduleUpdate);

    // Recalcula quando seções são expandidas/recolhidas ou mudam de altura.
    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(scheduleUpdate)
        : null;

    if (formElement) resizeObserver?.observe(formElement);
    sectionElements.forEach((element) => resizeObserver?.observe(element));

    scheduleUpdate();

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      editorElement?.removeEventListener("scroll", scheduleUpdate);
      formElement?.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);

      resizeObserver?.disconnect();

      if (animationFrame !== 0) {
        window.cancelAnimationFrame(animationFrame);
      }
    };
  }, [previewMode, fullscreenMode]);

  // A pré-visualização recolhe apenas a sidebar principal do HMHub.
  // O AppShell guarda e restaura o estado anterior do menu lateral.
  useEffect(() => {
    if (!previewMode) return;

    window.dispatchEvent(new CustomEvent("hmhub:sidebar-collapse"));

    return () => {
      window.dispatchEvent(new CustomEvent("hmhub:sidebar-restore"));
    };
  }, [previewMode]);

  // Sincroniza o modo visual com a API nativa de tela cheia. Se o navegador
  // não permitir requestFullscreen, o modo de tela cheia do editor continua
  // funcionando por CSS.
  useEffect(() => {
    function handleFullscreenChange() {
      if (!document.fullscreenElement) setFullscreenMode(false);
    }

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  // Escape fecha primeiro a confirmação; depois sai do modo somente laudo
  // ou, se aplicável, do modo de tela cheia. Modais especializados mantêm
  // prioridade sobre o teclado.
  useEffect(() => {
    if (!fullscreenMode && !reportOnlyMode) return;

    function handleEditorEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;

      if (clearConfirmOpen) {
        setClearConfirmOpen(false);
        return;
      }

      if (activeDialog) return;

      if (reportOnlyMode) {
        setReportOnlyMode(false);
        return;
      }

      if (!fullscreenMode) return;

      setFullscreenMode(false);
      if (document.fullscreenElement) {
        void document.exitFullscreen().catch(() => undefined);
      }
    }

    document.addEventListener("keydown", handleEditorEscape);
    return () => {
      document.removeEventListener("keydown", handleEditorEscape);
    };
  }, [fullscreenMode, reportOnlyMode, clearConfirmOpen, activeDialog]);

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

  function enterReportOnlyMode() {
    // O modo solicitado mantém o cabeçalho e o menu do HMHub visíveis.
    // Caso a tela cheia esteja ativa, restaura primeiro a moldura do aplicativo.
    if (fullscreenMode) exitFullscreenMode();
    setPreviewMode(true);
    setReportOnlyMode(true);
  }

  function enterFullscreenMode() {
    setFullscreenMode(true);

    // A API nativa remove a moldura do navegador quando disponível.
    // O layout CSS permanece como fallback para navegadores/permissões restritivas.
    if (document.fullscreenEnabled && !document.fullscreenElement) {
      void document.documentElement.requestFullscreen().catch(() => undefined);
    }
  }

  function exitFullscreenMode() {
    setFullscreenMode(false);
    if (fullscreenMode && document.fullscreenElement) {
      void document.exitFullscreen().catch(() => undefined);
    }
  }

  function clearFormAfterConfirmation() {
    // Libera apenas URLs temporárias criadas para as fotografias locais.
    for (const photo of editor.photos) {
      if (photo.previewUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(photo.previewUrl);
      }
    }

    dispatch({ type: "form/reset" });
    setActiveDialog(null);
    setActiveSection(editorSections[0]?.id ?? "");
    setExpandedSections(editorSections.map((section) => section.id));
    setClearConfirmOpen(false);
  }

  // O mesmo conjunto de ações muda de posição conforme a barra de progresso
  // entra no modo compacto ou o editor entra em tela cheia.
  function renderEditorActions(compact = false) {
    return (
      <div className={`simil-editor-actions flex flex-wrap items-center gap-2${compact ? " is-compact" : ""}`}>
        <span className="simil-draft-status inline-flex items-center gap-1.5 rounded-md border border-[#e2e9e6] bg-white px-3 py-2 text-[10px] font-medium text-[#687772]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#d39a3f]" />
          Rascunho nesta sessão
        </span>

        <button
          type="button"
          className="button button-secondary"
          onClick={() => setPreviewMode((current) => !current)}
          aria-pressed={previewMode}
        >
          {previewMode ? <EyeOff size={16} /> : <Eye size={16} />}
          {previewMode ? "Ocultar pré-visualização" : "Exibir pré-visualização"}
        </button>

        {previewMode && !reportOnlyMode && (
          <button
            type="button"
            className="button button-outline"
            onClick={enterReportOnlyMode}
            title="Oculta o formulário e a navegação interna para exibir somente o laudo, mantendo o menu e a barra superior do HMHub."
            aria-label="Exibir somente o laudo"
          >
            <FileText size={15} />
            Somente laudo
          </button>
        )}

        {previewMode && (
          <button
            type="button"
            className="button button-outline"
            onClick={() => openSimilDocumentPreviewWindow(editor.values, editor.photos)}
            title="Abre uma cópia do laudo para impressão ou salvamento em PDF."
          >
            <Printer size={15} />
            Imprimir / Salvar PDF
          </button>
        )}

        <button
          type="button"
          className="button button-outline"
          onClick={() => setClearConfirmOpen(true)}
          title="Apaga os dados e as fotografias depois de uma confirmação."
          aria-label="Limpar formulário"
        >
          <Trash2 size={15} />
          Limpar formulário
        </button>

        <button
          type="button"
          className="button button-outline simil-fullscreen-toggle"
          onClick={fullscreenMode ? exitFullscreenMode : enterFullscreenMode}
          title={
            fullscreenMode
              ? "Sair do modo de tela cheia e restaurar a interface do HMHub."
              : "Expandir o editor para ocupar a tela inteira, ocultando o menu lateral, a barra superior e o cabeçalho do editor. Pressione Esc para sair."
          }
          aria-label={fullscreenMode ? "Sair da tela cheia" : "Abrir editor em tela cheia"}
          aria-pressed={fullscreenMode}
        >
          {fullscreenMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
          {fullscreenMode ? "Sair da tela cheia" : "Tela cheia"}
        </button>

        <Link
          to="/laudos"
          className="button button-outline"
          onClick={exitFullscreenMode}
        >
          Sair do editor
        </Link>
      </div>
    );
  }

  return (
    <div
      className={`page-stack simil-editor${previewMode ? " is-preview-mode" : ""}${reportOnlyMode ? " is-report-only" : ""}${compactActions ? " is-progress-pinned" : ""}${fullscreenMode ? " is-fullscreen" : ""}`}
    >
      <section className="simil-editor-heading flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link
            to="/templates"
            className="mb-3 inline-flex items-center gap-2 text-xs font-semibold text-[#52706a] hover:text-[#004541]"
          >
            <ArrowLeft size={15} /> Voltar aos templates
          </Link>

          <div className="eyebrow">NOVO DOCUMENTO · TEMPLATE CAIXA</div>

          <h1 className="font-[Wix_Madefor_Display] text-2xl font-bold tracking-tight text-[#0d1c2e]">
            SIMIL — Unidade Isolada Construção
          </h1>

          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#6f7d78]">
            {previewMode
              ? "Edite os dados do formulário e acompanhe o documento CAIXA atualizado em tempo real."
              : "Preencha os dados da avaliação. Os campos calculados e os textos consolidados são atualizados pelo motor do template."}
          </p>
        </div>

        {!compactActions && renderEditorActions()}
      </section>

      <section
        ref={progressSectionRef}
        className={`simil-progress${compactActions ? " is-pinned" : ""}`}
      >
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
        {compactActions ? (
          renderEditorActions(true)
        ) : (
          <div className="simil-progress-hint">
            <Info size={14} />
            <span>{editor.revision} alteração(ões) nesta sessão · Salvamento automático ainda não conectado.</span>
          </div>
        )}
      </section>

      <div
        className={`simil-editor-workspace${
          previewMode ? " has-live-preview" : ""
        }`}
      >
        <aside className={`simil-section-sidebar rounded-lg border border-[#e1e8e5] bg-white p-3 shadow-sm xl:sticky xl:top-20${
            previewMode ? " is-compact" : ""
          }`}>
          <div className="simil-section-sidebar-heading mb-2 px-2 py-1 text-[9px] font-bold tracking-[.12em] text-[#84918c]">
            SEÇÕES DO LAUDO
          </div>
          <nav className="simil-section-nav grid grid-cols-2 gap-1 sm:grid-cols-3 xl:grid-cols-1" aria-label="Seções do formulário">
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
                aria-label={section.title}
                aria-current={
                  activeSection === section.id ? "location" : undefined
                }
                data-tooltip={previewMode ? section.title : undefined}
                className={`simil-section-nav-link flex min-w-0 items-center gap-2 rounded-md px-2.5 py-2 text-left text-[11px] transition-colors ${
                  activeSection === section.id
                    ? "bg-[#e8f1ee] font-semibold text-[#004541]"
                    : "text-[#687772] hover:bg-[#f4f7f6] hover:text-[#34443e]"
                }`}
              >
                <span className="simil-section-nav-number grid h-5 w-5 shrink-0 place-items-center rounded border border-current/15 text-[9px] tabular-nums opacity-75">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="simil-section-nav-label min-w-0 flex-1 leading-snug">{section.title}</span>
                <ChevronRight size={13} className="simil-section-nav-chevron hidden shrink-0 opacity-60 xl:block" />
              </a>
            ))}
          </nav>
          <div className="simil-section-sidebar-footer mt-4 border-t border-[#edf1ef] pt-3">
            <div className="flex items-center gap-2 text-[10px] font-semibold text-[#65736f]">
              <FileText size={14} />
              Template versionado
            </div>
            <p className="mt-1 text-[9px] leading-relaxed text-[#8a9691]">Identidade documental CAIXA preservada e separada da interface HMHub.</p>
          </div>
        </aside>

        <form className="simil-editor-form min-w-0 space-y-5" onSubmit={(event) => event.preventDefault()}>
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
                      <div
                        className={`grid gap-x-4 gap-y-4 ${
                          previewMode
                            ? "grid-cols-2"
                            : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-6"
                        }`}
                      >
                        {groupFieldsVisible.map((field) => (
                          <div key={field.id} className={fieldWidthClass(field, previewMode)}>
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

        {previewMode && (
          <section
            className="simil-live-preview"
            aria-label="Pré-visualização do laudo"
          >
            <div className={`simil-preview-toolbar${reportOnlyMode ? " is-report-only-toolbar" : ""}`}>
              <div>
                <span className="simil-preview-eyebrow">
                  {reportOnlyMode
                    ? "MODO SOMENTE LAUDO · CAIXA SIMIL"
                    : "DOCUMENTO CAIXA SIMIL · TEMPO REAL"}
                </span>
                <h2>{reportOnlyMode ? "Laudo de avaliação" : "Pré-visualização do laudo"}</h2>
                {!reportOnlyMode && (
                  <p>
                    As alterações realizadas no formulário são refletidas
                    automaticamente neste documento.
                  </p>
                )}
              </div>

              {reportOnlyMode && (
                <button
                  type="button"
                  className="button button-secondary simil-report-only-exit"
                  onClick={() => setReportOnlyMode(false)}
                  title="Retorna ao formulário e mantém a pré-visualização aberta."
                >
                  <ArrowLeft size={15} />
                  Voltar ao editor
                </button>
              )}
            </div>

            <SimilDocumentPreview
              values={editor.values}
              photos={editor.photos}
            />
          </section>
        )}
      </div>

      <SimilDialogHost
        field={activeDialog}
        state={editor}
        dispatch={dispatch}
        onClose={() => setActiveDialog(null)}
      />

      {clearConfirmOpen && (
        <div
          className="simil-confirm-backdrop"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setClearConfirmOpen(false);
            }
          }}
        >
          <section
            className="simil-confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="simil-clear-title"
            aria-describedby="simil-clear-description"
          >
            <div className="simil-confirm-icon">
              <Trash2 size={20} />
            </div>
            <h2 id="simil-clear-title">Limpar todo o formulário?</h2>
            <p id="simil-clear-description">
              Esta ação remove os dados preenchidos, as seleções dos campos especiais
              e todas as fotografias adicionadas a este laudo. Essa operação não pode
              ser desfeita.
            </p>
            <div className="simil-confirm-actions">
              <button
                type="button"
                className="button button-outline"
                onClick={() => setClearConfirmOpen(false)}
                autoFocus
              >
                Cancelar
              </button>
              <button
                type="button"
                className="button simil-confirm-danger"
                onClick={clearFormAfterConfirmation}
              >
                <Trash2 size={15} />
                Confirmar limpeza
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}

export default SimilEditorPage;
