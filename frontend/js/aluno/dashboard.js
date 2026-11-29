document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('app-layout').insertAdjacentHTML('afterbegin', buildAlunoSidebar());
    const user = initPage('aluno');
    if (!user) return;

    const menuItems = document.querySelectorAll('.sidebar-nav a');
    menuItems.forEach(item => {
        if (item.getAttribute('href').includes('dashboard.html')) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });

    const studentNameEl = document.getElementById('student-name');
    if (studentNameEl && user.nome) {
        studentNameEl.textContent = user.nome.split(' ')[0];
    }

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

    async function loadDashboard() {
        try {
            const [atividades, provas, quizzes] = await Promise.all([
                api.get('/atividades/minhas').catch(() => []),
                api.get('/provas/disponiveis').catch(() => []),
                api.get('/quizzes/disponiveis').catch((err) => {
                    console.error('Erro ao carregar quizzes:', err);
                    return [];
                })
            ]);

            const pendingAtividades = atividades.filter(a => !a.visualizado).map(a => ({
                id: a.atividadeId,
                title: a.titulo,
                type: a.tipo,
                deadline: a.dataLimite ? new Date(a.dataLimite + 'T00:00:00').toLocaleDateString('pt-BR') : 'Sem prazo',
                icon: a.tipo === 'video' ? '<i class="fa-solid fa-video"></i>' : a.tipo === 'infografico' ? '<i class="fa-solid fa-image"></i>' : a.tipo === 'site' ? '<i class="fa-solid fa-globe"></i>' : '<i class="fa-solid fa-file-pen"></i>',
                link: a.link || '#'
            }));

            const pendingProvas = provas.filter(p => !p.realizada).map(p => ({
                id: p.id,
                title: p.titulo,
                type: 'Prova',
                deadline: p.dataLimite ? new Date(p.dataLimite + 'T00:00:00').toLocaleDateString('pt-BR') : 'Sem prazo',
                icon: '<i class="fa-solid fa-clipboard-list"></i>',
                link: '/aluno/prova.html'
            }));

            const pendingQuizzes = quizzes.filter(q => !q.realizado).map(q => ({
                id: q.id,
                title: q.titulo,
                type: 'Quiz',
                deadline: q.dataLimite ? new Date(q.dataLimite + 'T00:00:00').toLocaleDateString('pt-BR') : 'Sem prazo',
                icon: '<i class="fa-solid fa-gamepad"></i>',
                link: '/aluno/quiz.html'
            }));

            const allItems = [...pendingQuizzes, ...pendingProvas, ...pendingAtividades];
            const count = allItems.length;

            document.getElementById('pending-count').textContent = count;

            const heroText = document.getElementById('hero-pending-text');
            if (heroText) {
                heroText.textContent = count === 0
                    ? 'Você não tem tarefas pendentes no momento.'
                    : count === 1
                        ? 'Você tem 1 tarefa pendente.'
                        : `Você tem ${count} tarefas pendentes.`;
            }

            const gamesContainer = document.getElementById('student-games');
            if (allItems.length === 0) {
                gamesContainer.innerHTML = `
                    <div style="grid-column: 1/-1; padding: 48px 24px; text-align: center; background: var(--color-surface); border: 1.5px dashed var(--color-border); border-radius: 18px; box-shadow: 0 1px 3px rgba(11,10,50,0.02);">
                        <div style="width: 54px; height: 54px; margin: 0 auto 14px; border-radius: 16px; background: rgba(39, 103, 73, 0.1); color: #276749; display: flex; align-items: center; justify-content: center; font-size: 24px;">
                            <i class="fa-solid fa-circle-check"></i>
                        </div>
                        <h4 style="font-family: var(--font-display); font-size: 1.15rem; font-weight: 700; color: var(--color-text-primary); margin-bottom: 6px;">Tudo em dia por aqui!</h4>
                        <p style="font-size: 0.875rem; color: var(--color-text-muted); max-width: 360px; margin: 0 auto; line-height: 1.5;">Você não tem nenhuma tarefa ou avaliação pendente no momento. Que tal explorar os jogos ou treinar na Rota 27?</p>
                    </div>
                `;
            } else {
                gamesContainer.innerHTML = allItems.map(g => {
                    const tLower = (g.type || '').toLowerCase();
                    const typeClass = tLower.includes('quiz') ? 'type-quiz' :
                                      tLower.includes('prova') ? 'type-prova' :
                                      tLower.includes('vídeo') || tLower.includes('video') ? 'type-video' :
                                      tLower.includes('info') ? 'type-infografico' :
                                      tLower.includes('site') ? 'type-site' : 'type-tarefa';

                    return `
                    <div class="activity-card-item">
                        <div class="activity-top-row">
                            <span class="activity-type-pill ${typeClass}">
                                ${g.icon} ${g.type}
                            </span>
                            <span class="activity-deadline-pill">
                                <i class="fa-regular fa-calendar-check"></i> ${g.deadline}
                            </span>
                        </div>
                        <h4 class="activity-card-title">${g.title}</h4>
                        <div class="activity-card-btn">
                            <a href="${g.link}" ${g.link !== '#' && !g.link.startsWith('/') ? 'target="_blank"' : ''} class="activity-btn-action">
                                <span>Acessar Tarefa</span>
                                <i class="fa-solid fa-arrow-right" style="font-size: 11px;"></i>
                            </a>
                        </div>
                    </div>
                    `;
                }).join('');
            }
        } catch (e) {
            console.error('Erro ao carregar dashboard', e);
        }
    }

    async function loadResumoERanking() {
        const nomeUsuario = user.nome || 'Aluno';
        let resumo = null;
        let bgStats = null;

        try {
            resumo = await api.get('/alunos/me/resumo');
        } catch (e) {
            console.error('Erro ao carregar resumo', e);
        }

        let bgJogoId = localStorage.getItem('bg_jogo_id');
        if (!bgJogoId || bgJogoId === 'undefined' || bgJogoId === 'null') {
            try {
                const jogos = await api.get('/jogos');
                const bg = jogos.find(j => j.titulo.toLowerCase().includes('brazilguessr'));
                if (bg) {
                    bgJogoId = bg.id;
                    localStorage.setItem('bg_jogo_id', bgJogoId);
                } else {
                    bgJogoId = 'brazilguessr';
                }
            } catch (e) {
                bgJogoId = 'brazilguessr';
            }
        }

        try {
            bgStats = await api.get(`/jogos/${bgJogoId}/estatisticas`);
            const maxTentativas = bgStats.limiteDiario || 10;
            let tentativasRestantes = maxTentativas - (bgStats.partidasHoje || 0);
            if (tentativasRestantes < 0) tentativasRestantes = 0;
            
            const tentEl = document.getElementById('dashboard-bg-tentativas');
            if (tentEl) tentEl.textContent = tentativasRestantes;
        } catch (e) {
            console.error('Erro ao carregar stats do BrazilGuessr', e);
        }

        try {
            const rota27Res = await api.get('/estudos/stats');
            const rotaEl = document.getElementById('dashboard-rota27-tentativas');
            if (rotaEl) {
                if (rota27Res.limit === 'Ilimitado') {
                    rotaEl.textContent = 'Ilimitado';
                } else {
                    let rotaRestantes = rota27Res.limit - (rota27Res.usesToday || 0);
                    if (rotaRestantes < 0) rotaRestantes = 0;
                    rotaEl.textContent = rotaRestantes;
                }
            }
        } catch (e) {
            console.error('Erro ao carregar stats da Rota 27', e);
        }

        
        const localXP = LevelSystem.getLocalGamesXP(nomeUsuario);
        const xpTotal = (resumo?.xpTotal || 0) + localXP;
        
        const lvlInfo = LevelSystem.calculate(xpTotal);

        const levelEl = document.getElementById('student-level');
        const levelTitleEl = document.getElementById('student-level-title');
        const xpLabelEl = document.getElementById('student-xp-label');
        const xpBarEl = document.getElementById('student-xp-bar');

        if (levelEl) levelEl.textContent = lvlInfo.level;
        if (levelTitleEl) {
            levelTitleEl.textContent = xpTotal > 0
                ? `Faltam ${lvlInfo.xpNeeded} XP para Nível ${lvlInfo.level === 20 ? 'MAX' : lvlInfo.level + 1}`
                : 'Comece uma atividade para ganhar XP';
        }
        if (xpLabelEl) xpLabelEl.textContent = `${xpTotal} / ${lvlInfo.next} XP`;
        if (xpBarEl) xpBarEl.style.width = `${lvlInfo.progress}%`;

        // Update big profile avatar with cosmetics
        const profileAvatarEl = document.querySelector('.profile-avatar');
        if (profileAvatarEl && user) {
            
            if (user.iconeAtual) {
                profileAvatarEl.innerHTML = `<i class="${user.iconeAtual}"></i>`;
            } else {
                profileAvatarEl.innerHTML = `<i class="fa-solid fa-graduation-cap"></i>`;
            }
            
            profileAvatarEl.className = 'profile-avatar'; // reset
            if (user.bordaAtual && user.bordaAtual !== 'transparent') {
                if (user.bordaAtual.startsWith('anim-')) {
                    profileAvatarEl.classList.add(user.bordaAtual);
                    profileAvatarEl.style.border = '4px solid transparent';
                    
                    profileAvatarEl.style.boxShadow = '';
                } else {
                    profileAvatarEl.style.border = `4px solid ${user.bordaAtual}`;
                    profileAvatarEl.style.boxShadow = `0 0 15px ${user.bordaAtual}`;
                }
            } else {
                profileAvatarEl.style.border = '4px solid rgba(255,255,255,.15)';
                profileAvatarEl.style.boxShadow = '0 4px 16px rgba(0,0,0,.25)';
            }
        }


        const rankingList = document.getElementById('ranking-list');
        if (!rankingList) return;

        try {
            let ranking = await api.get('/alunos/ranking/turma');
            if (!Array.isArray(ranking)) ranking = [];

            if (ptsLocal > 0 || bgPts > 0) {
                const totalExtras = ptsLocal + bgPts;
                const eu = ranking.find(r => r.voce);
                if (eu) {
                    eu.pontos += totalExtras;
                } else {
                    ranking.push({ nome: nomeUsuario, pontos: totalExtras, voce: true, salaNome: user.salaNome || '' });
                }
                ranking.sort((a, b) => b.pontos - a.pontos);
                ranking = ranking.slice(0, 10);
            }

            if (ranking.length === 0) {
                rankingList.innerHTML = `
                    <li style="padding: 16px; text-align: center; color: var(--color-text-muted); font-size: 14px;">
                        Ainda não há pontuação na turma. Complete quizzes, provas ou jogos.
                    </li>
                `;
                return;
            }

            rankingList.innerHTML = ranking.map((r, i) => {
                const pos = i + 1;
                return `
                <li style="display:flex; justify-content:space-between; align-items:center; padding: 10px 12px; background: ${r.voce ? 'rgba(204,164,59,.1)' : 'var(--color-surface-2)'}; border-radius: 8px; border: 1px solid ${r.voce ? 'rgba(204,164,59,.35)' : 'var(--color-border)'};">
                    <div style="display:flex; align-items:center; gap: 12px;">
                        <span style="font-weight:bold; color:${pos <= 3 ? 'var(--gold-dark)' : 'var(--color-text-muted)'}; width:24px; text-align:center; font-size:14px;">
                            ${pos === 1 ? '<i class="fa-solid fa-medal" style="color:#FFD700"></i>' : pos === 2 ? '<i class="fa-solid fa-medal" style="color:#C0C0C0"></i>' : pos === 3 ? '<i class="fa-solid fa-medal" style="color:#CD7F32"></i>' : `#${pos}`}
                        </span>
                        <span style="font-weight:${r.voce ? '600' : '500'}; color:${r.voce ? 'var(--gold-dark)' : 'var(--color-text-primary)'};">${r.nome}${r.voce ? ' (Você)' : ''}</span>
                    </div>
                    <span style="font-weight:600; color:var(--color-text-primary); font-size:14px;">${r.pontos} pts</span>
                </li>
                `;
            }).join('');
        } catch (e) {
            console.error('Erro ao carregar ranking', e);
            rankingList.innerHTML = `
                <li style="padding: 16px; text-align: center; color: var(--color-text-muted); font-size: 14px;">
                    Não foi possível carregar o ranking.
                </li>
            `;
        }
    }

    loadDashboard();
    loadResumoERanking();
});
