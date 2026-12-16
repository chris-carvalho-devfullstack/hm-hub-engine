
/**
 * HMHub Engenharia
 * CAIXA SIMIL — Unidade Isolada Construção
 *
 * Catálogo de domínios e listas de seleção extraídos do HTML
 * Laudo_SIMIL_Unidade_Isolada_Construcao_Contingencia.html
 *
 * Regras:
 * - Preservar grafia e ordem das opções de origem.
 * - Não corrigir silenciosamente textos do modelo.
 * - Manter separados domínios originais e extensões posteriores.
 * - Utilizar os domínios finais no editor.
 */

import type {
  DomainSource,
  RequirementGroupDefinition,
  TemplateOptionDomain,
} from "./types";

/* ============================================================
 * 1. FUNÇÃO AUXILIAR
 * ============================================================
 */

type DomainDefinition = Omit<TemplateOptionDomain, "id">;

function domain(
  source: DomainSource,
  options: readonly string[],
  description?: string,
): DomainDefinition {
  return description === undefined
    ? { source, options }
    : { source, options, description };
}

/**
 * Acrescenta automaticamente o identificador do domínio.
 *
 * O identificador é obtido da chave do objeto:
 * categoria, vistoria, ocupacao etc.
 */
function withDomainIds<
  const T extends Record<string, DomainDefinition>,
>(
  definitions: T,
): {
  readonly [K in keyof T]: TemplateOptionDomain;
} {
  const entries = Object.entries(definitions).map(
    ([id, definition]) => [
      id,
      { id, ...definition },
    ],
  );

  return Object.fromEntries(entries) as {
    readonly [K in keyof T]: TemplateOptionDomain;
  };
}

/* ============================================================
 * 2. DOMÍNIOS EFETIVOS DO TEMPLATE
 *
 * Inclui os domínios originais que continuam em uso e os
 * domínios substituídos ou ampliados pelas extensões UIC.
 * ============================================================
 */

