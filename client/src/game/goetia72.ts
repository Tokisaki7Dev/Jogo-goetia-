export type GoetiaAffinity =
  | 'Fenda'
  | 'Sombra'
  | 'Ferro'
  | 'Chama'
  | 'Mente'
  | 'Sangue';

export type GoetiaRole = 'ally' | 'act_boss' | 'route_pact';

export type GoetiaStatus = 'undiscovered' | 'discovered' | 'pact' | 'boss';

export interface GoetiaDemon {
  id: number;
  name: string;
  title: string;
  affinity: GoetiaAffinity;
  role: GoetiaRole;
  status: GoetiaStatus;
  pactEffect: string;
  sardonicNote: string;
  actHint: string;
}

interface RawDemonSeed {
  id: number;
  name: string;
  title: string;
  affinity: GoetiaAffinity;
  role?: GoetiaRole;
  status?: GoetiaStatus;
  pactEffect: string;
  sardonicNote: string;
  actHint?: string;
}

const SEEDS: RawDemonSeed[] = [
  {
    id: 1,
    name: 'Bael',
    title: 'Primeiro Rei do Oriente',
    affinity: 'Chama',
    role: 'route_pact',
    pactEffect: 'Invisibilidade parcial na cinza e +15% de dano crítico.',
    sardonicNote: 'Três cabeças e nenhuma delas sabe responder uma pergunta sem fazer discurso.',
    actHint: 'Ato III · Caçada na Catedral Invertida',
  },
  {
    id: 2,
    name: 'Agares',
    title: 'Duque dos Terremotos',
    affinity: 'Ferro',
    pactEffect: 'Ondas de choque quebram escudos de bronze.',
    sardonicNote: 'Anda montado num crocodilo e exige respeito protocolar. Claro.',
  },
  {
    id: 3,
    name: 'Vassago',
    title: 'Príncipe da Visão Oculta',
    affinity: 'Mente',
    status: 'discovered',
    pactEffect: 'Revela golpes telegrafados e amplia dano do Selo em +18%.',
    sardonicNote: 'Dizem que é "de boa índole" para um demônio. Ou seja, cobra juros menores.',
    actHint: 'Ato I · Câmara Selada do Ossuário',
  },
  {
    id: 4,
    name: 'Samigina',
    title: 'Marquês das Almas Afogadas',
    affinity: 'Sombra',
    pactEffect: 'Drena energia do Selo ao abater espectros.',
    sardonicNote: 'Voz rouca de quem engoliu metade de um pântano.',
  },
  {
    id: 5,
    name: 'Marbas',
    title: 'Presidente da Ferrugem e Cura',
    affinity: 'Ferro',
    pactEffect: 'Regenera 12 HP ao fechar cada onda.',
    sardonicNote: 'Cura ossos quebrados cobrando pedaço de memória. Plano de saúde infernal.',
  },
  {
    id: 6,
    name: 'Valefor',
    title: 'Duque dos Ladrões de Pacto',
    affinity: 'Sombra',
    pactEffect: 'Esquiva ganha +20% de distância e reduz recarga.',
    sardonicNote: 'Se apertar a mão dele, conte seus dedos e confira o bolso.',
  },
  {
    id: 7,
    name: 'Amon',
    title: 'Marquês da Chama Fria',
    affinity: 'Chama',
    pactEffect: 'Lâmina incendeia alvos com fogo pálido.',
    sardonicNote: 'Hálito de fornalha e temperamento de síndico armado.',
  },
  {
    id: 8,
    name: 'Barbatos',
    title: 'Duque das Feras e Selos Antigos',
    affinity: 'Fenda',
    pactEffect: 'Abre baús e relicários selados sem chave.',
    sardonicNote: 'Fala com bichos mortos porque os vivos não suportam o papo.',
  },
  {
    id: 9,
    name: 'Paimon',
    title: 'Rei da Sabedoria e do Cortejo',
    affinity: 'Mente',
    role: 'ally',
    status: 'discovered',
    pactEffect: 'Leitura Arcana revela fraquezas e amplia magia sombria.',
    sardonicNote: 'Elegante, teatral e venenoso. Vai ser divertido vê-lo brigar com Gaap.',
    actHint: 'Ato II · Santuário das Coroas Submersas',
  },
  {
    id: 10,
    name: 'Buer',
    title: 'Presidente das Ervas Cinzentas',
    affinity: 'Sangue',
    pactEffect: 'Aumenta cura de fragmentos vitais em 25%.',
    sardonicNote: 'Cinco pernas girando como roda de carroça. Pelo menos não tropeça.',
  },
  {
    id: 11,
    name: 'Gusion',
    title: 'Duque dos Ecos Passados',
    affinity: 'Mente',
    pactEffect: 'Mostra intenções de inimigos de elite.',
    sardonicNote: 'Sabe todos os seus podres antes mesmo de você cometer o erro.',
  },
  {
    id: 12,
    name: 'Sitri',
    title: 'Príncipe do Desejo Cru',
    affinity: 'Sangue',
    pactEffect: 'Inimigos confusos atacam aliados próximos.',
    sardonicNote: 'Usa sedução numa masmorra de ossos podres. Otimismo admirável.',
  },
  {
    id: 13,
    name: 'Beleth',
    title: 'Rei da Coroa Partida',
    affinity: 'Sangue',
    role: 'act_boss',
    status: 'boss',
    pactEffect: 'Selo proibido do Arquiteto.',
    sardonicNote: 'O burocrata que quebrou o Contrato e me jogou nessa vala. Temos contas a acertar.',
    actHint: 'Ato IV · O Trono da Coroa Partida',
  },
  {
    id: 14,
    name: 'Leraje',
    title: 'Marquês das Flechas Gangrenadas',
    affinity: 'Sangue',
    pactEffect: 'Golpes aplicam sangramento contínuo.',
    sardonicNote: 'Especialista em infecção. Um charme em pessoa.',
  },
  {
    id: 15,
    name: 'Eligos',
    title: 'Duque da Lança Oculta',
    affinity: 'Ferro',
    pactEffect: 'Perfura armaduras pesadas de Sentinelas.',
    sardonicNote: 'Cavaleiro sem rosto carregando uma lança enferrujada de mil anos.',
  },
  {
    id: 16,
    name: 'Zepar',
    title: 'Duque da Esterilidade Rubra',
    affinity: 'Sangue',
    pactEffect: 'Reduz cura de chefes e acólitos.',
    sardonicNote: 'Armadura vermelha lustrosa no meio de um esgoto. Prioridades estranhas.',
  },
  {
    id: 17,
    name: 'Botis',
    title: 'Presidente e Conde da Víbora',
    affinity: 'Sombra',
    pactEffect: 'Dano venenoso ao esquivar próximo a inimigos.',
    sardonicNote: 'Oferece "reconciliação" enquanto afia duas presas atrás das costas.',
  },
  {
    id: 18,
    name: 'Bathin',
    title: 'Duque das Travessias Rápidas',
    affinity: 'Fenda',
    pactEffect: 'Acelera recuperação da Esquiva Sombria.',
    sardonicNote: 'Entregador expresso do Abismo, só que a encomenda é sua alma.',
  },
  {
    id: 19,
    name: 'Sallos',
    title: 'Duque da Paciência Torta',
    affinity: 'Mente',
    pactEffect: 'Reduz acúmulo passivo de dor do Selo.',
    sardonicNote: 'Finge ser pacífico até você olhar para o outro lado.',
  },
  {
    id: 20,
    name: 'Purson',
    title: 'Rei das Trombetas Abissais',
    affinity: 'Chama',
    role: 'act_boss',
    status: 'boss',
    pactEffect: 'Grito de guerra atordoa hordas inferiores.',
    sardonicNote: 'Trombetas ensurdecedoras no meio de vidro quebrado. Ótima acústica.',
    actHint: 'Ato III · Catedral Invertida',
  },
  {
    id: 21,
    name: 'Marax',
    title: 'Conde dos Astros Mortos',
    affinity: 'Mente',
    pactEffect: 'Aumenta regeneração de Energia do Selo.',
    sardonicNote: 'Ensina astronomia num lugar sem céu. Ironia pura.',
  },
  {
    id: 22,
    name: 'Ipos',
    title: 'Conde da Ousadia Cínica',
    affinity: 'Chama',
    pactEffect: 'Dano aumenta quando HP cai abaixo de 40%.',
    sardonicNote: 'Leão com cabeça de ganso. Não tente entender o código de vestimenta.',
  },
  {
    id: 23,
    name: 'Aim',
    title: 'Duque das Três Brasas',
    affinity: 'Chama',
    pactEffect: 'Explosões flamejantes em ataques finais.',
    sardonicNote: 'A solução dele para qualquer problema burocrático é tacar fogo no prédio.',
  },
  {
    id: 24,
    name: 'Naberius',
    title: 'Marquês das Línguas Cortadas',
    affinity: 'Sombra',
    pactEffect: 'Restaura honra e resistência mental.',
    sardonicNote: 'Um corvo que fala mais bonito que metade dos diplomatas humanos.',
  },
  {
    id: 25,
    name: 'Glasya-Labolas',
    title: 'Presidente da Emboscada',
    affinity: 'Sangue',
    role: 'act_boss',
    status: 'boss',
    pactEffect: 'Críticos em inimigos atordoados causam +35% de dano.',
    sardonicNote: 'Arma armadilhas covardes e chama isso de estratégia nobre.',
    actHint: 'Ato III · Salão das Barganhas Quebradas',
  },
  {
    id: 26,
    name: 'Buné',
    title: 'Duque dos Túmulos Moventes',
    affinity: 'Sombra',
    pactEffect: 'Cadáveres selados deixam orbes de energia.',
    sardonicNote: 'Move ossos de lugar por esporte. Pelo menos mantém o cemitério arejado.',
  },
  {
    id: 27,
    name: 'Ronove',
    title: 'Marquês e Confessor de Ferro',
    affinity: 'Ferro',
    status: 'discovered',
    pactEffect: 'Invoca o Confessor de Ferro para reduzir dano recebido e golpear em arco.',
    sardonicNote: 'Pede parte da sua sanidade em troca de vocabulário. Péssima taxa de câmbio.',
    actHint: 'Ato I · Altar do Confessor de Ferro',
  },
  {
    id: 28,
    name: 'Berith',
    title: 'Duque do Ouro Alquímico',
    affinity: 'Chama',
    pactEffect: 'Converte bronze estilhaçado em vigor.',
    sardonicNote: 'Transforma ferro em ouro falso e jura que é investimento seguro.',
  },
  {
    id: 29,
    name: 'Astaroth',
    title: 'Grão-Duque dos Espelhos Partidos',
    affinity: 'Mente',
    role: 'act_boss',
    status: 'boss',
    pactEffect: 'Cria reflexos ilusórios que distraem atacantes.',
    sardonicNote: 'Adora usar suas próprias memórias como faca. Melhor quebrar o espelho antes.',
    actHint: 'Ato II · Pântano dos Espelhos Mortos',
  },
  {
    id: 30,
    name: 'Forneus',
    title: 'Marquês das Águas Negras',
    affinity: 'Sombra',
    pactEffect: 'Desacelera perseguidores ao redor.',
    sardonicNote: 'Um monstro marinho que tenta ensinar retórica. Surreal até para o Abismo.',
  },
  {
    id: 31,
    name: 'Foras',
    title: 'Presidente da Pedra Seca',
    affinity: 'Ferro',
    pactEffect: 'Imunidade breve após usar o Selo.',
    sardonicNote: 'Promete vida longa num lugar onde todo mundo já está meio morto.',
  },
  {
    id: 32,
    name: 'Asmoday',
    title: 'Rei da Fúria Calculada',
    affinity: 'Chama',
    pactEffect: 'Amplifica dano de sinergia em +30%.',
    sardonicNote: 'Odeia perder até no cara ou coroa. Não jogue dados com ele.',
    actHint: 'Ato III · Caçada de Alto Risco',
  },
  {
    id: 33,
    name: 'Gaap',
    title: 'Rei e Príncipe das Fendas',
    affinity: 'Fenda',
    role: 'ally',
    status: 'pact',
    pactEffect: 'Abre Fendas Espaciais no mapa e executa o Corte de Fenda Abissal em sinergia.',
    sardonicNote: 'Frio, cínico e exausto dos colegas. Único demônio aqui que parece ter lido o memorando.',
    actHint: 'Ato I · Aliado Regente na Ponte dos Grilhões',
  },
  {
    id: 34,
    name: 'Furfur',
    title: 'Conde das Tempestades Cinzentas',
    affinity: 'Fenda',
    pactEffect: 'Relâmpagos sombrios durante a Esquiva.',
    sardonicNote: 'Só responde a verdade dentro de um triângulo riscado no chão. Frescura pura.',
  },
  {
    id: 35,
    name: 'Marchosias',
    title: 'Marquês da Loba Alada',
    affinity: 'Sangue',
    pactEffect: 'Investida feroz que rasga múltiplos alvos.',
    sardonicNote: 'Pelo menos luta de frente em vez de mandar carta anônima.',
    actHint: 'Ato III · Caçada de Alto Risco',
  },
  {
    id: 36,
    name: 'Stolas',
    title: 'Príncipe da Coruja Cega',
    affinity: 'Mente',
    pactEffect: 'Aumenta alcance do Expurgo do Selo.',
    sardonicNote: 'Coruja gigante com coroa. Fica olhando com cara de quem julga suas escolhas.',
  },
  {
    id: 37,
    name: 'Phenex',
    title: 'Marquês das Cinzas Cantantes',
    affinity: 'Chama',
    pactEffect: 'Ressurge uma vez com 25% de HP ao sofrer golpe fatal.',
    sardonicNote: 'Escreve poesia ruim enquanto incendeia tudo ao redor.',
  },
  {
    id: 38,
    name: 'Halphas',
    title: 'Conde da Torre de Latão',
    affinity: 'Ferro',
    role: 'act_boss',
    status: 'boss',
    pactEffect: 'Ergue baluartes de latão e reforça a defesa.',
    sardonicNote: 'Constrói fortalezas no meio do corredor só para atrasar o expediente.',
    actHint: 'Ato I · Chefe da Saída do Ossuário',
  },
  {
    id: 39,
    name: 'Malphas',
    title: 'Presidente do Corvo Arquiteto',
    affinity: 'Ferro',
    role: 'act_boss',
    status: 'boss',
    pactEffect: 'Demole barreiras e amplifica impacto pesado.',
    sardonicNote: 'Adora ofertas e odeia quem aceita. Um síndico com asas de corvo.',
    actHint: 'Ato I · Chefe da Saída do Ossuário',
  },
  {
    id: 40,
    name: 'Raum',
    title: 'Conde da Pilhagem Silenciosa',
    affinity: 'Sombra',
    pactEffect: 'Rouba vigor ao atingir inimigos distraídos.',
    sardonicNote: 'Se sumiu alguma relíquia da mesa, já sabe quem levou.',
  },
  {
    id: 41,
    name: 'Focalor',
    title: 'Duque dos Ventos Afogados',
    affinity: 'Fenda',
    role: 'act_boss',
    status: 'boss',
    pactEffect: 'Empurra ondas de inimigos para longe.',
    sardonicNote: 'Guarda Real da Coroa Partida. Muito vento para pouca conversa.',
    actHint: 'Ato IV · Guarda Real',
  },
  {
    id: 42,
    name: 'Vepar',
    title: 'Duque das Chagas Salgadas',
    affinity: 'Sangue',
    pactEffect: 'Enfraquece armaduras com névoa corrosiva.',
    sardonicNote: 'Cheira a maresia podre e ferro oxidado.',
  },
  {
    id: 43,
    name: 'Sabnock',
    title: 'Marquês da Forja Afogada',
    affinity: 'Ferro',
    pactEffect: 'Reduz dano físico recebido em 18%.',
    sardonicNote: 'Constrói torres cheias de pregos. Estética minimalista de tortura.',
    actHint: 'Ato II · Forja Afogada',
  },
  {
    id: 44,
    name: 'Shax',
    title: 'Marquês do Silêncio Roubado',
    affinity: 'Sombra',
    pactEffect: 'Silencia conjurações de Acólitos próximos.',
    sardonicNote: 'Cega e ensurdece quem fala demais. Quase útil nas reuniões da Goetia.',
  },
  {
    id: 45,
    name: 'Vine',
    title: 'Rei e Conde das Muralhas',
    affinity: 'Ferro',
    role: 'act_boss',
    status: 'boss',
    pactEffect: 'Quebra formações blindadas.',
    sardonicNote: 'Monta um leão negro segurando uma víbora. Ninguém ganha prêmio de discrição aqui.',
    actHint: 'Ato IV · Guarda Real',
  },
  {
    id: 46,
    name: 'Bifrons',
    title: 'Conde das Velas nos Ossos',
    affinity: 'Chama',
    pactEffect: 'Marcas no chão queimam perseguidores.',
    sardonicNote: 'Acende luzes sobre túmulos para enganar viajantes. Péssimo guia turístico.',
  },
  {
    id: 47,
    name: 'Vual',
    title: 'Duque do Sussurro Egípcio',
    affinity: 'Mente',
    pactEffect: 'Reduz agressividade inicial de patrulhas.',
    sardonicNote: 'Fala como se estivesse narrando um funeral de três dias.',
  },
  {
    id: 48,
    name: 'Haagenti',
    title: 'Presidente da Transmutação Ácida',
    affinity: 'Sangue',
    pactEffect: 'Converte sangue derramado em Energia do Selo.',
    sardonicNote: 'Transforma vinho em água só para estragar a festa dos outros.',
  },
  {
    id: 49,
    name: 'Crocell',
    title: 'Duque das Águas Ocultas',
    affinity: 'Mente',
    pactEffect: 'Resfria o Selo reduzindo custos em 15%.',
    sardonicNote: 'Fala por enigmas geométricos. Gaap detesta esse cara.',
  },
  {
    id: 50,
    name: 'Furcas',
    title: 'Cavaleiro da Foice Pálida',
    affinity: 'Ferro',
    pactEffect: 'Aumenta o alcance do golpe básico.',
    sardonicNote: 'Velho barbudo com lança afiada. Nunca subestime idoso em masmorra.',
  },
  {
    id: 51,
    name: 'Balam',
    title: 'Rei do Vidro Quebrado',
    affinity: 'Mente',
    role: 'act_boss',
    status: 'boss',
    pactEffect: 'Prevê o futuro imediato em combate.',
    sardonicNote: 'Vê passado, presente e futuro — e ainda assim escolheu ficar no caminho.',
    actHint: 'Ato III · Altar Invertido Final',
  },
  {
    id: 52,
    name: 'Alloces',
    title: 'Duque do Olhar Ardente',
    affinity: 'Chama',
    pactEffect: 'Intimida inimigos ao entrar em combate.',
    sardonicNote: 'Olhar tão intenso que chega a ser falta de educação.',
  },
  {
    id: 53,
    name: 'Camio',
    title: 'Presidente das Cinzas Falantes',
    affinity: 'Chama',
    pactEffect: 'Lê padrões de cinza e evita emboscadas.',
    sardonicNote: 'Prefere conversar através de brasas. Muito dramático.',
  },
  {
    id: 54,
    name: 'Murmur',
    title: 'Duque dos Mortos em Marcha',
    affinity: 'Sombra',
    pactEffect: 'Invoca ecos de lâminas breves.',
    sardonicNote: 'Duas trombetas na frente dele o dia inteiro. Deve dar uma dor de cabeça infernal.',
  },
  {
    id: 55,
    name: 'Orobas',
    title: 'Príncipe da Lealdade Rara',
    affinity: 'Mente',
    pactEffect: 'Impede traição de pactos ativos.',
    sardonicNote: 'O único demônio que não mente no contrato. Provavelmente é rejeitado pelos outros.',
  },
  {
    id: 56,
    name: 'Gremory',
    title: 'Duquesa dos Reflexos Dourados',
    affinity: 'Sombra',
    role: 'act_boss',
    status: 'boss',
    pactEffect: 'Ilusões espelhadas redirecionam projéteis.',
    sardonicNote: 'Vem em combo com Astaroth para duplicar a dor de cabeça.',
    actHint: 'Ato II · Pântano dos Espelhos Mortos',
  },
  {
    id: 57,
    name: 'Ose',
    title: 'Presidente da Loucura Sutil',
    affinity: 'Mente',
    pactEffect: 'Inverte percepção de inimigos atordoados.',
    sardonicNote: 'Faz reis acharem que são mendigos. Quase apoio a iniciativa.',
  },
  {
    id: 58,
    name: 'Amy',
    title: 'Presidente da Chama Astral',
    affinity: 'Chama',
    pactEffect: 'Queimadura oculta ao acertar o Selo.',
    sardonicNote: 'Troca fogo por saber — geralmente queimando os dedos no processo.',
  },
  {
    id: 59,
    name: 'Orias',
    title: 'Marquês das Estrelas Tortas',
    affinity: 'Fenda',
    pactEffect: 'Altera posicionamento em fendas menores.',
    sardonicNote: 'Astrologia demoníaca: "hoje seu ascendente está em vala comum".',
  },
  {
    id: 60,
    name: 'Vapula',
    title: 'Duquesa da Lâmina Mecânica',
    affinity: 'Ferro',
    pactEffect: 'Velocidade de ataque +14%.',
    sardonicNote: 'Leão alado obcecado por artesanato e ofícios. Pelo menos faz algo útil.',
  },
  {
    id: 61,
    name: 'Zagan',
    title: 'Rei da Moeda Falsa',
    affinity: 'Ferro',
    role: 'act_boss',
    status: 'boss',
    pactEffect: 'Transforma sucata em lâminas pesadas.',
    sardonicNote: 'Guarda Real. Transforma água em sangue e sangue em bronze.',
    actHint: 'Ato IV · Guarda Real',
  },
  {
    id: 62,
    name: 'Valac',
    title: 'Presidente das Serpentes Ocultas',
    affinity: 'Sombra',
    pactEffect: 'Detecta armadilhas no chão negro.',
    sardonicNote: 'Aparência inocente, rodeado de víboras. Clássico golpe.',
  },
  {
    id: 63,
    name: 'Andras',
    title: 'Marquês da Discórdia Armada',
    affinity: 'Sangue',
    role: 'act_boss',
    status: 'boss',
    pactEffect: 'Frenesi aumenta dano após cada abate.',
    sardonicNote: 'Liderou a emboscada na Catedral. Mata até quem invocou errado.',
    actHint: 'Ato III · Salão das Barganhas Quebradas',
  },
  {
    id: 64,
    name: 'Flauros',
    title: 'Duque do Leopardo em Chamas',
    affinity: 'Chama',
    pactEffect: 'Queima alvos que atacam corpo a corpo.',
    sardonicNote: 'Só fala a verdade dentro do círculo; fora dele, morde.',
  },
  {
    id: 65,
    name: 'Andrealphus',
    title: 'Marquês do Pavão Sombrio',
    affinity: 'Fenda',
    pactEffect: 'Passos silenciosos entre fendas.',
    sardonicNote: 'Obcecado por geometria e penas negras.',
  },
  {
    id: 66,
    name: 'Kimaris',
    title: 'Marquês das Lâminas Perdidas',
    affinity: 'Ferro',
    pactEffect: 'Aumenta dano físico base em +10%.',
    sardonicNote: 'Recupera armas perdidas — pena que quase todas estão enferrujadas.',
  },
  {
    id: 67,
    name: 'Amdusias',
    title: 'Duque do Coro Dissonante',
    affinity: 'Sombra',
    pactEffect: 'Ondas sonoras quebram concentração.',
    sardonicNote: 'Toca música invisível que faz colunas tremerem. Péssimo vizinho.',
  },
  {
    id: 68,
    name: 'Belial',
    title: 'Rei da Astúcia e do Oportunismo',
    affinity: 'Sangue',
    role: 'ally',
    status: 'undiscovered',
    pactEffect: 'Desarma selos de sangue e multiplica acertos críticos.',
    sardonicNote: 'Vai apostar na minha morte de manhã e me ajudar a derrubar um Rei à tarde.',
    actHint: 'Ato III · Catedral Invertida de Vidro Negro',
  },
  {
    id: 69,
    name: 'Decarabia',
    title: 'Marquês do Pentagrama Estelar',
    affinity: 'Fenda',
    pactEffect: 'Estrelas arcanas orbitam o portador.',
    sardonicNote: 'Uma estrela flutuante falando sobre pedras preciosas. Surreal.',
  },
  {
    id: 70,
    name: 'Seere',
    title: 'Príncipe do Instante Partido',
    affinity: 'Fenda',
    pactEffect: 'Teleporte curto em fendas já abertas.',
    sardonicNote: 'Chega em qualquer lugar num piscar de olhos. Pelo menos é pontual.',
  },
  {
    id: 71,
    name: 'Dantalion',
    title: 'Duque das Mil Faces',
    affinity: 'Mente',
    status: 'discovered',
    pactEffect: 'Seus servos patrulham o Ossuário; pacto revela fraquezas mentais.',
    sardonicNote: 'Os açougueiros daqui carregam o brasão dele. Péssima linha de produção.',
    actHint: 'Ato I (Servos) · Ato II (Poço dos Sussurros)',
  },
  {
    id: 72,
    name: 'Andromalius',
    title: 'Conde da Corrente Final',
    affinity: 'Ferro',
    pactEffect: 'Pune traidores e fecha ciclos de invocação.',
    sardonicNote: 'O septuagésimo segundo nome. O fecho da porta que ninguém quer abrir.',
  },
];

