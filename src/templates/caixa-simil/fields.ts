/**
 * HMHub Engenharia
 * CAIXA SIMIL — Unidade Isolada Construção
 *
 * Catálogo declarativo de campos e seções do formulário.
 *
 * A estrutura considera o formulário efetivo após a extensão UIC:
 * - "Unidade avalianda" e "Áreas e vagas" foram substituídas por
 *   "Edificação" e "Terreno da Unidade";
 * - os campos internos utilizados pelos modais permanecem identificados
 *   para preservar a estrutura de dados e a renderização do laudo;
 * - os domínios são referenciados pelo identificador existente em domains.ts.
 *
 * Não são atribuídas regras de obrigatoriedade ou valores iniciais quando
 * essas informações não estão expressamente definidas na referência.
 */

import type {
  ComputedFieldDefinition,
  CoordinateFieldDefinition,
  DialogFieldDefinition,
  MultiSelectFieldDefinition,
  PhotoGalleryFieldDefinition,
  SelectFieldDefinition,
  SimilCalculationId,
  SimilDialogKind,
  SimilFieldDefinition,
  SimilFieldId,
  TemplateSectionDefinition,
  TextFieldDefinition,
  TextInputKind,
} from "./types";

/* ============================================================
 * 1. CONSTRUTORES TIPADOS
 * ============================================================ */

type TextFieldOptions = Omit<
  Partial<TextFieldDefinition>,
  "id" | "label" | "kind" | "source"
>;

type SelectFieldOptions = Omit<
  Partial<SelectFieldDefinition>,
  "id" | "label" | "kind" | "source" | "domainKey"
>;

type MultiSelectFieldOptions = Omit<
  Partial<MultiSelectFieldDefinition>,
  | "id"
  | "label"
  | "kind"
  | "source"
  | "domainKey"
  | "selectionStateKey"
  | "outputFieldId"
>;

type DialogFieldOptions = Omit<
  Partial<DialogFieldDefinition>,
  "id" | "label" | "kind" | "source" | "dialog" | "stateKey"
>;

type ComputedFieldOptions = Omit<
  Partial<ComputedFieldDefinition>,
  "id" | "label" | "kind" | "source" | "calculationId"
>;

function textField(
  id: SimilFieldId,
  label: string,
  group: string,
  kind: TextInputKind = "text",
  options: TextFieldOptions = {},
): TextFieldDefinition {
  return {
    ...options,
    id,
    label,
    kind,
    source: {
      group,
      originalId: id,
    },
  };
}

function selectField(
  id: SimilFieldId,
  label: string,
  group: string,
  domainKey: string = id,
  options: SelectFieldOptions = {},
): SelectFieldDefinition {
  return {
    ...options,
    id,
    label,
    kind: "select",
    domainKey,
    source: {
      group,
      originalId: id,
    },
  };
}

function multiSelectField(
  id: SimilFieldId,
  label: string,
  group: string,
  domainKey: string,
  selectionStateKey: string,
  options: MultiSelectFieldOptions = {},
): MultiSelectFieldDefinition {
  return {
    ...options,
    id,
    label,
    kind: "multiSelect",
    domainKey,
    selectionStateKey,
    outputFieldId: id,
    separator: ", ",
    source: {
      group,
      originalId: id,
    },
  };
}

function dialogField(
  id: SimilFieldId,
  label: string,
  group: string,
  dialog: SimilDialogKind,
  stateKey: string,
  options: DialogFieldOptions = {},
): DialogFieldDefinition {
  return {
    ...options,
    id,
    label,
    kind: "dialog",
    dialog,
    stateKey,
    outputFieldId: id,
    source: {
      group,
      originalId: id,
    },
  };
}

function computedField(
  id: SimilFieldId,
  label: string,
  group: string,
  calculationId: SimilCalculationId,
  options: ComputedFieldOptions = {},
): ComputedFieldDefinition {
  return {
    ...options,
    id,
    label,
    kind: "computed",
    calculationId,
    source: {
      group,
      originalId: id,
    },
  };
}

type CoordinateFieldOptions = Omit<
  Partial<CoordinateFieldDefinition>,
  "id" | "label" | "kind" | "source" | "axis" | "component" | "direction"
