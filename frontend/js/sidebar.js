/**
 * GeoEduca Sidebar Builder
 * Generates the sidebar HTML for professor or student pages
 */

const GLOBE_SVG = `
<svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
  <circle cx="18" cy="18" r="17" stroke="currentColor" stroke-width="1.5"/>
  <ellipse cx="18" cy="18" rx="8" ry="17" stroke="currentColor" stroke-width="1.5"/>
  <line x1="1" y1="18" x2="35" y2="18" stroke="currentColor" stroke-width="1.5"/>
  <line x1="3" y1="11" x2="33" y2="11" stroke="currentColor" stroke-width="1"/>
  <line x1="3" y1="25" x2="33" y2="25" stroke="currentColor" stroke-width="1"/>
</svg>`;

const NAV_ICONS = {
  dashboard: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>`,
  alunos:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>`,
  salas:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  atividades:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="9" y1="13" x2="15" y2="13"/><line x1="9" y1="17" x2="15" y2="17"/></svg>`,
  quizzes:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 015.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  provas:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="2"/><line x1="9" y1="12" x2="15" y2="12"/><line x1="9" y1="16" x2="12" y2="16"/></svg>`,
  jogos:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><line x1="6" y1="12" x2="10" y2="12"/><line x1="8" y1="10" x2="8" y2="14"/><line x1="15" y1="13" x2="15.01" y2="13"/><line x1="18" y1="11" x2="18.01" y2="11"/><rect x="2" y="6" width="20" height="12" rx="2"/></svg>`,
  notificacoes:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 01-3.46 0"/></svg>`,
  perfil:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`,
  resultados:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  logout:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  chevron:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>`,
  sun:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  moon:      `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"/></svg>`,
  sobre:     `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="8"/><path d="M11 12h1v4h1"/></svg>`,
  dev:       `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 12h6M12 9v6"/></svg>`,
  escolas:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`,
  professores: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="8.5" cy="7" r="4"></circle><line x1="20" y1="8" x2="20" y2="14"></line><line x1="23" y1="11" x2="17" y2="11"></line></svg>`,
  ranking:   `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M8 21h8M12 17v4M7 4h10M5 4h14v3a6 6 0 01-6 6H11a6 6 0 01-6-6V4z"/></svg>`,
  brazilguessr: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" y1="3" x2="9" y2="18"/><line x1="15" y1="6" x2="15" y2="21"/></svg>`,
  rota27:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>`,
  banco_provas: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/><polyline points="14 2 14 8 20 8"/><path d="M9 15h6"/><path d="M9 11h6"/><path d="M9 19h4"/></svg>`,
  apresentacao: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><circle cx="12" cy="12" r="10"/><polygon points="10 8 16 12 10 16 10 8" fill="currentColor"/></svg>`,
  leitor: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>`,
  escolas:    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>`,
  professores:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 00-3-3.87"/><path d="M16 3.13a4 4 0 010 7.75"/></svg>`,
};