export const similDomains = withDomainIds({
  // ----------------------------------------------------------
  // Cabeçalho e identificação
  // ----------------------------------------------------------

  sigilo: domain("original", [
    "#EXTERNO.CONFIDENCIAL",
    "#PUBLICO",
    "#EXTERNO.RESTRITO",
    "#INTERNO.TODOS",
    "#INTERNO.CAIXA",
    "#INTERNO.CONFIDENCIAL",
  ]),

  categoria: domain(
    "extension",
    [
      "Casa",
      "Village",
      "Shopping",
      "Galpão",
      "Galpão Industrial",
      "Loja Prédio",
      "Prédio",
      "Loja Galpão",
      "Outros, Vide Inform. Complem.",
    ],
    "Domínio substituído pela extensão Unidade Isolada Construção v01.",
  ),

  finalidade: domain("original", [
    "Garantia",
    "Locação",
    "Análise",
    "Aquisição",
    "Alienação",
    "Renegociação de Dívidas",
    "Revisionamento",
    "Monitoramento",
    "Atualização de Balanço",
    "Seguro",
    "Outros, Vide Inform. Complem.",
    "Aquisição de terreno e construção",
    "Construção em terreno próprio",
    "Melhoria/Reforma/Ampliação/Conclusão",
    "Adjudicado",
    "Patrimonial Caixa",
  ]),

  objetivo: domain("original", [
    "Valor de Compra e Venda",
    "Valor Locativo Mensal",
    "Custo de Reprodução",
    "Custo de Reedição",
    "Valor Econômico",
    "Outros, Vide Inform. Complem.",
    "Análise de Viabilidade Técnica",
  ]),

  interessado: domain(
    "extension",
    [
      "Cliente Agência ou de CCA",
      "GIHAB",
      "Unidade CAIXA",
      "Terceiros",
      "Outros Vide Inform. Complem.",
      "GEHPA",
    ],
    "Domínio acrescentado pela extensão v18.",
  ),

  pressupostos: domain("original", [
    "Imóvel Considerado na Sua Real Condição",
    "Situação Paradígma: Terreno com Benfeitorias Considerado Vazio",
    "Situação Paradigma: Imóvel Não Construído ou Inacabado Considerado Pronto",
    "Situação Paradígma: Imóvel como se Encontrava em Data de Referência Pretérita",
    "Situação Paradígma: Imóvel Caracterizado pelos Imóveis Assemelhados e ou Documentação",
    "Outros Vide Inform. Complem.",
    "Terreno Considerado Vazio e Imóvel Proposto Considerado Pronto",
    "Imóvel Proposto Considerado Pronto",
    "Situação Paradígma: Imóvel considerado como os imóveis assemelhados e/ou tal como descrito na documentação",
    "Situação Paradigma: Vistoria Virtual",
  ]),

  // ----------------------------------------------------------
  // Características da região
  // ----------------------------------------------------------

  padraoRegiao: domain("original", [
    "Alto (superior, luxo)",
    "Alto (por predominância)",
    "Normal (c/ aspectos de alto)",
    "Normal (forte predominância)",
    "Normal (c/ aspectos de baixo)",
    "Baixo",
    "Mínimo",
  ]),

  influVal: domain("original", [
    "Sem Destaque",
    "Shopping",
    "Comércio",
    "Orla",
    "Estação de Metrô/Trem",
    "Indústria",
    "Parques",
    "Clubes",
    "Empreendimentos",
    "Outros, Vide Inform. Compl.",
  ]),

  influDes: domain("original", [
    "Sem Destaque",
    "Área de Desmoronamento",
    "Aterro Sanitário/Lixão",
    "Estação de Tratamento de Esgoto",
    "Estação Metrô/Trem",
    "Subhabitação",
    "Torre Telefonia ou Energia",
    "Empreendimento",
    "Indústria",
    "Área Inundável",
    "Outros, Vide Inform. Complem.",
    "Presídios",
    "Feira Livre",
  ]),

  viaAcesso: domain("original", [
    "Arterial ou Principal",
    "Coletora ou Secundária",
    "Local",
    "Rodovia",
    "Vicinal",
    "Outros, Vide Inform. Compl.",
  ]),

  contextoUrbano: domain("original", [
    "Região Central",
    "Região Não Central",
    "Ocupação Periférica/Suburbana",
    "Não Inserido na Malha",
    "Outros, Vide Inform. Compl.",
  ]),

  // ----------------------------------------------------------
  // Vistoria e ocupação
  // ----------------------------------------------------------

  vistoria: domain(
    "extension",
    [
      "Interna e Externa",
      "Somente Externa",
      "Não Realizada",
      "Outras",
    ],
    "A extensão UIC substitui o domínio original.",
  ),

  ocupacao: domain(
    "extension",
    [
      "Ocupado",
      "Desocupado",
      "Não Constatado",
      "Desocupado (aparentemente foi ocupado)",
      "Outros, Vide Inform. Compl.",
    ],
    "A extensão UIC substitui o domínio original.",
  ),

  // ----------------------------------------------------------
  // Edificação — extensão UIC
  // ----------------------------------------------------------

  ed_insercao: domain("extension", [
    "Isolado",
    "Isolado (parte de empreend. não condominial)",
    "Condomínio",
  ]),

  ed_uso: domain("extension", [
    "Residencial Unifamiliar",
    "Residencial Multifamiliar",
    "Residencial-Comercial/Institucional",
    "Comercial/Institucional",
    "Industrial",
    "Industrial-Comercial/Institucional",
    "Outros, Vide Inform. Compl.",
  ]),

  ed_teto: domain("extension", [
    "Telhado aparente",
    "Forro de PVC",
    "Forro de gesso",
    "Forro de aglomerado",
    "Forro de madeira",
    "Forro metálico",
    "Forro outros",
    "Laje",
    "Outros, Vide Inform. Compl.",
  ]),

  ed_cobertura: domain("extension", [
    "Telha de fibrocimento, sem laje",
    "Telha metálica, sem laje",
    "Telha de barro, sem laje",
    "Telha de concreto, sem laje",
    "Telha de fibrocimento, com laje",
    "Telha metálica, com laje",
    "Telha de barro, com laje",
    "Telha de concreto, com laje",
    "Laje impermeabilizada",
    "Outros, Vide Inform. Compl.",
  ]),

  ed_paredes: domain("extension", [
    "Alvenaria",
    "Gesso",
    "Madeira",
    "Concreto",
    "Aço",
    "Outras",
  ]),

  ed_localizacao: domain("extension", [
    "Isolada",
    "Justaposta",
    "Geminada",
  ]),

  ed_vista: domain("extension", [
    "Favorável",
    "Desfavorável",
    "Sem Influência",
  ]),

  ed_orientacao: domain("extension", [
    "Favorável",
    "Desfavorável",
    "Sem Influência",
  ]),

  ed_idade: domain("extension", [
    "Na Planta",
    "≤ 5",
    "> 5 ≤ 10",
    "> 10 ≤ 20",
    "> 20 ≤ 50",
    "> 50 ≤ 100",
    "> 100",
  ]),

  ed_vida: domain("extension", [
    "Na Planta",
    "> 100",
    "> 50 ≤ 100",
    "> 20 ≤ 50",
    "> 10 ≤ 20",
    "> 5 ≤ 10",
    "≤ 5",
  ]),

  // ----------------------------------------------------------
  // Materiais e acabamentos
  // ----------------------------------------------------------

  fachada: domain("extension", [
    "Sem Revestimento",
    "Cimentado",
    "Pintura/Textura",
    "Grafiato",
    "Cerâmica de Baixa Qualidade",
    "Ardósia ou Compatível",
    "COBOGO",
    "Vulcanizado ou Formicado",
    "Granitina ou Compatível",
    "Concreto Aparente",
    "Cerâmica de Boa Qualidade",
    "Porcelanato",
    "Madeira ou Emadeirado",
    "Granito ou Compatível",
    "Mármore ou Compatível",
    "Alumínio Composto",
    "Pele de Vidro",
    "Pastilha",
    "Outros, Vide Inform. Complem.",
  ]),

  demaisFachadas: domain("extension", [
    "Sem Revestimento",
    "Cimentado",
    "Pintura/Textura",
    "Grafiato",
    "Cerâmica de Baixa Qualidade",
    "Ardósia ou Compatível",
    "COBOGO",
    "Vulcanizado ou Formicado",
    "Granitina ou Compatível",
    "Concreto Aparente",
    "Cerâmica de Boa Qualidade",
    "Porcelanato",
    "Madeira ou Emadeirado",
    "Granito ou Compatível",
    "Mármore ou Compatível",
    "Alumínio Composto",
    "Pele de Vidro",
    "Pastilha",
    "Outros, Vide Inform. Complem.",
  ]),

  esquadrias: domain("extension", [
    "Alumínio",
    "Ferro",
    "Vidro Temperado",
    "PVC",
    "Madeira",
    "Outros, Vide Inform. Compl.",
  ]),

  demaisEsquadrias: domain("extension", [
    "Alumínio",
    "Ferro",
    "Vidro Temperado",
    "PVC",
    "Madeira",
    "Outros, Vide Inform. Compl.",
  ]),

  pisosMolhados: domain("extension", [
    "Cimentado",
    "Cerâmica Comercial",
    "São Tomé",
    "Emborrachado",
    "Granitina",
    "Formicado",
    "Porcelanato 2ª",
    "Flutuante",
    "Granito/Mármore 2ª",
    "Cerâmica Extra",
    "Ardósia",
    "Vinílico",
    "Madeira",
    "Granito/Mármore 1ª",
    "Porcelanato 1ª",
    "Outros, Vide Inform. Compl.",
  ]),

  paredesMolhadas: domain("extension", [
    "Cimentado",
    "Cerâmica Comercial",
    "São Tomé",
    "Emborrachado",
    "Granitina",
    "Formicado",
    "Porcelanato 2ª",
    "Flutuante",
    "Granito/Mármore 2ª",
    "Cerâmica Extra",
    "Ardósia",
    "Vinílico",
    "Madeira",
    "Granito/Mármore 1ª",
    "Porcelanato 1ª",
    "Outros, Vide Inform. Compl.",
  ]),

  pisosSecos: domain("extension", [
    "Cimentado",
    "Cerâmica Comercial",
    "São Tomé",
    "Emborrachado",
    "Granitina",
    "Formicado",
    "Porcelanato 2ª",
    "Flutuante",
    "Granito/Mármore 2ª",
    "Cerâmica Extra",
    "Ardósia",
    "Vinílico",
    "Madeira",
    "Granito/Mármore 1ª",
    "Porcelanato 1ª",
    "Outros, Vide Inform. Compl.",
  ]),

  padraoUnidade: domain("extension", [
    "Alto (superior, luxo)",
    "Alto (por predominância)",
    "Normal (c/ aspectos de alto)",
    "Normal (forte predominância)",
    "Normal (c/ aspectos de baixo)",
    "Baixo",
    "Mínimo",
  ]),

  conservacaoUnidade: domain("extension", [
    "Em construção ou na planta",
    "Bom (aparência de novo)",
    "Bom (aparência de usado)",
    "Regular (reparos simples)",
    "Regular (reparos importantes)",
    "Ruim",
  ]),

  // ----------------------------------------------------------
  // Prédio e empreendimento
  // ----------------------------------------------------------

  implantacao: domain("original", [
    "Condomínio",
    "Condomínio (parte de outro condomínio)",
    "Condomínio (parte de empreendimento não condominial)",
    "Outros, Vide Inform. Complem.",
    "Isolado",
    "Isolado (parte de empreendimento não condominial)",
  ]),

  destinacao: domain("original", [
    "Residencial",
    "Comercial/Institucional",
    "Misto",
    "Outros, Vide Inform. Compl.",
  ]),

  conservacaoPredio: domain("original", [
    "Em construção ou na planta",
    "Bom (aparência de novo)",
    "Bom (aparência de usado)",
    "Regular (reparos simples)",
    "Regular (reparos importantes)",
    "Ruim",
  ]),

  idade: domain("original", [
    "Na Planta",
    "<= 5",
    "> 5 <= 10",
    "> 10 <= 20",
    "> 20 <= 50",
    "> 50 <= 100",
    "> 100",
  ]),

  pisoCirculacao: domain("original", [
    "Cimentado",
    "Cerâmica Comercial",
    "São Tomé",
    "Cerâmica Extra",
    "Emborrachado",
    "Azulejo",
    "Granitina",
    "Formicado",
    "Porcelanato 2ª",
    "Flutuante",
    "Granito/Mármore 2ª",
    "Outros, Vide Inform. Compl.",
    "Pintura/Textura",
    "Grafiato",
    "Ardósia",
    "Vinílico",
    "Madeira",
    "Granito/Mármore 1ª",
    "Porcelanato 1ª",
  ]),

  paredesCirculacao: domain("original", [
    "Cimentado",
    "Cerâmica Comercial",
    "São Tomé",
    "Cerâmica Extra",
    "Emborrachado",
    "Azulejo",
    "Granitina",
    "Formicado",
    "Porcelanato 2ª",
    "Flutuante",
    "Granito/Mármore 2ª",
    "Outros, Vide Inform. Compl.",
    "Pintura/Textura",
    "Grafiato",
    "Ardósia",
    "Vinílico",
    "Madeira",
    "Granito/Mármore 1ª",
    "Porcelanato 1ª",
  ]),

  caracCobertura: domain("original", [
    "Cobertura Individual",
    "Uso Coletivo",
    "Uso Individual e Coletivo",
    "Sem Utilização",
    "Outros",
  ]),

  padraoPredio: domain("original", [
    "Alto (superior, luxo)",
    "Alto (por predominância)",
    "Normal (c/ aspectos de alto)",
    "Normal (forte predominância)",
    "Normal (c/ aspectos de baixo)",
    "Baixo",
    "Mínimo",
  ]),

  padraoEmp: domain("extension", [
    "Alto (superior, luxo)",
    "Alto (por predominância)",
    "Normal (c/ aspectos de alto)",
    "Normal (forte predominância)",
    "Normal (c/ aspectos de baixo)",
    "Baixo",
    "Mínimo",
  ]),

  conservacaoEmp: domain("extension", [
    "Em implantação ou na planta",
    "Bom (aparência de novo)",
    "Bom (aparência de usado)",
    "Regular (reparos simples)",
    "Regular (reparos importantes)",
    "Ruim",
  ]),

  // ----------------------------------------------------------
  // Terreno
  // ----------------------------------------------------------

  posicaoTerreno: domain("extension", [
    "Meio de Quadra",
    "Esquina",
    "Isolado",
    "Outros, Vide Inform. Compl.",
  ]),

  cota: domain("extension", [
    "Abaixo",
    "Igual ou Acima",
    "Outros, Vide Inform. Compl.",
  ]),

  cercamento: domain("extension", [
    "Não Possui",
    "Parcial",
    "Total",
  ]),

  cercaFrente: domain("extension", [
    "Sem Cercamento",
    "Arame",
    "Tela",
    "Gradil",
    "Muro",
    "Outros, Vide Inform. Compl.",
  ]),

  cercaLF: domain("extension", [
    "Sem Cercamento",
    "Arame",
    "Tela",
    "Gradil",
    "Muro",
    "Outros, Vide Inform. Compl.",
  ]),

  controle: domain("extension", [
    "Sim",
    "Não",
  ]),

  ter_unidade_posicao: domain("extension", [
    "Meio de Quadra",
    "Esquina",
    "Isolado",
    "Outros, Vide Inform. Compl.",
  ]),

  ter_unidade_greide: domain("extension", [
    "Abaixo",
    "Igual ou Acima",
    "Outros, Vide Inform. Compl.",
  ]),

  ter_unidade_formato: domain("extension", [
    "Quadrado",
    "Retangular",
    "Triangular",
    "Trapezoidal",
    "Irregular",
    "Outras, Vide Inform. Compl.",
  ]),

  ter_unidade_inclinacao: domain("extension", [
    "Plano",
    "Aclive para o Fundo",
    "Declive para o Fundo",
  ]),

  ter_unidade_cercamento: domain("extension", [
    "Não Possui",
    "Parcial",
    "Total",
  ]),

  ter_unidade_frente: domain("extension", [
    "Sem Cercamento",
    "Arame",
    "Tela",
    "Gradil",
    "Muro",
    "Outros, Vide Inform. Compl.",
  ]),

  ter_unidade_laterais: domain("extension", [
    "Sem Cercamento",
    "Arame",
    "Tela",
    "Gradil",
    "Muro",
    "Outros, Vide Inform. Compl.",
  ]),

  ter_unidade_vocacao: domain("extension", [
    "Residência Unifamiliar",
    "Residência Multifamiliar",
    "Comercial",
    "Institucional",
    "Industrial",
    "Outros, Vide Inform. Compl.",
  ]),

  // ----------------------------------------------------------
  // Patologias e garantia
  // ----------------------------------------------------------

  vicios: domain("original", [
    "Aparentemente Não Possui",
    "Aparentemente Possui, Vide Informações Complementares",
    "Não se aplica",
  ]),

  danos: domain("original", [
    "Aparentemente Não Possui",
    "Aparentemente Possui, Vide Informações Complementares",
    "Não se aplica",
  ]),

  estabilidade: domain("original", [
    "Aparentemente Não Possui, Vide Informações Complementares",
    "Aparentemente Possui",
    "Não se aplica",
  ]),

  habitabilidade: domain("original", [
    "Aparentemente Não Possui, Vide Informações Complementares",
    "Aparentemente Possui",
    "Não se aplica",
  ]),

  garantia: domain("original", [
    "Sim, Somos Favoráveis à Aceitação do Imóvel Como Garantia",
    "Não, Somos Contrários à Aceitação do Imóvel Como Garantia",
    "Não se aplica",
  ]),

  conformidade: domain("original", [
    "Aparenta Conformidade Com a Documentação",
    "Não Aparenta Conformidade Com a Documentação, Vide Informações Complementares",
  ]),

  // ----------------------------------------------------------
  // Mercado e resultados
  // ----------------------------------------------------------

  metodo: domain("original", [
    "Comparativo de Dados",
    "Involutivo",
    "Renda",
    "Evolutivo",
    "Quantificação de Custo",
    "Comparativo de Custo",
    "Outros, Vide Inform. Compl.",
  ]),

  precisao: domain("original", [
    "Grau I",
    "Grau II",
    "Grau III",
    "Não Classificável",
  ]),

  fundamentacao: domain("original", [
    "Grau I",
    "Grau II",
    "Grau III",
    "Não Classificável",
  ]),

  performance: domain("original", [
    "Aparentemente Aquecido",
    "Sem Destaque",
    "Aparentemente Recessivo",
  ]),

  ofertas: domain("original", [
    "Aparentemente Alto",
    "Sem Destaque",
    "Aparentemente Baixo",
  ]),

  liquidez: domain("original", [
    "Provavelmente Alta",
    "Sem Destaque",
    "Provavelmente Baixa",
  ]),

  situacao: domain("original", [
    "Imóvel Considerado na Sua Real Condição",
    "Situação Paradígma: Terreno com Benfeitorias Considerado Vazio",
    "Situação Paradigma: Imóvel Não Construído ou Inacabado Considerado Pronto",
    "Situação Paradígma: Imóvel como se Encontrava em Data de Referência Pretérita",
    "Situação Paradígma: Imóvel Caracterizado pelos Imóveis Assemelhados e ou Documentação",
    "Outros Vide Inform. Complem.",
    "Terreno Considerado Vazio e Imóvel Proposto Considerado Pronto",
    "Imóvel Proposto Considerado Pronto",
    "Situação Paradígma: Imóvel considerado como os imóveis assemelhados e/ou tal como descrito na documentação",
    "Situação Paradigma: Vistoria Virtual",
  ]),

  tipoValor: domain("original", [
    "Valor de Compra e Venda",
    "Valor Locativo Mensal",
    "Custo de Reprodução",
    "Custo de Reedição",
    "Valor Econômico",
    "Outros, Vide Inform. Complem.",
    "Análise de Viabilidade Técnica",
  ]),
});

