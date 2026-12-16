# HMHub Engenharia — Inventário técnico do HTML SIMIL

**Documento de trabalho:** baseline de engenharia reversa para o primeiro template do HMHub.
**Fonte analisada:** `Laudo_SIMIL_Unidade_Isolada_Construcao_Contingencia.html` — arquivo fornecido na conversa.
**Escopo:** conteúdo efetivamente encontrado no HTML; este inventário não certifica que a cópia seja a versão atualmente vigente nos sistemas internos da CAIXA.

## 1. Resumo da inspeção

| Métrica | Resultado observado |
|---|---:|
| Tamanho do HTML | 744.513 bytes |
| Linhas | 2.158 |
| Scripts JavaScript inline | 32 |
| Grupos de campos declarados na estrutura inicial | 10 |
| Campos declarados na estrutura inicial (`groups`) | 111 |
| Domínios discretos declarados no dicionário principal | 57 |
| Opções nesses 57 domínios | 413 |
| Domínios da extensão Unidade Isolada Construção (`uicDomains`) | 29 |
| Opções nesses 29 domínios | 215 |
| Grupos de requisitos selecionáveis | 3 |
| Opções de requisitos | 51 (27 + 15 + 9) |
| Motivos de justificativa de negativa | 14 |

### 1.1 Atenção à estrutura efetiva
O HTML não é apenas um formulário estático. Ele declara inicialmente 111 campos em 10 grupos, mas executa scripts de extensão que alteram a forma final do editor:

- Remove do formulário os grupos iniciais `Unidade avalianda` (21 campos) e `Áreas e vagas` (10 campos).
- Insere o grupo `Edificação` com 31 campos e `Terreno da Unidade` com 12 campos.
- Acrescenta 7 controles editáveis de coordenadas: hemisfério, graus, minutos e segundos de latitude e longitude. Os campos legados `lat` e `lon` são ocultados; `datum` permanece.
- O resultado da contagem do formulário é 128 campos/controles visíveis na estrutura final, mantendo 2 campos de coordenadas legados ocultos. Além disso, existem campos compostos/derivados, diálogos e o controle de upload de fotografias.
- A seção `Requisitos não atendidos` é criada dinamicamente, e seus resultados são sincronizados com `reqGerais` e `reqFgts`.

A contagem de 128 é estrutural, considerando campos visíveis declarados/injetados no formulário; alguns são botões que abrem diálogos de quantidades/áreas, e não inputs simples. Os controles internos desses diálogos têm seus próprios identificadores de estado.

## 2. Grupos originais declarados no HTML

| Grupo inicial | Campos |
|---|---:|
| Cabeçalho | 5 |
| Introdução / Identificação | 15 |
| Características da região | 8 |
| Unidade avalianda | 21 |
| Áreas e vagas | 10 |
| Empreendimento/Condomínio | 6 |
| Terreno do Empreendimento | 8 |
| Patologias e manifestação | 9 |
| Mercado e resultados | 16 |
| Documentos e signatários | 13 |
| **Total** | **111** |

### 2.1 Inventário integral dos 111 campos declarados