function buildProfessorSidebar(basePath = '../') {
  return `
  <aside class="sidebar" id="sidebar">
    <a class="sidebar-brand" href="${basePath}professor/dashboard.html" aria-label="GeoEduca - Dashboard">
      <div class="sidebar-logo">${GLOBE_SVG}</div>
      <div class="sidebar-brand-text">
        <div class="sidebar-brand-name">GeoEduca</div>
        <div class="sidebar-brand-tagline">Painel do Professor</div>
      </div>
    </a>

    <div class="sidebar-user">
      <div class="sidebar-user-avatar" id="sidebar-user-avatar">JS</div>
      <div class="sidebar-user-info">
        <div class="sidebar-user-name" id="sidebar-user-name">Carregando...</div>
        <div class="sidebar-user-role" id="sidebar-user-role">Professor</div>
      </div>
    </div>

    <nav class="sidebar-nav" role="navigation">
      <span class="sidebar-nav-label">Principal</span>
      <a class="sidebar-nav-item" href="${basePath}professor/dashboard.html" data-tooltip="Dashboard">
        <span class="sidebar-nav-icon">${NAV_ICONS.dashboard}</span>
        <span class="sidebar-nav-text">Dashboard</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}professor/alunos.html" data-tooltip="Alunos">
        <span class="sidebar-nav-icon">${NAV_ICONS.alunos}</span>
        <span class="sidebar-nav-text">Alunos</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}professor/salas.html" data-tooltip="Salas">
        <span class="sidebar-nav-icon">${NAV_ICONS.salas}</span>
        <span class="sidebar-nav-text">Salas</span>
      </a>

      <span class="sidebar-nav-label">Conteúdo</span>
      <a class="sidebar-nav-item" href="${basePath}professor/atividades.html" data-tooltip="Atividades">
        <span class="sidebar-nav-icon">${NAV_ICONS.atividades}</span>
        <span class="sidebar-nav-text">Atividades</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}professor/quizzes.html" data-tooltip="Quizzes">
        <span class="sidebar-nav-icon">${NAV_ICONS.quizzes}</span>
        <span class="sidebar-nav-text">Quizzes</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}professor/provas.html" data-tooltip="Provas">
        <span class="sidebar-nav-icon">${NAV_ICONS.provas}</span>
        <span class="sidebar-nav-text">Provas</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}professor/banco_provas.html" data-tooltip="Provas Físicas">
        <span class="sidebar-nav-icon">${NAV_ICONS.banco_provas}</span>
        <span class="sidebar-nav-text">Provas Físicas</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}professor/leitor_prova.html" data-tooltip="Leitor de Provas">
        <span class="sidebar-nav-icon">${NAV_ICONS.leitor}</span>
        <span class="sidebar-nav-text">Leitor de Provas</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}professor/rota27.html" data-tooltip="Rota 27 (IA)">
        <span class="sidebar-nav-icon">${NAV_ICONS.rota27}</span>
        <span class="sidebar-nav-text">Rota 27 (IA)</span>
      </a>

      <span class="sidebar-nav-label">Avaliação</span>
      <a class="sidebar-nav-item" href="${basePath}professor/resultados_brazilguessr.html" data-tooltip="Resultados BrazilGuessr">
        <span class="sidebar-nav-icon">${NAV_ICONS.jogos}</span>
        <span class="sidebar-nav-text">Result. BrazilGuessr</span>
      </a>

      <span class="sidebar-nav-label">Sistema</span>
      <a class="sidebar-nav-item" href="${basePath}professor/apresentacao.html" data-tooltip="Apresentação em Loop 3D">
        <span class="sidebar-nav-icon">${NAV_ICONS.apresentacao}</span>
        <span class="sidebar-nav-text">Apresentação 3D</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}professor/video_loop2.html" data-tooltip="Vídeo Loop 2">
        <span class="sidebar-nav-icon">${NAV_ICONS.apresentacao}</span>
        <span class="sidebar-nav-text">Vídeo Loop 2</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}professor/sobre.html" data-tooltip="Sobre o GeoEduca">
        <span class="sidebar-nav-icon">${NAV_ICONS.sobre}</span>
        <span class="sidebar-nav-text">Sobre</span>
      </a>
    </nav>

    <div class="sidebar-footer">
      <button class="sidebar-nav-item" data-action="toggle-theme" data-tooltip="Alternar tema" style="width:100%;text-align:left;cursor:pointer;background:none;border:none">
        <span class="sidebar-nav-icon">${NAV_ICONS.moon}</span>
        <span class="sidebar-nav-text">Alternar tema</span>
      </button>
      <button class="sidebar-nav-item" data-action="logout" data-tooltip="Sair" style="width:100%;text-align:left;cursor:pointer;background:none;border:none">
        <span class="sidebar-nav-icon">${NAV_ICONS.logout}</span>
        <span class="sidebar-nav-text">Sair</span>
      </button>
    </div>

    <button class="sidebar-toggle" id="sidebar-toggle" aria-label="Recolher menu">
      ${NAV_ICONS.chevron}
    </button>
  </aside>`;
}