>;

function coordinateField(
  id: SimilFieldId,
  label: string,
  group: string,
  axis: "latitude" | "longitude",
  component: CoordinateFieldDefinition["component"],
  direction?: CoordinateFieldDefinition["direction"],
  options: CoordinateFieldOptions = {},
): CoordinateFieldDefinition {
  return {
    ...options,
    id,
    label,
    kind: "coordinate",
    axis,
    component,
    ...(direction ? { direction } : {}),
    source: {
      group,
      originalId: id,
    },
  };
}

function photoGalleryField(): PhotoGalleryFieldDefinition {
  return {
    id: "photos",
    label: "Relatório fotográfico",
    kind: "photoGallery",
    stateKey: "photos",
    maximumPerPage: 6,
    acceptedMimeTypes: ["image/*"],
    source: {
      group: "Relatório fotográfico",
      originalId: "photoFiles",
      finalId: "photos",
      notes:
        "O HTML utiliza upload múltiplo, prévia, legenda, ordenação e exclusão das fotografias.",
    },
  };
}

/* ============================================================
 * 2. CABEÇALHO
 * ============================================================ */

const headerFields: readonly SimilFieldDefinition[] = [
  textField("modeloNo", "OS nº", "Cabeçalho", "text", { inputMask: "similOs", inputMode: "numeric", maxLength: 33, placeholder: "XXXX.XXXX.XXXXXXXXX/2026.XX.XX.XX" }),
  textField("versao", "Versão", "Cabeçalho"),
  selectField("sigilo", "Grau de sigilo", "Cabeçalho", "sigilo", {
    defaultValue: "#INTERNO.CAIXA",
  }),
  textField("unidadeDemandante", "Unidade demandante", "Cabeçalho"),
  textField("contrato", "Número do contrato", "Cabeçalho"),
];

/* ============================================================
 * 3. INTRODUÇÃO / IDENTIFICAÇÃO
 * ============================================================ */

const identificationFields: readonly SimilFieldDefinition[] = [
  selectField(
    "categoria",
    "Categoria",
    "Introdução / Identificação",
  ),
  textField("uf", "UF", "Introdução / Identificação"),
  textField("municipio", "Município do imóvel", "Introdução / Identificação"),
  textField(
    "distrito",
    "Distrito / Localidade / Cidade",
    "Introdução / Identificação",
  ),
  textField("bairro", "Bairro", "Introdução / Identificação"),
  textField(
    "endereco",
    "Endereço do imóvel",
    "Introdução / Identificação",
    "textarea",
    { layout: { fullWidth: true } },
  ),
  textField(
    "cadMunicipal",
    "Cadastro Municipal",
    "Introdução / Identificação",
  ),
  textField("cep", "CEP", "Introdução / Identificação", "text", { inputMask: "cep", inputMode: "numeric", maxLength: 10 }),
  // Campos antigos preservados para leitura de projetos JSON legados.
  textField(
    "lat",
    "Latitude (compatibilidade)",
    "Introdução / Identificação",
    "text",
    {
      hidden: true,
      disabled: true,
      description: "Campo legado mantido para compatibilidade com projetos anteriores; o preenchimento atual utiliza graus, minutos e segundos.",
    },
  ),
  textField(
    "lon",
    "Longitude (compatibilidade)",
    "Introdução / Identificação",
    "text",
    {
      hidden: true,
      disabled: true,
      description: "Campo legado mantido para compatibilidade com projetos anteriores; o preenchimento atual utiliza graus, minutos e segundos.",
    },
  ),
  coordinateField(
    "latHem",
    "Latitude - Hemisfério",
    "Introdução / Identificação",
    "latitude",
    "hemisphere",
    undefined,
    { defaultValue: "Sul" },
  ),
  coordinateField(
    "latGraus",
    "Latitude - Graus",
    "Introdução / Identificação",
    "latitude",
    "degrees",
  ),
  coordinateField(
    "latMin",
    "Latitude - Minutos",
    "Introdução / Identificação",
    "latitude",
    "minutes",
  ),
  coordinateField(
    "latSeg",
    "Latitude - Segundos",
    "Introdução / Identificação",
    "latitude",
    "seconds",
  ),
  coordinateField(
    "lonGraus",
    "Longitude Oeste - Graus",
    "Introdução / Identificação",
    "longitude",
    "degrees",
    "west",
  ),
  coordinateField(
    "lonMin",
    "Longitude Oeste - Minutos",
    "Introdução / Identificação",
    "longitude",
    "minutes",
    "west",
  ),
  coordinateField(
    "lonSeg",
    "Longitude Oeste - Segundos",
    "Introdução / Identificação",
    "longitude",
    "seconds",
    "west",
  ),
  textField(
    "datum",
    "Datum",
    "Introdução / Identificação",
    "text",
    { defaultValue: "WGS84" },
  ),
  selectField(
    "finalidade",
    "Finalidade",
    "Introdução / Identificação",
  ),
  selectField(
    "objetivo",
    "Objetivo",
    "Introdução / Identificação",
  ),
  selectField(
    "interessado",
    "Interessado",
    "Introdução / Identificação",
  ),
  selectField(
    "pressupostos",
    "Pressupostos, ressalvas e fatores limitantes",
    "Introdução / Identificação",
    "pressupostos",
    { layout: { fullWidth: true } },
  ),
];

