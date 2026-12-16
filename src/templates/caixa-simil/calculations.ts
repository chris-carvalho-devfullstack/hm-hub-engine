/**
 * HMHub Engenharia
 * CAIXA SIMIL — Unidade Isolada Construção
 *
 * Motor determinístico de cálculos do template SIMIL.
 *
 * Regras reproduzidas da extensão UIC:
 * - totais de áreas averbadas e não averbadas;
 * - totais privativos, descontínuos, comuns e construídos;
 * - total de pavimentos e vagas;
 * - profundidade equivalente dos dois terrenos;
 * - produto global da avaliação.
 *
 * A conversão de coordenadas DMS para decimal é uma função auxiliar
 * para integração e persistência geográfica. Os campos originais
 * lat/lon são preservados como destinos de compatibilidade.
 */

import type {
  CalculationDefinition,
  JsonValue,
  SimilCalculationId,
  SimilFieldId,
  SimilFormState,
} from "./types";

/**
 * Catálogo declarativo das fórmulas do template.
 *
 * `equivalentDepth` aparece duas vezes porque o HTML calcula a mesma
 * fórmula para dois conjuntos distintos de campos: Terreno da Unidade
 * e Terreno do Empreendimento.
 */
export const similCalculations = [
  {
    id: "registeredAreaTotal",
    label: "Total de áreas averbadas",
    inputFieldIds: ["avPriv", "avDesc", "avCom"],
    outputFieldId: "ed_total_averbada",
    unit: "m²",
    precision: 2,
  },
  {
    id: "nonRegisteredAreaTotal",
    label: "Total de áreas não averbadas",
    inputFieldIds: ["navPriv", "navDesc", "navCom"],
    outputFieldId: "ed_total_nao_averbada",
    unit: "m²",
    precision: 2,
  },
  {
    id: "privateAreaTotal",
    label: "Total de áreas privativas",
    inputFieldIds: ["avPriv", "navPriv"],
    outputFieldId: "ed_total_priv",
    unit: "m²",
    precision: 2,
  },
  {
    id: "discontinuousAreaTotal",
    label: "Total de áreas privativas descontínuas",
    inputFieldIds: ["avDesc", "navDesc"],
    outputFieldId: "ed_total_desc",
    unit: "m²",
    precision: 2,
  },
  {
    id: "commonAreaTotal",
    label: "Total de áreas comuns",
    inputFieldIds: ["avCom", "navCom"],
    outputFieldId: "ed_total_com",
    unit: "m²",
    precision: 2,
  },
  {
    id: "totalConstructedArea",
    label: "Total de área construída",
    inputFieldIds: [
      "avPriv",
      "avDesc",
      "avCom",
      "navPriv",
      "navDesc",
      "navCom",
    ],
    outputFieldId: "ed_total_construida",
    unit: "m²",
    precision: 2,
  },
  {
    id: "totalFloors",
    label: "Total de pavimentos da unidade",
    inputFieldIds: [
      "ed_subsolos",
      "ed_terreos",
      "ed_mezaninos",
      "ed_sobrelojas",
      "ed_outros_pav",
      "ed_coberturas",
    ],
    outputFieldId: "ed_total_pav",
    precision: 0,
  },
  {
    id: "totalGarageSpaces",
    label: "Total de vagas de garagem",
    inputFieldIds: ["vagasCob", "vagasDesc"],
    outputFieldId: "ed_total_vagas",
    precision: 0,
  },
  {
    id: "equivalentDepth",
    label: "Profundidade equivalente do Terreno da Unidade",
    inputFieldIds: ["ter_unidade_area", "ter_unidade_testada"],
    outputFieldId: "ter_unidade_profundidade",
    unit: "m",
    precision: 2,
  },
  {
    id: "equivalentDepth",
    label: "Profundidade equivalente do Terreno do Empreendimento",
    inputFieldIds: ["areaTerreno", "testada"],
    outputFieldId: "uicEmpDepth",
    unit: "m",
    precision: 2,
  },
  {
    id: "globalProductValue",
    label: "Produto global da avaliação",
    inputFieldIds: ["areaRef", "valorUnit"],
    outputFieldId: "produtoGlobal",
    unit: "R$",
    precision: 2,
  },
  {
    id: "latitudeDecimal",
    label: "Latitude em graus decimais",
    inputFieldIds: ["latGraus", "latMin", "latSeg", "latHem"],
    outputFieldId: "lat",
    precision: 6,
  },
  {
    id: "longitudeDecimal",
    label: "Longitude em graus decimais",
    inputFieldIds: ["lonGraus", "lonMin", "lonSeg"],
    outputFieldId: "lon",
    precision: 6,
  },
] as const satisfies readonly CalculationDefinition[];

