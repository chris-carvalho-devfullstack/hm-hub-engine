import caixaLogo from "../../assets/caixa-simil-logo.png";
import previewCss from "./SimilDocumentPreview.css?inline";
import {
  buildCombinedDocumentsText,
  parseLegacyMatriculaState,
} from "./matricula";
import type { SimilPhotoAsset } from "./photos";
import type { SimilFormState } from "./types";

const FOOTER_TEXT =
  "Modelo Contingencial - Válido apenas para laudos emitidos em DEZ/2026";

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function textValue(value: unknown): string {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value;
  if (typeof value === "number") return Number.isFinite(value) ? String(value) : "";
  if (typeof value === "boolean") return value ? "Sim" : "Não";
  if (Array.isArray(value)) {
    return value.map(textValue).filter(Boolean).join(", ");
  }
  if (typeof value === "object") {
    return Object.entries(value as Record<string, unknown>)
      .filter(([, item]) => item !== undefined && item !== null && item !== "")
      .map(([key, item]) => `${key}: ${textValue(item)}`)
      .join(" · ");
  }
  return String(value);
}

function htmlText(value: unknown): string {
  return escapeHtml(textValue(value)).replace(/\r?\n/g, "<br>");
}

function parseNumber(value: unknown): number | null {
  const raw = textValue(value).trim();
  if (!raw) return null;

  let normalized = raw
    .replace(/R\$/gi, "")
    .replace(/\s/g, "")
    .replace(/[^\d,.-]/g, "");

  if (!normalized) return null;
  if (normalized.includes(",")) {
    normalized = normalized.replace(/\./g, "").replace(",", ".");
  } else if ((normalized.match(/\./g) ?? []).length > 1) {
    const lastDot = normalized.lastIndexOf(".");
    normalized = normalized.slice(0, lastDot).replace(/\./g, "") + normalized.slice(lastDot);
  }

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

function formatNumber(value: unknown, decimals = 2): string {
  const parsed = parseNumber(value);
  if (parsed === null) return textValue(value);
  return new Intl.NumberFormat("pt-BR", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(parsed);
}

function formatInteger(value: unknown): string {
  const parsed = parseNumber(value);
  if (parsed === null) return textValue(value);
  return new Intl.NumberFormat("pt-BR", {
    maximumFractionDigits: 2,
  }).format(parsed);
}

function formatMoney(value: unknown): string {
  const parsed = parseNumber(value);
  if (parsed === null) return textValue(value);
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(parsed);
}

function formatDate(value: unknown): string {
  const raw = textValue(value).trim();
  if (!raw) return "";

  const iso = /^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/.exec(raw);
  if (iso) return `${iso[3]}/${iso[2]}/${iso[1]}`;

  const br = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(raw);
  return br ? raw : raw;
}

function formatCoordinate(
  values: SimilFormState,
  axis: "latitude" | "longitude",
): string {
  const isLatitude = axis === "latitude";
  const degreesKey = isLatitude ? "latGraus" : "lonGraus";
  const minutesKey = isLatitude ? "latMin" : "lonMin";
  const secondsKey = isLatitude ? "latSeg" : "lonSeg";
  const degrees = textValue(values[degreesKey]).trim();
  const minutes = textValue(values[minutesKey]).trim();
  const seconds = textValue(values[secondsKey]).trim();

  if (!degrees && !minutes && !seconds) {
    return textValue(values[isLatitude ? "lat" : "lon"]);
  }

  const hemisphere = isLatitude
    ? textValue(values.latHem) || "Sul"
    : "Oeste";
  const parts = [
    degrees ? `${degrees}°` : "",
    minutes ? `${minutes}′` : "",
    seconds ? `${seconds}″` : "",
    hemisphere,
  ].filter(Boolean);

  return parts.join(" ");
}

function displayValue(values: SimilFormState, fieldId: string): string {
  const value = values[fieldId];

  if (fieldId === "lat") return formatCoordinate(values, "latitude");
  if (fieldId === "lon") return formatCoordinate(values, "longitude");

  if (["dataVistoria", "dataRef", "dataEmissao", "matData"].includes(fieldId)) {
    return formatDate(value);
  }

  if (["condominio", "valorUnit", "valorAvaliacao", "valorMin", "valorMax"].includes(fieldId)) {
    return formatMoney(value);
  }

  if ([
    "areaTerreno",
    "testada",
    "ter_unidade_area",
    "ter_unidade_testada",
    "ter_unidade_profundidade",
    "avPriv",
    "avDesc",
    "avCom",
    "navPriv",
    "navDesc",
    "navCom",
    "ed_total_averbada",
    "ed_total_nao_averbada",
    "ed_total_priv",
    "ed_total_desc",
    "ed_total_com",
    "ed_total_construida",
    "areaRef",
  ].includes(fieldId)) {
    return formatNumber(value);
  }

  if (["ed_subsolos", "ed_terreos", "ed_mezaninos", "ed_sobrelojas", "ed_outros_pav", "ed_coberturas", "ed_total_pav", "vagasCob", "vagasDesc", "ed_total_vagas", "ed_armarios", "ed_saloes", "nPredios", "totalUnidades"].includes(fieldId)) {
    return formatInteger(value);
  }

  return textValue(value);
}

function cell(label: string, value: unknown, className = "r1"): string {
  return `<div class="${className}"><b>${escapeHtml(label)}</b><span class="value">${htmlText(value)}</span></div>`;
}

function bx(
  values: SimilFormState,
  label: string,
  fieldId: string,
  className = "r1",
): string {
  const selectable = ["ocupTerreno", "infraEmp"].includes(fieldId);
  const minHeight = [
    "categoria", "uf", "municipio", "distrito", "bairro", "endereco",
    "cadMunicipal", "finalidade", "objetivo", "interessado", "pressupostos",
  ].includes(fieldId);
  const classes = [className, minHeight ? "min-field-10mm" : "", selectable ? "multi-select-v55" : ""]
    .filter(Boolean)
    .join(" ");
  const selectableAttrs = selectable
    ? ` data-multi-key="${escapeHtml(fieldId)}" role="button" tabindex="0" title="Seleção registrada no formulário"`
    : "";
  return `<div class="${classes}"${selectableAttrs}><b>${escapeHtml(label)}</b><span class="value">${htmlText(displayValue(values, fieldId))}</span></div>`;
}

function gridRow(content: string, columns: string, className = "sg"): string {
  return `<div class="${className}" style="grid-template-columns:${columns}">${content}</div>`;
}

function similHeader(values: SimilFormState, pageNumber: number, totalPages: number): string {
  return `<div class="simil-head">
    <img src="${escapeHtml(caixaLogo)}" alt="Logomarca CAIXA">
    <div class="simil-meta">
      <div class="simil-top">
        <div class="t">LAUDO DE AVALIAÇÃO</div>
        <div></div>
        <div class="no">OS nº</div>
        <div>${htmlText(displayValue(values, "modeloNo"))} ${htmlText(displayValue(values, "versao"))}</div>
      </div>
      <div class="simil-fields">
        <div><b>Modelo</b>Simplificado de uso restrito</div>
        <div><b>Grupo</b>Unidade Isolada Construção</div>
        <div><b>Grau de Sigilo</b>${htmlText(displayValue(values, "sigilo") || "#INTERNO.CAIXA")}</div>
        <div><b>Folha</b>${pageNumber} de ${totalPages}</div>
      </div>
    </div>
  </div>`;
}

function uicBox(values: SimilFormState, label: string, fieldId: string): string {
  return `<div class="cell r1"><b>${escapeHtml(label)}</b><span class="value">${htmlText(displayValue(values, fieldId))}</span></div>`;
}

function uicRow(
  values: SimilFormState,
  fields: readonly (readonly [string, string])[],
  className = "uic-row",
): string {
  const content = fields.map(([fieldId, label]) => uicBox(values, label, fieldId)).join("");
  return gridRow(content, `repeat(${fields.length},minmax(0,1fr))`, `sg ${className}`);
}

function uicGroupCell(
  values: SimilFormState,
  title: string,
  subfields: readonly (readonly [string, string])[],
): string {
  const subgrid = subfields.map(([fieldId, label]) => {
    const value = displayValue(values, fieldId);
    return `<div class="uic-subcell"><b>${escapeHtml(label)}</b><span class="value">${htmlText(value)}</span></div>`;
  }).join("");

  return `<div class="cell r1 uic-group-cell">
    <b class="uic-group-title">${escapeHtml(title)}</b>
    <div class="uic-subgrid" style="grid-template-columns:repeat(${subfields.length},minmax(0,1fr))">${subgrid}</div>
  </div>`;
}

function reportEd(values: SimilFormState): string {
  const floors: readonly (readonly [string, string])[] = [
    ["ed_subsolos", "Nº Subsolos"],
    ["ed_terreos", "Nº Térreos"],
    ["ed_mezaninos", "Nº Mezaninos"],
    ["ed_sobrelojas", "Nº Sobrelojas"],
    ["ed_outros_pav", "Nº Pav. Outros"],
    ["ed_coberturas", "Nº Coberturas"],
    ["ed_total_pav", "Qtd. Pavimentos da Unidade"],
  ];

  const wet = uicGroupCell(values, "Áreas molhadas", [
    ["pisosMolhados", "Pisos"],
    ["paredesMolhadas", "Paredes internas"],
  ]);
  const dry = uicGroupCell(values, "Áreas secas", [["pisosSecos", "Pisos"]]);
  const garage = uicGroupCell(values, "Vagas de Garagem Definidas", [
    ["vagasCob", "Total Cobertas"],
    ["vagasDesc", "Total Descobertas"],
    ["ed_total_vagas", "Total"],
  ]);

  return `<div class="simil-section asset-subtitle">Edificação</div>
    ${uicRow(values, [
      ["ed_insercao", "Implantação/Inserção"],
      ["vistoria", "Vistoria"],
      ["dataVistoria", "Data da vistoria"],
      ["ocupacao", "Ocupação"],
      ["ed_uso", "Uso"],
      ["ed_teto", "Teto"],
      ["ed_cobertura", "Cobertura"],
    ])}
    ${uicRow(values, [
      ["ed_paredes", "Paredes externas"],
      ["fachada", "Fachada principal"],
      ["demaisFachadas", "Demais fachadas"],
      ["esquadrias", "Esquadrias fachada principal"],
      ["demaisEsquadrias", "Demais esquadrias"],
    ])}
    ${gridRow(
      `${wet}${dry}${uicBox(values, "Idade estimada", "ed_idade")}`,
      "2fr 1fr 1fr",
      "sg uic-row",
    )}
    ${uicRow(values, floors)}
    ${gridRow(
      `${uicBox(values, "Locação no terreno", "ed_localizacao")}${uicBox(values, "Vista panorâmica", "ed_vista")}${uicBox(values, "Orientação solar", "ed_orientacao")}${garage}${uicBox(values, "Taxa de condomínio (R$)", "condominio")}${uicBox(values, "Fração ideal", "fracao")}`,
      "1fr 1fr 1fr 3fr 1fr 1fr",
      "sg uic-row",
    )}
    ${uicRow(values, [
      ["ed_armarios", "Compartimentos com armários"],
      ["ed_saloes", "Salões de lazer"],
      ["padraoUnidade", "Padrão de acabamento"],
      ["conservacaoUnidade", "Estado de conservação"],
    ])}
    ${gridRow(uicGroupCell(values, "Áreas de Construção Averbadas (m²)", [
      ["avPriv", "Privativa Unidade"],
      ["avDesc", "Privativa Descontínua"],
      ["avCom", "Comuns"],
      ["ed_total_averbada", "Total Averbada"],
    ]), "1fr", "sg uic-row")}
    ${gridRow(uicGroupCell(values, "Áreas de Construção não Averbadas (m²)", [
      ["navPriv", "Privativa Unidade"],
      ["navDesc", "Privativa Descontínua"],
      ["navCom", "Comuns"],
      ["ed_total_nao_averbada", "Total Não Averbada"],
    ]), "1fr", "sg uic-row")}`;
}

function reportEdContinuation(values: SimilFormState): string {
  return `${gridRow(
    uicGroupCell(values, "Áreas de Construção Totais (m²)", [
      ["ed_total_priv", "Privativa Unidade"],
      ["ed_total_desc", "Privativa Descontínua"],
      ["ed_total_com", "Comuns"],
      ["ed_total_construida", "Total Construída"],
    ]),
    "1fr",
    "sg uic-row uic-continuation",
  )}
  ${uicRow(values, [["divisao", "Divisão interna"]], "uic-row uic-division-row")}`;
}

function reportTer(values: SimilFormState): string {
  const terrainFields: readonly (readonly [string, string])[] = [
    ["ter_unidade_area", "Área (m²)"],
    ["ter_unidade_testada", "Testada (m)"],
    ["ter_unidade_profundidade", "Profundidade equivalente (m)"],
    ["ter_unidade_posicao", "Posição"],
    ["ter_unidade_greide", "Cota/Greide"],
    ["ter_unidade_formato", "Formato aproximado"],
    ["ter_unidade_inclinacao", "Inclinação"],
    ["ter_unidade_cercamento", "Cercamento"],
    ["ter_unidade_frente", "Cercamento frente"],
    ["ter_unidade_laterais", "Cercamento laterais/fundos"],
    ["ter_unidade_vocacao", "Vocação principal"],
    ["ter_unidade_lados", "Lados do terreno"],
  ];

  return `<div class="simil-section asset-subtitle">Terreno da Unidade</div>
    ${uicRow(values, terrainFields.slice(0, 6))}
    ${uicRow(values, terrainFields.slice(6, 11))}
    ${uicRow(values, terrainFields.slice(11), "uic-row uic-terrain-sides")}`;
}

function renderPage1(values: SimilFormState, photos: readonly SimilPhotoAsset[]): string {
  const coverPhoto = photos[0];
  const coverImage = coverPhoto?.previewUrl
    ? `<img src="${escapeHtml(coverPhoto.previewUrl)}" alt="Fotografia do imóvel">`
    : "";

  return `<div class="simil-section">INTRODUÇÃO / IDENTIFICAÇÃO</div>
    <div style="display:grid;grid-template-columns:57% 41%;gap:2%">
      <div>
        ${gridRow(
          `${bx(values, "Categoria", "categoria")}${bx(values, "UF", "uf")}${bx(values, "Município do imóvel", "municipio")}`,
          "46% 9% 45%",
          "sg intro-smooth",
        )}
        ${gridRow(
          `${bx(values, "Distrito / Localidade / Cidade", "distrito")}${bx(values, "Bairro", "bairro")}`,
          "52% 48%",
          "sg intro-smooth",
        )}
        ${gridRow(bx(values, "Endereço do imóvel", "endereco", "r2"), "1fr", "sg intro-smooth")}
        ${gridRow(
          `${bx(values, "Latitude", "lat", "r2")}${bx(values, "Longitude", "lon", "r2")}${bx(values, "Datum", "datum", "r2")}${bx(values, "CEP", "cep", "r2")}${bx(values, "Finalidade", "finalidade", "r2")}${bx(values, "Objetivo", "objetivo", "r2")}`,
          "24% 24% 10% 10% 16% 16%",
          "sg intro-smooth intro-objective-row",
        )}
        ${gridRow(
          `${bx(values, "Cad.Munic.", "cadMunicipal")}${bx(values, "Interessado", "interessado")}${bx(values, "Pressupostos, Ressalvas e Fatores Limitantes", "pressupostos", "r2")}`,
          "25% 25% 50%",
          "sg intro-smooth",
        )}
      </div>
      <div class="photo-main">${coverImage}</div>
    </div>
    <div class="simil-section">CARACTERÍSTICAS DA REGIÃO</div>
    ${gridRow(bx(values, "Infraestrutura Urbana", "infraUrbana"), "1fr", "sg min-row-62 v677-region-photo-border")}
    ${gridRow(
      `${bx(values, "Serviços Públicos e Comunitários", "servicos")}${bx(values, "Padrão das Edificações na Região", "padraoRegiao")}`,
      "69% 31%",
      "sg min-row-62 v677-region-photo-border",
    )}
    ${gridRow(
      `${bx(values, "Usos Predominantes no Logradouro", "usosLogradouro")}${bx(values, "Via de Acesso ao Endereço", "viaAcesso")}`,
      "74% 26%",
      "sg min-row-62 v677-region-photo-border",
    )}
    ${gridRow(
      `${bx(values, "Região no Contexto Urbano", "contextoUrbano")}${bx(values, "Influências Valorizantes", "influVal")}${bx(values, "Influências Desvalorizantes", "influDes")}`,
      "29% 29% 42%",
      "sg min-row-62 v677-region-photo-border",
    )}
    <div class="simil-section">CARACTERÍSTICAS DO IMÓVEL</div>
    ${reportEd(values)}`;
}

function renderEnterpriseTerrain(values: SimilFormState): string {
  const terrainDepth = (() => {
    const area = parseNumber(values.areaTerreno);
    const front = parseNumber(values.testada);
    return area !== null && front !== null && front > 0
      ? formatNumber(area / front)
      : "";
  })();

  return `<div class="simil-section asset-subtitle">Empreendimento/Condomínio</div>
    ${gridRow(
      `${bx(values, "Nº de prédios", "nPredios")}${bx(values, "Total de unidades", "totalUnidades")}${bx(values, "Ocupação do terreno", "ocupTerreno")}${bx(values, "Padrão do Empreendimento", "padraoEmp")}`,
      "10% 12% 55% 23%",
      "sg min-row-62 emp-row-v684",
    )}
    ${gridRow(
      `<div style="min-width:0">${bx(values, "Infraestrutura", "infraEmp")}</div>${bx(values, "Estado de Conservação", "conservacaoEmp")}`,
      "77% 23%",
      "sg min-row-62 emp-row-v684",
    )}
    <div class="simil-section asset-subtitle">Terreno do Empreendimento</div>
    ${gridRow(
      `${bx(values, "Área (m²)", "areaTerreno")}${bx(values, "Testada (m)", "testada")}<div class="r1"><b>Profundidade Equivalente</b><span class="value">${escapeHtml(terrainDepth)}</span></div>${bx(values, "Posição", "posicaoTerreno")}${bx(values, "Cota/Greide", "cota")}`,
      "17% 17% 29% 19% 18%",
      "sg min-row-62 terreno-row-v685",
    )}
    ${gridRow(
      `${bx(values, "Cercamento", "cercamento")}${bx(values, "Cercamento Frente", "cercaFrente")}${bx(values, "Cercamento Laterais/Fundos", "cercaLF")}${bx(values, "Controle de Acesso", "controle")}`,
      "22% 24% 29% 25%",
      "sg min-row-62 terreno-row-v685",
    )}`;
}

function renderPage2(values: SimilFormState): string {
  const pathologyHeading = "PATOLOGIAS E DEFICIÊNCIAS DE ENGENHARIA E/OU ARQUITETURA, RELATIVAS AOS PADRÕES ESTABELECIDOS PELA CAIXA";
  const guaranteeHeading = "MANIFESTAÇÃO SOBRE A POSSIBILIDADE DE ACEITAÇÃO DO BEM COMO GARANTIA E A SUA CONFORMIDADE COM A DOCUMENTAÇÃO E ATENDIMENTO AOS REQUISITOS MÍNIMOS DE ENGENHARIA/ARQUITETURA ESTABELECIDOS PELA CAIXA";

  return `${reportEdContinuation(values)}
    ${gridRow(bx(values, "Equipamentos da Unidade ou Disponíveis para a Unidade no Empreendimento", "equipamentos", "r2"), "1fr")}
    ${reportTer(values)}
    ${renderEnterpriseTerrain(values)}
    <div class="simil-section">${pathologyHeading}</div>
    <div style="font:700 6pt Arial">Com Base na Vistoria Observamos ou com Base na Situação Paradigma (se for o Caso) Consideramos:</div>
    ${gridRow(
      `${bx(values, "Vícios de Construção Graves", "vicios", "r2")}${bx(values, "Outros Danos Graves", "danos", "r2")}${bx(values, "Estabilidade e Solidez", "estabilidade", "r2")}${bx(values, "Condições de Habitabilidade", "habitabilidade", "r2")}`,
      "repeat(4,1fr)",
      "sg min-row-62 patologias-row-v686",
    )}
    <div class="simil-section">${guaranteeHeading}</div>
    <div style="font:6pt Arial">Com Base nos Subsídios Disponíveis, Resumidos no Presente Laudo, do Ponto de Vista de Engenharia e Arquitetura, no que se Refere à Possibilidade de Aceitação do Imóvel como Garantia:</div>
    ${gridRow(
      `<div class="r2 manifestacao-garantia-conteudo"><b></b>${htmlText(displayValue(values, "garantia"))}${textValue(values.justGarantia) ? `<br><div class="justificativa-negativa-inline">${htmlText(displayValue(values, "justGarantia"))}</div>` : ""}</div>${bx(values, "O imóvel tal como considerado para efeito de avaliação:", "conformidade", "r2")}`,
      "1fr",
      "sg manifestacao-row-v687",
    )}`;
}

function renderPage3(values: SimilFormState): string {
  const area = parseNumber(values.areaRef) ?? 0;
  const unitPrice = parseNumber(values.valorUnit) ?? 0;
  const product = area * unitPrice;
  const extendedValue = textValue(values.valorExtenso).trim();

  return `${gridRow(
    `${bx(values, "Não atendeu aos seguintes Requisitos Gerais:", "reqGerais", "r2")}${bx(values, "Não atendeu aos seguintes Requisitos do FGTS/MCMV:", "reqFgts", "r2")}`,
    "1fr",
    "sg manifestacao-row-v687",
  )}
    <div class="simil-section">DIAGNÓSTICO RESUMIDO DE MERCADO</div>
    ${gridRow(
      `${bx(values, "Performance Percebida", "performance")}${bx(values, "Nível de Ofertas Verificado no Segmento", "ofertas")}${bx(values, "Liquidez Inferida para o Imóvel", "liquidez")}`,
      "repeat(3,1fr)",
      "sg diagnostico-mercado-row-v688",
    )}
    <div class="simil-section">ESPECIFICAÇÕES</div>
    ${gridRow(
      `${bx(values, "Método", "metodo")}${bx(values, "Grau de Fundamentação", "fundamentacao")}${bx(values, "Grau de Precisão", "precisao")}`,
      "1fr 1fr 1fr",
      "sg especificacoes-row-v689",
    )}
    <div class="simil-section">RESULTADOS</div>
    ${gridRow(
      `${bx(values, "Situação Descrita e Considerada para Efeito de Avaliação", "situacao", "r2")}${bx(values, "Tipo de Valor Determinado", "tipoValor", "r2")}${bx(values, "Data de Referência da Avaliação", "dataRef", "r2")}`,
      "38% 31% 31%",
      "sg resultados-cabecalho-v6810",
    )}
    <div class="simil-section asset-subtitle">Avaliação global</div>
    <div class="avaliacao-global-equacao resultados-global-v6810">
      <div class="avaliacao-global-bloco"><div class="avaliacao-global-rotulo">Área (m²)</div><div class="avaliacao-global-valor">${escapeHtml(formatNumber(values.areaRef))}</div></div>
      <div class="avaliacao-global-operador">×</div>
      <div class="avaliacao-global-bloco"><div class="avaliacao-global-rotulo">Valor Unitário (R$/m²)</div><div class="avaliacao-global-valor">${escapeHtml(formatMoney(values.valorUnit))}</div></div>
      <div class="avaliacao-global-operador">=</div>
      <div class="avaliacao-global-bloco avaliacao-global-resultado"><div class="avaliacao-global-rotulo">Valor Produto (R$)</div><div class="avaliacao-global-valor">${escapeHtml(formatMoney(product))}</div></div>
    </div>
    ${gridRow(
      `${cell("Avaliação Itemizada", "", "r3")}<div class="r1 valor-avaliacao-linha-v6827"><span class="valor-avaliacao-rotulo-v6827">Valor de Avaliação</span><span class="valor-avaliacao-resultado-v6828">${escapeHtml(formatMoney(values.valorAvaliacao))}${extendedValue ? ` (${escapeHtml(extendedValue)})` : ""}</span></div>`,
      "1fr",
      "sg resultados-itemizada-v6810",
    )}
    ${gridRow(
      `<div class="r2 limite-monetario-v6829"><b>Valor Mínimo Admissível (NBR 14.653-2)</b><span>${escapeHtml(formatMoney(values.valorMin))}</span></div><div class="r2 limite-monetario-v6829"><b>Valor Máximo Admissível (NBR 14.653-2)</b><span>${escapeHtml(formatMoney(values.valorMax))}</span></div>`,
      "1fr 1fr",
      "sg resultados-limites-v6810",
    )}`;
}

function renderPage4(values: SimilFormState): string {
  return `<div class="simil-section signatarios-titulo-v6826">SIGNATÁRIOS</div>
    ${gridRow(
      `${bx(values, "Responsável técnico", "rt", "r2")}${bx(values, "Formação", "formacao", "r2")}${bx(values, "CREA / CAU", "crea", "r2")}${bx(values, "CPF/Matrícula", "cpfMat", "r2")}`,
      "29% 31% 23% 17%",
      "sg signatarios-row-v6811 signatarios-row1-v6811",
    )}
    ${gridRow(
      `${bx(values, "Empresa", "empresa", "r2")}${bx(values, "CNPJ", "cnpj", "r2")}${bx(values, "Representante Legal", "repLegal", "r2")}${bx(values, "CPF", "cpfRep", "r2")}`,
      "29% 31% 23% 17%",
      "sg signatarios-row-v6811 signatarios-row2-v6811",
    )}
    <div class="assinaturas-v6837" style="display:grid;grid-template-columns:repeat(4,1fr);gap:4mm;margin-top:30mm;font:8pt Arial">
      <div class="assinatura-item-v6839"><span class="assinatura-conteudo-v6839">${escapeHtml(formatDate(values.dataEmissao)) || "&nbsp;"}</span><div class="linha-assinatura-v6839"></div><span>Data</span></div>
      <div class="assinatura-item-v6839"><span class="assinatura-conteudo-v6839">&nbsp;</span><div class="linha-assinatura-v6839"></div><span>Responsável Técnico</span></div>
      <div class="assinatura-item-v6839"><span class="assinatura-conteudo-v6839">&nbsp;</span><div class="linha-assinatura-v6839"></div><span>Representante Legal</span></div>
      <div class="assinatura-item-v6839"><span class="assinatura-conteudo-v6839">&nbsp;</span><div class="linha-assinatura-v6839"></div><span>Outros</span></div>
    </div>`;
}

function renderPage5(values: SimilFormState): string {
  const combinedDocuments = buildCombinedDocumentsText(
    parseLegacyMatriculaState(values),
    values.documentos,
  );
  const contract = textValue(values.contrato).trim();
  const complementaryInfo = [
    contract ? `Número do Contrato: ${contract}` : "",
    textValue(values.informacoes),
  ].filter(Boolean).join("\n");

  return `<div class="simil-section">DOCUMENTOS REFERENTES AO IMÓVEL E/OU AO TRABALHO</div>
    ${gridRow(`<div class="r4"><b></b><span>${htmlText(combinedDocuments)}</span></div>`, "1fr", "sg documentos-row-v6812 altura-reduzida-v6834")}
    <div class="simil-section">EQUAÇÃO DE REGRESSÃO</div>
    ${gridRow(bx(values, "", "equacao", "r4"), "1fr", "sg equacao-row-v6834 altura-reduzida-v6834")}
    <div class="simil-section">INFORMAÇÕES COMPLEMENTARES</div>
    ${gridRow(`<div class="r4"><b></b><span>${htmlText(complementaryInfo)}</span></div>`, "1fr", "sg informacoes-row-v6813")}`;
}

function renderPhotoPage(photos: readonly SimilPhotoAsset[]): string {
  const slots = Array.from({ length: 6 }, (_, index) => {
    const photo = photos[index];
    if (!photo) {
      return `<div class="pbox"><div></div><div class="pcap"></div></div>`;
    }

    const source = photo.previewUrl ?? "";
    const image = source
      ? `<img src="${escapeHtml(source)}" alt="Fotografia ${index + 1}">`
      : "<div></div>";

    return `<div class="pbox">${image}<div class="pcap">${htmlText(photo.caption)}</div></div>`;
  }).join("");

  return `<div class="simil-section">RELATÓRIO FOTOGRÁFICO</div><div class="photo6">${slots}</div>`;
}

export function renderSimilDocument(
  values: SimilFormState,
  photos: readonly SimilPhotoAsset[],
): string {
  const orderedPhotos = [...photos].sort((a, b) => a.position - b.position);
  const photoChunks: SimilPhotoAsset[][] = [];

  for (let index = 0; index < orderedPhotos.length; index += 6) {
    photoChunks.push(orderedPhotos.slice(index, index + 6));
  }
  if (photoChunks.length === 0) photoChunks.push([]);

  const pageBodies = [
    renderPage1(values, orderedPhotos),
    renderPage2(values),
    renderPage3(values),
    renderPage4(values),
    renderPage5(values),
    ...photoChunks.map(renderPhotoPage),
  ];

  const totalPages = pageBodies.length;
  return pageBodies.map((body, index) => `
    <section class="page">
      ${similHeader(values, index + 1, totalPages)}
      ${body}
      <div class="simil-footer">${FOOTER_TEXT}</div>
    </section>
  `).join("");
}

export function openSimilDocumentPreviewWindow(
  values: SimilFormState,
  photos: readonly SimilPhotoAsset[],
): void {
  const openedWindow = window.open("", "_blank");
  if (!openedWindow) {
    window.alert(
      "O navegador bloqueou a nova janela. Permita pop-ups para este endereço e tente novamente.",
    );
    return;
  }

  const popupWindow: Window = openedWindow;

  const documentHtml = renderSimilDocument(values, photos);
  const popupHtml = `<!doctype html>
    <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Laudo de Avaliação — CAIXA SIMIL</title>
        <style>${previewCss}
          html, body { margin: 0; padding: 0; background: #e9eef2; }
          body { padding: 18px; }
          .print-toolbar {
            position: sticky;
            top: 0;
            z-index: 1000;
            display: flex;
            justify-content: flex-end;
            gap: 8px;
            padding: 10px 14px;
            margin: -18px -18px 18px;
            border-bottom: 1px solid #c9d1d7;
            background: rgba(255,255,255,.96);
            font: 12px Arial, sans-serif;
          }
          .print-toolbar button {
            border: 0;
            border-radius: 4px;
            padding: 9px 13px;
            color: #fff;
            background: #001E62;
            font: 700 12px Arial, sans-serif;
            cursor: pointer;
          }
          .print-toolbar .secondary { background: #536b7b; }
          @media print {
            html, body { margin: 0 !important; padding: 0 !important; background: #fff !important; }
            .print-toolbar { display: none !important; }
          }
        </style>
      </head>
      <body>
        <div class="print-toolbar">
          <button type="button" onclick="window.print()">Imprimir / Salvar PDF</button>
          <button type="button" class="secondary" onclick="window.close()">Fechar</button>
        </div>
        <div id="preview">${documentHtml}</div>
      </body>
    </html>`;

  popupWindow.document.open();
  popupWindow.document.write(popupHtml);
  popupWindow.document.close();
}