/* ============================================================
 * 4. CARACTERÍSTICAS DA REGIÃO
 * ============================================================ */

const regionFields: readonly SimilFieldDefinition[] = [
  textField(
    "infraUrbana",
    "Infraestrutura urbana",
    "Características da região",
    "textarea",
    { layout: { fullWidth: true } },
  ),
  textField(
    "servicos",
    "Serviços públicos e comunitários",
    "Características da região",
    "textarea",
    { layout: { fullWidth: true } },
  ),
  selectField(
    "padraoRegiao",
    "Padrão das edificações na região",
    "Características da região",
  ),
  textField(
    "usosLogradouro",
    "Usos predominantes no logradouro",
    "Características da região",
    "textarea",
  ),
  selectField(
    "viaAcesso",
    "Via de acesso ao endereço",
    "Características da região",
  ),
  selectField(
    "contextoUrbano",
    "Região no contexto urbano",
    "Características da região",
  ),
  selectField(
    "influVal",
    "Influências valorizantes",
    "Características da região",
  ),
  selectField(
    "influDes",
    "Influências desvalorizantes",
    "Características da região",
  ),
];

/* ============================================================
 * 5. EDIFICAÇÃO — EXTENSÃO UIC
 * ============================================================ */

const buildingFields: readonly SimilFieldDefinition[] = [
  selectField("ed_insercao", "Implantação/Inserção", "Edificação"),
  selectField("vistoria", "Vistoria", "Edificação"),
  textField(
    "dataVistoria",
    "Data da vistoria",
    "Edificação",
    "dateBR",
  ),
  selectField("ocupacao", "Ocupação", "Edificação"),
  selectField("ed_uso", "Uso", "Edificação"),
  selectField("ed_teto", "Teto", "Edificação"),
  selectField("ed_cobertura", "Cobertura", "Edificação"),
  selectField("ed_paredes", "Paredes externas", "Edificação"),
  selectField("fachada", "Fachada principal", "Edificação"),
  selectField("demaisFachadas", "Demais fachadas", "Edificação"),
  selectField(
    "esquadrias",
    "Esquadrias fachada principal",
    "Edificação",
  ),
  selectField(
    "demaisEsquadrias",
    "Demais esquadrias",
    "Edificação",
  ),
  selectField(
    "pisosMolhados",
    "Áreas molhadas - Pisos",
    "Edificação",
  ),
  selectField(
    "paredesMolhadas",
    "Áreas molhadas - Paredes internas",
    "Edificação",
  ),
  selectField(
    "pisosSecos",
    "Áreas secas - Pisos",
    "Edificação",
  ),
  selectField("ed_idade", "Idade estimada", "Edificação"),
  dialogField(
    "uic_pavimentos",
    "Pavimentos da Unidade",
    "Edificação",
    "count",
    "_pavimentos",
  ),
  computedField(
    "ed_total_pav",
    "Total de pavimentos",
    "Edificação",
    "totalFloors",
    { hidden: true, disabled: true, displayAs: "number" },
  ),
  selectField(
    "ed_localizacao",
    "Locação no terreno",
    "Edificação",
  ),
  selectField("ed_vista", "Vista panorâmica", "Edificação"),
  selectField("ed_orientacao", "Orientação solar", "Edificação"),
  dialogField(
    "uic_vagas",
    "Vagas de Garagem Definidas",
    "Edificação",
    "count",
    "_vagas",
  ),
  computedField(
    "ed_total_vagas",
    "Total de vagas",
    "Edificação",
    "totalGarageSpaces",
    { hidden: true, disabled: true, displayAs: "number" },
  ),
  textField(
    "condominio",
    "Taxa de condomínio (R$)",
    "Edificação",
    "moneyBR",
  ),
  textField("fracao", "Fração ideal", "Edificação"),
  textField(
    "ed_armarios",
    "Compartimentos com armários",
    "Edificação",
    "number",
  ),
  textField(
    "ed_saloes",
    "Salões de lazer",
    "Edificação",
    "number",
  ),
  selectField(
    "padraoUnidade",
    "Padrão de acabamento",
    "Edificação",
  ),
  selectField(
    "conservacaoUnidade",
    "Estado de conservação",
    "Edificação",
  ),
  dialogField(
    "uic_area_av",
    "Áreas de Construção Averbadas (m²)",
    "Edificação",
    "area",
    "_areasAverbadas",
  ),
  dialogField(
    "uic_area_nav",
    "Áreas de Construção não Averbadas (m²)",
    "Edificação",
    "area",
    "_areasNaoAverbadas",
  ),
  computedField(
    "ed_total_averbada",
    "Total de áreas averbadas (m²)",
    "Edificação",
    "registeredAreaTotal",
    { hidden: true, disabled: true, unit: "m²", displayAs: "area" },
  ),
  computedField(
    "ed_total_nao_averbada",
    "Total de áreas não averbadas (m²)",
    "Edificação",
    "nonRegisteredAreaTotal",
    { hidden: true, disabled: true, unit: "m²", displayAs: "area" },
  ),
  computedField(
    "ed_total_priv",
    "Total de áreas privativas (m²)",
    "Edificação",
    "privateAreaTotal",
    { hidden: true, disabled: true, unit: "m²", displayAs: "area" },
  ),
  computedField(
    "ed_total_desc",
    "Total de áreas descontínuas (m²)",
    "Edificação",
    "discontinuousAreaTotal",
    { hidden: true, disabled: true, unit: "m²", displayAs: "area" },
  ),
  computedField(
    "ed_total_com",
    "Total de áreas comuns (m²)",
    "Edificação",
    "commonAreaTotal",
    { hidden: true, disabled: true, unit: "m²", displayAs: "area" },
  ),
  computedField(
    "ed_total_construida",
    "Total de área construída (m²)",
    "Edificação",
    "totalConstructedArea",
    { hidden: true, disabled: true, unit: "m²", displayAs: "area" },
  ),
  dialogField(
    "divisao",
    "Divisão interna",
    "Edificação",
    "division",
    "_divisaoInterna",
  ),
  dialogField(
    "equipamentos",
    "Equipamentos da Unidade ou Disponíveis para a Unidade no Empreendimento",
    "Edificação",
    "equipment",
    "_equipamentos",
  ),
];

