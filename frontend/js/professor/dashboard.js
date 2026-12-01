/* =============================================
   GeoEduca – Dashboard do Professor
   Carrega dados reais da API /api/dashboard
   ============================================= */

// ── Tipo de atividade → rótulo legível ──────────────────────────────────────
const TIPO_LABELS = {
  video:       { icon: '<i class="fa-solid fa-film"></i>', label: 'Vídeo' },
  infografico: { icon: '<i class="fa-solid fa-image"></i>', label: 'Infográfico' },
  site:        { icon: '<i class="fa-solid fa-globe"></i>', label: 'Site' },
  tarefa:      { icon: '<i class="fa-solid fa-file-pen"></i>', label: 'Tarefa' },
};

// ── Formata data ISO para "há X tempo" ──────────────────────────────────────
function timeAgoLocal(isoString) {
  if (!isoString) return '';
  const diff = Date.now() - new Date(isoString).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1)  return 'Agora mesmo';
  if (m < 60) return `Há ${m} minuto${m > 1 ? 's' : ''}`;
  const h = Math.floor(m / 60);
  if (h < 24) return `Há ${h} hora${h > 1 ? 's' : ''}`;
  const d = Math.floor(h / 24);
  return `Há ${d} dia${d > 1 ? 's' : ''}`;
}

// ── Renderiza cards de estatísticas ─────────────────────────────────────────
function renderStats(stats) {
  const items = [
    {
      label:     'Total de Alunos',
      value:     stats.totalAlunos,
      icon:      '<i class="fa-solid fa-user-graduate"></i>',
      sub:       `em ${stats.totalSalas} sala${stats.totalSalas !== 1 ? 's' : ''}`,
      positive:  true,
      iconClass: 'stat-icon-alunos'
    },
    {
      label:     'Salas Ativas',
      value:     stats.totalSalas,
      icon:      '<i class="fa-solid fa-school"></i>',
      sub:       'turmas cadastradas',
      positive:  true,
      iconClass: 'stat-icon-salas'
    },
    {
      label:     'Quizzes Criados',
      value:     stats.totalQuizzes,
      icon:      '<i class="fa-solid fa-file-pen"></i>',
      sub:       `${stats.totalRespostasQuiz} resposta${stats.totalRespostasQuiz !== 1 ? 's' : ''} enviada${stats.totalRespostasQuiz !== 1 ? 's' : ''}`,
      positive:  true,
      iconClass: 'stat-icon-quizzes'
    },
    {
      label:     'Atividades',
      value:     stats.totalAtividades,
      icon:      '<i class="fa-solid fa-book-open"></i>',
      sub:       `${stats.totalProvas} prova${stats.totalProvas !== 1 ? 's' : ''} criada${stats.totalProvas !== 1 ? 's' : ''}`,
      positive:  true,
      iconClass: 'stat-icon-atividades'
    },
  ];

  const container = document.getElementById('stats-container');
  if (!container) return;

  container.innerHTML = items.map((s, i) => `
    <div class="stat-card">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 12px;">
        <div>
          <div class="stat-title">${s.label}</div>
          <div class="stat-value" id="stat-val-${i}">0</div>
        </div>
        <div class="stat-icon-wrapper ${s.iconClass}">
          ${s.icon}
        </div>
      </div>
      <div class="stat-change ${!s.positive ? 'negative' : ''}">
        ${s.positive ? '<i class="fa-solid fa-arrow-trend-up"></i>' : '<i class="fa-solid fa-arrow-trend-down"></i>'} ${s.sub}
      </div>
    </div>
  `).join('');

  // Anima os contadores após render
  items.forEach((s, i) => {
    const el = document.getElementById(`stat-val-${i}`);
    if (el && typeof animateCounter === 'function') {
      animateCounter(el, s.value, 800);
    } else if (el) {
      el.textContent = s.value;
    }
  });
}