| Grupo | Identificador | Rótulo | Tipo declarado inicialmente |
|---|---|---|---|
| Cabeçalho | `modeloNo` | OS nº | text (padrão) |
| Cabeçalho | `versao` | Versão | text (padrão) |
| Cabeçalho | `sigilo` | Grau de sigilo | select |
| Cabeçalho | `unidadeDemandante` | Unidade demandante | text (padrão) |
| Cabeçalho | `contrato` | Número do contrato | text (padrão) |
| Introdução / Identificação | `categoria` | Categoria | select |
| Introdução / Identificação | `uf` | UF | text (padrão) |
| Introdução / Identificação | `municipio` | Município do imóvel | text (padrão) |
| Introdução / Identificação | `distrito` | Distrito / Localidade / Cidade | text (padrão) |
| Introdução / Identificação | `bairro` | Bairro | text (padrão) |
| Introdução / Identificação | `endereco` | Endereço do imóvel | textarea |
| Introdução / Identificação | `cadMunicipal` | Cadastro Municipal | text (padrão) |
| Introdução / Identificação | `cep` | CEP | text (padrão) |
| Introdução / Identificação | `lat` | Latitude | text (padrão) |
| Introdução / Identificação | `lon` | Longitude | text (padrão) |
| Introdução / Identificação | `datum` | Datum | text (padrão) |
| Introdução / Identificação | `finalidade` | Finalidade | text (padrão) |
| Introdução / Identificação | `objetivo` | Objetivo | text (padrão) |
| Introdução / Identificação | `interessado` | Interessado | text (padrão) |
| Introdução / Identificação | `pressupostos` | Pressupostos, ressalvas e fatores limitantes | textarea |
| Características da região | `infraUrbana` | Infraestrutura urbana | textarea |
| Características da região | `servicos` | Serviços públicos e comunitários | textarea |
| Características da região | `padraoRegiao` | Padrão das edificações na região | text (padrão) |
| Características da região | `usosLogradouro` | Usos predominantes no logradouro | textarea |
| Características da região | `viaAcesso` | Via de acesso ao endereço | text (padrão) |
| Características da região | `contextoUrbano` | Região no contexto urbano | text (padrão) |
| Características da região | `influVal` | Influências valorizantes | text (padrão) |
| Características da região | `influDes` | Influências desvalorizantes | text (padrão) |
| Unidade avalianda | `vistoria` | Vistoria | text (padrão) |
| Unidade avalianda | `dataVistoria` | Data da vistoria | date |
| Unidade avalianda | `uso` | Uso da unidade | text (padrão) |
| Unidade avalianda | `ocupacao` | Ocupação | text (padrão) |
| Unidade avalianda | `posicaoFisica` | Posição física | text (padrão) |
| Unidade avalianda | `andar` | Andar | number |
| Unidade avalianda | `qtdAndar` | Qtd. unidades no andar | number |
| Unidade avalianda | `orientacao` | Orientação solar | text (padrão) |
| Unidade avalianda | `vista` | Vista | text (padrão) |
| Unidade avalianda | `pavUnidade` | Nº pavimentos da unidade | number |
| Unidade avalianda | `cobertura` | Unidade cobertura? | text (padrão) |
| Unidade avalianda | `condominio` | Taxa de condomínio | number |
| Unidade avalianda | `fracao` | Fração ideal | text (padrão) |
| Unidade avalianda | `paredes` | Paredes | text (padrão) |
| Unidade avalianda | `pisosSecos` | Pisos secos | text (padrão) |
| Unidade avalianda | `pisosMolhados` | Pisos molhados | text (padrão) |
| Unidade avalianda | `paredesMolhadas` | Paredes molhadas | text (padrão) |
| Unidade avalianda | `padraoUnidade` | Padrão de acabamento | text (padrão) |
| Unidade avalianda | `conservacaoUnidade` | Estado de conservação | text (padrão) |
| Unidade avalianda | `divisao` | Divisão interna | textarea |
| Unidade avalianda | `equipamentos` | Equipamentos da unidade / empreendimento | textarea |
| Áreas e vagas | `avPriv` | Averbada privativa unidade | number |
| Áreas e vagas | `avDesc` | Averbada privativa descontínua | number |
| Áreas e vagas | `avCom` | Averbada comum | number |
| Áreas e vagas | `navPriv` | Não averbada privativa unidade | number |
| Áreas e vagas | `navDesc` | Não averbada privativa descontínua | number |
| Áreas e vagas | `navCom` | Não averbada comum | number |
| Áreas e vagas | `vcLivre` | Vagas cobertas livres | number |
| Áreas e vagas | `vcBloq` | Vagas cobertas bloqueadas | number |
| Áreas e vagas | `vdLivre` | Vagas descobertas livres | number |
| Áreas e vagas | `vdBloq` | Vagas descobertas bloqueadas | number |
| Empreendimento/Condomínio | `nPredios` | Nº de prédios | number |
| Empreendimento/Condomínio | `totalUnidades` | Total de unidades | number |
| Empreendimento/Condomínio | `ocupTerreno` | Ocupação do térreo | textarea |
| Empreendimento/Condomínio | `padraoEmp` | Padrão do Empreendimento | text (padrão) |
| Empreendimento/Condomínio | `infraEmp` | Infraestrutura | textarea |
| Empreendimento/Condomínio | `conservacaoEmp` | Estado de conservação | text (padrão) |
| Terreno do Empreendimento | `areaTerreno` | Área (m²) | text |
| Terreno do Empreendimento | `testada` | Testada (m) | text |
| Terreno do Empreendimento | `posicaoTerreno` | Posição | text (padrão) |
| Terreno do Empreendimento | `cota` | Cota/Greide | text (padrão) |
| Terreno do Empreendimento | `cercamento` | Cercamento | text (padrão) |
| Terreno do Empreendimento | `cercaFrente` | Cercamento Frente | text (padrão) |
| Terreno do Empreendimento | `cercaLF` | Cercamento Laterais/Fundos | text (padrão) |
| Terreno do Empreendimento | `controle` | Controle de Acesso | text (padrão) |
| Patologias e manifestação | `vicios` | Vícios de construção graves | text (padrão) |
| Patologias e manifestação | `danos` | Outros danos graves | text (padrão) |
| Patologias e manifestação | `estabilidade` | Estabilidade e solidez | text (padrão) |
| Patologias e manifestação | `habitabilidade` | Condições de habitabilidade | text (padrão) |
| Patologias e manifestação | `garantia` | Possibilidade de aceitação como garantia | textarea |
| Patologias e manifestação | `conformidade` | Conformidade com a documentação | textarea |
| Patologias e manifestação | `reqGerais` | Requisitos gerais não atendidos | textarea |
| Patologias e manifestação | `reqFgts` | Requisitos FGTS/MCMV não atendidos | textarea |
| Patologias e manifestação | `justGarantia` | Justificativa da negativa | textarea |
| Mercado e resultados | `performance` | Performance percebida | text (padrão) |
| Mercado e resultados | `ofertas` | Nível de ofertas | text (padrão) |
| Mercado e resultados | `liquidez` | Liquidez | text (padrão) |
| Mercado e resultados | `metodo` | Método | text (padrão) |
| Mercado e resultados | `fundamentacao` | Grau de fundamentação | text (padrão) |
| Mercado e resultados | `precisao` | Grau de precisão | text (padrão) |
| Mercado e resultados | `situacao` | Situação considerada | textarea |
| Mercado e resultados | `tipoValor` | Tipo de valor determinado | text (padrão) |
| Mercado e resultados | `dataRef` | Data de referência | date |
| Mercado e resultados | `areaRef` | Área de referência | number |
| Mercado e resultados | `valorUnit` | Valor unitário | number |
| Mercado e resultados | `valorAvaliacao` | Valor de avaliação | number |
| Mercado e resultados | `valorExtenso` | Valor por extenso | text (padrão) |
| Mercado e resultados | `valorMin` | Valor mínimo admissível | number |
| Mercado e resultados | `valorMax` | Valor máximo admissível | number |
| Mercado e resultados | `equacao` | Equação / modelo de regressão | textarea |
| Documentos e signatários | `matriculaCadastro` | Matrícula da unidade | matricula |
| Documentos e signatários | `documentos` | Documentos referentes ao imóvel e/ou trabalho | textarea |
| Documentos e signatários | `informacoes` | Informações complementares | textarea |
| Documentos e signatários | `rt` | Responsável técnico | text (padrão) |
| Documentos e signatários | `formacao` | Formação | text (padrão) |
| Documentos e signatários | `crea` | CREA/CAU | text (padrão) |
| Documentos e signatários | `cpfMat` | CPF/Matrícula | text (padrão) |
| Documentos e signatários | `empresa` | Empresa | text (padrão) |
| Documentos e signatários | `cnpj` | CNPJ | text (padrão) |
| Documentos e signatários | `repLegal` | Representante legal | text (padrão) |
| Documentos e signatários | `cpfRep` | CPF representante legal | text (padrão) |
| Documentos e signatários | `local` | Local | text (padrão) |
| Documentos e signatários | `dataEmissao` | Data de emissão | date |

## 3. Campos e grupos que compõem a extensão final UIC

### 3.1 Grupo `Edificação` — 31 declarações

| Identificador | Rótulo | Tipo/controle |
|---|---|---|
| `ed_insercao` | Implantação/Inserção | select, quando existe domínio; caso contrário text |
| `vistoria` | Vistoria | select, quando existe domínio; caso contrário text |
| `dataVistoria` | Data da vistoria | dateBR |
| `ocupacao` | Ocupação | select, quando existe domínio; caso contrário text |
| `ed_uso` | Uso | select, quando existe domínio; caso contrário text |
| `ed_teto` | Teto | select, quando existe domínio; caso contrário text |
| `ed_cobertura` | Cobertura | select, quando existe domínio; caso contrário text |
| `ed_paredes` | Paredes externas | select, quando existe domínio; caso contrário text |
| `fachada` | Fachada principal | select, quando existe domínio; caso contrário text |
| `demaisFachadas` | Demais fachadas | select, quando existe domínio; caso contrário text |
| `esquadrias` | Esquadrias fachada principal | select, quando existe domínio; caso contrário text |
| `demaisEsquadrias` | Demais esquadrias | select, quando existe domínio; caso contrário text |
| `pisosMolhados` | Áreas molhadas - Pisos | select, quando existe domínio; caso contrário text |
| `paredesMolhadas` | Áreas molhadas - Paredes internas | select, quando existe domínio; caso contrário text |
| `pisosSecos` | Áreas secas - Pisos | select, quando existe domínio; caso contrário text |
| `ed_idade` | Idade estimada | select, quando existe domínio; caso contrário text |
| `uic_pavimentos` | Pavimentos da Unidade | countDialog |
| `ed_localizacao` | Locação no terreno | select, quando existe domínio; caso contrário text |
| `ed_vista` | Vista panorâmica | select, quando existe domínio; caso contrário text |
| `ed_orientacao` | Orientação solar | select, quando existe domínio; caso contrário text |
| `uic_vagas` | Vagas de Garagem Definidas | countDialog |
| `condominio` | Taxa de condomínio (R$) | moneyBR |
| `fracao` | Fração ideal | select, quando existe domínio; caso contrário text |
| `ed_armarios` | Compartimentos com armários | number |
| `ed_saloes` | Salões de lazer | number |
| `padraoUnidade` | Padrão de acabamento | select, quando existe domínio; caso contrário text |
| `conservacaoUnidade` | Estado de conservação | select, quando existe domínio; caso contrário text |
| `uic_area_av` | Áreas de Construção Averbadas (m²) | areaDialog |
| `uic_area_nav` | Áreas de Construção não Averbadas (m²) | areaDialog |
| `divisao` | Divisão interna | textarea |
| `equipamentos` | Equipamentos da Unidade ou Disponíveis para a Unidade no Empreendimento | textarea |