/* ============================================================
 * 6. DADOS AUXILIARES UTILIZADOS PELOS MODAIS UIC
 *
 * Estes identificadores permanecem no estado do laudo e são
 * preenchidos pelos modais, não por controles independentes.
 * ============================================================ */

const auxiliaryAreaAndCountFields: readonly SimilFieldDefinition[] = [
  textField(
    "avPriv",
    "Área averbada privativa unidade",
    "Áreas e vagas — estado auxiliar",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "avDesc",
    "Área averbada privativa descontínua",
    "Áreas e vagas — estado auxiliar",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "avCom",
    "Área averbada comum",
    "Áreas e vagas — estado auxiliar",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "navPriv",
    "Área não averbada privativa unidade",
    "Áreas e vagas — estado auxiliar",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "navDesc",
    "Área não averbada privativa descontínua",
    "Áreas e vagas — estado auxiliar",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "navCom",
    "Área não averbada comum",
    "Áreas e vagas — estado auxiliar",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "ed_subsolos",
    "Quantidade de subsolos",
    "Edificação — estado auxiliar do modal de pavimentos",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "ed_terreos",
    "Quantidade de pavimentos térreos",
    "Edificação — estado auxiliar do modal de pavimentos",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "ed_mezaninos",
    "Quantidade de mezaninos",
    "Edificação — estado auxiliar do modal de pavimentos",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "ed_sobrelojas",
    "Quantidade de sobrelojas",
    "Edificação — estado auxiliar do modal de pavimentos",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "ed_outros_pav",
    "Quantidade de outros pavimentos",
    "Edificação — estado auxiliar do modal de pavimentos",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "ed_coberturas",
    "Quantidade de pavimentos de cobertura",
    "Edificação — estado auxiliar do modal de pavimentos",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "vagasCob",
    "Total de vagas cobertas",
    "Edificação — estado auxiliar do modal de vagas",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "vagasDesc",
    "Total de vagas descobertas",
    "Edificação — estado auxiliar do modal de vagas",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "vcLivre",
    "Vagas cobertas livres",
    "Edificação — estado auxiliar do modal de vagas",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "vcBloq",
    "Vagas cobertas bloqueadas",
    "Edificação — estado auxiliar do modal de vagas",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "vdLivre",
    "Vagas descobertas livres",
    "Edificação — estado auxiliar do modal de vagas",
    "number",
    { hidden: true, disabled: true },
  ),
  textField(
    "vdBloq",
    "Vagas descobertas bloqueadas",
    "Edificação — estado auxiliar do modal de vagas",
    "number",
    { hidden: true, disabled: true },
  ),
];