function buildAlunoSidebar(basePath = '../') {
  let initialAvatarHtml = 'AB';
  let initialAvatarStyle = '';
  try {
    const storedUser = (typeof Auth !== 'undefined' && Auth.getUser) ? Auth.getUser() : JSON.parse(localStorage.getItem('geo_user') || 'null');
    if (storedUser && typeof AvatarSystem !== 'undefined' && AvatarSystem.renderHtml) {
      initialAvatarHtml = AvatarSystem.renderHtml(storedUser.iconeAtual, storedUser.nome, { basePath });
      initialAvatarStyle = 'style="border-radius:50%;overflow:hidden;padding:0;"';
    }
  } catch (e) { /* fallback */ }

  return `
  <aside class="sidebar" id="sidebar">
    <a class="sidebar-brand" href="${basePath}aluno/dashboard.html" aria-label="GeoEduca - Dashboard">
      <div class="sidebar-logo">${GLOBE_SVG}</div>
      <div class="sidebar-brand-text">
        <div class="sidebar-brand-name">GeoEduca</div>
        <div class="sidebar-brand-tagline">Área do Aluno</div>
      </div>
    </a>

    <div class="sidebar-user">
      <div class="sidebar-user-avatar" id="sidebar-user-avatar" ${initialAvatarStyle}>${initialAvatarHtml}</div>
      <div class="sidebar-user-info">
        <div class="sidebar-user-name" id="sidebar-user-name">Carregando...</div>
        <div class="sidebar-user-role" id="sidebar-user-role">Aluno</div>
      </div>
    </div>

    <nav class="sidebar-nav" role="navigation">
      <span class="sidebar-nav-label">Início</span>
      <a class="sidebar-nav-item" href="${basePath}aluno/dashboard.html" data-tooltip="Dashboard">
        <span class="sidebar-nav-icon">${NAV_ICONS.dashboard}</span>
        <span class="sidebar-nav-text">Dashboard</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}aluno/turmas.html" data-tooltip="Minhas Turmas">
        <span class="sidebar-nav-icon">${NAV_ICONS.salas}</span>
        <span class="sidebar-nav-text">Minhas Turmas</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}aluno/niveis.html" data-tooltip="Níveis & Títulos">
        <span class="sidebar-nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg></span>
        <span class="sidebar-nav-text">Níveis & Títulos</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}aluno/notificacoes.html" data-tooltip="Notificações" id="nav-aluno-notificacoes">
        <span class="sidebar-nav-icon" style="position:relative;">
          ${NAV_ICONS.notificacoes}
          <span class="sidebar-badge" id="notification-badge" style="display:none;">0</span>
        </span>
        <span class="sidebar-nav-text" style="display:flex;align-items:center;justify-content:space-between;width:100%;">
          <span>Notificações</span>
          <span class="sidebar-text-badge" id="notification-text-badge" style="display:none;">0</span>
        </span>
      </a>

      <a class="sidebar-nav-item" href="${basePath}aluno/perfil.html" data-tooltip="Meu Perfil">
        <span class="sidebar-nav-icon">${NAV_ICONS.perfil}</span>
        <span class="sidebar-nav-text">Perfil</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}aluno/ranking.html" data-tooltip="Ranking">
        <span class="sidebar-nav-icon">${NAV_ICONS.ranking}</span>
        <span class="sidebar-nav-text">Ranking</span>
      </a>

      <span class="sidebar-nav-label">Aprender</span>
      <a class="sidebar-nav-item" href="${basePath}aluno/atividades.html" data-tooltip="Atividades">
        <span class="sidebar-nav-icon">${NAV_ICONS.atividades}</span>
        <span class="sidebar-nav-text">Atividades</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}aluno/quiz.html" data-tooltip="Quizzes">
        <span class="sidebar-nav-icon">${NAV_ICONS.quizzes}</span>
        <span class="sidebar-nav-text">Quizzes</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}aluno/prova.html" data-tooltip="Provas">
        <span class="sidebar-nav-icon">${NAV_ICONS.provas}</span>
        <span class="sidebar-nav-text">Provas</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}aluno/jogos.html" data-tooltip="Jogos">
        <span class="sidebar-nav-icon">${NAV_ICONS.jogos}</span>
        <span class="sidebar-nav-text">Jogos</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}aluno/hub_brazilguessr.html" data-tooltip="BrazilGuessr">
        <span class="sidebar-nav-icon">${NAV_ICONS.brazilguessr}</span>
        <span class="sidebar-nav-text">BrazilGuessr</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}aluno/vulcao_3d.html" data-tooltip="Vulcão 3D">
        <span class="sidebar-nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg></span>
        <span class="sidebar-nav-text">Vulcão 3D</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}aluno/placas_tectonicas_3d.html" data-tooltip="Placas Tectônicas 3D">
        <span class="sidebar-nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg></span>
        <span class="sidebar-nav-text">Placas 3D</span>
      </a>
      <a class="sidebar-nav-item" href="${basePath}aluno/rota27.html" data-tooltip="Rota 27 (IA)">
        <span class="sidebar-nav-icon">${NAV_ICONS.rota27}</span>
        <span class="sidebar-nav-text">Rota 27</span>
      </a>
    </nav>

    <div class="sidebar-footer">
      <button class="sidebar-nav-item" data-action="toggle-theme" data-tooltip="Alternar tema" style="width:100%;text-align:left;cursor:pointer;background:none;border:none">
        <span class="sidebar-nav-icon">${NAV_ICONS.moon}</span>
        <span class="sidebar-nav-text">Alternar tema</span>
      </button>
      <button class="sidebar-nav-item" data-action="logout" data-tooltip="Sair" style="width:100%;text-align:left;cursor:pointer;background:none;border:none">
        <span class="sidebar-nav-icon">${NAV_ICONS.logout}</span>
        <span class="sidebar-nav-text">Sair</span>
      </button>
    </div>

    <button class="sidebar-toggle" id="sidebar-toggle" aria-label="Recolher menu">
      ${NAV_ICONS.chevron}
    </button>
  </aside>`;
}

