/**
 * HMHub Engenharia
 * CAIXA SIMIL - Unidade Isolada Construção
 *
 * Estado e regras de apresentação dos dados da matrícula do imóvel.
 * A ordem e o texto de saída reproduzem o comportamento do HTML de referência.
 */

import type { MatriculaState } from "./types";

export type MatriculaFieldId = keyof MatriculaState;

export type MatriculaValidationErrors = Partial<
  Record<MatriculaFieldId, string>
>;

const matriculaFieldIds: readonly MatriculaFieldId[] = [
  "numero",
  "cartorio",
  "oficio",
  "comarca",
  "uf",
  "data",
  "cnm",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function cleanString(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const cleaned = value.trim();
  return cleaned.length > 0 ? cleaned : undefined;
}

/** Estado vazio para a abertura de um novo formulário de matrícula. */
export function createEmptyMatriculaState(): MatriculaState {
  return {};
}

/**
 * Normaliza os dados estruturados da matrícula.
 * Valores ausentes ou não textuais são descartados; nenhum número é inferido.
 */
export function normalizeMatriculaState(value: unknown): MatriculaState {
  if (!isRecord(value)) return createEmptyMatriculaState();

  const normalized: Partial<Record<MatriculaFieldId, string>> = {};

  for (const fieldId of matriculaFieldIds) {
    const cleaned = cleanString(value[fieldId]);
    if (cleaned !== undefined) normalized[fieldId] = cleaned;
  }

  if (normalized.uf) normalized.uf = normalized.uf.toUpperCase();

  return normalized;
}

/**
 * Atualiza um campo sem alterar o objeto anterior.
 * UF é armazenada em maiúsculas, conforme a apresentação do controle original.
 */
export function updateMatriculaField<K extends MatriculaFieldId>(
  current: MatriculaState,
  fieldId: K,
  value: string,
): MatriculaState {
  const normalized = normalizeMatriculaState(current);
  const cleaned = value.trim();

  return {
    ...normalized,
    [fieldId]: fieldId === "uf" ? cleaned.toUpperCase() : cleaned,
  };
}

/** Converte a data ISO do input date para DD/MM/AAAA, sem alterar datas inválidas. */
export function formatMatriculaDate(value: unknown): string {
  const date = cleanString(value);
  if (!date) return "";

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) return date;

  const [, year, month, day] = match;
  return `${day}/${month}/${year}`;
}

/**
 * Gera a descrição textual da matrícula na mesma ordem e com os mesmos rótulos
 * usados no HTML original: número, ofício, UF, cartório, comarca, data e CNM.
 */
export function buildMatriculaText(value: MatriculaState | unknown): string {
  const state = normalizeMatriculaState(value);
  const parts: string[] = [];

  if (state.numero) parts.push(`Matrícula da unidade ${state.numero}`);
  if (state.oficio) parts.push(state.oficio);
  if (state.uf) parts.push(state.uf);
  if (state.cartorio) parts.push(state.cartorio);
  if (state.comarca) parts.push(state.comarca);

  const formattedDate = formatMatriculaDate(state.data);
  if (formattedDate) parts.push(formattedDate);

  if (state.cnm) {
    parts.push(`Código Nacional de Matrícula (CNM) ${state.cnm}`);
  }

  return parts.length > 0 ? `${parts.join(" / ")} /.` : "";
}

/**
 * Combina a matrícula e o texto livre de documentos para a área documental
 * do laudo, mantendo a quebra de linha utilizada no HTML de referência.
 */
export function buildCombinedDocumentsText(
  matricula: MatriculaState | unknown,
  documents: unknown,
): string {
  const matriculaText = buildMatriculaText(matricula);
  const documentsText = cleanString(documents) ?? "";

  return [matriculaText, documentsText].filter(Boolean).join("\n");
}

/**
 * A única obrigatoriedade definida no formulário original é o número
 * da matrícula da unidade.
 */
export function validateMatricula(
  value: MatriculaState | unknown,
): MatriculaValidationErrors {
  const state = normalizeMatriculaState(value);
  return state.numero ? {} : { numero: "Informe o número da matrícula da unidade." };
}

/** Indica se existe algum dado cadastrado na matrícula. */
export function hasMatriculaData(value: MatriculaState | unknown): boolean {
  const state = normalizeMatriculaState(value);
  return matriculaFieldIds.some((fieldId) => Boolean(state[fieldId]));
}

/**
 * Recupera matrícula de snapshots novos (_matricula) e de JSONs antigos,
 * que armazenavam os campos individualmente no estado principal.
 */
export function parseLegacyMatriculaState(value: unknown): MatriculaState {
  if (!isRecord(value)) return createEmptyMatriculaState();

  const structured = normalizeMatriculaState(value._matricula);
  if (hasMatriculaData(structured)) return structured;

  return normalizeMatriculaState({
    numero: value.matNumero,
    cartorio: value.matCartorio,
    oficio: value.matOficio,
    comarca: value.matComarca,
    uf: value.matUF,
    data: value.matData,
    cnm: value.matCNM,
  });
}

/**
 * Mapeia o estado estruturado para os identificadores empregados nos JSONs
 * legados, permitindo exportação/interoperabilidade durante a migração.
 */
export function toLegacyMatriculaFields(
  value: MatriculaState | unknown,
): Record<string, string> {
  const state = normalizeMatriculaState(value);

  return {
    matNumero: state.numero ?? "",
    matCartorio: state.cartorio ?? "",
    matOficio: state.oficio ?? "",
    matComarca: state.comarca ?? "",
    matUF: state.uf ?? "",
    matData: state.data ?? "",
    matCNM: state.cnm ?? "",
  };
}