/* ============================================================
 * 7. TERRENO DA UNIDADE — EXTENSÃO UIC
 * ============================================================ */

const unitTerrainFields: readonly SimilFieldDefinition[] = [
  textField(
    "ter_unidade_area",
    "Área (m²)",
    "Terreno da Unidade",
    "number",
  ),
  textField(
    "ter_unidade_testada",
    "Testada (m)",
    "Terreno da Unidade",
    "number",
  ),
  computedField(
    "ter_unidade_profundidade",
    "Profundidade equivalente (m)",
    "Terreno da Unidade",
    "equivalentDepth",
    { disabled: true, unit: "m", precision: 2, displayAs: "number" },
  ),
  selectField(
    "ter_unidade_posicao",
    "Posição",
    "Terreno da Unidade",
  ),
  selectField(
    "ter_unidade_greide",
    "Cota/Greide",
    "Terreno da Unidade",
  ),
  selectField(
    "ter_unidade_formato",
    "Formato aproximado",
    "Terreno da Unidade",
  ),
  selectField(
    "ter_unidade_inclinacao",
    "Inclinação",
    "Terreno da Unidade",
  ),
  selectField(
    "ter_unidade_cercamento",
    "Cercamento",
    "Terreno da Unidade",
  ),
  selectField(
    "ter_unidade_frente",
    "Cercamento frente",
    "Terreno da Unidade",
  ),
  selectField(
    "ter_unidade_laterais",
    "Cercamento laterais/fundos",
    "Terreno da Unidade",
  ),
  selectField(
    "ter_unidade_vocacao",
    "Vocação principal",
    "Terreno da Unidade",
  ),
  textField(
    "ter_unidade_lados",
    "Lados do terreno",
    "Terreno da Unidade",
  ),
];

/* ============================================================
 * 8. PRÉDIO
 * ============================================================ */

