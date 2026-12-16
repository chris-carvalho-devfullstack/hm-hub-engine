/**
 * HMHub Engenharia
 * CAIXA SIMIL — Unidade Isolada Construção
 *
 * Estado estruturado e regras dos seletores múltiplos do template.
 * Os catálogos do empreendimento são reutilizados de domains.ts;
 * os catálogos regionais reproduzem as opções do HTML de referência.
 */

import { similMultiSelectDomains } from "./domains";
import type { SimilFormState } from "./types";

export const regionalInfrastructureOptions = [
  "Água Potável",
  "Esgoto Sanitário",
  "Energia Elétrica",
  "Telefone",
  "Pavimentação",
  "Esgoto Pluvial",
  "Gás Canalizado",
  "Iluminação Pública",
] as const;

export const publicServicesOptions = [
  "Coleta de Lixo",
  "Transporte Coletivo",
  "Comércio",
  "Rede Bancária",
  "Educação",
  "Saúde",
  "Segurança",
] as const;

export const enterpriseMultiSelectOptions = {
  ocupTerreno: similMultiSelectDomains.ocupTerreno.options,
  infraEmp: similMultiSelectDomains.infraEmp.options,
} as const;

export const similMultiSelectControls = {
  infraUrbana: {
    label: "Infraestrutura urbana",
    stateKey: "_infraUrbana",
    outputFieldId: "infraUrbana",
    options: regionalInfrastructureOptions,
  },
  servicos: {
    label: "Serviços públicos e comunitários",
    stateKey: "_servicosPublicos",
    outputFieldId: "servicos",
    options: publicServicesOptions,
  },
  ocupTerreno: {
    label: "Ocupação do terreno",
    stateKey: "_ocupTerreno",
    outputFieldId: "ocupTerreno",
    options: enterpriseMultiSelectOptions.ocupTerreno,
  },
  infraEmp: {
    label: "Infraestrutura do empreendimento",
    stateKey: "_infraEmp",
    outputFieldId: "infraEmp",
    options: enterpriseMultiSelectOptions.infraEmp,
  },
} as const;

export type SimilMultiSelectId = keyof typeof similMultiSelectControls;
export type SimilMultiSelectOption<
  TId extends SimilMultiSelectId = SimilMultiSelectId,
> = (typeof similMultiSelectControls)[TId]["options"][number];

export interface SimilMultiSelectState {
  readonly selected: readonly string[];
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidOption(
  controlId: SimilMultiSelectId,
  value: string,
): boolean {
  return (similMultiSelectControls[controlId].options as readonly string[]).includes(value);
}

function normalizeSelected(
  controlId: SimilMultiSelectId,
  selected: readonly string[],
): readonly string[] {
  const selectedSet = new Set(selected.filter((item) => isValidOption(controlId, item)));
  return similMultiSelectControls[controlId].options.filter((item) => selectedSet.has(item));
}

/**
 * Normaliza o estado auxiliar. Aceita também o formato { selected: [...] }
 * para facilitar compatibilidade com componentes que utilizem objetos de estado.
 */
export function normalizeSimilMultiSelectState(
  controlId: SimilMultiSelectId,
  value: unknown,
): SimilMultiSelectState {
  if (Array.isArray(value)) {
    const selected = value.filter((item): item is string => typeof item === "string");
    return { selected: normalizeSelected(controlId, selected) };
  }

  if (isRecord(value) && Array.isArray(value.selected)) {
    const selected = value.selected.filter(
      (item): item is string => typeof item === "string",
    );
    return { selected: normalizeSelected(controlId, selected) };
  }

  return { selected: [] };
}

/**
 * Recupera a seleção auxiliar ou migra o texto legado do campo de saída.
 * A leitura respeita a ordem do catálogo e o padrão de inclusão usado pelo HTML.
 */
export function getSimilMultiSelectState(
  state: SimilFormState,
  controlId: SimilMultiSelectId,
): SimilMultiSelectState {
  const control = similMultiSelectControls[controlId];
  const auxiliaryValue = state[control.stateKey];

  if (auxiliaryValue !== undefined) {
    return normalizeSimilMultiSelectState(controlId, auxiliaryValue);
  }

  const legacyText = state[control.outputFieldId];
  const text = typeof legacyText === "string" ? legacyText.trim() : "";
  if (!text) return { selected: [] };

  const selected = control.options.filter((option) => text.includes(option));
  return { selected };
}

/** Gera o texto consolidado na mesma ordem das opções do catálogo. */
export function formatSimilMultiSelectText(
  controlId: SimilMultiSelectId,
  value: SimilMultiSelectState,
): string {
  const selected = new Set(normalizeSelected(controlId, value.selected));
  return similMultiSelectControls[controlId].options
    .filter((option) => selected.has(option))
    .join(", ");
}

function withSelection(
  state: SimilFormState,
  controlId: SimilMultiSelectId,
  selected: readonly string[],
): SimilFormState {
  const control = similMultiSelectControls[controlId];
  const normalized = normalizeSelected(controlId, selected);

  return {
    ...state,
    [control.stateKey]: [...normalized],
    [control.outputFieldId]: normalized.join(", "),
  };
}

/** Substitui toda a seleção, descartando valores fora do catálogo. */
export function setSimilMultiSelectSelection(
  state: SimilFormState,
  controlId: SimilMultiSelectId,
  selected: readonly string[],
): SimilFormState {
  return withSelection(state, controlId, selected);
}

/** Marca ou desmarca uma opção específica. */
export function toggleSimilMultiSelectOption(
  state: SimilFormState,
  controlId: SimilMultiSelectId,
  option: string,
  checked: boolean,
): SimilFormState {
  if (!isValidOption(controlId, option)) return state;

  const selected = new Set(getSimilMultiSelectState(state, controlId).selected);
  if (checked) selected.add(option);
  else selected.delete(option);

  return withSelection(state, controlId, [...selected]);
}

/** Seleciona todas as opções disponíveis para o controle informado. */
export function selectAllSimilMultiSelectOptions(
  state: SimilFormState,
  controlId: SimilMultiSelectId,
): SimilFormState {
  return withSelection(state, controlId, similMultiSelectControls[controlId].options);
}

/** Limpa integralmente a seleção do controle informado. */
export function clearSimilMultiSelectSelection(
  state: SimilFormState,
  controlId: SimilMultiSelectId,
): SimilFormState {
  return withSelection(state, controlId, []);
}

/** Informa se uma opção está marcada. */
export function isSimilMultiSelectOptionSelected(
  value: SimilMultiSelectState,
  option: string,
): boolean {
  return value.selected.includes(option);
}

/** Quantidade de opções atualmente selecionadas. */
export function getSimilMultiSelectSelectionCount(
  controlId: SimilMultiSelectId,
  value: SimilMultiSelectState,
): number {
  return normalizeSelected(controlId, value.selected).length;
}