### 3.2 Grupo `Terreno da Unidade` — 12 declarações

| Identificador | Rótulo | Tipo/controle |
|---|---|---|
| `ter_unidade_area` | Área (m²) | number |
| `ter_unidade_testada` | Testada (m) | number |
| `ter_unidade_profundidade` | Profundidade equivalente (m) | readonly |
| `ter_unidade_posicao` | Posição | select, quando existe domínio; caso contrário text |
| `ter_unidade_greide` | Cota/Greide | select, quando existe domínio; caso contrário text |
| `ter_unidade_formato` | Formato aproximado | select, quando existe domínio; caso contrário text |
| `ter_unidade_inclinacao` | Inclinação | select, quando existe domínio; caso contrário text |
| `ter_unidade_cercamento` | Cercamento | select, quando existe domínio; caso contrário text |
| `ter_unidade_frente` | Cercamento frente | select, quando existe domínio; caso contrário text |
| `ter_unidade_laterais` | Cercamento laterais/fundos | select, quando existe domínio; caso contrário text |
| `ter_unidade_vocacao` | Vocação principal | select, quando existe domínio; caso contrário text |
| `ter_unidade_lados` | Lados do terreno | select, quando existe domínio; caso contrário text |

### 3.3 Controles de coordenadas adicionados

| Identificador | Rótulo | Observação |
|---|---|---|
| `latHem` | Latitude - Hemisfério | select; opções: Sul; Norte |
| `latGraus` | Latitude - Graus | number |
| `latMin` | Latitude - Minutos | number |
| `latSeg` | Latitude - Segundos | number |
| `lonGraus` | Longitude Oeste - Graus | number |
| `lonMin` | Longitude Oeste - Minutos | number |
| `lonSeg` | Longitude Oeste - Segundos | number |

Os controles legados `lat` e `lon` são mantidos no estado/compatibilidade, mas ocultados no formulário final. O `datum` existe desde o grupo original e recebe default `WGS84` quando vazio. O hemisfério recebe default `Sul`.

## 4. Domínios e opções

### 4.1 Dicionário principal `discreteDomains` — 57 chaves, 413 opções

A tabela abaixo registra literalmente os valores encontrados no dicionário principal do HTML. Alguns domínios são posteriormente sobrescritos por extensões/patches; a seção 4.3 registra a precedência observada para campos relevantes.

**`sigilo` (6 opções)**

- #EXTERNO.CONFIDENCIAL
- #PUBLICO
- #EXTERNO.RESTRITO
- #INTERNO.TODOS
- #INTERNO.CAIXA
- #INTERNO.CONFIDENCIAL

**`categoria` (10 opções)**

- Apartamento
- Apart Hotel
- Sala(s)
- Kit
- Vaga de Garagem
- Loft
- Loja
- Flat
- Pavimento
- Outros, Vide Inform. Complem.

**`objetivo` (7 opções)**

- Valor de Compra e Venda
- Valor Locativo Mensal
- Custo de Reprodução
- Custo de Reedição
- Valor Econômico
- Outros, Vide Inform. Complem.
- Análise de Viabilidade Técnica

**`finalidade` (16 opções)**

- Garantia
- Locação
- Análise
- Aquisição
- Alienação
- Renegociação de Dívidas
- Revisionamento
- Monitoramento
- Atualização de Balanço
- Seguro
- Outros, Vide Inform. Complem.
- Aquisição de terreno e construção
- Construção em terreno próprio
- Melhoria/Reforma/Ampliação/Conclusão
- Adjudicado
- Patrimonial Caixa

**`pressupostos` (10 opções)**

- Imóvel Considerado na Sua Real Condição
- Situação Paradígma: Terreno com Benfeitorias Considerado Vazio
- Situação Paradigma: Imóvel Não Construído ou Inacabado Considerado Pronto
- Situação Paradígma: Imóvel como se Encontrava em Data de Referência Pretérita
- Situação Paradígma: Imóvel Caracterizado pelos Imóveis Assemelhados e ou Documentação
- Outros Vide Inform. Complem.
- Terreno Considerado Vazio e Imóvel Proposto Considerado Pronto
- Imóvel Proposto Considerado Pronto
- Situação Paradígma: Imóvel considerado como os imóveis assemelhados e/ou tal como descrito na documentação
- Situação Paradigma: Vistoria Virtual

**`padraoRegiao` (7 opções)**

- Alto (superior, luxo)
- Alto (por predominância)
- Normal (c/ aspectos de alto)
- Normal (forte predominância)
- Normal (c/ aspectos de baixo)
- Baixo
- Mínimo

**`influVal` (10 opções)**

- Sem Destaque
- Shopping
- Comércio
- Orla
- Estação de Metrô/Trem
- Indústria
- Parques
- Clubes
- Empreendimentos
- Outros, Vide Inform. Compl.

**`influDes` (13 opções)**

- Sem Destaque
- Área de Desmoronamento
- Aterro Sanitário/Lixão
- Estação de Tratamento de Esgoto
- Estação Metrô/Trem
- Subhabitação
- Torre Telefonia ou Energia
- Empreendimento
- Indústria
- Área Inundável
- Outros, Vide Inform. Complem.
- Presídios
- Feira Livre

**`viaAcesso` (6 opções)**

- Arterial ou Principal
- Coletora ou Secundária
- Local
- Rodovia
- Vicinal
- Outros, Vide Inform. Compl.

**`contextoUrbano` (5 opções)**

- Região Central
- Região Não Central
- Ocupação Periférica/Suburbana
- Não Inserido na Malha
- Outros, Vide Inform. Compl.

**`vistoria` (6 opções)**

- Interna e Externa
- Somente Externa
- Não Realizada
- Somente Terreno
- Outras
- Imovel não Localizado

**`ocupacao` (5 opções)**

- Ocupado
- Desocupado
- Não Constatado
- Outras, Vide Inform. Compl.
- Desocupado (aparentemente foi ocupado)

**`orientacao` (3 opções)**

- Favorável
- Desfavorável
- Sem Influência

**`vista` (3 opções)**

- Favorável
- Desfavorável
- Sem Influência

**`uso` (4 opções)**

- Residencial
- Comercial/Institucional
- Misto
- Outros, Vide Inform. Complem.

**`posicaoFisica` (6 opções)**

- Frente/Canto
- Frente/Meio
- Fundos/Canto
- Fundos/Meio
- Lateral
- Outros, Vide Inform. Compl.

**`cobertura` (2 opções)**

- Não
- Sim

**`paredes` (6 opções)**