const buildingBlockFields: readonly SimilFieldDefinition[] = [
  selectField("implantacao", "Implantação/Inserção", "Prédio"),
  selectField("destinacao", "Destinação", "Prédio"),
  textField("pavPredio", "Nº de Pavimentos", "Prédio", "number"),
  textField("subsolos", "Nº de Subsolos", "Prédio", "number"),
  textField("elevadores", "Nº de Elevadores", "Prédio", "number"),
  textField("unidadesPredio", "Nº de Unid.", "Prédio", "number"),
  dialogField(
    "ocupacaoTerreo",
    "Ocupação Térreo",
    "Prédio",
    "groundFloorOccupancy",
    "_ocupacaoTerreo",
  ),
  selectField(
    "conservacaoPredio",
    "Estado de Conservação",
    "Prédio",
  ),
  selectField("idade", "Idade Estimada (Anos)", "Prédio"),
  selectField(
    "pisoCirculacao",
    "Piso Áreas de Circulação",
    "Prédio",
  ),
  selectField(
    "paredesCirculacao",
    "Paredes Áreas de Circulação",
    "Prédio",
  ),
  selectField(
    "caracCobertura",
    "Caracterização da Cobertura",
    "Prédio",
  ),
  selectField(
    "padraoPredio",
    "Padrão de Acabamento",
    "Prédio",
  ),
];

/* ============================================================
 * 9. EMPREENDIMENTO / CONDOMÍNIO
 * ============================================================ */

const enterpriseFields: readonly SimilFieldDefinition[] = [
  textField("nPredios", "Nº de prédios", "Empreendimento/Condomínio", "number"),
  textField(
    "totalUnidades",
    "Total de unidades",
    "Empreendimento/Condomínio",
    "number",
  ),
  multiSelectField(
    "ocupTerreno",
    "Ocupação do terreno",
    "Empreendimento/Condomínio",
    "ocupTerreno",
    "_ocupTerreno",
  ),
  selectField(
    "padraoEmp",
    "Padrão do Empreendimento",
    "Empreendimento/Condomínio",
  ),
  multiSelectField(
    "infraEmp",
    "Infraestrutura",
    "Empreendimento/Condomínio",
    "infraEmp",
    "_infraEmp",
  ),
  selectField(
    "conservacaoEmp",
    "Estado de Conservação",
    "Empreendimento/Condomínio",
  ),
];

/* ============================================================
 * 10. TERRENO DO EMPREENDIMENTO
 * ============================================================ */

const enterpriseTerrainFields: readonly SimilFieldDefinition[] = [
  textField("areaTerreno", "Área (m²)", "Terreno do Empreendimento", "text", {
    inputMode: "decimal",
  }),
  textField("testada", "Testada (m)", "Terreno do Empreendimento", "text", {
    inputMode: "decimal",
  }),
  computedField(
    "uicEmpDepth",
    "Profundidade equivalente",
    "Terreno do Empreendimento",
    "equivalentDepth",
    { hidden: true, disabled: true, unit: "m", precision: 2, displayAs: "number" },
  ),
  selectField(
    "posicaoTerreno",
    "Posição",
    "Terreno do Empreendimento",
  ),
  selectField(
    "cota",
    "Cota/Greide",
    "Terreno do Empreendimento",
  ),
  selectField(
    "cercamento",
    "Cercamento",
    "Terreno do Empreendimento",
  ),
  selectField(
    "cercaFrente",
    "Cercamento Frente",
    "Terreno do Empreendimento",
  ),
  selectField(
    "cercaLF",
    "Cercamento Laterais/Fundos",
    "Terreno do Empreendimento",
  ),
  selectField(
    "controle",
    "Controle de Acesso",
    "Terreno do Empreendimento",
  ),
];

/* ============================================================
 * 11. PATOLOGIAS, MANIFESTAÇÃO E REQUISITOS
 * ============================================================ */

const pathologyFields: readonly SimilFieldDefinition[] = [
  selectField(
    "vicios",
    "Vícios de Construção Graves",
    "Patologias e manifestação",
  ),
  selectField(
    "danos",
    "Outros Danos Graves",
    "Patologias e manifestação",
  ),
  selectField(
    "estabilidade",
    "Estabilidade e Solidez",
    "Patologias e manifestação",
  ),
  selectField(
    "habitabilidade",
    "Condições de Habitabilidade",
    "Patologias e manifestação",
  ),
  selectField(
    "garantia",
    "Possibilidade de aceitação como garantia",
    "Patologias e manifestação",
  ),
  selectField(
    "conformidade",
    "Conformidade com a documentação",
    "Patologias e manifestação",
  ),
  dialogField(
    "reqGerais",
    "Não atendeu aos seguintes Requisitos Gerais",
    "Requisitos não atendidos",
    "requirements",
    "_requirements",
  ),
  dialogField(
    "reqFgts",
    "Não atendeu aos seguintes Requisitos do FGTS/MCMV",
    "Requisitos não atendidos",
    "requirements",
    "_requirements",
  ),
  dialogField(
    "justGarantia",
    "Justificativa da negativa",
    "Patologias e manifestação",
    "denialJustification",
    "_denialJustification",
  ),
];

