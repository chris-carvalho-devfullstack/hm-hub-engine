/**
 * HMHub Engenharia
 * CAIXA SIMIL - Unidade Isolada Construção
 *
 * Catálogos e regras de consolidação dos requisitos não atendidos
 * e das justificativas de negativa, transcritos do HTML de referência.
 */

import type {
  RequirementGroupDefinition,
  RequirementGroupId,
  RequirementsState,
} from "./types";

/**
 * Catálogo de requisitos não atendidos.
 * A ordem e a redação das opções seguem o HTML original.
 */
export const requirementGroups: readonly RequirementGroupDefinition[] = [
  {
    id: "gerais",
    title: "1. Requisitos Gerais",
    outputFieldId: "reqGerais",
    options: [
      "Multi familiaridade",
      "Sem abastecimento de água com outorga",
      "Não atende aberturas e afastamentos",
      "Sem previsão ou solução de esgotamento sanitário",
      "Não atende aos critérios para geminação",
      "Cota de soleira que impeça a entrada de água de chuva",
      "Medição individualizada de água",
      "Medição individualizada de gás",
      "Proteção de talude",
      "Revestimento de piso nas áreas molhadas",
      "Vide Informações Complementares",
      "Sem cota de soleira que impeça a entrada de água de chuva",
      "Sem medição individualizada de água",
      "Sem medição individualizada de gás",
      "Sem medição individualizada de energia elétrica",
      "Sem proteção de talude",
      "Sem revestimento de piso nas áreas molhadas",
      "Sem energia elétrica fornecida pela Concessionária Local",
      "Sem iluminação na via do lote ou via interna do condomínio (exceto se proibido por exigência ambiental)",
      "Sem via de acesso ao lote (pavimentada ou não)",
      "Sem solução de drenagem no lote (não exigido para imóveis usados)",
      "Indícios de contaminação do terreno",
      "Umidade nas paredes, lajes, forros e pisos",
      "Solapamento visível de alicerces ou fundações",
      "Trincas ou rachaduras que comprometam a estabilidade ou solidez do imóvel",
      "Abaulamento da cobertura e danos visíveis na sua estrutura, no caso de Casas",
      "Indício de cupim em todo tipo de madeira aplicada na estrutura da cobertura e das esquadrias",
    ],
  },
  {
    id: "fgts",
    title: "2. Requisitos Mínimos FGTS/MCMV",
    outputFieldId: "reqFgts",
    options: [
      "Via pavimentada sem equipamentos de escoamento pluvial",
      "Unidade derivada de empreendimento que não possui via pavimentada",
      "Sem forro ou laje em todos os cômodos internos",
      "Sem portas ou janelas em todas as aberturas de quartos, banheiros e vãos externos",
      "Sem coberturas de tanques",
      "Sem rede elétrica com mínimo de 04 circuitos (um exclusivo para o banheiro)",
      "Sem reservatório de água (mínimo 500L)",
      "Sem revestimento interno, externo e pintura",
      "Sem calçada perimérica (50 cm de largura) para casas",
      "Sem cobertura em telha cerâmica ou concreto (se telha de fibrocimento, mínimo 6mm, com laje) (não exigido para imóveis usados)",
      "Não atende aos critérios para geminação",
      "Sem revestimento impermeável em áreas molhadas, altura mínima de 1,5 m",
      "Sem arejador em torneiras de banheiros e lavabos (responsabilidade ambiental)",
      "Sem bacia sanitária com dispositivo de duplo fluxo (responsabilidade ambiental)",
      "Sem revestimento impermeável no box do banheiro, até altura mínima de 1,50 m, e barra impermeável sobre lavatório, pia de cozinha e tanque",
    ],
  },
  {
    id: "compra",
    title: "3. Requisitos Mínimos Compra Assistida",
    outputFieldId: "reqFgts",
    options: [
      "Compra Assistida – Cômodos da UH: sala, 01 dormitório (mínimo), cozinha, área de serviço e banheiro",
      "Compra Assistida – Sistema construtivo normatizado ou com DATec",
      "Compra Assistida – Piso: revestimento impermeável (a exemplo de cerâmica) nas áreas molhadas (banheiro e cozinha) e piso nos demais cômodos (cerâmico, vinílico, madeira, dentre outros)",
      "Compra Assistida – Paredes externas: com revestimento e pintura suficientes para garantir a integridade do imóvel",
      "Compra Assistida – Paredes internas: com revestimento e pintura suficientes para garantir a integridade e salubridade do imóvel. Com revestimento impermeável nas áreas molhadas (banheiro)",
      "Compra Assistida – Portas e janelas externas e portas internas nos quartos e banheiros, em situação íntegra e funcional",
      "Compra Assistida – Instalações elétricas e hidráulicas íntegras com louças e metais (bacia sanitária, lavatório, pias e tanque com respectivas torneiras) instalados e funcionais",
      "Compra Assistida – Existência de reservatório em casas",
      "Compra Assistida – Cobertura com estrutura íntegra em laje ou telha",
    ],
  },
] as const;

