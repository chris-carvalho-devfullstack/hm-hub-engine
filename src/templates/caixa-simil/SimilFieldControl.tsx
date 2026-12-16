import { useState, type ChangeEvent, type ReactNode } from "react";
import {
  ArrowDown,
  ArrowUp,
  FileImage,
  PencilLine,
  Plus,
  Trash2,
} from "lucide-react";
import {
  getSimilMultiSelectState,
  similMultiSelectControls,
  type SimilMultiSelectId,
} from "./multiselects";
import {
  createSimilPhotoAsset,
  getSimilPhotoPageCount,
  normalizeSimilPhotoOrder,
  type SimilPhotoAsset,
} from "./photos";
import { caixaSimilTemplate as templateDefinition } from "./definition";
import type {
  CoordinateFieldDefinition,
  DialogFieldDefinition,
  JsonValue,
  MultiSelectFieldDefinition,
  PhotoGalleryFieldDefinition,
  SelectFieldDefinition,
  SimilFieldDefinition,
  SimilFormState,
  TextFieldDefinition,
  TemplateOptionDomain,
} from "./types";
import type { CoordinateFieldId } from "./coordinates";
import {
  formatAreaValue,
  formatCountValue,
  getAreaControlTotal,
  getAreaControlValues,
  getCountControlTotal,
  getGarageControlValues,
  getPavementControlValues,
  type AreaControlId,
} from "./areas";
import { formatDivisionText, getDivisionState } from "./division";
import { formatEquipmentText, getEquipmentState } from "./equipment";
import { formatMatriculaDate, parseLegacyMatriculaState } from "./matricula";
import { formatSimilCep, formatSimilOsNumber } from "./simil-field-formatters";

export interface SimilFieldControlProps {
  readonly field: SimilFieldDefinition;
  readonly values: SimilFormState;
  readonly photos?: readonly SimilPhotoAsset[];
  readonly validationErrors?: Readonly<Record<string, string>>;
  readonly onValueChange: (fieldId: string, value: JsonValue | undefined) => void;
  readonly onCoordinateChange: (fieldId: CoordinateFieldId, value: string) => void;
  readonly onMultiSelectChange: (
    controlId: SimilMultiSelectId,
    option: string,
    checked: boolean,
  ) => void;
  readonly onOpenDialog: (field: DialogFieldDefinition) => void;
  readonly onPhotosAdded: (photos: readonly SimilPhotoAsset[]) => void;
  readonly onPhotoCaptionChange: (photoId: string, caption: string) => void;
  readonly onPhotoRemove: (photoId: string) => void;
  readonly onPhotoMove: (fromIndex: number, toIndex: number) => void;
}

const inputClassName =
  "mt-1 block w-full rounded-md border border-[#bec9c7] bg-white px-3 py-2 text-sm text-[#0d1c2e] shadow-sm outline-none transition focus:border-[#004541] focus:ring-2 focus:ring-[#004541]/15 disabled:cursor-not-allowed disabled:bg-[#f3f5f5] disabled:text-[#75817d]";

function toText(value: JsonValue | undefined): string {
  if (value === undefined || value === null) return "";
  if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") return String(value);
  if (Array.isArray(value)) return value.map((item) => toText(item)).join(", ");
  return "";
}

/**
 * Constrói resumos legíveis para controles de diálogo a partir do estado real
 * do formulário. Os modais estruturados gravam em vários campos canônicos e/ou
 * chaves auxiliares; não se deve ler apenas values[field.id].
 */
function joinSummary(parts: readonly (string | null | undefined)[]): string {
  return parts.map((part) => part?.trim() ?? "").filter(Boolean).join(" · ");
}

