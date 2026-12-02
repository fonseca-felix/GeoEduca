// ==========================================
// COPERO HELPER - GEOEDUCA
// Mascote escolhido pelo aluno dentro dos jogos
// Dicas pedagógicas sem revelar respostas,
// posicionado na parte inferior sem obstruir a tela
// ==========================================

const GeoCharacter = (() => {
  const CHARS = {
    maloka:  { name: 'Copero Maloka',    prefix: 'maloka' },
    escot:   { name: 'Copero Escoteiro', prefix: 'escot' },
    terno:   { name: 'Copero Executivo', prefix: 'terno' },
    brasa:   { name: 'Copero Brasil',    prefix: 'brasa' },
    classic: { name: 'Copero Clássico',  prefix: 'classic' },
    bone:    { name: 'Copero Boné',      prefix: 'bone' }
  };

  // Poses: _1 = neutral, _2 = happy, _3 = sad, _4 = thinking
  const POSES = { neutral: 1, happy: 2, sad: 3, thinking: 4 };

  // Resolve assets/personagens/ independente da profundidade da página
  const ASSETS_BASE = (() => {
    try {
      const src = document.currentScript && document.currentScript.src;
      if (src) {
        return new URL('../../assets/personagens/', src).href;
      }
    } catch (_) { /* fallback below */ }
    return '/assets/personagens/';
  })();

  const REACTIONS = {
    welcome: [
      'Tô aqui embaixo! Clique em mim se quiser uma dica sem spoiler.',
      'Pronto pra jogar? Se travar, clique em mim para uma dica rápida!',
      'Bora nessa! Fico aqui no cantinho caso precise de uma força.'
    ],
    correct: [
      'Boa! Mandou muito bem nessa!',
      'Acertou em cheio! Continua nesse ritmo!',
      'Excelente leitura geográfica! Segue firme!',
      'Show! Raciocínio afiado demais!'
    ],
    wrong: [
      'Quase! Respira fundo e observa os detalhes na próxima.',
      'Faz parte aprender errando! Se quiser, pede uma dica aqui.',
      'Não desanima! Tenta eliminar as opções menos prováveis.',
      'Bola pra frente! Na próxima você acerta.'
    ],
    finish: [
      'Parabéns por concluir o desafio! Mandou muito bem!',
      'Partida finalizada! Cada rodada deixa sua geografia mais afiada.'
    ],
    timeout: [
      'O tempo acabou! Na próxima rodada você já conhece o ritmo.',
      'Tempo esgotado! Que tal tentar mais uma vez?'
    ]
  };

  // Dicas pedagógicas por jogo — ajudam a raciocinar SEM revelar respostas
  const GAME_TIPS = {
    detetive_brasil: {
      title: 'Detetive do Brasil',
      welcome: 'Analise cada pista com calma! Clique em mim se precisar de estratégia de investigação.',
      tips: [
        'Observe pistas sobre biomas, clima e culinária — elas costumam entregar a região antes mesmo do estado.',
        'Descartar 2 ou 3 regiões logo no início economiza muitas horas de investigação.',
        'Pistas sobre fronteiras internacionais apontam para estados das faixas Norte, Centro-Oeste ou Sul.',
        'Lembre que o litoral brasileiro vai do Amapá ao Rio Grande do Sul; menções a praias descartam estados sem mar.',
        'Releia os depoimentos das testemunhas: menções a rios, relevo ou festas típicas costumam ser a chave.'
      ]
    },
    missao_brasil: {
      title: 'Missão Brasil',
      welcome: 'Olho nas bandeiras, capitais e biomas! Se quiser uma estratégia, clique em mim.',
      tips: [
        'Em bandeiras, repare primeiro nas cores dominantes e no desenho das faixas ou estrelas.',
        'Quando o relógio apertar, elimine primeiro as alternativas de regiões que não combinam com a pista.',
        'Associe cada bioma à sua área principal: Amazônia (Norte), Caatinga (Nordeste), Cerrado (Centro-Oeste) e Pampa (Sul).',
        'Para capitais, lembre quais têm o mesmo nome do estado e quais ficam no litoral.',
        'Leia a palavra-chave da pergunta antes das opções para evitar cliques por impulso e preservar suas vidas.'
      ]
    },
    geobr: {
      title: 'GeoBr',
      welcome: 'Vamos explorar o Brasil! Clique em mim se quiser dicas para eliminar opções.',
      tips: [
        'Divida o Brasil mentalmente nas 5 regiões antes de responder — isso reduz muito as possibilidades.',
        'Na etapa de bandeiras, observe o formato das faixas (horizontais, verticais ou diagonais) e a posição das estrelas.',
        'Em capitais, pense primeiro nos estados vizinhos para localizar a região correta.',
        'Nos biomas, conecte o clima (úmido, semiárido, subtropical) ao tipo de vegetação descrito.',
        'Mantenha o foco na palavra-chave da pergunta: precisão vale mais que pressa.'
      ]
    },
    geomundo: {
      title: 'GeoMundo',
      defaultSide: 'left',
      welcome: 'Boa jornada pelo mundo! Fico aqui no canto caso precise de dicas de leitura do mapa.',
      tips: [
        'Use o zoom no mapa para observar oceanos, ilhas e fronteiras vizinhas antes de escolher.',
        'Repare na latitude aproximada: regiões próximas ao Equador têm clima quente; extremos norte e sul são mais frios.',
        'Penínsulas, arquipélagos e mares internos ajudam a reconhecer rapidamente continentes e sub-regiões.',
        'Relacione localização costeira ou interior e países vizinhos para descartar opções menos prováveis.',
        'Leia as pistas geográficas da etapa atual com calma — elas sempre indicam a posição relativa no globo.'
      ]
    },
    memoria_biomas: {
      title: 'Memória dos Biomas',
      welcome: 'Memorize as posições por fileiras! Clique em mim para dicas sobre os biomas.',
      tips: [
        'Tente memorizar as cartas em grupos (topo, meio e base) em vez de posições isoladas.',
        'Lembre os 6 biomas brasileiros: Amazônia, Caatinga, Cerrado, Mata Atlântica, Pampa e Pantanal.',
        'Vegetação retorcida e estação seca bem definida remetem ao Brasil Central; planícies alagáveis, ao Centro-Oeste.',
        'Quando virar uma característica (como clima semiárido ou floresta tropical), já associe mentalmente ao bioma.',
        'Vire primeiro uma carta desconhecida para ampliar seu mapa mental antes de tentar fechar um par.'
      ]
    },
    ordenando_regioes: {
      title: 'Ordenando por Região',
      welcome: 'Pense no mapa do Brasil em 5 blocos! Clique em mim se quiser dicas de regiões.',
      tips: [
        'Pense no mapa de cima para baixo: Norte (7 estados), Nordeste (9), Centro-Oeste (3 + DF), Sudeste (4) e Sul (3).',
        'O Sul tem apenas 3 estados e o Sudeste tem 4 — separá-los rápido facilita classificar o restante.',
        'O Centro-Oeste fica totalmente no interior do país e não tem saída para o mar.',
        'A maior parte da Floresta Amazônica concentra os estados da Região Norte.',
        'Os estados com grande faixa litorânea voltada para o Atlântico, da Bahia para cima até o Maranhão, compõem o Nordeste.'
      ]
    },
    hidrografias: {
      title: 'Hidrografias',
      welcome: 'Hora de navegar pelos rios do Brasil! Clique em mim para dicas de bacias hidrográficas.',
      tips: [
        'Associe cada grande rio à sua bacia e região: Amazônia (Norte), São Francisco (Nordeste/Sudeste) e Paraná/Paraguai (Centro-Sul).',
        'Repare se a pista fala em rio de planalto (potencial hidrelétrico) ou de planície (navegação extensa).',
        'Pistas sobre travessia pelo semiárido ou integração entre regiões ajudam a localizar grandes bacias do leste.',
        'Observe onde o rio nasce e onde deságua — a foz (oceano ou outro rio) diferencia bacias parecidas.',
        'Compare extensão e volume de água: rios em áreas equatoriais costumam ter maior vazão.'
      ]
    },
    desafio_posicao: {
      title: 'Desafio da Posição',
      welcome: 'Use a Rosa dos Ventos na mente! Clique em mim se quiser ajuda com orientação.',
      tips: [
        'Fixe os 4 pontos cardeais: Norte acima, Sul abaixo, Leste à direita (oceano) e Oeste à esquerda (interior).',
        'Escolha um estado "âncora" que você conhece bem no mapa e navegue a partir dele pelos vizinhos.',
        'Atenção à diferença entre "ao norte de" e "a oeste de" — ler a direção com calma evita inversões.',
        'Lembre que o litoral brasileiro fica a Leste; fronteiras com países vizinhos ficam a Oeste, Norte ou Sul.',
        'Visualize os estados centrais (Minas Gerais, Bahia, Goiás e Mato Grosso) como pontes entre regiões.'
      ]
    },
    caca_palavras: {
      title: 'Caça-Palavras',
      welcome: 'Olho vivo na grade de letras! Clique em mim para estratégias de busca.',
      tips: [
        'Procure primeiro pelas letras menos comuns da palavra (como Z, X, K, Ç ou encontros como NH, LH, RR).',
        'Faça uma varredura ordenada: linha por linha na horizontal e depois coluna por coluna na vertical.',
        'Encontrar as palavras mais longas primeiro ajuda a isolar onde as menores se escondem.',
        'Fique atento a letras compartilhadas em cruzamentos entre palavras horizontais e verticais.',
        'Travou em uma palavra? Pule para a próxima da lista — muitas vezes você enxerga a anterior no caminho.'
      ]
    },
    complete_capital: {
      title: 'Complete a Capital',
      welcome: 'Conte as lacunas e use a dica da região! Clique em mim se precisar de estratégia.',
      tips: [
        'Conte o número de letras e observe as posições já preenchidas — elas eliminam quase todas as outras opções.',
        'Use a região indicada na dica para reduzir a busca de 27 capitais para apenas 3 a 9 possibilidades.',
        'Lembre se o estado tem capital homônima (mesmo nome do estado) ou nome próprio diferente.',
        'Atenção à grafia de capitais com nomes compostos ou de origem indígena.',
        'Leia em voz baixa o padrão das letras disponíveis para reconhecer a sonoridade da cidade.'
      ]
    },
    fronteiras_cronometro: {
      title: 'Fronteiras com Cronômetro',
      welcome: 'Gire no sentido horário ao redor do estado! Clique em mim se quiser dicas rápidas.',
      tips: [
        'Comece marcando os vizinhos mais evidentes antes de conferir divisas menores.',
        'Estados litorâneos não têm vizinhos a Leste — concentre sua busca no interior, norte e sul.',
        'Fique atento às divisas curtas nos cantos entre estados para não deixar passar nenhum vizinho.',
        'Estados centrais costumam ter muitos vizinhos; estados nas extremidades do mapa têm bem poucos.',
        'Percorra mentalmente o contorno do estado no sentido horário para não esquecer nenhum lado.'
      ]
    },
    bandeira_estado: {
      title: 'Bandeira e Estado',
      welcome: 'Junte as pistas do texto com o mapa mental! Clique em mim para dicas de leitura.',
      tips: [
        'Combine todas as palavras-chave da pista: bioma, economia, relevo e região se complementam.',
        'Em bandeiras brasileiras, estrelas costumam representar municípios ou a constelação do Cruzeiro do Sul.',
        'Se a pista mencionar litoral ou fronteira internacional, elimine logo os estados que não se encaixam.',
        'Use a região geográfica como primeiro filtro para estreitar rapidamente as opções.',
        'Associe cores marcantes e símbolos geométricos a grupos de estados que você já conhece.'
      ]
    },
    rosa_ventos: {
      title: 'Rosa dos Ventos',
      welcome: 'Foco nos pontos cardeais e colaterais! Clique em mim para dicas de orientação.',
      tips: [
        'Fixe primeiro a cruz principal: Norte (topo), Sul (base), Leste (direita) e Oeste (esquerda).',
        'Os pontos colaterais juntam os vizinhos: Nordeste (N+L), Sudeste (S+L), Noroeste (N+O) e Sudoeste (S+O).',
        'Atenção às siglas: Leste pode aparecer como L ou E (East), e Oeste como O ou W (West).',
        'Para reagir mais rápido, identifique primeiro o eixo vertical (Norte/Sul) e depois direita ou esquerda.',
        'Os pontos subcolaterais ficam exatamente no meio entre um ponto cardeal e um colateral vizinho.'
      ]
    },
    brazilguessr: {
      title: 'BrazilGuessr',
      defaultSide: 'left',
      welcome: 'Observe cada detalhe do cenário! Clique em mim para dicas de pistas visuais.',
      tips: [
        'Observe a vegetação e o solo: araucárias apontam para o Sul; caatinga seca, para o Nordeste; cerrado e terra vermelha, para o Centro-Sudeste.',
        'Procure pistas textuais discretas: placas de trânsito, códigos DDD em fachadas e nomes de rodovias.',
        'O relevo ao fundo (serras, chapadas, planícies costeiras) ajuda muito a fechar a região.',
        'Repare no estilo das construções, calçamentos e tipos de árvore comuns em cada faixa climática.',
        'Antes de confirmar, dê zoom no mapa para conferir direitinho o estado escolhido.'
      ]
    },
    generic: {
      title: 'Dica do Copero',
      welcome: 'Tô por aqui embaixo! Clique em mim quando quiser uma dica sem spoiler.',
      tips: [
        'Leia a pergunta com calma e identifique a palavra-chave antes de olhar as alternativas.',
        'Eliminar primeiro as opções que claramente não combinam aumenta muito suas chances.',
        'Relacione clima, vegetação, relevo e posição no mapa — na Geografia tudo se conecta.',
        'Dividir o território em regiões ajuda a organizar o raciocínio bem mais rápido.'
      ]
    }
  };

  function detectGameKey() {
    const p = (window.location.pathname || '').toLowerCase();
    if (p.includes('detetive-brasil') || p.includes('detetive_brasil')) return 'detetive_brasil';
    if (p.includes('missao-brasil') || p.includes('missao_brasil')) return 'missao_brasil';
    if (p.includes('/geobr/')) return 'geobr';
    if (p.includes('/geomundo/')) return 'geomundo';
    if (p.includes('memoria-dos-biomas') || p.includes('memoria_biomas')) return 'memoria_biomas';
    if (p.includes('ordenando-por-regiao') || p.includes('ordenando_regioes')) return 'ordenando_regioes';
    if (p.includes('hidrografias')) return 'hidrografias';
    if (p.includes('desafio-da-posicao') || p.includes('desafio_posicao')) return 'desafio_posicao';
    if (p.includes('caca-palavras') || p.includes('caca_palavras')) return 'caca_palavras';
    if (p.includes('complete-a-capital') || p.includes('complete_capital')) return 'complete_capital';
    if (p.includes('fronteiras-com-cronometro') || p.includes('fronteiras_cronometro')) return 'fronteiras_cronometro';
    if (p.includes('bandeira-e-estado') || p.includes('bandeira_estado')) return 'bandeira_estado';
    if (p.includes('rosa-dos-ventos') || p.includes('rosa_ventos')) return 'rosa_ventos';
    if (p.includes('brazilguessr')) return 'brazilguessr';
    return 'generic';
  }

  function getCharId() {
    try {
      const id = localStorage.getItem('geoeduca_character');
      if (id && CHARS[id]) return id;
    } catch (_) { /* ignore */ }
    return 'maloka';
  }

  function getCharMeta() {
    return CHARS[getCharId()] || CHARS.maloka;
  }

  function getImagePath(pose) {
    const c = getCharMeta();
    const poseNum = POSES[pose] || 1;
    return `${ASSETS_BASE}${c.prefix}_${poseNum}.webp`;
  }

  function randomFrom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  // Estado interno do widget
  let state = {
    mounted: false,
    globalListenersAttached: false,
    open: false,
    side: 'right',
    gameKey: 'generic',
    tipIndex: -1,
    autoHideTimer: null,
    lastReactionTime: 0,
    lastObservedText: ''
  };

  function getPreferredSide(gameKey) {
    try {
      const saved = localStorage.getItem('geoeduca_copero_side');
      if (saved === 'left' || saved === 'right') return saved;
    } catch (_) { /* ignore */ }
    const cfg = GAME_TIPS[gameKey] || GAME_TIPS.generic;
    return cfg.defaultSide || 'right';
  }

  function injectStyles() {
    if (document.getElementById('geo-char-styles')) return;
    const style = document.createElement('style');
    style.id = 'geo-char-styles';
    style.textContent = `
      #geo-char-widget {
        --copero-bg: #0e0d36;
        --copero-bg-elev: #17154d;
        --copero-fg: #f8fafc;
        --copero-muted: #c2c8dc;
        --copero-gold: #cca43b;
        --copero-gold-bright: #f0cf70;
        --copero-border: rgba(204, 164, 59, 0.36);
        --copero-shadow: 0 14px 34px -8px rgba(6, 5, 24, 0.58), 0 4px 12px rgba(6, 5, 24, 0.32);

        position: fixed;
        bottom: 14px;
        right: 16px;
        left: auto;
        z-index: 2147483000;
        pointer-events: none;
        display: flex;
        flex-direction: row-reverse;
        align-items: flex-end;
        gap: 10px;
        font-family: 'Inter', system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
        color: var(--copero-fg);
        box-sizing: border-box;
      }

      #geo-char-widget *,
      #geo-char-widget *::before,
      #geo-char-widget *::after {
        box-sizing: border-box;
      }

      #geo-char-widget[data-side="left"] {
        right: auto;
        left: 16px;
        flex-direction: row;
      }

      /* Botão compacto do mascote na parte inferior */
      #geo-char-widget .geo-copero-trigger {
        pointer-events: auto;
        position: relative;
        width: 58px;
        min-width: 58px;
        max-width: 58px;
        height: 58px;
        min-height: 58px;
        margin: 0;
        padding: 0;
        border-radius: 18px;
        border: 1.5px solid rgba(204, 164, 59, 0.5);
        background: linear-gradient(160deg, var(--copero-bg-elev) 0%, var(--copero-bg) 100%);
        box-shadow: var(--copero-shadow);
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1),
                    border-color 0.2s ease,
                    box-shadow 0.25s ease;
        outline: none;
        -webkit-tap-highlight-color: transparent;
      }

      #geo-char-widget .geo-copero-trigger:hover {
        transform: translateY(-3px);
        border-color: var(--copero-gold);
        box-shadow: 0 18px 36px -8px rgba(6, 5, 24, 0.68), 0 4px 12px rgba(204, 164, 59, 0.22);
      }

      #geo-char-widget .geo-copero-trigger:active {
        transform: translateY(-1px) scale(0.97);
      }

      #geo-char-widget .geo-copero-trigger:focus-visible {
        outline: 2px solid var(--copero-gold-bright);
        outline-offset: 3px;
      }

      #geo-char-widget #geo-char-img {
        width: 54px;
        height: 54px;
        max-width: none;
        margin: 0;
        padding: 0;
        border: none;
        border-radius: 0;
        background: transparent;
        object-fit: contain;
        transform: translateY(-4px);
        filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.38));
        transition: transform 0.28s cubic-bezier(0.16, 1, 0.3, 1);
        pointer-events: none;
        user-select: none;
        display: block;
      }

      #geo-char-widget .geo-copero-trigger:hover #geo-char-img {
        transform: translateY(-6px) scale(1.04);
      }

      #geo-char-img.bounce {
        animation: geoCharBounce 0.48s cubic-bezier(0.16, 1, 0.3, 1);
      }
      @keyframes geoCharBounce {
        0%, 100% { transform: translateY(-4px) scale(1); }
        35% { transform: translateY(-13px) scale(1.06); }
        70% { transform: translateY(-6px) scale(1.01); }
      }

      #geo-char-img.shake {
        animation: geoCharShake 0.46s ease;
      }
      @keyframes geoCharShake {
        0%, 100% { transform: translateY(-4px) translateX(0); }
        20% { transform: translateY(-4px) translateX(-4px) rotate(-3deg); }
        45% { transform: translateY(-4px) translateX(4px) rotate(3deg); }
        70% { transform: translateY(-4px) translateX(-2px) rotate(-1deg); }
      }

      /* Selo discreto de dica no canto do botão */
      .geo-copero-badge {
        position: absolute;
        top: -5px;
        right: -5px;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: var(--copero-gold);
        color: #0b0a32;
        border: 2px solid var(--copero-bg);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 2px 6px rgba(0, 0, 0, 0.35);
        pointer-events: none;
      }

      #geo-char-widget[data-side="left"] .geo-copero-badge {
        right: auto;
        left: -5px;
      }

      .geo-copero-badge svg {
        width: 11px;
        height: 11px;
        stroke: currentColor;
        stroke-width: 2.4;
        fill: none;
      }

      /* Cartão compacto de dica ao lado do Copero */
      .geo-copero-card {
        pointer-events: none;
        width: min(332px, calc(100vw - 102px));
        background: var(--copero-bg);
        color: var(--copero-fg);
        border: 1px solid var(--copero-border);
        border-radius: 16px;
        padding: 12px 14px;
        box-shadow: var(--copero-shadow);
        opacity: 0;
        visibility: hidden;
        transform: translateY(8px) scale(0.97);
        transform-origin: bottom right;
        transition: opacity 0.22s cubic-bezier(0.16, 1, 0.3, 1),
                    transform 0.26s cubic-bezier(0.16, 1, 0.3, 1),
                    visibility 0.22s ease;
        text-align: left;
      }

      #geo-char-widget[data-side="left"] .geo-copero-card {
        transform-origin: bottom left;
      }

      .geo-copero-card.show {
        pointer-events: auto;
        opacity: 1;
        visibility: visible;
        transform: translateY(0) scale(1);
      }

      .geo-copero-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        margin-bottom: 7px;
      }

      .geo-copero-title {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        font-family: 'Space Grotesk', 'Inter', system-ui, sans-serif;
        font-size: 12.5px;
        font-weight: 700;
        color: var(--copero-gold-bright);
        letter-spacing: -0.01em;
        min-width: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .geo-copero-title svg {
        width: 14px;
        height: 14px;
        flex-shrink: 0;
        stroke: var(--copero-gold);
        fill: none;
        stroke-width: 2;
      }

      .geo-copero-controls {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex-shrink: 0;
      }

      #geo-char-widget .geo-copero-icon-btn {
        width: 24px;
        min-width: 24px;
        height: 24px;
        min-height: 24px;
        margin: 0;
        padding: 0;
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 7px;
        background: rgba(255, 255, 255, 0.05);
        color: var(--copero-muted);
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: none;
        transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease;
      }

      #geo-char-widget .geo-copero-icon-btn:hover {
        background: rgba(204, 164, 59, 0.16);
        border-color: rgba(204, 164, 59, 0.45);
        color: var(--copero-fg);
      }

      #geo-char-widget .geo-copero-icon-btn:focus-visible {
        outline: 2px solid var(--copero-gold-bright);
        outline-offset: 1px;
      }

      #geo-char-widget .geo-copero-icon-btn svg {
        width: 13px;
        height: 13px;
        stroke: currentColor;
        fill: none;
        stroke-width: 2;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      #geo-char-widget .geo-copero-msg {
        margin: 0;
        padding: 0;
        font-size: 13px;
        line-height: 1.5;
        font-weight: 400;
        color: var(--copero-fg);
        text-transform: none;
        letter-spacing: normal;
      }

      #geo-char-widget .geo-copero-footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin: 10px 0 0 0;
        padding: 8px 0 0 0;
        border-top: 1px solid rgba(255, 255, 255, 0.09);
      }

      #geo-char-widget .geo-copero-meta {
        font-size: 11px;
        font-weight: 500;
        color: var(--copero-muted);
        font-variant-numeric: tabular-nums;
      }

      #geo-char-widget .geo-copero-next-btn {
        width: auto;
        min-width: 0;
        height: auto;
        margin: 0;
        display: inline-flex;
        align-items: center;
        gap: 5px;
        padding: 5px 11px;
        border-radius: 999px;
        border: 1px solid rgba(204, 164, 59, 0.45);
        background: rgba(204, 164, 59, 0.15);
        color: var(--copero-gold-bright);
        font-family: 'Space Grotesk', 'Inter', system-ui, sans-serif;
        font-size: 11.5px;
        font-weight: 600;
        text-transform: none;
        letter-spacing: 0;
        box-shadow: none;
        cursor: pointer;
        transition: background 0.18s ease, color 0.18s ease, border-color 0.18s ease, transform 0.18s ease;
      }

      #geo-char-widget .geo-copero-next-btn:hover {
        background: var(--copero-gold);
        border-color: var(--copero-gold);
        color: #0b0a32;
        transform: translateY(-1px);
      }

      #geo-char-widget .geo-copero-next-btn:focus-visible {
        outline: 2px solid var(--copero-gold-bright);
        outline-offset: 2px;
      }

      #geo-char-widget .geo-copero-next-btn svg {
        width: 12px;
        height: 12px;
        stroke: currentColor;
        fill: none;
        stroke-width: 2.2;
        stroke-linecap: round;
        stroke-linejoin: round;
      }

      /* Mobile: ainda mais compacto e empilhado para não cobrir controles laterais */
      @media (max-width: 540px) {
        #geo-char-widget {
          bottom: 10px;
          right: 10px;
          flex-direction: column-reverse;
          align-items: flex-end;
          gap: 8px;
        }
        #geo-char-widget[data-side="left"] {
          left: 10px;
          right: auto;
          flex-direction: column-reverse;
          align-items: flex-start;
        }
        #geo-char-widget .geo-copero-trigger {
          width: 50px;
          min-width: 50px;
          max-width: 50px;
          height: 50px;
          min-height: 50px;
          border-radius: 15px;
        }
        #geo-char-widget #geo-char-img {
          width: 46px;
          height: 46px;
        }
        #geo-char-widget .geo-copero-card {
          width: min(310px, calc(100vw - 24px));
          padding: 11px 12px;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        #geo-char-widget *,
        #geo-char-img.bounce,
        #geo-char-img.shake {
          animation: none !important;
          transition: none !important;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function clearAutoHide() {
    if (state.autoHideTimer) {
      clearTimeout(state.autoHideTimer);
      state.autoHideTimer = null;
    }
  }

  function scheduleAutoHide(ms) {
    clearAutoHide();
    state.autoHideTimer = setTimeout(() => {
      const card = document.getElementById('geo-char-bubble');
      if (card && !card.matches(':hover')) {
        closeCard();
      }
    }, ms);
  }

  function openCard(autoHideMs) {
    const card = document.getElementById('geo-char-bubble');
    const trigger = document.getElementById('geo-char-trigger');
    if (!card || !trigger) return;
    state.open = true;
    card.classList.add('show');
    trigger.setAttribute('aria-expanded', 'true');
    if (autoHideMs && autoHideMs > 0) {
      scheduleAutoHide(autoHideMs);
    } else {
      clearAutoHide();
    }
  }

  function closeCard() {
    const card = document.getElementById('geo-char-bubble');
    const trigger = document.getElementById('geo-char-trigger');
    if (!card || !trigger) return;
    clearAutoHide();
    state.open = false;
    card.classList.remove('show');
    trigger.setAttribute('aria-expanded', 'false');
    const img = document.getElementById('geo-char-img');
    if (img) img.src = getImagePath('neutral');
  }

  function showNextTip() {
    const cfg = GAME_TIPS[state.gameKey] || GAME_TIPS.generic;
    const tips = cfg.tips || GAME_TIPS.generic.tips;
    state.tipIndex = (state.tipIndex + 1) % tips.length;
    const tipText = tips[state.tipIndex];

    const msgEl = document.getElementById('geo-char-msg');
    const metaEl = document.getElementById('geo-char-meta');
    const img = document.getElementById('geo-char-img');

    if (msgEl) msgEl.textContent = tipText;
    if (metaEl) metaEl.textContent = `Dica ${state.tipIndex + 1} de ${tips.length}`;
    if (img) {
      img.src = getImagePath('thinking');
      img.classList.remove('bounce', 'shake');
      void img.offsetWidth;
      img.classList.add('bounce');
    }

    openCard(0); // Dica solicitada fica aberta até o aluno fechar
  }

  function toggleSide() {
    const widget = document.getElementById('geo-char-widget');
    if (!widget) return;
    state.side = state.side === 'right' ? 'left' : 'right';
    widget.setAttribute('data-side', state.side);
    try {
      localStorage.setItem('geoeduca_copero_side', state.side);
    } catch (_) { /* ignore */ }
  }

  function mount(parentSelector, customInstruction) {
    const parent = (parentSelector && document.querySelector(parentSelector)) || document.body;
    if (!parent) return;

    const existing = document.getElementById('geo-char-widget');
    if (existing) existing.remove();

    state.gameKey = detectGameKey();
    state.side = getPreferredSide(state.gameKey);
    state.tipIndex = -1;

    injectStyles();

    const charMeta = getCharMeta();
    const cfg = GAME_TIPS[state.gameKey] || GAME_TIPS.generic;

    const widget = document.createElement('div');
    widget.id = 'geo-char-widget';
    widget.setAttribute('role', 'complementary');
    widget.setAttribute('data-side', state.side);
    widget.setAttribute('aria-label', 'Ajudante Copero');

    widget.innerHTML = `
      <button type="button" id="geo-char-trigger" class="geo-copero-trigger"
        aria-label="Pedir dica ao ${charMeta.name}" aria-expanded="false" aria-controls="geo-char-bubble"
        title="Clique para receber uma dica do Copero">
        <img id="geo-char-img" src="${getImagePath('neutral')}" alt="${charMeta.name}" decoding="async" />
        <span class="geo-copero-badge" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>
        </span>
      </button>

      <div id="geo-char-bubble" class="geo-copero-card" role="status" aria-live="polite">
        <div class="geo-copero-header">
          <span class="geo-copero-title" id="geo-char-title">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg>
            ${charMeta.name}
          </span>
          <div class="geo-copero-controls">
            <button type="button" id="geo-char-swap" class="geo-copero-icon-btn"
              title="Mover Copero para o outro canto" aria-label="Mover Copero para o outro canto">
              <svg viewBox="0 0 24 24"><path d="M7 16l-4-4 4-4"/><path d="M17 8l4 4-4 4"/><path d="M3 12h18"/></svg>
            </button>
            <button type="button" id="geo-char-close" class="geo-copero-icon-btn"
              title="Recolher dica" aria-label="Recolher dica">
              <svg viewBox="0 0 24 24"><path d="M18 6L6 18"/><path d="M6 6l12 12"/></svg>
            </button>
          </div>
        </div>
        <p id="geo-char-msg" class="geo-copero-msg"></p>
        <div class="geo-copero-footer">
          <span id="geo-char-meta" class="geo-copero-meta">Sem revelar a resposta</span>
          <button type="button" id="geo-char-next" class="geo-copero-next-btn">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/><path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16"/><path d="M16 16h5v5"/></svg>
            Outra dica
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(widget);
    state.mounted = true;

    // Eventos
    const trigger = document.getElementById('geo-char-trigger');
    const closeBtn = document.getElementById('geo-char-close');
    const swapBtn = document.getElementById('geo-char-swap');
    const nextBtn = document.getElementById('geo-char-next');
    const card = document.getElementById('geo-char-bubble');

    trigger.addEventListener('click', () => {
      if (state.open) {
        closeCard();
      } else {
        showNextTip();
      }
    });

    closeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      closeCard();
    });

    swapBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleSide();
    });

    nextBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      showNextTip();
    });

    card.addEventListener('mouseenter', clearAutoHide);

    if (!state.globalListenersAttached) {
      state.globalListenersAttached = true;

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && state.open) {
          closeCard();
        }
      });

      // Sincroniza caso o aluno troque o mascote em outra aba
      window.addEventListener('storage', (e) => {
        if (e.key === 'geoeduca_character') {
          const meta = getCharMeta();
          const img = document.getElementById('geo-char-img');
          const title = document.getElementById('geo-char-title');
          if (img) {
            img.src = getImagePath(state.open ? 'thinking' : 'neutral');
            img.alt = meta.name;
          }
          if (title) {
            title.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7V17h8v-2.3A7 7 0 0 0 12 2z"/></svg> ${meta.name}`;
          }
        }
      });
    }

    // Boas-vindas breve e discreta que se recolhe sozinha para não atrapalhar
    const welcomeMsg = customInstruction || cfg.welcome || randomFrom(REACTIONS.welcome);
    react('welcome', welcomeMsg, { autoHideMs: 6500 });
  }

  function react(type, customMsg, options = {}) {
    const img = document.getElementById('geo-char-img');
    const msgEl = document.getElementById('geo-char-msg');
    const metaEl = document.getElementById('geo-char-meta');
    if (!img || !msgEl) return;

    let pose = 'neutral';
    let anim = '';
    let metaText = 'Sem revelar a resposta';
    let defaultAutoHide = 4800;

    switch (type) {
      case 'correct':
        pose = 'happy';
        anim = 'bounce';
        metaText = 'Boa jogada!';
        break;
      case 'wrong':
        pose = 'sad';
        anim = 'shake';
        metaText = 'Quer uma dica?';
        break;
      case 'hint':
      case 'thinking':
        pose = 'thinking';
        anim = 'bounce';
        defaultAutoHide = 0;
        break;
      case 'finish':
        pose = 'happy';
        anim = 'bounce';
        metaText = 'Desafio concluído';
        defaultAutoHide = 6500;
        break;
      case 'timeout':
        pose = 'sad';
        anim = 'shake';
        metaText = 'Tempo esgotado';
        defaultAutoHide = 5500;
        break;
      case 'welcome':
        pose = 'neutral';
        anim = 'bounce';
        metaText = 'Clique no Copero para dicas';
        defaultAutoHide = 6500;
        break;
      default:
        pose = 'neutral';
    }

    img.src = getImagePath(pose);

    if (anim) {
      img.classList.remove('bounce', 'shake');
      void img.offsetWidth;
      img.classList.add(anim);
    }

    const msg = customMsg || randomFrom(REACTIONS[type] || REACTIONS.welcome);
    msgEl.textContent = msg;
    if (metaEl) metaEl.textContent = metaText;

    const autoHideMs = typeof options.autoHideMs === 'number' ? options.autoHideMs : defaultAutoHide;
    openCard(autoHideMs);
  }

  // Hook opcional em Toast global
  const originalToast = window.Toast ? window.Toast.fire : null;
  if (originalToast) {
    window.Toast.fire = function (options) {
      if (options && options.icon === 'success') react('correct');
      if (options && options.icon === 'error') react('wrong');
      return originalToast.apply(this, arguments);
    };
  }

  // Observação passiva de feedbacks nos jogos (com debounce para não incomodar)
  function startFeedbackObserver() {
    if (!document.body) return;
    const FEEDBACK_SELECTORS = [
      'feedback-msg', 'gfb', 'feedback', 'mensagem-feedback',
      'feedback-rodada', 'status-feedback', 'round-feedback'
    ];
    const observer = new MutationObserver((mutations) => {
      if (!state.mounted) return;
      const now = Date.now();
      if (now - state.lastReactionTime < 2200) return;

      for (const m of mutations) {
        const el = m.target && m.target.nodeType === 1 ? m.target : m.target && m.target.parentElement;
        if (!el || el.closest('#geo-char-widget')) continue;
        const id = (el.id || '').toLowerCase();
        const cls = typeof el.className === 'string' ? el.className.toLowerCase() : '';
        const isFeedbackNode = FEEDBACK_SELECTORS.includes(id) || cls.includes('feedback');
        if (!isFeedbackNode) continue;

        const text = (el.textContent || '').trim().toLowerCase();
        if (!text || text === state.lastObservedText || text.length > 180) continue;

        if (/\b(correto|correta|acertou|parab[eé]ns|excelente|perfeito|voc[eê] acertou)\b/.test(text)) {
          state.lastReactionTime = now;
          state.lastObservedText = text;
          // Reação suave na pose sem interromper caso o aluno esteja lendo uma dica manual
          if (!state.open) {
            react('correct', null, { autoHideMs: 3600 });
          } else {
            const img = document.getElementById('geo-char-img');
            if (img) {
              img.src = getImagePath('happy');
              img.classList.remove('bounce', 'shake');
              void img.offsetWidth;
              img.classList.add('bounce');
            }
          }
          break;
        } else if (/\b(incorreto|incorreta|errado|errada|errou|tente novamente|n[aã]o foi dessa vez)\b/.test(text)) {
          state.lastReactionTime = now;
          state.lastObservedText = text;
          if (!state.open) {
            react('wrong', null, { autoHideMs: 4200 });
          } else {
            const img = document.getElementById('geo-char-img');
            if (img) {
              img.src = getImagePath('sad');
              img.classList.remove('bounce', 'shake');
              void img.offsetWidth;
              img.classList.add('shake');
            }
          }
          break;
        }
      }
    });

    observer.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function shouldAutoMount() {
    const p = (window.location.pathname || '').toLowerCase();
    // Não monta na página hub de seleção de jogos (já possui o painel "Seu Ajudante") nem no ranking
    if (p.endsWith('/jogos.html') || p.endsWith('/ranking.html') || p.endsWith('/hub_brazilguessr.html')) {
      return false;
    }
    // Monta em todos os jogos dentro de /jogos/ ou em páginas de jogo em /aluno/
    if (p.includes('/jogos/') || p.includes('play_brazilguessr')) {
      return true;
    }
    // Compatibilidade com páginas legadas de jogos em /aluno/
    const gameFiles = [
      'memoria_biomas', 'ordenando_regioes', 'caca_palavras', 'bandeira_estado',
      'complete_capital', 'desafio_posicao', 'fronteiras_cronometro',
      'hidrografias', 'jogo_rosa_ventos'
    ];
    return gameFiles.some(name => p.includes(name));
  }

  function bootstrap() {
    if (!shouldAutoMount()) return;
    if (!document.getElementById('geo-char-widget')) {
      mount('body');
    }
    startFeedbackObserver();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
  } else {
    bootstrap();
  }

  return { mount, react, showNextTip, closeCard, toggleSide, getCharId, getImagePath };
})();

window.GeoCharacter = GeoCharacter;