- Alvenaria
- Gesso
- Madeira
- Concreto
- Aço
- Outras

**`pisosSecos` (19 opções)**

- Cimentado
- Cerâmica Comercial
- São Tomé
- Cerâmica Extra
- Emborrachado
- Azulejo
- Granitina
- Formicado
- Porcelanato 2ª
- Flutuante
- Granito/Mármore 2ª
- Outros, Vide Inform. Compl.
- Pintura/Textura
- Grafiato
- Ardósia
- Vinílico
- Madeira
- Granito/Mármore 1ª
- Porcelanato 1ª

**`pisosMolhados` (19 opções)**

- Cimentado
- Cerâmica Comercial
- São Tomé
- Cerâmica Extra
- Emborrachado
- Azulejo
- Granitina
- Formicado
- Porcelanato 2ª
- Flutuante
- Granito/Mármore 2ª
- Outros, Vide Inform. Compl.
- Pintura/Textura
- Grafiato
- Ardósia
- Vinílico
- Madeira
- Granito/Mármore 1ª
- Porcelanato 1ª

**`paredesMolhadas` (19 opções)**

- Cimentado
- Cerâmica Comercial
- São Tomé
- Cerâmica Extra
- Emborrachado
- Azulejo
- Granitina
- Formicado
- Porcelanato 2ª
- Flutuante
- Granito/Mármore 2ª
- Outros, Vide Inform. Compl.
- Pintura/Textura
- Grafiato
- Ardósia
- Vinílico
- Madeira
- Granito/Mármore 1ª
- Porcelanato 1ª

**`padraoUnidade` (7 opções)**

- Alto (superior, luxo)
- Alto (por predominância)
- Normal (c/ aspectos de alto)
- Normal (forte predominância)
- Normal (c/ aspectos de baixo)
- Baixo
- Mínimo

**`conservacaoUnidade` (6 opções)**

- Em construção ou na planta
- Bom (aparência de novo)
- Bom (aparência de usado)
- Regular (reparos simples)
- Regular (reparos importantes)
- Ruim

**`implantacao` (6 opções)**

- Condomínio
- Condomínio (parte de outro condomínio)
- Condomínio (parte de empreendimento não condominial)
- Outros, Vide Inform. Complem.
- Isolado
- Isolado (parte de empreendimento não condominial)

**`destinacao` (4 opções)**

- Residencial
- Comercial/Institucional
- Misto
- Outros, Vide Inform. Complem.

**`conservacaoPredio` (6 opções)**

- Em construção ou na planta
- Bom (aparência de novo)
- Bom (aparência de usado)
- Regular (reparos simples)
- Regular (reparos importantes)
- Ruim

**`idade` (7 opções)**

- Na Planta
- <= 5
- > 5 <= 10
- > 10 <= 20
- > 20 <= 50
- > 50 <= 100
- > 100

**`fachada` (19 opções)**

- Sem Revestimento
- Cimentado
- Pintura/Textura
- Grafiato
- Cerâmica de Baixa Qualidade
- Ardósia ou Compatível
- COBOGO
- Vulcanizado ou Formicado
- Granitina ou Compatível
- Concreto Aparente
- Cerâmica de Boa Qualidade
- Porcelanato
- Madeira ou Emadeirado
- Granito ou Compatível
- Mármore ou Compatível
- Alumínio Composto
- Pele de Vidro
- Outros, Vide Inform. Complem.
- Pastilha

**`demaisFachadas` (19 opções)**

- Sem Revestimento
- Cimentado
- Pintura/Textura
- Grafiato
- Cerâmica de Baixa Qualidade
- Ardósia ou Compatível
- COBOGO
- Vulcanizado ou Formicado
- Granitina ou Compatível
- Concreto Aparente
- Cerâmica de Boa Qualidade
- Porcelanato
- Madeira ou Emadeirado
- Granito ou Compatível
- Mármore ou Compatível
- Alumínio Composto
- Pele de Vidro
- Outros, Vide Inform. Complem.
- Pastilha

**`esquadrias` (6 opções)**

- Alumínio
- Ferro
- Vidro Temperado
- PVC
- Madeira
- Outros, Vide Inform. Compl.

**`demaisEsquadrias` (6 opções)**

- Alumínio
- Ferro
- Vidro Temperado
- PVC
- Madeira
- Outros, Vide Inform. Compl.

**`pisoCirculacao` (19 opções)**

- Cimentado
- Cerâmica Comercial
- São Tomé
- Cerâmica Extra
- Emborrachado
- Azulejo
- Granitina
- Formicado
- Porcelanato 2ª
- Flutuante
- Granito/Mármore 2ª
- Outros, Vide Inform. Compl.
- Pintura/Textura
- Grafiato
- Ardósia
- Vinílico
- Madeira
- Granito/Mármore 1ª
- Porcelanato 1ª

**`paredesCirculacao` (19 opções)**

- Cimentado
- Cerâmica Comercial
- São Tomé
- Cerâmica Extra
- Emborrachado
- Azulejo
- Granitina
- Formicado
- Porcelanato 2ª
- Flutuante
- Granito/Mármore 2ª
- Outros, Vide Inform. Compl.
- Pintura/Textura
- Grafiato
- Ardósia
- Vinílico
- Madeira
- Granito/Mármore 1ª
- Porcelanato 1ª

**`caracCobertura` (5 opções)**

- Cobertura Individual
- Uso Coletivo
- Uso Individual e Coletivo
- Sem Utilização
- Outros

**`padraoPredio` (7 opções)**

- Alto (superior, luxo)
- Alto (por predominância)
- Normal (c/ aspectos de alto)
- Normal (forte predominância)
- Normal (c/ aspectos de baixo)
- Baixo
- Mínimo

**`padraoEmp` (7 opções)**

- Alto (superior, luxo)
- Alto (por predominância)
- Normal (c/ aspectos de alto)
- Normal (forte predominância)
- Normal (c/ aspectos de baixo)
- Baixo
- Mínimo

**`conservacaoEmp` (6 opções)**

- Em implantação ou na planta
- Bom (aparência de novo)
- Bom (aparência de usado)
- Regular (reparos simples)
- Regular (reparos importantes)
- Ruim

**`posicaoTerreno` (4 opções)**

- Meio de Quadra
- Esquina
- Isolado
- Outros, Vide Inform. Compl.

**`cota` (3 opções)**

- Abaixo
- Igual ou Acima
- Outros, Vide Inform. Compl.

**`cercamento` (3 opções)**

- Não Possui
- Parcial
- Total

**`cercaFrente` (6 opções)**

- Sem Cercamento
- Arame
- Tela
- Gradil
- Muro
- Outros, Vide Inform. Compl.

**`cercaLF` (6 opções)**

- Sem Cercamento
- Arame
- Tela
- Gradil
- Muro
- Outros, Vide Inform. Compl.

**`controle` (2 opções)**

- Não
- Sim

**`vicios` (3 opções)**

- Aparentemente Não Possui
- Aparentemente Possui, Vide Informações Complementares
- Não se aplica

**`danos` (3 opções)**

- Aparentemente Não Possui
- Aparentemente Possui, Vide Informações Complementares
- Não se aplica

**`estabilidade` (3 opções)**