// ── Renderiza feed de atividades recentes ────────────────────────────────────
function renderAtividades(atividades) {
  const container = document.getElementById('activity-feed');
  if (!container) return;

  if (!atividades || atividades.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 2.5rem 1rem; color: var(--color-text-muted);">
        <div style="width: 52px; height: 52px; margin: 0 auto 12px; border-radius: 14px; background: rgba(204,164,59,0.12); color: var(--gold); display: flex; align-items: center; justify-content: center; font-size: 22px;">
          <i class="fa-solid fa-inbox"></i>
        </div>
        <p style="margin: 0; font-weight: 600; color: var(--color-text-primary);">Nenhuma atividade criada ainda.</p>
        <p style="margin: 4px 0 0; font-size: 0.82rem; color: var(--color-text-muted);">Crie tarefas, vídeos ou infográficos para engajar seus alunos.</p>
        <a href="atividades.html" class="btn btn-primary btn-sm" style="margin-top: 1rem; border-radius: 10px; font-weight: 600; display: inline-flex;">
          <i class="fa-solid fa-plus"></i> Criar Primeira Atividade
        </a>
      </div>`;
    return;
  }

  container.innerHTML = atividades.map(a => {
    const t = TIPO_LABELS[a.tipo] || { icon: '<i class="fa-solid fa-file"></i>', label: a.tipo };
    const tLower = (a.tipo || '').toLowerCase();
    const typeColor = tLower === 'video' ? 'rgba(139, 92, 246, 0.12)' :
                      tLower === 'infografico' ? 'rgba(2, 132, 199, 0.12)' :
                      tLower === 'site' ? 'rgba(13, 148, 136, 0.12)' : 'rgba(225, 29, 72, 0.12)';
    const textTypeColor = tLower === 'video' ? '#7c3aed' :
                          tLower === 'infografico' ? '#0284c7' :
                          tLower === 'site' ? '#0d9488' : '#e11d48';

    return `
      <div class="activity-item">
        <div style="width: 44px; height: 44px; border-radius: 12px; background: ${typeColor}; color: ${textTypeColor};
                    display: flex; align-items: center; justify-content: center; font-size: 1.15rem; flex-shrink: 0;">
          ${t.icon}
        </div>
        <div style="flex: 1; min-width: 0;">
          <p style="margin: 0; font-size: 0.95rem; font-weight: 600; color: var(--color-text-primary);
                    white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">
            ${a.titulo}
          </p>
          <p style="margin: 0.2rem 0 0; font-size: 0.8rem; color: var(--color-text-muted);">
            <strong style="color: ${textTypeColor}; font-weight: 600;">${t.label}</strong>${a.salaNome ? ` · <span style="font-weight: 500;">${a.salaNome}</span>` : ''} · ${timeAgoLocal(a.createdAt)}
          </p>
        </div>
        <span style="font-size: 0.72rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; background: var(--color-surface-2); color: var(--color-text-muted);
                     padding: 0.3rem 0.65rem; border-radius: 6px; border: 1px solid var(--color-border); white-space: nowrap; flex-shrink: 0;">
          ${t.label}
        </span>
      </div>`;
  }).join('');
}

// ── Renderiza salas no painel lateral ────────────────────────────────────────
function renderTopSalas(salas) {
  const container = document.getElementById('top-rooms');
  if (!container) return;

  if (!salas || salas.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 2.5rem 1rem; color: var(--color-text-muted);">
        <div style="width: 52px; height: 52px; margin: 0 auto 12px; border-radius: 14px; background: rgba(11,10,50,0.08); color: var(--navy); display: flex; align-items: center; justify-content: center; font-size: 22px;">
          <i class="fa-solid fa-school"></i>
        </div>
        <p style="margin: 0; font-weight: 600; color: var(--color-text-primary);">Nenhuma sala cadastrada.</p>
        <p style="margin: 4px 0 0; font-size: 0.82rem; color: var(--color-text-muted);">Crie uma sala para adicionar alunos e acompanhar o progresso.</p>
        <a href="salas.html" class="btn btn-outline btn-sm" style="margin-top: 1rem; border-radius: 10px; font-weight: 600; display: inline-flex;">
          <i class="fa-solid fa-plus"></i> Criar Sala
        </a>
      </div>`;
    return;
  }

  // Calcula o maior nº de alunos para a barra de progresso
  const maxAlunos = Math.max(...salas.map(s => s.totalAlunos), 1);

  container.innerHTML = salas.map(s => {
    const pct = Math.round((s.totalAlunos / maxAlunos) * 100);
    const barGradient = pct > 70 ? 'linear-gradient(90deg, #10b981, #34d399)' : 
                        pct > 40 ? 'linear-gradient(90deg, var(--gold-dark), var(--gold))' : 
                                   'linear-gradient(90deg, #3b82f6, #60a5fa)';

    return `
      <div style="margin-bottom: 1.35rem;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.45rem;">
          <span style="font-weight: 600; font-size: 0.95rem; color: var(--color-text-primary);">${s.nome}</span>
          <span style="font-size: 0.78rem; color: var(--color-text-muted); font-weight: 600; background: var(--color-surface-2); padding: 2px 8px; border-radius: 6px; border: 1px solid var(--color-border);">
            ${s.totalAlunos} aluno${s.totalAlunos !== 1 ? 's' : ''}
          </span>
        </div>
        <div style="width: 100%; background: var(--color-surface-2); border: 1px solid var(--color-border); border-radius: 999px; height: 8px; overflow: hidden; padding: 1px;">
          <div style="width: ${pct}%; background: ${barGradient}; height: 100%; border-radius: 999px;
                      transition: width 1s cubic-bezier(0.16, 1, 0.3, 1);"></div>
        </div>
      </div>`;
  }).join('');
}

