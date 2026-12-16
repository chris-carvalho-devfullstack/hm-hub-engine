import { useReducer, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  ClipboardList,
  FileText,
  Info,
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

  const visibleFields = editorSections.flatMap((section) => section.fields).filter((field) => isFieldVisible(field, editor.values));
  const filledFieldCount = visibleFields.filter((field) => isFilled(editor.values[field.id])).length;
  const completionPercentage = visibleFields.length > 0
    ? Math.round((filledFieldCount / visibleFields.length) * 100)
    : 0;

  function changeField(fieldId: string, value: JsonValue | undefined) {
    dispatch({ type: "field/changed", fieldId, value });
  }

  return (
    <div className="page-stack">
      <section className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link to="/templates" className="mb-3 inline-flex items-center gap-2 text-xs font-semibold text-[#52706a] hover:text-[#004541]">
            <ArrowLeft size={15} /> Voltar aos templates
          </Link>
          <div className="eyebrow">NOVO DOCUMENTO · TEMPLATE CAIXA</div>
          <h1 className="font-[Wix_Madefor_Display] text-2xl font-bold tracking-tight text-[#0d1c2e]">
            SIMIL — Unidade Isolada Construção
          </h1>
          <p className="mt-1 max-w-3xl text-xs leading-relaxed text-[#6f7d78]">
            Preencha os dados da avaliação. Os campos calculados e os textos consolidados são atualizados pelo motor do template.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md border border-[#e2e9e6] bg-white px-3 py-2 text-[10px] font-medium text-[#687772]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#d39a3f]" />
            Rascunho nesta sessão
          </span>
          <Link to="/laudos" className="button button-outline">Sair do editor</Link>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 rounded-lg border border-[#dce8e3] bg-white p-4 shadow-sm md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
        <div>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#34443e]">
              <ClipboardList size={16} className="text-[#004541]" />
              Preenchimento do formulário
            </div>
            <span className="font-mono text-[11px] font-semibold tabular-nums text-[#004541]">
              {filledFieldCount}/{visibleFields.length} · {completionPercentage}%
            </span>
          </div>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#edf2f0]">
            <div className="h-full rounded-full bg-[#0f5e59] transition-[width]" style={{ width: `${completionPercentage}%` }} />
          </div>
          <p className="mt-2 text-[10px] text-[#7b8983]">
            Indicador informativo de campos com conteúdo; não representa validação técnica nem conclusão do laudo.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-md bg-[#f6f8f7] px-3 py-2 text-[10px] text-[#65736d]">
          <Info size={15} className="shrink-0 text-[#54766d]" />
          <span>{editor.revision} alteração(ões) nesta sessão. Salvamento automático ainda não conectado.</span>
        </div>
      </section>

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[220px_minmax(0,1fr)]">
        <aside className="rounded-lg border border-[#e1e8e5] bg-white p-3 shadow-sm xl:sticky xl:top-20">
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
              <header className="border-b border-[#e9efec] bg-[#fbfcfc] px-4 py-3.5 sm:px-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div>
                    <div className="text-[9px] font-bold tracking-[.12em] text-[#0f5e59]">
                      SEÇÃO {String(section.order).padStart(2, "0")}
                    </div>
                    <h2 className="mt-1 text-base font-semibold text-[#172b25]">{section.title}</h2>
                  </div>
                  <span className="text-[9px] text-[#89958f]">{section.fields.filter((field) => isFieldVisible(field, editor.values)).length} campos</span>
                </div>
                {section.description ? <p className="mt-1 text-[11px] text-[#75817c]">{section.description}</p> : null}
              </header>

              <div className="space-y-5 p-4 sm:p-5">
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
            </section>
          ))}

          <footer className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#e0e8e5] bg-white px-4 py-3 text-[10px] text-[#7b8983]">
            <span>CAIXA SIMIL · Unidade Isolada Construção · formulário em edição local</span>
            <span className="font-mono tabular-nums">REV {String(editor.revision).padStart(4, "0")}</span>
          </footer>
        </form>
      </div>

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