- Aparentemente Não Possui, Vide Informações Complementares
- Aparentemente Possui
- Não se aplica

**`habitabilidade` (3 opções)**

- Aparentemente Não Possui, Vide Informações Complementares
- Aparentemente Possui
- Não se aplica

**`garantia` (3 opções)**

- Sim, Somos Favoráveis à Aceitação do Imóvel Como Garantia
- Não, Somos Contrários à Aceitação do Imóvel Como Garantia
- Não se aplica

**`conformidade` (2 opções)**

- Aparenta Conformidade Com a Documentação
- Não Aparenta Conformidade Com a Documentação, Vide Informações Complementares

**`metodo` (7 opções)**

- Comparativo de Dados
- Involutivo
- Renda
- Evolutivo
- Quantificação de Custo
- Comparativo de Custo
- Outros, Vide Inform. Compl.

**`precisao` (4 opções)**

- Grau I
- Grau II
- Grau III
- Não Classificável

**`fundamentacao` (4 opções)**

- Grau I
- Grau II
- Grau III
- Não Classificável

**`performance` (3 opções)**

- Aparentemente Aquecido
- Sem Destaque
- Aparentemente Recessivo

**`ofertas` (3 opções)**

- Aparentemente Alto
- Sem Destaque
- Aparentemente Baixo

**`liquidez` (3 opções)**

- Provavelmente Alta
- Sem Destaque
- Provavelmente Baixa

**`situacao` (10 opções)**

- Imóvel Considerado na Sua Real Condição
- Situação Paradígma: Terreno com Benfeitorias Considerado Vazio
- Situação Paradigma: Imóvel Não Construído ou Inacabado Considerado Pronto
- Situação Paradígma: Imóvel como se Encontrava em Data de Referência Pretérita
- Situação Paradígma: Imóvel Caracterizado pelos Imóveis Assemelhados e ou Documentação
- Outros Vide Inform. Complem.
- Terreno Considerado Vazio e Imóvel Proposto Considerado Pronto
- Imóvel Proposto Considerado Pronto
- Situação Paradígma: Imóvel considerado como os imóveis assemelhados e/ou tal como descrito na documentação
- Situação Paradigma: Vistoria Virtual

**`tipoValor` (7 opções)**

- Valor de Compra e Venda
- Valor Locativo Mensal
- Custo de Reprodução
- Custo de Reedição
- Valor Econômico
- Outros, Vide Inform. Complem.
- Análise de Viabilidade Técnica

### 4.2 Domínios da extensão UIC — 29 chaves, 215 opções

**`conservacaoUnidade` (6 opções)**

- Em construção ou na planta
- Bom (aparência de novo)
- Bom (aparência de usado)
- Regular (reparos simples)
- Regular (reparos importantes)
- Ruim

**`padraoUnidade` (7 opções)**

- Alto (superior, luxo)
- Alto (por predominância)
- Normal (c/ aspectos de alto)
- Normal (forte predominância)
- Normal (c/ aspectos de baixo)
- Baixo
- Mínimo

**`fachada` (19 opções)**

- Sem Revestimento
- Cimentado
- Pintura/Textura
- Grafiato
- Cerâmica de Baixa Qualidade
- Ardósia ou Compatível
- COBOGO
- Vulcanizado ou Formicado
- Granitina ou Compatível
- Concreto Aparente
- Cerâmica de Boa Qualidade
- Porcelanato
- Madeira ou Emadeirado
- Granito ou Compatível
- Mármore ou Compatível
- Alumínio Composto
- Pele de Vidro
- Pastilha
- Outros, Vide Inform. Complem.

**`demaisFachadas` (19 opções)**

- Sem Revestimento
- Cimentado
- Pintura/Textura
- Grafiato
- Cerâmica de Baixa Qualidade
- Ardósia ou Compatível
- COBOGO
- Vulcanizado ou Formicado
- Granitina ou Compatível
- Concreto Aparente
- Cerâmica de Boa Qualidade
- Porcelanato
- Madeira ou Emadeirado
- Granito ou Compatível
- Mármore ou Compatível
- Alumínio Composto
- Pele de Vidro
- Pastilha
- Outros, Vide Inform. Complem.

**`esquadrias` (6 opções)**

- Alumínio
- Ferro
- Vidro Temperado
- PVC
- Madeira
- Outros, Vide Inform. Compl.

**`demaisEsquadrias` (6 opções)**

- Alumínio
- Ferro
- Vidro Temperado
- PVC
- Madeira
- Outros, Vide Inform. Compl.

**`pisosMolhados` (16 opções)**

- Cimentado
- Cerâmica Comercial
- São Tomé
- Emborrachado
- Granitina
- Formicado
- Porcelanato 2ª
- Flutuante
- Granito/Mármore 2ª
- Cerâmica Extra
- Ardósia
- Vinílico
- Madeira
- Granito/Mármore 1ª
- Porcelanato 1ª
- Outros, Vide Inform. Compl.

**`paredesMolhadas` (16 opções)**

- Cimentado
- Cerâmica Comercial
- São Tomé
- Emborrachado
- Granitina
- Formicado
- Porcelanato 2ª
- Flutuante
- Granito/Mármore 2ª
- Cerâmica Extra
- Ardósia
- Vinílico
- Madeira
- Granito/Mármore 1ª
- Porcelanato 1ª
- Outros, Vide Inform. Compl.

**`pisosSecos` (16 opções)**

- Cimentado
- Cerâmica Comercial
- São Tomé
- Emborrachado
- Granitina
- Formicado
- Porcelanato 2ª
- Flutuante
- Granito/Mármore 2ª
- Cerâmica Extra
- Ardósia
- Vinílico
- Madeira
- Granito/Mármore 1ª
- Porcelanato 1ª
- Outros, Vide Inform. Compl.

**`vistoria` (4 opções)**

- Interna e Externa
- Somente Externa
- Não Realizada
- Outras

**`ocupacao` (5 opções)**

- Ocupado
- Desocupado
- Não Constatado
- Desocupado (aparentemente foi ocupado)
- Outros, Vide Inform. Compl.

**`ed_insercao` (3 opções)**

- Isolado
- Isolado (parte de empreend. não condominial)
- Condomínio

**`ed_uso` (7 opções)**

- Residencial Unifamiliar
- Residencial Multifamiliar
- Residencial-Comercial/Institucional
- Comercial/Institucional
- Industrial
- Industrial-Comercial/Institucional
- Outros, Vide Inform. Compl.

**`ed_teto` (9 opções)**

- Telhado aparente
- Forro de PVC
- Forro de gesso
- Forro de aglomerado
- Forro de madeira
- Forro metálico
- Forro outros
- Laje
- Outros, Vide Inform. Compl.

**`ed_cobertura` (10 opções)**

- Telha de fibrocimento, sem laje
- Telha metálica, sem laje
- Telha de barro, sem laje
- Telha de concreto, sem laje
- Telha de fibrocimento, com laje
- Telha metálica, com laje
- Telha de barro, com laje
- Telha de concreto, com laje
- Laje impermeabilizada
- Outros, Vide Inform. Compl.

**`ed_paredes` (6 opções)**

- Alvenaria
- Gesso
- Madeira
- Concreto
- Aço
- Outras