function getDialogSummary(field: DialogFieldDefinition, values: SimilFormState): string {
  switch (field.dialog) {
    case "count": {
      if (field.id === "uic_pavimentos") {
        const current = getPavementControlValues(values);
        const items = [
          ["Subsolos", current.basements],
          ["Térreos", current.groundFloors],
          ["Mezaninos", current.mezzanines],
          ["Sobrelojas", current.upperFloors],
          ["Outros pavimentos", current.otherFloors],
          ["Coberturas", current.roofFloors],
        ] as const;
        const parts = items
          .filter(([, value]) => value.trim() !== "")
          .map(([label, value]) => `${label}: ${formatCountValue(value)}`);
        const total = getCountControlTotal(values, "uic_pavimentos");
        if (total !== null) parts.push(`Total: ${formatCountValue(total)} pavimento(s)`);
        return parts.join(" · ");
      }

      if (field.id === "uic_vagas") {
        const current = getGarageControlValues(values);
        const items = [
          ["Cobertas", current.covered],
          ["Descobertas", current.uncovered],
        ] as const;
        const parts = items
          .filter(([, value]) => value.trim() !== "")
          .map(([label, value]) => `${label}: ${formatCountValue(value)}`);
        const total = getCountControlTotal(values, "uic_vagas");
        if (total !== null) parts.push(`Total: ${formatCountValue(total)} vaga(s)`);
        return parts.join(" · ");
      }

      return toText(values[field.outputFieldId ?? field.id]);
    }

    case "area": {
      const controlId = field.id as AreaControlId;
      const current = getAreaControlValues(values, controlId);
      const items = [
        ["Privativa", current.privative],
        ["Descontínua", current.discontinuous],
        ["Comum", current.common],
      ] as const;
      const parts = items
        .filter(([, value]) => value.trim() !== "")
        .map(([label, value]) => `${label}: ${formatAreaValue(value)} m²`);
      const total = getAreaControlTotal(values, controlId);
      if (total !== null) parts.push(`Total: ${formatAreaValue(total)} m²`);
      return parts.join(" · ");
    }

    case "matricula": {
      const current = parseLegacyMatriculaState(values);
      return joinSummary([
        current.numero ? `Matrícula: ${current.numero}` : null,
        current.oficio ? `Ofício: ${current.oficio}` : null,
        current.uf ? `UF: ${current.uf}` : null,
        current.cartorio ? `Cartório: ${current.cartorio}` : null,
        current.comarca ? `Comarca: ${current.comarca}` : null,
        current.data ? `Data: ${formatMatriculaDate(current.data)}` : null,
        current.cnm ? `CNM: ${current.cnm}` : null,
      ]);
    }

    case "division":
      return formatDivisionText(getDivisionState(values));

    case "equipment":
      return formatEquipmentText(getEquipmentState(values));

    case "groundFloorOccupancy":
    case "requirements":
    case "denialJustification":
      return toText(values[field.outputFieldId ?? field.id]);

    default: {
      const exhaustive: never = field.dialog;
      return exhaustive;
    }
  }
}

function isFieldVisible(field: SimilFieldDefinition, values: SimilFormState): boolean {
  if (field.hidden) return false;
  const condition = field.visibleWhen;
  if (!condition) return true;
  const current = values[condition.fieldId];
  switch (condition.operator) {
    case "equals": return current === condition.value;
    case "notEquals": return current !== condition.value;
    case "includes":
      return Array.isArray(current)
        ? current.includes(condition.value as JsonValue)
        : typeof current === "string" && current.includes(String(condition.value ?? ""));
    case "notEmpty": return current !== undefined && current !== null && String(current).trim() !== "";
    default: return true;
  }
}

function FieldShell({
  field,
  error,
  targetId,
  children,
}: {
  field: SimilFieldDefinition;
  error?: string;
  targetId?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0" style={{ gridColumn: field.layout?.fullWidth ? "1 / -1" : undefined }}>
      {targetId ? (
        <label className="block text-xs font-semibold text-[#34423e]" htmlFor={targetId}>
          {field.label}{field.required ? <span className="ml-1 text-red-600">*</span> : null}
        </label>
      ) : (
        <p className="text-xs font-semibold text-[#34423e]">
          {field.label}{field.required ? <span className="ml-1 text-red-600">*</span> : null}
        </p>
      )}
      {children}
      {field.description ? <p className="mt-1 text-[11px] leading-relaxed text-[#788580]">{field.description}</p> : null}
      {error ? <p className="mt-1 text-xs text-red-700">{error}</p> : null}
    </div>
  );
}