function buildEscolaSidebar(basePath = '../') {
  const resolvedBase = (basePath && basePath.endsWith('/')) ? basePath : '../';
  const currentPath = (typeof window !== 'undefined' && window.location) ? window.location.pathname : '';
  const isDash = currentPath.endsWith('dashboard.html');
  const isProfs = currentPath.endsWith('professores.html') || currentPath.endsWith('professor_detalhes.html');

  return `
  <aside class="sidebar" id="sidebar">
    <a class="sidebar-brand" href="${resolvedBase}escola/dashboard.html" aria-label="GeoEduca - Dashboard">
      <div class="sidebar-logo">${GLOBE_SVG}</div>
      <div class="sidebar-brand-text">
        <div class="sidebar-brand-name">GeoEduca</div>
        <div class="sidebar-brand-tagline">Painel da Escola</div>
      </div>
    </a>

    <div class="sidebar-user">
      <div class="sidebar-user-avatar" id="sidebar-user-avatar">ES</div>
      <div class="sidebar-user-info">
        <div class="sidebar-user-name" id="sidebar-user-name">Carregando...</div>
        <div class="sidebar-user-role" id="sidebar-user-role">Escola</div>
      </div>
    </div>

    <nav class="sidebar-nav" role="navigation">
      <span class="sidebar-nav-label">Principal</span>
      <a class="sidebar-nav-item ${isDash ? 'active' : ''}" href="${resolvedBase}escola/dashboard.html" data-tooltip="Dashboard">
        <span class="sidebar-nav-icon">${NAV_ICONS.dashboard}</span>
        <span class="sidebar-nav-text">Dashboard</span>
      </a>
      <a class="sidebar-nav-item ${isProfs ? 'active' : ''}" href="${resolvedBase}escola/professores.html" data-tooltip="Professores">
        <span class="sidebar-nav-icon">${NAV_ICONS.professores}</span>
        <span class="sidebar-nav-text">Professores</span>
      </a>
    </nav>

    <div class="sidebar-footer">
      <button class="sidebar-nav-item" data-action="toggle-theme" data-tooltip="Alternar tema" style="width:100%;text-align:left;cursor:pointer;background:none;border:none">
        <span class="sidebar-nav-icon">${NAV_ICONS.moon}</span>
        <span class="sidebar-nav-text">Alternar tema</span>
      </button>
      <button class="sidebar-nav-item" data-action="logout" data-tooltip="Sair" style="width:100%;text-align:left;cursor:pointer;background:none;border:none">
        <span class="sidebar-nav-icon">${NAV_ICONS.logout}</span>
        <span class="sidebar-nav-text">Sair</span>
      </button>
    </div>

    <button class="sidebar-toggle" id="sidebar-toggle" aria-label="Recolher menu">
      ${NAV_ICONS.chevron}
    </button>
  </aside>`;
}