**`ed_localizacao` (3 opções)**

- Isolada
- Justaposta
- Geminada

**`ter_unidade_posicao` (4 opções)**

- Meio de Quadra
- Esquina
- Isolado
- Outros, Vide Inform. Compl.

**`ter_unidade_greide` (3 opções)**

- Abaixo
- Igual ou Acima
- Outros, Vide Inform. Compl.

**`ter_unidade_formato` (6 opções)**

- Quadrado
- Retangular
- Triangular
- Trapezoidal
- Irregular
- Outras, Vide Inform. Compl.

**`ter_unidade_inclinacao` (3 opções)**

- Plano
- Aclive para o Fundo
- Declive para o Fundo

**`ter_unidade_cercamento` (3 opções)**

- Não Possui
- Parcial
- Total

**`ter_unidade_frente` (6 opções)**

- Sem Cercamento
- Arame
- Tela
- Gradil
- Muro
- Outros, Vide Inform. Compl.

**`ter_unidade_laterais` (6 opções)**

- Sem Cercamento
- Arame
- Tela
- Gradil
- Muro
- Outros, Vide Inform. Compl.

**`ter_unidade_vocacao` (6 opções)**

- Residência Unifamiliar
- Residência Multifamiliar
- Comercial
- Institucional
- Industrial
- Outros, Vide Inform. Compl.

**`ed_vista` (3 opções)**

- Favorável
- Desfavorável
- Sem Influência

**`ed_orientacao` (3 opções)**

- Favorável
- Desfavorável
- Sem Influência

**`ed_idade` (7 opções)**

- Na Planta
- ≤ 5
- > 5 ≤ 10
- > 10 ≤ 20
- > 20 ≤ 50
- > 50 ≤ 100
- > 100

**`ed_vida` (7 opções)**

- Na Planta
- > 100
- > 50 ≤ 100
- > 20 ≤ 50
- > 10 ≤ 20
- > 5 ≤ 10
- ≤ 5

### 4.3 Outros seletores e listas especiais

**Infraestrutura urbana (8 opções) — `INFRA_OPTIONS`**

- Água Potável
- Esgoto Sanitário
- Energia Elétrica
- Telefone
- Pavimentação
- Esgoto Pluvial
- Gás Canalizado
- Iluminação Pública

**Serviços públicos e comunitários (7 opções) — `SERVICES`**

- Coleta de Lixo
- Transporte Coletivo
- Comércio
- Rede Bancária
- Educação
- Saúde
- Segurança

**Usos predominantes no logradouro (6 opções) — `USES`**

- Residencial Unifamiliar
- Residencial Multifamiliar
- Comercial
- Industrial
- Institucional
- Outros, Vide Inform. Compl.

**Ocupação do térreo (7 opções) — `choices`**

- Lojas
- Sala(s)
- Pilotis
- Lazer
- Unidades Residenciais
- Garagens
- Outros

**Compartimentos da divisão interna (22 opções) — `ROOMS`**

- Área(s) de Serviço
- Área(s) de Serviço Descoberta(s)
- Banheiro(s) Privativo(s)
- Banheiro(s) Privativo(s) de Empregada
- Banheiro(s) de Serviço
- Banheiro(s) Social(ais)
- Closet(s)
- Copa(s)
- Copa(s)/Cozinha(s) Conjugada(s)
- Cozinha(s)
- Cozinha(s)/Área(s) de Serviço Conjugada(s)
- Cozinha(s) Americana(s)
- Despensa(s)/Depósito(s)
- Escritório(s)/Gabinete(s)
- Hall(s)/Circulação
- Lavabo(s)
- Mezanino(s)
- Quarto(s)
- Quarto(s) de Empregada
- Sacada(s)/Varanda(s)
- Sala(s)
- Terraço(s)

**Equipamentos disponíveis (27 opções) — `EQUIPMENTS`**

- Aquecimento Solar
- Armários Embutidos
- Ar Condicionado
- Campos de Futebol/Golfe
- Equipamentos de Segurança
- Espaço com Churrasqueira
- Espaço c/ Churrasqueira Privativo
- Estacionamento para visitantes
- Gerador
- Lareira
- Rede Interna de Gás
- Mini-Quadra Esportiva
- Piscina
- Piscina Privativa
- Play Ground
- Poço Artesiano
- Portaria e/ou Guarita
- Salão de Festas
- Outros Salões de Lazer
- Sauna / Ofurô / Hidromassagem
- Sauna / Ofurô / Hidromassagem Privativa
- Quadra de Tênis
- Quadra Poliesportiva
- Central Aquecimento de Água
- Pilotis
- Outros Equipamentos
- Não Possui Equipamentos

**Justificativas de negativa (14 opções) — `opcoes`**

- Situação restritiva grave quanto à comercialização
- Há comprometimento de suas condições físicas, falta de estabilidade e solidez, com risco de colapso/desabamento total ou parcial, com vícios de construção graves, que estejam sujeitos a risco de deslizamento ou desmoronamento
- Sujeito a enchentes ou alagamentos
- Perspectiva de desapropriação
- Com contaminação ou indícios de contaminação
- É um posto de combustível
- Possui edificação totalmente não averbada e considerada como um todo para efeito de avaliação
- Não atende aos requisitos mínimos estabelecidos pela CAIXA, conforme informações complementares descritas neste laudo
- Há divergências entre as características do terreno constatadas na vistoria e as constantes na matrícula do RGI correspondente
- Não possui infraestrutura mínima estabelecida
- Não constitui unidade autônoma por serem fração de terreno ou estejam edificados e faça parte de um todo sem que tenham sido desmembrados ou individualizados
- Produzido através de sistema construtivo tradicional ou sistema inovador sem a anuência da CAIXA
- Com outras restrições graves constatadas, conforme informações complementares
- Custo Global de Operação é maior que o Valor de Mercado. Operação economicamente inviável.

**Listas de ocupação do terreno e infraestrutura do empreendimento (`uicEmpLists`)**

- `ocupTerreno`: Prédio(s); Unidades Isoladas; Lazer; Garagens/Estacionamentos; Arruamento; Comércio; Lotes Vagos; Outros
- `infraEmp`: Água Potável; Esgoto Sanitário; Energia Elétrica; Telefone; Pavimentação; Esgoto Pluvial; Gás Canalizado; Iluminação Pública

**Domínios empresariais/terreno (`uicEmpDomains`)**

- `padraoEmp`: Alto (superior, luxo); Alto (por predominância); Normal (c/ aspectos de alto); Normal (forte predominância); Normal (c/ aspectos de baixo); Baixo; Mínimo
- `conservacaoEmp`: Em implantação ou na planta; Bom (aparência de novo); Bom (aparência de usado); Regular (reparos simples); Regular (reparos importantes); Ruim
- `posicaoTerreno`: Meio de Quadra; Esquina; Isolado; Outros, Vide Inform. Compl.
- `cota`: Abaixo; Igual ou Acima; Outros, Vide Inform. Compl.
- `cercamento`: Não Possui; Parcial; Total
- `cercaFrente`: Sem Cercamento; Arame; Tela; Gradil; Muro; Outros, Vide Inform. Compl.
- `cercaLF`: Sem Cercamento; Arame; Tela; Gradil; Muro; Outros, Vide Inform. Compl.
- `controle`: Sim; Não