function parsePtBrNumber(value: string): number | null {
  const normalized = value.trim().replace(/\s/g, "").replace(/^R\$/i, "");
  if (!normalized) return null;

  let numeric = normalized;
  if (numeric.includes(",")) {
    numeric = numeric.replace(/\./g, "").replace(",", ".");
  } else if ((numeric.match(/\./g) ?? []).length > 1) {
    numeric = numeric.replace(/\./g, "");
  }

  const parsed = Number(numeric);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function formatStoredCurrency(value: string): string {
  const parsed = parsePtBrNumber(value);
  return parsed === null
    ? value
    : new Intl.NumberFormat("pt-BR", {
        style: "currency",
        currency: "BRL",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }).format(parsed);
}

function formatStoredMeasurement(value: string): string {
  const parsed = parsePtBrNumber(value);
  return parsed === null
    ? value
    : parsed.toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
}

function formatDateBrInput(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return digits.slice(0, 2) + "/" + digits.slice(2);
  return digits.slice(0, 2) + "/" + digits.slice(2, 4) + "/" + digits.slice(4);
}

function isValidDateBr(value: string): boolean {
  const match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!match) return false;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

function TextControl({
  field,
  value,
  error,
  onChange,
}: {
  field: TextFieldDefinition;
  value: string;
  error?: string;
  onChange: (value: string) => void;
}) {
  const [isFocused, setIsFocused] = useState(false);
  const isOsNumber = field.inputMask === "similOs";
  const isCep = field.inputMask === "cep";
  const isDateBr = field.kind === "dateBR";
  const isNativeDate = field.kind === "date";
  const isMoney = field.kind === "moneyBR" || field.id === "condominio";
  const isTerrainMeasure = field.id === "areaTerreno" || field.id === "testada";
  const isNumeric = field.kind === "number";
  const datePickerId = "simil-" + field.id + "-date-picker";

  const displayValue = isFocused
    ? value
    : isMoney
      ? formatStoredCurrency(value)
      : isTerrainMeasure
        ? formatStoredMeasurement(value)
        : value;

  function handleTextChange(next: string) {
    if (isOsNumber) {
      onChange(formatSimilOsNumber(next));
      return;
    }
    if (isCep) {
      onChange(formatSimilCep(next));
      return;
    }
    if (isDateBr) {
      onChange(formatDateBrInput(next));
      return;
    }
    if (isNumeric || isMoney || isTerrainMeasure) {
      onChange(next.replace(/[^\d.,]/g, ""));
      return;
    }
    onChange(next);
  }

  function handleBlur(event: ChangeEvent<HTMLInputElement>) {
    setIsFocused(false);
    const input = event.currentTarget;

    if (isDateBr) {
      const valid = !value || isValidDateBr(value);
      input.setCustomValidity(valid ? "" : "Informe uma data válida no formato dd/mm/aaaa.");
      if (!valid) input.reportValidity();
      return;
    }

    if (isMoney) {
      if (!value.trim()) {
        input.setCustomValidity("");
        onChange("");
        return;
      }
      const parsed = parsePtBrNumber(value);
      if (parsed === null) {
        input.setCustomValidity("Informe um valor monetário válido e não negativo.");
        input.reportValidity();
        return;
      }
      input.setCustomValidity("");
      onChange(parsed.toFixed(2));
      return;
    }

    if (isTerrainMeasure || isNumeric) {
      if (!value.trim()) {
        input.setCustomValidity("");
        onChange("");
        return;
      }
      const parsed = parsePtBrNumber(value);
      if (parsed === null) {
        input.setCustomValidity("Informe um valor numérico não negativo válido.");
        input.reportValidity();
        return;
      }
      input.setCustomValidity("");
      if (isTerrainMeasure) onChange(String(parsed));
    }
  }

  return (
    <FieldShell field={field} error={error} targetId={"simil-" + field.id}>
      {field.kind === "textarea" ? (
        <textarea
          id={"simil-" + field.id}
          className={inputClassName}
          rows={field.rows ?? 3}
          value={value}
          disabled={field.disabled}
          required={field.required}
          minLength={field.minLength}
          maxLength={field.maxLength}
          placeholder={field.placeholder}
          aria-invalid={Boolean(error)}
          onChange={(event: ChangeEvent<HTMLTextAreaElement>) => onChange(event.currentTarget.value)}
        />
      ) : isNativeDate ? (
        <input
          id={"simil-" + field.id}
          className={inputClassName}
          type="date"
          value={value}
          disabled={field.disabled}
          required={field.required}
          aria-invalid={Boolean(error)}
          onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.currentTarget.value)}
        />
      ) : (
        <div className={isDateBr ? "flex items-center gap-2" : undefined}>
          <input
            id={"simil-" + field.id}
            className={inputClassName}
            type="text"
            inputMode={field.inputMode ?? (isOsNumber || isCep || isDateBr ? "numeric" : isNumeric || isMoney || isTerrainMeasure ? "decimal" : undefined)}
            value={displayValue}
            disabled={field.disabled}
            required={field.required}
            minLength={field.minLength}
            maxLength={isOsNumber ? 33 : isCep ? 10 : isDateBr ? 10 : field.maxLength}
            placeholder={field.placeholder ?? (isOsNumber ? "XXXX.XXXX.XXXXXXXXX/2026.XX.XX.XX" : isDateBr ? "dd/mm/aaaa" : isMoney ? "R$ 0,00" : undefined)}
            aria-invalid={Boolean(error)}
            autoComplete="off"
            onFocus={() => setIsFocused(true)}
            onChange={(event: ChangeEvent<HTMLInputElement>) => handleTextChange(event.currentTarget.value)}
            onBlur={handleBlur}
            onPaste={isOsNumber || isCep ? (event) => {
              const pasted = event.clipboardData.getData("text");
              event.preventDefault();
              onChange(isOsNumber ? formatSimilOsNumber(pasted) : formatSimilCep(pasted));
            } : undefined}
          />
          {isDateBr ? (
            <>
              <label htmlFor={datePickerId} className="grid h-10 w-10 shrink-0 cursor-pointer place-items-center rounded-md border border-[#bec9c7] bg-white text-[#52635d]" title="Abrir calendário" aria-label="Selecionar data">
                <span aria-hidden="true">▦</span>
              </label>
              <input
                id={datePickerId}
                className="sr-only"
                type="date"
                value={isValidDateBr(value) ? value.split("/").reverse().join("-") : ""}
                tabIndex={-1}
                aria-label="Selecionar data"
                onChange={(event) => {
                  const iso = event.currentTarget.value;
                  if (!iso) return;
                  const parts = iso.split("-");
                  onChange(parts[2] + "/" + parts[1] + "/" + parts[0]);
                }}
              />
            </>
          ) : null}
        </div>
      )}
    </FieldShell>
  );
}