/**
 * Converte os valores do estado em número.
 * Aceita números e texto numérico no padrão brasileiro ou internacional.
 * Valores ausentes retornam null; números negativos ou inválidos também.
 */
function toNonNegativeNumber(value: JsonValue | undefined): number | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  if (typeof value === "boolean" || typeof value === "object") {
    return null;
  }

  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? value : null;
  }

  const raw = value.trim();
  if (!raw) return null;

  // Padrão brasileiro: 1.234,56. Também aceita 1234,56 e 1234.56.
  const normalized = raw.includes(",")
    ? raw.replace(/\./g, "").replace(",", ".")
    : raw;
  const parsed = Number(normalized);

  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

function hasAnyValue(
  state: SimilFormState,
  fieldIds: readonly string[],
): boolean {
  return fieldIds.some((fieldId) => {
    const value = state[fieldId];
    return value !== undefined && value !== null && String(value).trim() !== "";
  });
}

/**
 * Soma campos numéricos.
 * Se todos estiverem vazios, mantém o resultado vazio.
 * Campos vazios dentro de uma soma iniciada são considerados zero,
 * como ocorre na função calculate() do HTML de referência.
 */
function sumFields(
  state: SimilFormState,
  fieldIds: readonly string[],
): string {
  if (!hasAnyValue(state, fieldIds)) return "";

  let total = 0;
  for (const fieldId of fieldIds) {
    const raw = state[fieldId];
    if (raw === undefined || raw === null || raw === "") continue;

    const value = toNonNegativeNumber(raw);
    if (value === null) return "";
    total += value;
  }

  return String(total);
}

function divideFields(
  state: SimilFormState,
  numeratorId: string,
  denominatorId: string,
): string {
  const numeratorRaw = state[numeratorId];
  const denominatorRaw = state[denominatorId];

  if (
    numeratorRaw === undefined ||
    numeratorRaw === null ||
    numeratorRaw === "" ||
    denominatorRaw === undefined ||
    denominatorRaw === null ||
    denominatorRaw === ""
  ) {
    return "";
  }

  const numerator = toNonNegativeNumber(numeratorRaw);
  const denominator = toNonNegativeNumber(denominatorRaw);

  if (numerator === null || denominator === null || denominator <= 0) {
    return "";
  }

  return String(numerator / denominator);
}

function productFields(
  state: SimilFormState,
  firstId: string,
  secondId: string,
): string {
  const firstRaw = state[firstId];
  const secondRaw = state[secondId];

  if (
    firstRaw === undefined ||
    firstRaw === null ||
    firstRaw === "" ||
    secondRaw === undefined ||
    secondRaw === null ||
    secondRaw === ""
  ) {
    return "";
  }

  const first = toNonNegativeNumber(firstRaw);
  const second = toNonNegativeNumber(secondRaw);

  if (first === null || second === null) return "";
  return String(first * second);
}

function decimalCoordinate(
  degreesValue: JsonValue | undefined,
  minutesValue: JsonValue | undefined,
  secondsValue: JsonValue | undefined,
  hemisphere: "Sul" | "Norte" | "Leste" | "Oeste",
  maximumDegrees: number,
): string {
  const parts = [degreesValue, minutesValue, secondsValue];
  if (parts.every((value) => value === undefined || value === null || value === "")) {
    return "";
  }

  if (parts.some((value) => value === undefined || value === null || value === "")) {
    return "";
  }

  const degrees = toNonNegativeNumber(degreesValue);
  const minutes = toNonNegativeNumber(minutesValue);
  const seconds = toNonNegativeNumber(secondsValue);

  if (
    degrees === null ||
    minutes === null ||
    seconds === null ||
    !Number.isInteger(degrees) ||
    !Number.isInteger(minutes) ||
    degrees > maximumDegrees ||
    minutes >= 60 ||
    seconds >= 60 ||
    (degrees === maximumDegrees && (minutes > 0 || seconds > 0))
  ) {
    return "";
  }

  const absolute = degrees + minutes / 60 + seconds / 3600;
  const isNegative = hemisphere === "Sul" || hemisphere === "Oeste";
  const signed = isNegative ? -absolute : absolute;

  return String(Number(signed.toFixed(6)));
}