function buildMasterSidebar(basePath = '../') {
  const resolvedBase = (basePath && basePath.endsWith('/')) ? basePath : '../';
  const currentPath = (typeof window !== 'undefined' && window.location) ? window.location.pathname : '';
  const isDash = currentPath.endsWith('dashboard.html');
  const isEscolas = currentPath.endsWith('escolas.html');
  const isEquipe = currentPath.endsWith('equipe.html');

  return `
  <aside class="sidebar" id="sidebar">
    <a class="sidebar-brand" href="${resolvedBase}master/dashboard.html" aria-label="GeoEduca - Dashboard">
      <div class="sidebar-logo">${GLOBE_SVG}</div>
      <div class="sidebar-brand-text">
        <div class="sidebar-brand-name">GeoEduca</div>
        <div class="sidebar-brand-tagline">Master Admin</div>
      </div>
    </a>

    <div class="sidebar-user">
      <div class="sidebar-user-avatar" id="sidebar-user-avatar">MA</div>
      <div class="sidebar-user-info">
        <div class="sidebar-user-name" id="sidebar-user-name">Master</div>
        <div class="sidebar-user-role" id="sidebar-user-role">Admin</div>
      </div>
    </div>

    <nav class="sidebar-nav" role="navigation">
      <span class="sidebar-nav-label">Principal</span>
      <a class="sidebar-nav-item ${isDash ? 'active' : ''}" href="${resolvedBase}master/dashboard.html" data-tooltip="Dashboard">
        <span class="sidebar-nav-icon">${NAV_ICONS.dashboard}</span>
        <span class="sidebar-nav-text">Dashboard</span>
      </a>
      <a class="sidebar-nav-item ${isEscolas ? 'active' : ''}" href="${resolvedBase}master/escolas.html" data-tooltip="Escolas">
        <span class="sidebar-nav-icon">${NAV_ICONS.escolas}</span>
        <span class="sidebar-nav-text">Escolas</span>
      </a>
      <a class="sidebar-nav-item ${isEquipe ? 'active' : ''}" href="${resolvedBase}master/equipe.html" data-tooltip="Equipe GeoEduca">
        <span class="sidebar-nav-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg></span>
        <span class="sidebar-nav-text">Equipe GeoEduca</span>
      </a>
    </nav>

    <div class="sidebar-footer">
      <button class="sidebar-nav-item" data-action="toggle-theme" data-tooltip="Alternar tema" style="width:100%;text-align:left;cursor:pointer;background:none;border:none">
        <span class="sidebar-nav-icon">${NAV_ICONS.moon}</span>
        <span class="sidebar-nav-text">Alternar tema</span>
      </button>
      <button class="sidebar-nav-item" data-action="logout" data-tooltip="Sair" style="width:100%;text-align:left;cursor:pointer;background:none;border:none">
        <span class="sidebar-nav-icon">${NAV_ICONS.logout}</span>
        <span class="sidebar-nav-text">Sair</span>
      </button>
    </div>

    <button class="sidebar-toggle" id="sidebar-toggle" aria-label="Recolher menu">
      ${NAV_ICONS.chevron}
    </button>
  </aside>`;
}

// Auto-carregar push.js para alunos se ainda não carregado
if (typeof window !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    try {
      const user = (typeof Auth !== 'undefined' && Auth.getUser) ? Auth.getUser() : null;
      if (user && user.tipo === 'aluno' && !window.PushNotificacoes) {
        const script = document.createElement('script');
        const prefix = window.location.pathname.includes('/aluno/') ? '../js/aluno/push.js' : 'js/aluno/push.js';
        script.src = prefix;
        document.body.appendChild(script);
      }
    } catch (e) {
      console.warn('Erro ao inicializar push notifications da sidebar', e);
    }
  });
}