function SelectControl({
  field,
  value,
  options,
  error,
  onChange,
}: {
  field: SelectFieldDefinition;
  value: string;
  options: readonly string[];
  error?: string;
  onChange: (value: string) => void;
}) {
  return (
    <FieldShell field={field} error={error} targetId={`simil-${field.id}`}>
      <select
        id={`simil-${field.id}`}
        className={inputClassName}
        value={value}
        disabled={field.disabled}
        required={field.required}
        aria-invalid={Boolean(error)}
        onChange={(event: ChangeEvent<HTMLSelectElement>) => onChange(event.currentTarget.value)}
      >
        <option value="">Selecione...</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </FieldShell>
  );
}

function MultiSelectControl({
  field,
  values,
  onToggle,
}: {
  field: MultiSelectFieldDefinition;
  values: SimilFormState;
  onToggle: SimilFieldControlProps["onMultiSelectChange"];
}) {
  if (!(field.id in similMultiSelectControls)) {
    return (
      <FieldShell field={field}>
        <p className="mt-1 rounded-md border border-dashed border-[#bec9c7] bg-[#f8faf9] px-3 py-2 text-xs text-[#788580]">
          Seletor ainda não associado ao catálogo: {field.domainKey}.
        </p>
      </FieldShell>
    );
  }
  const controlId = field.id as SimilMultiSelectId;
  const selection = getSimilMultiSelectState(values, controlId);
  const control = similMultiSelectControls[controlId];

  return (
    <FieldShell field={field}>
      <div className="mt-2 grid grid-cols-1 gap-2 rounded-md border border-[#e0e8e5] bg-[#fbfcfc] p-3 sm:grid-cols-2">
        {control.options.map((option) => (
          <label key={option} className="flex items-start gap-2 text-xs font-normal text-[#46544f]">
            <input
              type="checkbox"
              className="mt-0.5 accent-[#004541]"
              checked={selection.selected.includes(option)}
              disabled={field.disabled}
              onChange={(event: ChangeEvent<HTMLInputElement>) => onToggle(controlId, option, event.currentTarget.checked)}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
      <p className="mt-1 text-[11px] text-[#788580]">
        {selection.selected.length} de {control.options.length} opções selecionadas.
      </p>
    </FieldShell>
  );
}

function CoordinateControl({
  field,
  value,
  onChange,
}: {
  field: CoordinateFieldDefinition;
  value: string;
  onChange: (value: string) => void;
}) {
  const options = field.axis === "latitude" ? ["Sul", "Norte"] : ["Oeste", "Leste"];
  const isHemisphere = field.component === "hemisphere";
  return (
    <FieldShell field={field} targetId={`simil-${field.id}`}>
      {isHemisphere ? (
        <select
          id={`simil-${field.id}`}
          className={inputClassName}
          value={value || options[0]}
          disabled={field.disabled}
          onChange={(event: ChangeEvent<HTMLSelectElement>) => onChange(event.currentTarget.value)}
        >
          {options.map((option) => <option key={option} value={option}>{option}</option>)}
        </select>
      ) : (
        <div className="relative">
          <input
            id={`simil-${field.id}`}
            className={inputClassName}
            type="text"
            inputMode="decimal"
            value={value}
            disabled={field.disabled}
            onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.currentTarget.value.replace(/[^\d.,-]/g, ""))}
          />
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#788580]">
            {field.component === "degrees" ? "°" : field.component === "minutes" ? "′" : "″"}
          </span>
        </div>
      )}
    </FieldShell>
  );
}

function PhotoGalleryControl({
  field,
  photos,
  onPhotosAdded,
  onCaptionChange,
  onRemove,
  onMove,
}: {
  field: PhotoGalleryFieldDefinition;
  photos: readonly SimilPhotoAsset[];
  onPhotosAdded: SimilFieldControlProps["onPhotosAdded"];
  onCaptionChange: SimilFieldControlProps["onPhotoCaptionChange"];
  onRemove: SimilFieldControlProps["onPhotoRemove"];
  onMove: SimilFieldControlProps["onPhotoMove"];
}) {
  const [uploadError, setUploadError] = useState("");
  const ordered = normalizeSimilPhotoOrder(photos);

  function handleFiles(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (files.length === 0) return;
    try {
      const additions = files.map((file, index) => createSimilPhotoAsset({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
        position: ordered.length + index,
      }));
      onPhotosAdded(additions);
      setUploadError("");
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "Não foi possível incluir as fotografias.");
    }
  }

  return (
    <FieldShell field={field} error={uploadError} targetId={`simil-${field.id}-upload`}>
      <div className="mt-2 flex flex-wrap items-center justify-between gap-3 rounded-md border border-dashed border-[#b8cbc5] bg-[#f7faf9] p-3">
        <div className="flex items-center gap-2 text-xs text-[#56645f]">
          <FileImage size={18} className="text-[#004541]" />
          <span>{ordered.length} fotografia(s) · {getSimilPhotoPageCount(ordered)} página(s), até {field.maximumPerPage} por página</span>
        </div>
        <label className="button button-primary cursor-pointer">
          <Plus size={15} /> Adicionar fotografias
          <input className="sr-only" id={`simil-${field.id}-upload`} type="file" accept={field.acceptedMimeTypes.join(",")} multiple onChange={handleFiles} />
        </label>
      </div>
      {ordered.length > 0 ? (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {ordered.map((photo, index) => (
            <article key={photo.id} className="overflow-hidden rounded-md border border-[#e0e8e5] bg-white">
              <div className="aspect-[4/3] bg-[#f0f3f2]">
                {photo.previewUrl ? <img src={photo.previewUrl} alt={photo.caption || `Fotografia ${index + 1}`} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-xs text-[#788580]">Prévia indisponível</div>}
              </div>
              <div className="p-2.5">
                <div className="mb-2 flex items-center justify-between text-[10px] font-semibold text-[#65736f]">
                  <span>FOTO {String(index + 1).padStart(2, "0")}</span>
                  <span>{Math.floor(index / field.maximumPerPage) + 1}ª página</span>
                </div>
                <label className="sr-only" htmlFor={`simil-photo-${photo.id}`}>Legenda da fotografia {index + 1}</label>
                <input id={`simil-photo-${photo.id}`} className="w-full rounded border border-[#dce5e2] px-2 py-1.5 text-xs outline-none focus:border-[#004541]" value={photo.caption} onChange={(event: ChangeEvent<HTMLInputElement>) => onCaptionChange(photo.id, event.currentTarget.value)} placeholder="Legenda da fotografia" />
                <div className="mt-2 flex items-center justify-end gap-1">
                  <button type="button" className="table-action" aria-label="Mover fotografia para cima" disabled={index === 0} onClick={() => onMove(index, index - 1)}><ArrowUp size={14} /></button>
                  <button type="button" className="table-action" aria-label="Mover fotografia para baixo" disabled={index === ordered.length - 1} onClick={() => onMove(index, index + 1)}><ArrowDown size={14} /></button>
                  <button type="button" className="table-action" aria-label="Excluir fotografia" onClick={() => { if (photo.file && photo.previewUrl) URL.revokeObjectURL(photo.previewUrl); onRemove(photo.id); }}><Trash2 size={14} /></button>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="mt-3 rounded-md border border-[#e5ebe9] bg-white px-3 py-5 text-center text-xs text-[#788580]">Nenhuma fotografia adicionada.</p>
      )}
    </FieldShell>
  );
}

export function SimilFieldControl(props: SimilFieldControlProps) {
  const { field, values } = props;
  if (!isFieldVisible(field, values)) return null;
  const currentValue = values[field.id] ?? field.defaultValue;
  const error = props.validationErrors?.[field.id];

  switch (field.kind) {
    case "text":
    case "textarea":
    case "number":
    case "date":
    case "dateBR":
    case "moneyBR":
      return <TextControl field={field} value={toText(currentValue)} error={error} onChange={(value) => props.onValueChange(field.id, value)} />;
    case "select": {
      const options = templateDomains[field.domainKey]?.options ?? [];
      return <SelectControl field={field} value={toText(currentValue)} options={options} error={error} onChange={(value) => props.onValueChange(field.id, value)} />;
    }
    case "multiSelect":
      return <MultiSelectControl field={field} values={values} onToggle={props.onMultiSelectChange} />;
    case "computed":
      return (
        <FieldShell field={field} error={error} targetId={`simil-${field.id}`}>
          <output id={`simil-${field.id}`} className="mt-1 block min-h-10 rounded-md border border-[#dfe7e4] bg-[#f2f6f5] px-3 py-2 text-sm font-semibold tabular-nums text-[#004541]">
            {toText(currentValue) || "—"}{toText(currentValue) && field.unit ? ` ${field.unit}` : ""}
          </output>
        </FieldShell>
      );
    case "coordinate":
      return <CoordinateControl field={field} value={toText(currentValue)} onChange={(value) => props.onCoordinateChange(field.id as CoordinateFieldId, value)} />;
    case "dialog": {
      const summary = getDialogSummary(field, values);
      return (
        <FieldShell field={field} error={error}>
          <div className="mt-1 flex min-h-10 items-center gap-2 rounded-md border border-[#dfe7e4] bg-white p-2">
            <span className="min-w-0 flex-1 truncate text-xs text-[#65736f]">{summary || "Nenhuma informação preenchida"}</span>
            <button type="button" className="button button-outline shrink-0" onClick={() => props.onOpenDialog(field)}><PencilLine size={14} /> Abrir</button>
          </div>
        </FieldShell>
      );
    }
    case "photoGallery":
      return <PhotoGalleryControl field={field} photos={props.photos ?? []} onPhotosAdded={props.onPhotosAdded} onCaptionChange={props.onPhotoCaptionChange} onRemove={props.onPhotoRemove} onMove={props.onPhotoMove} />;
    default: {
      const exhaustive: never = field;
      return exhaustive;
    }
  }
}

const templateDomains: Readonly<Record<string, TemplateOptionDomain>> = templateDefinition.domains;