// ── Mostra estado de loading ─────────────────────────────────────────────────
function showLoadingState() {
  const placeholder = `
    <div style="height: 80px; background: linear-gradient(90deg, var(--bg-muted, #f3f4f6) 25%,
                var(--bg-surface, #fff) 50%, var(--bg-muted, #f3f4f6) 75%);
                background-size: 200% 100%; animation: shimmer 1.5s infinite; border-radius: 12px;"></div>`;
  
  const statsEl = document.getElementById('stats-container');
  if (statsEl) statsEl.innerHTML = [1,2,3,4].map(() => placeholder).join('');
  
  const feedEl = document.getElementById('activity-feed');
  if (feedEl) feedEl.innerHTML = `<div style="text-align:center;padding:2rem;color:var(--text-muted);">Carregando...</div>`;
  
  const roomsEl = document.getElementById('top-rooms');
  if (roomsEl) roomsEl.innerHTML = `<div style="text-align:center;padding:2rem;color:var(--text-muted);">Carregando...</div>`;
}

// ── Ponto de entrada ─────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
  // 1. Injeta sidebar
  const layout = document.getElementById('app-layout');
  if (layout && typeof buildProfessorSidebar === 'function') {
    layout.insertAdjacentHTML('afterbegin', buildProfessorSidebar());
  }

  // 2. Inicializa auth
  const user = (typeof initPage === 'function') ? initPage('prof') : null;
  if (!user) return;

  // 3. Loading skeleton
  showLoadingState();

  try {
    // 4. Busca dados reais da API
    const data = await api.get('/dashboard');

    renderStats(data.stats);
    renderAtividades(data.atividadesRecentes);
    renderTopSalas(data.topSalas);

  } catch (err) {
    console.error('Erro ao carregar dashboard:', err);

    // Fallback: mostra zeros se a API falhar
    renderStats({
      totalAlunos: 0, totalSalas: 0, totalQuizzes: 0,
      totalAtividades: 0, totalProvas: 0,
      totalRespostasQuiz: 0, totalRespostasProva: 0,
    });

    const feedEl = document.getElementById('activity-feed');
    if (feedEl) {
      feedEl.innerHTML = `
        <div style="text-align:center;padding:2rem;color:#ef4444;">
          <p>Não foi possível conectar ao servidor.</p>
          <p style="font-size:0.875rem;color:var(--text-muted);">Verifique se o backend está rodando na porta 3000.</p>
        </div>`;
    }

    const roomsEl = document.getElementById('top-rooms');
    if (roomsEl) {
      roomsEl.innerHTML = `
        <div style="text-align:center;padding:2rem;color:var(--text-muted);">
          Sem dados disponíveis.
        </div>`;
    }
  }
});