/* ============================================================
 * 12. MERCADO E RESULTADOS
 * ============================================================ */

const marketFields: readonly SimilFieldDefinition[] = [
  selectField("performance", "Performance Percebida", "Mercado e resultados"),
  selectField(
    "ofertas",
    "Nível de Ofertas Verificado no Segmento",
    "Mercado e resultados",
  ),
  selectField(
    "liquidez",
    "Liquidez Inferida para o Imóvel",
    "Mercado e resultados",
  ),
  selectField("metodo", "Método", "Mercado e resultados"),
  selectField(
    "fundamentacao",
    "Grau de Fundamentação",
    "Mercado e resultados",
  ),
  selectField(
    "precisao",
    "Grau de Precisão",
    "Mercado e resultados",
  ),
  selectField(
    "situacao",
    "Situação Descrita e Considerada para Efeito de Avaliação",
    "Mercado e resultados",
  ),
  selectField(
    "tipoValor",
    "Tipo de Valor Determinado",
    "Mercado e resultados",
  ),
  textField(
    "dataRef",
    "Data de Referência da Avaliação",
    "Mercado e resultados",
    "date",
  ),
  textField(
    "areaRef",
    "Área (m²)",
    "Mercado e resultados",
    "number",
  ),
  textField(
    "valorUnit",
    "Valor Unitário (R$/m²)",
    "Mercado e resultados",
    "number",
  ),
  computedField(
    "produtoGlobal",
    "Valor Produto (R$)",
    "Mercado e resultados",
    "globalProductValue",
    { hidden: true, disabled: true, displayAs: "currency", unit: "R$" },
  ),
  textField(
    "valorAvaliacao",
    "Valor de Avaliação",
    "Mercado e resultados",
    "number",
  ),
  textField(
    "valorExtenso",
    "Valor por extenso",
    "Mercado e resultados",
  ),
  textField(
    "valorMin",
    "Valor Mínimo Admissível (NBR 14.653-2)",
    "Mercado e resultados",
    "number",
  ),
  textField(
    "valorMax",
    "Valor Máximo Admissível (NBR 14.653-2)",
    "Mercado e resultados",
    "number",
  ),
  textField(
    "equacao",
    "Equação de regressão",
    "Mercado e resultados",
    "textarea",
    { layout: { fullWidth: true } },
  ),
];

/* ============================================================
 * 13. DOCUMENTOS, INFORMAÇÕES COMPLEMENTARES E SIGNATÁRIOS
 * ============================================================ */

const documentAndSignatoryFields: readonly SimilFieldDefinition[] = [
  dialogField(
    "matriculaCadastro",
    "Matrícula da unidade",
    "Documentos e signatários",
    "matricula",
    "_matricula",
  ),
  textField(
    "documentos",
    "Documentos referentes ao imóvel e/ou trabalho",
    "Documentos e signatários",
    "textarea",
    { layout: { fullWidth: true } },
  ),
  textField(
    "informacoes",
    "Informações complementares",
    "Documentos e signatários",
    "textarea",
    { layout: { fullWidth: true } },
  ),
  textField("rt", "Responsável técnico", "Documentos e signatários"),
  textField("formacao", "Formação", "Documentos e signatários"),
  textField("crea", "CREA / CAU", "Documentos e signatários"),
  textField("cpfMat", "CPF/Matrícula", "Documentos e signatários"),
  textField("empresa", "Empresa", "Documentos e signatários"),
  textField("cnpj", "CNPJ", "Documentos e signatários"),
  textField("repLegal", "Representante Legal", "Documentos e signatários"),
  textField("cpfRep", "CPF", "Documentos e signatários"),
  textField("local", "Local", "Documentos e signatários"),
  textField(
    "dataEmissao",
    "Data de emissão",
    "Documentos e signatários",
    "date",
  ),
  textField(
    "codigo",
    "Código Verificador",
    "Documentos e signatários",
    "text",
    { hidden: true },
  ),
];

