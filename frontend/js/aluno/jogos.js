// ==========================================
// JOGOS DO ALUNO - GEOEDUCA
// Cards de jogos + ranking real da turma
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('app-layout').insertAdjacentHTML('afterbegin', buildAlunoSidebar());
  const user = initPage('aluno');
  if (!user) return;

  localStorage.setItem('geoeduca_user_name', user.nome || 'Aluno');
  try {
    const u = JSON.parse(localStorage.getItem('geoeduca_user') || '{}');
    u.name = user.nome || 'Aluno';
    u.sala = user.salaNome || '';
    localStorage.setItem('geoeduca_user', JSON.stringify(u));
  } catch (e) { /* ignore */ }

  const games = [
    {
      id: "'detetive_brasil'", title: 'Detetive do Brasil', category: 'Investigação',
      icon: '<i class="fa-solid fa-user-secret"></i>',
      gradient: 'linear-gradient(135deg, #1e293b 0%, #0b0a32 100%)',
      desc: 'Siga pistas culturais e geográficas, interrogue testemunhas e capture o suspeito em até 72 horas com o Copero!',
      dificuldade: 'Médio'
    },
    {
      id: "'missao_brasil'", title: 'Missão Brasil', category: 'Geografia',
      icon: '<i class="fa-solid fa-earth-americas"></i>',
      gradient: 'linear-gradient(135deg, #0284c7 0%, #075985 100%)',
      desc: 'Explore bandeiras, capitais e biomas dos 27 estados! 3 vidas, 5 segundos por resposta, álbum e conquistas.',
      dificuldade: 'Médio'
    },
    {
      id: "'geobr'", title: 'GeoBr · Desafio do Brasil', category: 'Brasil',
      icon: '<i class="fa-solid fa-map-location-dot"></i>',
      gradient: 'linear-gradient(135deg, #059669 0%, #064e3b 100%)',
      desc: 'Quanto você conhece do Brasil? Enfrente os desafios de Bandeiras, Capitais e Biomas por região com o Copero!',
      dificuldade: 'Médio'
    },
    {
      id: "'geomundo'", title: 'GeoMundo · Jornada Mundial', category: 'Mundo',
      icon: '<i class="fa-solid fa-globe"></i>',
      gradient: 'linear-gradient(135deg, #2563eb 0%, #1e3a8a 100%)',
      desc: 'O mundo é sua próxima descoberta! 7 etapas pelos continentes com mapa interativo Leaflet e exploração de países.',
      dificuldade: 'Médio'
    },
    {
      id: 4, title: 'Memória dos Biomas', category: 'Memória',
      icon: '<i class="fa-solid fa-leaf"></i>',
      gradient: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
      desc: 'Vire as cartas e encontre os pares: nome do bioma e sua característica principal.',
      dificuldade: 'Médio'
    },
    {
      id: 5, title: 'Ordenando por Região', category: 'Regiões',
      icon: '<i class="fa-solid fa-map"></i>',
      gradient: 'linear-gradient(135deg, #dc2626 0%, #7f1d1d 100%)',
      desc: 'Classifique os estados nas 5 regiões do Brasil: Norte, Nordeste, Centro-Oeste, Sudeste e Sul.',
      dificuldade: 'Fácil'
    },
    {
      id: 6, title: 'Hidrografias', category: 'Rios',
      icon: '<i class="fa-solid fa-water"></i>',
      gradient: 'linear-gradient(135deg, #0ea5e9 0%, #0369a1 100%)',
      desc: 'Identifique os principais rios brasileiros pelas suas características e extensão.',
      dificuldade: 'Difícil'
    },
    {
      id: 7, title: 'Desafio da Posição', category: 'Orientação',
      icon: '<i class="fa-solid fa-location-crosshairs"></i>',
      gradient: 'linear-gradient(135deg, #e11d48 0%, #881337 100%)',
      desc: 'Responda perguntas sobre a posição geográfica dos estados e suas relações de vizinhança.',
      dificuldade: 'Difícil'
    },
    {
      id: 8, title: 'Caça-Palavras', category: 'Vocabulário',
      icon: '<i class="fa-solid fa-magnifying-glass"></i>',
      gradient: 'linear-gradient(135deg, #0d9488 0%, #115e59 100%)',
      desc: 'Encontre capitais e estados brasileiros escondidos na grade de letras.',
      dificuldade: 'Médio'
    },
    {
      id: 9, title: 'Complete a Capital', category: 'Digitação',
      icon: '<i class="fa-solid fa-pen-nib"></i>',
      gradient: 'linear-gradient(135deg, #65a30d 0%, #365314 100%)',
      desc: 'Complete o nome correto da capital com base na dica do estado e região.',
      dificuldade: 'Médio'
    },
    {
      id: 10, title: 'Fronteiras com Cronômetro', category: 'Fronteiras',
      icon: '<i class="fa-solid fa-stopwatch"></i>',
      gradient: 'linear-gradient(135deg, #d97706 0%, #92400e 100%)',
      desc: 'Marque todos os estados vizinhos antes do tempo acabar!',
      dificuldade: 'Difícil'
    },
    {
      id: "'bandeira_estado'", title: 'Bandeira e Estado', category: 'Bandeiras',
      icon: '<i class="fa-solid fa-flag"></i>',
      gradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
      desc: 'Leia a pista do Copero, descubra o estado correspondente e revele sua bandeira oficial!',
      dificuldade: 'Médio'
    },
    {
      id: "'rosa_ventos'", title: 'Desafio da Rosa dos Ventos', category: 'Orientação',
      icon: '<i class="fa-regular fa-compass"></i>',
      gradient: 'linear-gradient(135deg, #cca43b 0%, #8a6c1e 100%)',
      desc: 'Treine seus reflexos e conhecimento geográfico encontrando as direções na Rosa dos Ventos!',
      dificuldade: 'Fácil'
    }
  ];

  const difCor = {
    'Fácil':  { bg: 'rgba(39, 103, 73, 0.88)', c: '#68d391', b: 'rgba(72, 187, 120, 0.45)' },
    'Médio':  { bg: 'rgba(180, 83, 9, 0.88)', c: '#f6ad55', b: 'rgba(246, 173, 85, 0.45)' },
    'Difícil':{ bg: 'rgba(155, 28, 28, 0.88)', c: '#feb2b2', b: 'rgba(254, 178, 178, 0.45)' }
  };

  function pontosJogosLocal(nomeAluno) {
    let pts = 0;
    try {
      const hist = JSON.parse(localStorage.getItem('geoeduca_results') || '[]');
      hist.forEach(r => {
        if (r.aluno === nomeAluno) pts += Number(r.pontuacao) || 0;
      });
    } catch (e) { /* ignore */ }
    return pts;
  }

  function renderGames() {
    const grid = document.getElementById('games-grid');
    grid.innerHTML = games.map(g => {
      const d = difCor[g.dificuldade];
      const thumbStyle = `background: ${g.gradient || 'linear-gradient(135deg, #0b0a32 0%, #1e1b4b 100%)'};`;

      return `
        <div class="game-card" onclick="playGame(${g.id}, '${g.title.replace(/'/g, "\\'")}')" tabindex="0"
          onkeydown="if(event.key==='Enter')playGame(${g.id},'${g.title.replace(/'/g, "\\'")}')">
          <div class="game-thumb" style="${thumbStyle}">
            <div class="game-thumb-icon" aria-hidden="true">${g.icon}</div>
            <div class="game-thumb-overlay">
              <span class="game-category">${g.category}</span>
              <span class="game-difficulty-badge" style="background:${d.bg};color:${d.c};border-color:${d.b};">
                <span class="diff-dot" style="background:${d.c}"></span>
                ${g.dificuldade}
              </span>
            </div>
          </div>
          <div class="game-info">
            <h3 class="game-title" title="${g.title}">${g.title}</h3>
            <p class="game-desc">${g.desc}</p>
            <div class="game-footer">
              <div class="game-badge-type">
                <i class="fa-solid fa-gamepad"></i>
                <span>Desafio</span>
              </div>
              <button class="play-btn" aria-label="Jogar ${g.title}">
                <span>Jogar</span>
                <svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
              </button>
            </div>
          </div>
        </div>`;
    }).join('');
  }

  function renderCharacterSelector() {
    const grid = document.getElementById('character-grid');
    const preview = document.getElementById('character-preview');
    const charImg = document.getElementById('char-img');
    
    if (!grid) return;

    const chars = [
      { id: 'maloka', name: 'Maloka' },
      { id: 'escot', name: 'Escoteiro' },
      { id: 'terno', name: 'Terno' },
      { id: 'brasa', name: 'Brasil' },
      { id: 'classic', name: 'Clássico' },
      { id: 'bone', name: 'Boné' }
    ];
    
    // Load saved character or default
    let selectedChar = localStorage.getItem('geoeduca_character') || 'maloka';

    function updatePreview(id) {
      charImg.src = `../assets/personagens/${id}_1.webp`;
      preview.style.display = 'flex';
      
      // Update UI selection
      document.querySelectorAll('.char-option').forEach(el => {
        el.classList.toggle('selected', el.dataset.id === id);
      });
    }

    grid.innerHTML = chars.map(c => `
      <div class="char-option ${c.id === selectedChar ? 'selected' : ''}" data-id="${c.id}">
        <img src="../assets/personagens/${c.id}_1.webp" alt="${c.name}" />
        <span>${c.name}</span>
      </div>
    `).join('');

    // Attach click events
    document.querySelectorAll('.char-option').forEach(el => {
      el.addEventListener('click', () => {
        const id = el.dataset.id;
        selectedChar = id;
        localStorage.setItem('geoeduca_character', id);
        updatePreview(id);
      });
    });

    // Initial preview
    if (selectedChar) {
      updatePreview(selectedChar);
    }
  }

    window.playGame = (id, title) => {
    if (id === 4) {
      window.location.href = '../jogos/memoria-dos-biomas/index.html';
      return;
    }
    if (id === 5) {
      window.location.href = '../jogos/ordenando-por-regiao/index.html';
      return;
    }
    if (id === 6) {
      window.location.href = '../jogos/hidrografias/index.html';
      return;
    }
    if (id === 7) {
      window.location.href = '../jogos/desafio-da-posicao/index.html';
      return;
    }
    if (id === 8) {
      window.location.href = '../jogos/caca-palavras/index.html';
      return;
    }
    if (id === 9) {
      window.location.href = '../jogos/complete-a-capital/index.html';
      return;
    }
    if (id === 10) {
      window.location.href = '../jogos/fronteiras-com-cronometro/index.html';
      return;
    }
    if (id === 'bandeira_estado') {
      window.location.href = '../jogos/bandeira-e-estado/index.html';
      return;
    }

    if (id === 'detetive_brasil') {
      window.location.href = '../jogos/detetive-brasil/detetive-brasil.html';
      return;
    }
    if (id === 'missao_brasil') {
      window.location.href = '../jogos/missao-brasil/index.html';
      return;
    }
    if (id === 'geobr') {
      window.location.href = '../jogos/geobr/index.html';
      return;
    }
    if (id === 'geomundo') {
      window.location.href = '../jogos/geomundo/index.html';
      return;
    }
    if (id === 'rosa_ventos') {
      window.location.href = '../jogos/desafio-rosa-dos-ventos/index.html';
      return;
    }
  };

  const orig = window.fecharJogo;
  if (orig) {
    window.fecharJogo = function () {
      orig();
      renderCharacterSelector();
    };
  }

  renderGames();
  renderCharacterSelector();
});