/* ============================================================
 * 3. DOMÍNIOS ORIGINAIS SUBSTITUÍDOS
 *
 * Mantidos para:
 * - rastreabilidade da referência;
 * - importação de projetos antigos;
 * - auditoria de alterações de versão.
 *
 * Não utilizar como opções padrão do editor atual.
 * ============================================================
 */

export const similLegacyDomains = withDomainIds({
  categoria: domain("original", [
    "Apartamento",
    "Apart Hotel",
    "Sala(s)",
    "Kit",
    "Vaga de Garagem",
    "Loft",
    "Loja",
    "Flat",
    "Pavimento",
    "Outros, Vide Inform. Complem.",
  ]),

  vistoria: domain("original", [
    "Interna e Externa",
    "Somente Externa",
    "Não Realizada",
    "Somente Terreno",
    "Outras",
    "Imovel não Localizado",
  ]),

  ocupacao: domain("original", [
    "Ocupado",
    "Desocupado",
    "Não Constatado",
    "Outras, Vide Inform. Compl.",
    "Desocupado (aparentemente foi ocupado)",
  ]),

  uso: domain("original", [
    "Residencial",
    "Comercial/Institucional",
    "Misto",
    "Outros, Vide Inform. Complem.",
  ]),

  orientacao: domain("original", [
    "Favorável",
    "Desfavorável",
    "Sem Influência",
  ]),

  vista: domain("original", [
    "Favorável",
    "Desfavorável",
    "Sem Influência",
  ]),

  posicaoFisica: domain("original", [
    "Frente/Canto",
    "Frente/Meio",
    "Fundos/Canto",
    "Fundos/Meio",
    "Lateral",
    "Outros, Vide Inform. Compl.",
  ]),

  cobertura: domain("original", [
    "Não",
    "Sim",
  ]),

  paredes: domain("original", [
    "Alvenaria",
    "Gesso",
    "Madeira",
    "Concreto",
    "Aço",
    "Outras",
  ]),

  pisosSecos: domain("original", [
    "Cimentado",
    "Cerâmica Comercial",
    "São Tomé",
    "Cerâmica Extra",
    "Emborrachado",
    "Azulejo",
    "Granitina",
    "Formicado",
    "Porcelanato 2ª",
    "Flutuante",
    "Granito/Mármore 2ª",
    "Outros, Vide Inform. Compl.",
    "Pintura/Textura",
    "Grafiato",
    "Ardósia",
    "Vinílico",
    "Madeira",
    "Granito/Mármore 1ª",
    "Porcelanato 1ª",
  ]),

  pisosMolhados: domain("original", [
    "Cimentado",
    "Cerâmica Comercial",
    "São Tomé",
    "Cerâmica Extra",
    "Emborrachado",
    "Azulejo",
    "Granitina",
    "Formicado",
    "Porcelanato 2ª",
    "Flutuante",
    "Granito/Mármore 2ª",
    "Outros, Vide Inform. Compl.",
    "Pintura/Textura",
    "Grafiato",
    "Ardósia",
    "Vinílico",
    "Madeira",
    "Granito/Mármore 1ª",
    "Porcelanato 1ª",
  ]),

  paredesMolhadas: domain("original", [
    "Cimentado",
    "Cerâmica Comercial",
    "São Tomé",
    "Cerâmica Extra",
    "Emborrachado",
    "Azulejo",
    "Granitina",
    "Formicado",
    "Porcelanato 2ª",
    "Flutuante",
    "Granito/Mármore 2ª",
    "Outros, Vide Inform. Compl.",
    "Pintura/Textura",
    "Grafiato",
    "Ardósia",
    "Vinílico",
    "Madeira",
    "Granito/Mármore 1ª",
    "Porcelanato 1ª",
  ]),
});