## 5. Requisitos não atendidos e justificativas

A seção dinâmica “Requisitos não atendidos” contém três grupos de checkboxes. A seleção é armazenada em `state._requirements` e transferida para campos do laudo: `gerais` → `reqGerais`; `fgts` + `compra` → `reqFgts`.

### Requisitos Gerais — 27 opções

1. Multi familiaridade
2. Sem abastecimento de água com outorga
3. Não atende aberturas e afastamentos
4. Sem previsão ou solução de esgotamento sanitário
5. Não atende aos critérios para geminação
6. Cota de soleira que impeça a entrada de água de chuva
7. Medição individualizada de água
8. Medição individualizada de gás
9. Proteção de talude
10. Revestimento de piso nas áreas molhadas
11. Vide Informações Complementares
12. Sem cota de soleira que impeça a entrada de água de chuva
13. Sem medição individualizada de água
14. Sem medição individualizada de gás
15. Sem medição individualizada de energia elétrica
16. Sem proteção de talude
17. Sem revestimento de piso nas áreas molhadas
18. Sem energia elétrica fornecida pela Concessionária Local
19. Sem iluminação na via do lote ou via interna do condomínio (exceto se proibido por exigência ambiental)
20. Sem via de acesso ao lote (pavimentada ou não)
21. Sem solução de drenagem no lote (não exigido para imóveis usados)
22. Indícios de contaminação do terreno
23. Umidade nas paredes, lajes, forros e pisos
24. Solapamento visível de alicerces ou fundações
25. Trincas ou rachaduras que comprometam a estabilidade ou solidez do imóvel
26. Abaulamento da cobertura e danos visíveis na sua estrutura, no caso de Casas
27. Indício de cupim em todo tipo de madeira aplicada na estrutura da cobertura e das esquadrias

### Requisitos Mínimos FGTS/MCMV — 15 opções

1. Via pavimentada sem equipamentos de escoamento pluvial
2. Unidade derivada de empreendimento que não possui via pavimentada
3. Sem forro ou laje em todos os cômodos internos
4. Sem portas ou janelas em todas as aberturas de quartos, banheiros e vãos externos
5. Sem coberturas de tanques
6. Sem rede elétrica com mínimo de 04 circuitos (um exclusivo para o banheiro)
7. Sem reservatório de água (mínimo 500L)
8. Sem revestimento interno, externo e pintura
9. Sem calçada perimérica (50 cm de largura) para casas
10. Sem cobertura em telha cerâmica ou concreto (se telha de fibrocimento, mínimo 6mm, com laje) (não exigido para imóveis usados)
11. Não atende aos critérios para geminação
12. Sem revestimento impermeável em áreas molhadas, altura mínima de 1,5 m
13. Sem arejador em torneiras de banheiros e lavabos (responsabilidade ambiental)
14. Sem bacia sanitária com dispositivo de duplo fluxo (responsabilidade ambiental)
15. Sem revestimento impermeável no box do banheiro, até altura mínima de 1,50 m, e barra impermeável sobre lavatório, pia de cozinha e tanque

### Requisitos Mínimos Compra Assistida — 9 opções

1. Compra Assistida – Cômodos da UH: sala, 01 dormitório (mínimo), cozinha, área de serviço e banheiro
2. Compra Assistida – Sistema construtivo normatizado ou com DATec
3. Compra Assistida – Piso: revestimento impermeável (a exemplo de cerâmica) nas áreas molhadas (banheiro e cozinha) e piso nos demais cômodos (cerâmico, vinílico, madeira, dentre outros)
4. Compra Assistida – Paredes externas: com revestimento e pintura suficientes para garantir a integridade do imóvel
5. Compra Assistida – Paredes internas: com revestimento e pintura suficientes para garantir a integridade e salubridade do imóvel. Com revestimento impermeável nas áreas molhadas (banheiro)
6. Compra Assistida – Portas e janelas externas e portas internas nos quartos e banheiros, em situação íntegra e funcional
7. Compra Assistida – Instalações elétricas e hidráulicas íntegras com louças e metais (bacia sanitária, lavatório, pias e tanque com respectivas torneiras) instalados e funcionais
8. Compra Assistida – Existência de reservatório em casas
9. Compra Assistida – Cobertura com estrutura íntegra em laje ou telha

A lista de justificativas de negativa tem 14 opções. Ela alimenta `justGarantia` com prefixo “Justificativa(s):” e separação por ponto e vírgula. O modal pode ser aberto pelo campo e também automaticamente quando a manifestação de garantia for exatamente a opção negativa configurada no código.

## 6. Controles especiais identificados

| Controle | Campo(s)/estado | Comportamento observado |
|---|---|---|
| Coordenadas geográficas | latHem, latGraus, latMin, latSeg, lonGraus, lonMin, lonSeg, datum | Entrada estruturada em graus/minutos/segundos; hemisfério de latitude e longitude Oeste; campos legados lat/lon ocultados. |
| Modal de matrícula | matriculaCadastro; `matNumero`, `matCartorio`, `matOficio`, `matComarca`, `matUF`, `matData`, `matCNM` | Diálogo estruturado com número, cartório, ofício, comarca, UF, data e Código Nacional de Matrícula. |
| Requisitos não atendidos | reqGerais, reqFgts, state._requirements | Três conjuntos de checkboxes; resultados transferidos automaticamente para os campos textuais. |
| Justificativa da negativa | justGarantia, garantia | Modal com 14 opções; abre ao clicar no campo e pode abrir automaticamente quando “Não, Somos Contrários...” for selecionado. |
| Infraestrutura urbana | infraUrbana, state._infraUrbana | Multisseleção de oito itens; campo final é texto consolidado. |
| Serviços públicos/comunitários | servicos, state._servicosPublicos | Multisseleção de sete itens; campo final é texto consolidado. |
| Usos predominantes | usosLogradouro | Domínio de seis opções definido em extensão. |
| Ocupação do térreo | ocupacaoTerreo | Modal com sete opções: Lojas, Sala(s), Pilotis, Lazer, Unidades Residenciais, Garagens, Outros. |
| Ocupação do terreno | ocupTerreno | Multisseleção com oito opções; grava uma lista textual. |
| Infraestrutura do empreendimento | infraEmp | Multisseleção com oito opções; grava uma lista textual. |
| Divisão interna | divisao, state._divisaoInterna | Modal com 22 tipos de compartimentos, quantidades inteiras e campo “Outros Compartimentos”; saída textual consolidada. |
| Equipamentos | equipamentos, state._equipamentos | Multisseleção com 27 itens; “Não Possui Equipamentos” exclui as demais escolhas. |
| Pavimentos da unidade | uic_pavimentos; ed_subsolos, ed_terreos, ed_mezaninos, ed_sobrelojas, ed_outros_pav, ed_coberturas | Modal de seis quantidades inteiras não negativas e total calculado. |
| Vagas de garagem | uic_vagas; vagasCob, vagasDesc | Modal com totais cobertos e descobertos; total calculado. |
| Áreas averbadas | uic_area_av; avPriv, avDesc, avCom | Modal com três áreas e total averbado calculado. |
| Áreas não averbadas | uic_area_nav; navPriv, navDesc, navCom | Modal com três áreas e total não averbado calculado. |
| Relatório fotográfico | photoFiles; photos[] | Upload múltiplo de imagens, legenda, prévia, reordenação por arrastar/soltar e exclusão; até seis fotos por página gerada. |
| Salvar/importar projeto | JSON local | Exportação/importação de JSON com estado e fotografias; existem versões/handlers de salvamento sobrepostos no arquivo e devem ser consolidados no HMHub. |
| Pré-visualização e impressão | render(); window.print(); CSS @page | Renderização em páginas A4 e impressão/PDF pelo navegador; múltiplas camadas CSS controlam margens, altura, bordas, tipografia e quebras. |
| Sincronização visual | MACROS e toggle de sincronização | Código tenta sincronizar posição entre macroseções do formulário e pré-visualização, com marcação/rolagem. |
| Instruções | instructionsModal | Modal explicativo sobre modos de visualização e utilização do editor. |