/* ============================================================
 * 14. FOTOGRAFIAS
 * ============================================================ */

const photoFields: readonly SimilFieldDefinition[] = [
  photoGalleryField(),
];

/* ============================================================
 * 15. SEÇÕES EFETIVAS DO FORMULÁRIO UIC
 * ============================================================ */

export const similSections = [
  {
    id: "cabecalho",
    title: "Cabeçalho",
    sourceSection: "Cabeçalho",
    order: 1,
    fields: headerFields,
  },
  {
    id: "identificacao",
    title: "Introdução / Identificação",
    sourceSection: "Introdução / Identificação",
    order: 2,
    fields: identificationFields,
  },
  {
    id: "regiao",
    title: "Características da região",
    sourceSection: "Características da região",
    order: 3,
    fields: regionFields,
  },
  {
    id: "edificacao",
    title: "Edificação",
    sourceSection: "Extensão UIC v01 — substitui Unidade avalianda e Áreas e vagas",
    order: 4,
    fields: buildingFields,
  },
  {
    id: "terreno-unidade",
    title: "Terreno da Unidade",
    sourceSection: "Extensão UIC v01",
    order: 5,
    fields: unitTerrainFields,
  },
  {
    id: "predio-empreendimento-terreno",
    title: "Prédio / Empreendimento / Terreno",
    sourceSection: "Prédio / Empreendimento / Terreno",
    order: 6,
    fields: [
      ...buildingBlockFields,
      ...enterpriseFields,
      ...enterpriseTerrainFields,
    ],
  },
  {
    id: "patologias",
    title: "Patologias e manifestação",
    sourceSection: "Patologias e manifestação",
    order: 7,
    fields: pathologyFields,
  },
  {
    id: "mercado",
    title: "Mercado e resultados",
    sourceSection: "Mercado e resultados",
    order: 8,
    fields: marketFields,
  },
  {
    id: "documentos-signatarios",
    title: "Documentos e signatários",
    sourceSection: "Documentos e signatários",
    order: 9,
    fields: documentAndSignatoryFields,
  },
  {
    id: "fotografias",
    title: "Relatório fotográfico",
    sourceSection: "Relatório fotográfico",
    order: 10,
    fields: photoFields,
  },
] as const satisfies readonly TemplateSectionDefinition[];

/* ============================================================
 * 16. CATÁLOGOS DERIVADOS
 * ============================================================ */

/**
 * Campos da estrutura principal, na ordem das seções.
 * Campos auxiliares internos ficam separados em similAuxiliaryFields.
 */
export const similFields: readonly SimilFieldDefinition[] =
  similSections.flatMap((section) => [...section.fields]);

/**
 * Campos internos mantidos para compatibilidade com os dados
 * consumidos pelos modais e pelo renderizador do documento.
 */
export const similAuxiliaryFields: readonly SimilFieldDefinition[] =
  auxiliaryAreaAndCountFields;

/**
 * Índice por identificador para consultas rápidas no motor de templates.
 */
export const similFieldIndex: Readonly<
  Record<SimilFieldId, SimilFieldDefinition>
> = Object.fromEntries(
  [...similFields, ...similAuxiliaryFields].map((field) => [
    field.id,
    field,
  ]),
) as Readonly<Record<SimilFieldId, SimilFieldDefinition>>;

/**
 * Retorna a definição de um campo pelo identificador.
 */
export function getSimilFieldDefinition(
  fieldId: SimilFieldId,
): SimilFieldDefinition | undefined {
  return similFieldIndex[fieldId];
}

/**
 * Retorna todos os campos de uma seção.
 */
export function getSimilSectionFields(
  sectionId: string,
): readonly SimilFieldDefinition[] | undefined {
  return similSections.find((section) => section.id === sectionId)?.fields;
}

/**
 * Relação de identificadores ativos no formulário final.
 */
export const similActiveFieldIds = similFields.map((field) => field.id);

/**
 * Relação de identificadores auxiliares usados pelos controles especiais.
 */
export const similAuxiliaryFieldIds = similAuxiliaryFields.map(
  (field) => field.id,
);