function calculateCoordinateValues(
  state: SimilFormState,
): Pick<Partial<SimilFormState>, "lat" | "lon"> {
  const latitudeHemisphere = state.latHem === "Norte" ? "Norte" : "Sul";

  return {
    lat: decimalCoordinate(
      state.latGraus,
      state.latMin,
      state.latSeg,
      latitudeHemisphere,
      90,
    ),
    // O formulário identifica expressamente a longitude como Oeste.
    lon: decimalCoordinate(
      state.lonGraus,
      state.lonMin,
      state.lonSeg,
      "Oeste",
      180,
    ),
  };
}

/**
 * Calcula os campos derivados sem modificar o estado recebido.
 * Os resultados são strings para manter compatibilidade com os valores
 * históricos armazenados pelo formulário SIMIL em JSON.
 */
export function calculateSimilValues(
  state: SimilFormState,
): Partial<SimilFormState> {
  const areasAverbadas = ["avPriv", "avDesc", "avCom"] as const;
  const areasNaoAverbadas = ["navPriv", "navDesc", "navCom"] as const;
  const todosOsCamposDeArea = [...areasAverbadas, ...areasNaoAverbadas] as const;
  const camposPavimento = [
    "ed_subsolos",
    "ed_terreos",
    "ed_mezaninos",
    "ed_sobrelojas",
    "ed_outros_pav",
    "ed_coberturas",
  ] as const;

  return {
    ed_total_averbada: sumFields(state, areasAverbadas),
    ed_total_nao_averbada: sumFields(state, areasNaoAverbadas),
    ed_total_priv: sumFields(state, ["avPriv", "navPriv"]),
    ed_total_desc: sumFields(state, ["avDesc", "navDesc"]),
    ed_total_com: sumFields(state, ["avCom", "navCom"]),
    ed_total_construida: sumFields(state, todosOsCamposDeArea),
    ed_total_pav: sumFields(state, camposPavimento),
    ed_total_vagas: sumFields(state, ["vagasCob", "vagasDesc"]),
    ter_unidade_profundidade: divideFields(
      state,
      "ter_unidade_area",
      "ter_unidade_testada",
    ),
    uicEmpDepth: divideFields(state, "areaTerreno", "testada"),
    produtoGlobal: productFields(state, "areaRef", "valorUnit"),
    ...calculateCoordinateValues(state),
  };
}

/**
 * Obtém o resultado de uma fórmula pelo identificador e pelo estado.
 * Para fórmulas aplicadas a mais de um par de campos, como profundidade
 * equivalente, o cálculo completo é resolvido em calculateSimilValues().
 */
export function calculateSimilCalculation(
  calculationId: SimilCalculationId,
  state: SimilFormState,
  outputFieldId?: SimilFieldId,
): JsonValue | undefined {
  const calculated = calculateSimilValues(state);
  const matchingDefinitions = similCalculations.filter(
    (calculation) => calculation.id === calculationId,
  );

  if (matchingDefinitions.length === 0) return undefined;

  // Algumas fórmulas têm mais de um destino, como profundidade equivalente.
  // Nesses casos, o chamador informa o campo de saída para evitar ambiguidade.
  const definition = outputFieldId
    ? matchingDefinitions.find(
        (calculation) => calculation.outputFieldId === outputFieldId,
      )
    : matchingDefinitions.length === 1
      ? matchingDefinitions[0]
      : undefined;

  if (!definition?.outputFieldId) return undefined;
  return calculated[definition.outputFieldId];
}