## 7. Cálculos e transformações identificados

- Área total averbada = `avPriv + avDesc + avCom`.
- Área total não averbada = `navPriv + navDesc + navCom`.
- Total privativo = `avPriv + navPriv`.
- Total descontínuo = `avDesc + navDesc`.
- Total comum = `avCom + navCom`.
- Área total construída = soma dos seis campos de áreas averbadas e não averbadas.
- Total de pavimentos = `ed_subsolos + ed_terreos + ed_mezaninos + ed_sobrelojas + ed_outros_pav + ed_coberturas`.
- Total de vagas = `vagasCob + vagasDesc`.
- Profundidade equivalente do terreno da unidade = `ter_unidade_area / ter_unidade_testada`, quando testada > 0 e área informada.
- No laudo de saída, o valor produto é calculado como `areaRef * valorUnit`.
- Datas são normalizadas para `dd/mm/aaaa` em campos específicos; valores monetários são interpretados/formatados em pt-BR.
- OS é normalizada por `fixarAnoOS`; o código observado fixa o ano `2026` e formata segmentos do identificador. Esta regra precisa ser configurável e vinculada à versão/validade do template, não copiada como constante eterna.

## 8. Documento A4, identidade visual e impressão

- O código define impressão em A4 retrato (`@page { size: A4 portrait; margin: 0; }`).
- A folha usa largura de 210 mm e regras de altura entre 296 mm e 297 mm em diferentes patches; a camada final de CSS força 296 mm em trechos da impressão.
- Há regras de margem interna, padding, bordas de células, alturas de linhas, tipografia e quebra de página. Várias regras foram adicionadas como patches incrementais identificados por versões.
- O formulário e a barra de ferramentas são ocultados durante impressão; a prévia é exibida em fluxo de impressão.
- O conteúdo fotográfico é paginado em blocos de seis imagens; o código gera uma folha fotográfica mesmo quando a lista está vazia.
- A identidade institucional usa principalmente azul `#001E62`, laranja `#FF7500`, tinta `#171717` e linhas `#343434`; o documento de desenvolvimento também registra o azul secundário `#418FDE`.
- A marca CAIXA aparece em imagem PNG incorporada ao HTML como data URI/base64; não depende de um caminho local separado no arquivo analisado.

## 9. Persistência e integração: diferenças entre a referência e a arquitetura HMHub

O HTML portátil exporta/importa JSON local contendo `state` e `photos`; algumas rotinas serializam fotografias como data URLs/base64. No HMHub, essa mecânica não deve ser copiada literalmente como persistência definitiva:

- Campos simples e conteúdo do laudo serão mantidos no rascunho JSONB associado ao `report_id` e à versão do template.
- Fotografias e anexos devem ir para Supabase Storage; o banco registra metadados, posição, legenda, dimensões, tipo/tamanho e caminho do objeto.
- Versões registradas devem preservar snapshot imutável e `template_version_id`.
- Autosave não cria uma versão histórica por tecla; o rascunho é mutável e versões são eventos formais.
- O HTML original é referência funcional/visual. Seus scripts inline e patches sucessivos não devem ser executados diretamente dentro do React. O comportamento será reimplementado em componentes/serviços TypeScript, com testes de paridade.

## 10. Riscos e pontos que exigem validação

1. O arquivo tem múltiplas camadas de scripts e patches incrementais; existem declarações/handlers antigos e posteriores para campos parecidos. A implementação deve usar a precedência final efetiva e documentar conflitos.
2. Existem diferenças entre listas de opções de domínios antigos e a extensão UIC. Exemplos relevantes: `vistoria`, `ocupacao`, `categoria`, `padraoEmp`, `controle`, `ocupTerreno` e `infraEmp`. Não mesclar versões sem decidir qual patch prevalece.
3. O código contém valores de exemplo/default e dados demonstrativos no formulário/preview. Não devem virar dados padrão de novos laudos sem confirmação.
4. A OS e a marca d’água têm regra temporal com referência fixa a dezembro de 2026/ano 2026. A validade deve ser parametrizada e versionada.
5. Algumas listas e extensões fazem referência a leiautes/versões externos (por exemplo, “Leiaute SIMIL” e identificadores de sequências); estes comentários são parte do código fornecido, não confirmação externa de vigência.
6. A fidelity visual final precisa ser aferida em casos reais: A4, quebras de página, altura de grades, dados longos, fotos com proporções diferentes e ausência/presença de imagens.
7. O uso e a disponibilização comercial/publicação da marca/formulário de terceiros precisam de revisão de autorização/licenciamento antes de disponibilizar o template a usuários finais.

## 11. Sequência de implementação recomendada

1. Preservar o HTML original, sem modificações, em `design/references/` e registrar seu hash SHA-256 no repositório.
2. Tratar este inventário como checklist inicial e criar matriz de paridade com estados: `not_started`, `implemented`, `tested`, `approved` para cada campo/controle/regra visual.
3. Normalizar os campos/controles e domínios efetivos em uma definição versionada do template CAIXA, distinguindo campos simples, campos de diálogo, listas múltiplas, campos calculados, grupos de requisitos e fotografias.
4. Definir e migrar `templates` e `template_versions`, preservando o schema e metadados da primeira versão do SIMIL.
5. Implementar o editor React por seção, conectando o estado ao rascunho e respeitando os controles especiais.
6. Implementar o renderizador A4 separado do editor, com CSS isolado e comparação visual contra o HTML de referência.
7. Criar testes automáticos para opções, validações, cálculos, importação de dados, requisitos, matrícula, fotografias e paginação.

## 12. Referência e limites deste inventário

Este inventário foi extraído do HTML disponibilizado nesta conversa. Ele descreve o conteúdo observado no arquivo e não substitui validação documental, funcional e visual com a CAIXA ou com amostras de laudos efetivamente emitidos. Quando houver divergência entre um protótipo Stitch e o HTML SIMIL, o HTML SIMIL é a referência de conteúdo e comportamento do template; o Stitch orienta apenas a interface do editor HMHub.

---
**Próximo arquivo técnico a implementar:** `src/templates/caixa-simil/definition.ts` (ou módulo equivalente), derivado deste inventário, antes de migrar templates para o banco.