export function createInitialGoetia72(): GoetiaDemon[] {
  return SEEDS.map((s) => ({
    id: s.id,
    name: s.name,
    title: s.title,
    affinity: s.affinity,
    role: s.role ?? 'route_pact',
    status: s.status ?? (s.role === 'act_boss' ? 'boss' : 'undiscovered'),
    pactEffect: s.pactEffect,
    sardonicNote: s.sardonicNote,
    actHint: s.actHint ?? 'Registro do Abismo · Ecos da Goetia',
  }));
}

export function setDemonStatus(
  list: GoetiaDemon[],
  demonId: number,
  status: GoetiaStatus
): GoetiaDemon[] {
  return list.map((d) => (d.id === demonId ? { ...d, status } : d));
}

export function extractGoetiaOverrides(
  list: GoetiaDemon[]
): Record<number, GoetiaStatus> {
  const base = createInitialGoetia72();
  const overrides: Record<number, GoetiaStatus> = {};
  for (let i = 0; i < list.length; i++) {
    if (list[i].status !== base[i].status) {
      overrides[list[i].id] = list[i].status;
    }
  }
  return overrides;
}

export function applyGoetiaOverrides(
  overrides: Record<number, GoetiaStatus> | undefined
): GoetiaDemon[] {
  const base = createInitialGoetia72();
  if (!overrides) return base;
  return base.map((d) => {
    const ov = overrides[d.id];
    if (ov === 'undiscovered' || ov === 'discovered' || ov === 'pact' || ov === 'boss') {
      return { ...d, status: ov };
    }
    return d;
  });
}