/* ============================================================
 * 4. REQUISITOS NÃO ATENDIDOS
 *
 * Seleções independentes, consolidadas nos campos:
 * reqGerais e reqFgts.
 * ============================================================
 */

export const similRequirements = {
  gerais: [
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

  fgts: [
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

  compra: [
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
} as const;

/**
 * Mapeamento entre grupos de requisitos e campos de saída.
 *
 * O HTML consolida FGTS e Compra Assistida em reqFgts.
 */
export const similRequirementGroups = [
  {
    id: "gerais",
    title: "1. Requisitos Gerais",
    options: similRequirements.gerais,
    outputFieldId: "reqGerais",
    separator: "\n",
  },
  {
    id: "fgts",
    title: "2. Requisitos Mínimos FGTS/MCMV",
    options: similRequirements.fgts,
    outputFieldId: "reqFgts",
    separator: "\n",
  },
  {
    id: "compra",
    title: "3. Requisitos Mínimos Compra Assistida",
    options: similRequirements.compra,
    outputFieldId: "reqFgts",
    separator: "\n",
  },
] as const satisfies readonly RequirementGroupDefinition[];

/* ============================================================
 * 5. JUSTIFICATIVAS DA NEGATIVA DE GARANTIA
 * ============================================================
 */

export const similDenialJustificationOptions = [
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

/* ============================================================
 * 6. DIVISÃO INTERNA
 *
 * Relação de compartimentos identificada no HTML.
 * Referência mencionada no código: Leiaute_SIMIL.xlsx,
 * sequências 137 a 159.
 * ============================================================
 */

export const similRoomOptions = [
  "Área(s) de Serviço",
  "Área(s) de Serviço Descoberta(s)",
  "Banheiro(s) Privativo(s)",
  "Banheiro(s) Privativo(s) de Empregada",
  "Banheiro(s) de Serviço",
  "Banheiro(s) Social(ais)",
  "Closet(s)",
  "Copa(s)",
  "Copa(s)/Cozinha(s) Conjugada(s)",
  "Cozinha(s)",
  "Cozinha(s)/Área(s) de Serviço Conjugada(s)",
  "Cozinha(s) Americana(s)",
  "Despensa(s)/Depósito(s)",
  "Escritório(s)/Gabinete(s)",
  "Hall(s)/Circulação",
  "Lavabo(s)",
  "Mezanino(s)",
  "Quarto(s)",
  "Quarto(s) de Empregada",
  "Sacada(s)/Varanda(s)",
  "Sala(s)",
  "Terraço(s)",
] as const;

/* ============================================================
 * 7. EQUIPAMENTOS
 *
 * "Não Possui Equipamentos" é uma opção exclusiva:
 * quando marcada, remove as demais seleções.
 * ============================================================
 */

export const similEquipmentOptions = [
  "Aquecimento Solar",
  "Armários Embutidos",
  "Ar Condicionado",
  "Campos de Futebol/Golfe",
  "Equipamentos de Segurança",
  "Espaço com Churrasqueira",
  "Espaço c/ Churrasqueira Privativo",
  "Estacionamento para visitantes",
  "Gerador",
  "Lareira",
  "Rede Interna de Gás",
  "Mini-Quadra Esportiva",
  "Piscina",
  "Piscina Privativa",
  "Play Ground",
  "Poço Artesiano",
  "Portaria e/ou Guarita",
  "Salão de Festas",
  "Outros Salões de Lazer",
  "Sauna / Ofurô / Hidromassagem",
  "Sauna / Ofurô / Hidromassagem Privativa",
  "Quadra de Tênis",
  "Quadra Poliesportiva",
  "Central Aquecimento de Água",
  "Pilotis",
  "Outros Equipamentos",
  "Não Possui Equipamentos",
] as const;

export const similExclusiveEquipmentOptions = [
  "Não Possui Equipamentos",
] as const;

/* ============================================================
 * 8. MULTI-SELEÇÕES DO EMPREENDIMENTO
 *
 * Valores finais da extensão UIC v01.
 * ============================================================
 */

export const similMultiSelectDomains = withDomainIds({
  ocupTerreno: domain("extension", [
    "Prédio(s)",
    "Unidades Isoladas",
    "Lazer",
    "Garagens/Estacionamentos",
    "Arruamento",
    "Comércio",
    "Lotes Vagos",
    "Outros",
  ]),

  infraEmp: domain("extension", [
    "Água Potável",
    "Esgoto Sanitário",
    "Energia Elétrica",
    "Telefone",
    "Pavimentação",
    "Esgoto Pluvial",
    "Gás Canalizado",
    "Iluminação Pública",
  ]),
});

/* ============================================================
 * 9. LISTAS HISTÓRICAS DE MULTI-SELEÇÃO
 *
 * Mantidas para rastrear versões anteriores do HTML.
 * Não utilizar para o editor atual da extensão UIC v01.
 * ============================================================
 */

export const similLegacyMultiSelectDomains = withDomainIds({
  ocupacaoTerreo: domain(
    "original",
    [
      "Lojas",
      "Sala(s)",
      "Pilotis",
      "Lazer",
      "Unidades Residenciais",
      "Garagens",
      "Outros",
    ],
    "Controle especial de ocupação do térreo da versão anterior.",
  ),

  ocupTerreno: domain(
    "original",
    [
      "Prédio(s)",
      "Unidades isoladas",
      "Lazer",
      "Garagens/Estacionamentos",
      "Arruamento",
      "Comércio",
      "Lotes Vagos",
      "Outras, Vide Inform. Compl.",
    ],
  ),

  infraEmp: domain(
    "original",
    [
      "Água Potável",
      "Esgoto Sanitário",
      "Energia Elétrica",
      "Telefone",
      "Iluminação Pública",
      "Pavimentação",
      "Esgoto Pluvial",
      "Outras, Vide Inform. Compl.",
    ],
  ),
});

/* ============================================================
 * 10. DOMÍNIOS AGRUPADOS POR FINALIDADE
 * ============================================================
 */

export const similDomainCatalog = {
  fields: similDomains,
  requirements: similRequirements,
  denialJustifications: similDenialJustificationOptions,
  rooms: similRoomOptions,
  equipments: similEquipmentOptions,
  multiSelects: similMultiSelectDomains,
  legacyFields: similLegacyDomains,
  legacyMultiSelects: similLegacyMultiSelectDomains,
} as const;

/* ============================================================
 * 11. FUNÇÕES AUXILIARES DE CONSULTA
 * ============================================================
 */

/**
 * Retorna as opções de um domínio efetivo.
 *
 * Retorna undefined quando o identificador não existe.
 */
export function getSimilDomainOptions(
  domainId: keyof typeof similDomains,
): readonly string[] {
  return similDomains[domainId].options;
}

/**
 * Verifica se um valor pertence ao domínio indicado.
 */
export function isSimilDomainValue(
  domainId: keyof typeof similDomains,
  value: string,
): boolean {
  return similDomains[domainId].options.includes(value);
}

/**
 * Retorna uma lista de requisitos por grupo.
 */
export function getSimilRequirementOptions(
  group: keyof typeof similRequirements,
): readonly string[] {
  return similRequirements[group];
}

/**
 * Verifica a exclusividade de "Não Possui Equipamentos".
 */
export function normalizeSimilEquipmentSelection(
  selected: readonly string[],
): readonly string[] {
  if (
    selected.includes("Não Possui Equipamentos")
  ) {
    return ["Não Possui Equipamentos"];
  }

  return similEquipmentOptions.filter((option) =>
    selected.includes(option),
  );
}