/** Catálogo com 14 justificativas de negativa do HTML de referência. */
export const denialJustificationOptions: readonly string[] = [
  "Situação restritiva grave quanto à comercialização",
  "Há comprometimento de suas condições físicas, falta de estabilidade e solidez, com risco de colapso/desabamento total ou parcial, com vícios de construção graves, que estejam sujeitos a risco de deslizamento ou desmoronamento",
  "Sujeito a enchentes ou alagamentos",
  "Perspectiva de desapropriação",
  "Com contaminação ou indícios de contaminação",
  "É um posto de combustível",
  "Possui edificação totalmente não averbada e considerada como um todo para efeito de avaliação",
  "Não atende aos requisitos mínimos estabelecidos pela CAIXA, conforme informações complementares descritas neste laudo",
  "Há divergências entre as características do terreno constatadas na vistoria e as constantes na matrícula do RGI correspondente",
  "Não possui infraestrutura mínima estabelecida",
  "Não constitui unidade autônoma por serem fração de terreno ou estejam edificados e faça parte de um todo sem que tenham sido desmembrados ou individualizados",
  "Produzido através de sistema construtivo tradicional ou sistema inovador sem a anuência da CAIXA",
  "Com outras restrições graves constatadas, conforme informações complementares",
  "Custo Global de Operação é maior que o Valor de Mercado. Operação economicamente inviável.",
] as const;

const requirementOptionsById: Record<RequirementGroupId, readonly string[]> = {
  gerais: requirementGroups[0].options,
  fgts: requirementGroups[1].options,
  compra: requirementGroups[2].options,
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

/** Estado auxiliar vazio, pronto para um novo laudo. */
export function createEmptyRequirementsState(): RequirementsState {
  return {
    gerais: [],
    fgts: [],
    compra: [],
  };
}

/**
 * Normaliza o estado importado, removendo itens que não pertencem
 * aos catálogos conhecidos e mantendo a ordem oficial das opções.
 */
export function normalizeRequirementsState(value: unknown): RequirementsState {
  const source = isRecord(value) ? value : {};

  const normalizeGroup = (groupId: RequirementGroupId): string[] => {
    const selected = new Set(stringArray(source[groupId]));
    return requirementOptionsById[groupId].filter((option) => selected.has(option));
  };

  return {
    gerais: normalizeGroup("gerais"),
    fgts: normalizeGroup("fgts"),
    compra: normalizeGroup("compra"),
  };
}

/**
 * Altera uma seleção sem mutar o estado recebido.
 * Itens são sempre devolvidos na ordem do catálogo original.
 */
export function updateRequirementSelection(
  current: RequirementsState,
  groupId: RequirementGroupId,
  option: string,
  checked: boolean,
): RequirementsState {
  const normalized = normalizeRequirementsState(current);
  const selected = new Set(normalized[groupId]);

  if (checked && requirementOptionsById[groupId].includes(option)) {
    selected.add(option);
  } else {
    selected.delete(option);
  }

  return {
    ...normalized,
    [groupId]: requirementOptionsById[groupId].filter((item) => selected.has(item)),
  };
}

/** Texto numerado utilizado nos campos visíveis do laudo. */
function numberedRequirementText(items: readonly string[]): string {
  return items.map((item, index) => `${index + 1}. ${item}`).join("\n");
}

/**
 * Consolida as seleções nos dois campos textuais originais.
 * reqFgts recebe FGTS/MCMV e Compra Assistida em uma única lista,
 * com numeração contínua, conforme o HTML original.
 */
export function buildRequirementOutputs(
  value: RequirementsState,
): { reqGerais: string; reqFgts: string } {
  const state = normalizeRequirementsState(value);

  return {
    reqGerais: numberedRequirementText(state.gerais),
    reqFgts: numberedRequirementText([...state.fgts, ...state.compra]),
  };
}

function parseNumberedLines(value: unknown): string[] {
  if (typeof value !== "string" || value.trim() === "") return [];

  return value
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*\d+\.\s*/, "").trim())
    .filter(Boolean);
}

/**
 * Recupera o estado estruturado a partir dos campos textuais de versões
 * antigas do JSON, quando _requirements não estiver disponível.
 */
export function parseLegacyRequirementOutputs(value: unknown): RequirementsState {
  const source = isRecord(value) ? value : {};
  const geralTexts = new Set(parseNumberedLines(source.reqGerais));
  const fgtsTexts = new Set(parseNumberedLines(source.reqFgts));

  return {
    gerais: requirementOptionsById.gerais.filter((option) => geralTexts.has(option)),
    fgts: requirementOptionsById.fgts.filter((option) => fgtsTexts.has(option)),
    compra: requirementOptionsById.compra.filter((option) => fgtsTexts.has(option)),
  };
}

/**
 * Lê as justificativas selecionadas, aceitando o prefixo e os separadores
 * empregados pelo HTML original.
 */
export function normalizeDenialJustifications(value: unknown): string[] {
  if (Array.isArray(value)) {
    const selected = new Set(stringArray(value));
    return denialJustificationOptions.filter((option) => selected.has(option));
  }

  if (typeof value !== "string") return [];

  const text = value.replace(/^Justificativa\(s\):\s*/i, "");
  const selected = new Set(text.split(/\s*;\s*|\r?\n+/).map((item) => item.trim()).filter(Boolean));

  return denialJustificationOptions.filter((option) => selected.has(option));
}

/**
 * Produz o texto final do campo justGarantia, mantendo o prefixo original.
 */
export function formatDenialJustifications(value: unknown): string {
  const selected = normalizeDenialJustifications(value);
  return selected.length > 0 ? `Justificativa(s): ${selected.join("; ")}` : "";
}

/** Atualiza uma justificativa sem mutar a seleção anterior. */
export function updateDenialJustificationSelection(
  current: readonly string[],
  option: string,
  checked: boolean,
): string[] {
  const selected = new Set(normalizeDenialJustifications(current));

  if (checked && denialJustificationOptions.includes(option)) {
    selected.add(option);
  } else {
    selected.delete(option);
  }

  return denialJustificationOptions.filter((item) => selected.has(item));
}
