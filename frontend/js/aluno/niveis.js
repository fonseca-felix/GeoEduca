// Dados dos Cosméticos

const TITULOS = [
    { id: 'Novato', nome: 'Novato', nivel: 1 },
    { id: 'Viajante', nome: 'Viajante', nivel: 2 },
    { id: 'Explorador', nome: 'Explorador', nivel: 3 },
    { id: 'Aventureiro', nome: 'Aventureiro', nivel: 4 },
    { id: 'Cartógrafo', nome: 'Cartógrafo', nivel: 5 },
    { id: 'Navegador', nome: 'Navegador', nivel: 6 },
    { id: 'Desbravador', nome: 'Desbravador', nivel: 7 },
    { id: 'Geógrafo Amador', nome: 'Geógrafo Amador', nivel: 8 },
    { id: 'Estudioso da Terra', nome: 'Estudioso da Terra', nivel: 9 },
    { id: 'Especialista Global', nome: 'Especialista Global', nivel: 10 },
    { id: 'Guardião do Mapa', nome: 'Guardião do Mapa', nivel: 11 },
    { id: 'Viajante do Mundo', nome: 'Viajante do Mundo', nivel: 12 },
    { id: 'Mestre das Bússolas', nome: 'Mestre das Bússolas', nivel: 13 },
    { id: 'Conquistador de Terras', nome: 'Conquistador de Terras', nivel: 14 },
    { id: 'Explorador Épico', nome: 'Explorador Épico', nivel: 15 },
    { id: 'Titã da Geografia', nome: 'Titã da Geografia', nivel: 16 },
    { id: 'Lenda Continental', nome: 'Lenda Continental', nivel: 17 },
    { id: 'Sábio do Planeta', nome: 'Sábio do Planeta', nivel: 18 },
    { id: 'Mestre Mundial', nome: 'Mestre Mundial', nivel: 19 },
    { id: 'Deus da Geografia', nome: 'Deus da Geografia', nivel: 20 },
];

const BORDAS = [
    { id: 'transparent', nome: 'Nenhuma', nivel: 1, cor: 'transparent' },
    { id: '#cccccc', nome: 'Ferro', nivel: 2, cor: '#cccccc' },
    { id: '#10b981', nome: 'Esmeralda', nivel: 3, cor: '#10b981' },
    { id: '#3b82f6', nome: 'Safira', nivel: 4, cor: '#3b82f6' },
    { id: '#8b5cf6', nome: 'Ametista', nivel: 5, cor: '#8b5cf6' },
    { id: '#f59e0b', nome: 'Ouro', nivel: 6, cor: '#f59e0b' },
    { id: '#ef4444', nome: 'Rubi', nivel: 7, cor: '#ef4444' },
    { id: '#ec4899', nome: 'Quartzo Rosa', nivel: 8, cor: '#ec4899' },
    { id: '#14b8a6', nome: 'Turquesa', nivel: 9, cor: '#14b8a6' },
    { id: '#0ea5e9', nome: 'Céu', nivel: 10, cor: '#0ea5e9' },
    { id: '#00ff00', nome: 'Neon Verde', nivel: 11, cor: '#00ff00' },
    { id: 'anim-borderPulseGeo', nome: 'Pulsar Geo', nivel: 12, anim: 'anim-borderPulseGeo' },
    { id: '#ff00ff', nome: 'Neon Magenta', nivel: 13, cor: '#ff00ff' },
    { id: 'anim-borderPulseGold', nome: 'Pulsar Ouro', nivel: 14, anim: 'anim-borderPulseGold' },
    { id: '#00ffff', nome: 'Neon Ciano', nivel: 15, cor: '#00ffff' },
    { id: 'anim-borderRainbow', nome: 'Arco-Íris RGB', nivel: 16, anim: 'anim-borderRainbow' },
    { id: 'anim-borderNeonCyan', nome: 'Plasma Ciano', nivel: 18, anim: 'anim-borderNeonCyan' },
    { id: 'anim-borderFire', nome: 'Fogo Infernal', nivel: 20, anim: 'anim-borderFire' },
];

const ICONES = [
    { id: 'nenhum', nome: 'Padrão (Letra)', nivel: 1, icone: '', legacy: '' },
    { id: 'avatar-usuario', nome: 'Usuário', nivel: 1, icone: 'assets/avatars/avatar-usuario.png', legacy: 'fa-solid fa-user' },
    { id: 'avatar-mundo', nome: 'Mundo', nivel: 2, icone: 'assets/avatars/avatar-mundo.png', legacy: 'fa-solid fa-earth-americas' },
    { id: 'avatar-mapa', nome: 'Mapa', nivel: 3, icone: 'assets/avatars/avatar-mapa.png', legacy: 'fa-solid fa-map-location-dot' },
    { id: 'avatar-bussola', nome: 'Bússola', nivel: 4, icone: 'assets/avatars/avatar-bussola.png', legacy: 'fa-solid fa-compass' },
    { id: 'avatar-montanhas', nome: 'Montanhas', nivel: 5, icone: 'assets/avatars/avatar-montanhas.png', legacy: 'fa-solid fa-mountain-sun' },
    { id: 'avatar-arvore', nome: 'Árvore', nivel: 6, icone: 'assets/avatars/avatar-arvore.png', legacy: 'fa-solid fa-tree' },
    { id: 'avatar-oceano', nome: 'Oceano', nivel: 7, icone: 'assets/avatars/avatar-oceano.png', legacy: 'fa-solid fa-water' },
    { id: 'avatar-cidade', nome: 'Cidade', nivel: 8, icone: 'assets/avatars/avatar-cidade.png', legacy: 'fa-solid fa-city' },
    { id: 'avatar-aviao', nome: 'Avião', nivel: 9, icone: 'assets/avatars/avatar-aviao.png', legacy: 'fa-solid fa-plane' },
    { id: 'avatar-foguete', nome: 'Foguete', nivel: 10, icone: 'assets/avatars/avatar-foguete.png', legacy: 'fa-solid fa-rocket' },
    { id: 'avatar-meteoro', nome: 'Meteoro', nivel: 11, icone: 'assets/avatars/avatar-meteoro.png', legacy: 'fa-solid fa-meteor' },
    { id: 'avatar-estrela', nome: 'Estrela', nivel: 12, icone: 'assets/avatars/avatar-estrela.png', legacy: 'fa-solid fa-star' },
    { id: 'avatar-sol', nome: 'Sol', nivel: 13, icone: 'assets/avatars/avatar-sol.png', legacy: 'fa-solid fa-sun' },
    { id: 'avatar-lua', nome: 'Lua', nivel: 14, icone: 'assets/avatars/avatar-lua.png', legacy: 'fa-solid fa-moon' },
    { id: 'avatar-coroa', nome: 'Coroa', nivel: 15, icone: 'assets/avatars/avatar-coroa.png', legacy: 'fa-solid fa-crown' },
    { id: 'avatar-gema', nome: 'Gema', nivel: 16, icone: 'assets/avatars/avatar-gema.png', legacy: 'fa-solid fa-gem' },
    { id: 'avatar-fogo', nome: 'Fogo', nivel: 17, icone: 'assets/avatars/avatar-fogo.png', legacy: 'fa-solid fa-fire' },
    { id: 'avatar-raio', nome: 'Raio', nivel: 18, icone: 'assets/avatars/avatar-raio.png', legacy: 'fa-solid fa-bolt' },
    { id: 'avatar-espaco', nome: 'Espaço', nivel: 19, icone: 'assets/avatars/avatar-espaco.png', legacy: 'fa-brands fa-space-awesome' },
    { id: 'avatar-dragao', nome: 'Dragão', nivel: 20, icone: 'assets/avatars/avatar-dragao.png', legacy: 'fa-solid fa-dragon' },
];

let currentUser = null;
let currentLevel = 1;

document.addEventListener('DOMContentLoaded', async () => {
    document.getElementById('app-layout').insertAdjacentHTML('afterbegin', buildAlunoSidebar());
    currentUser = Auth.requireAuth('aluno');
    if (!currentUser) return;
    
    initPage('aluno');
    await loadLevelInfo();
    
    renderTitulos();
    renderBordas();
    renderIcones();
});

function switchTab(tabId) {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelector(`button[onclick="switchTab('${tabId}')"]`).classList.add('active');
    
    document.getElementById('tab-titulos').style.display = 'none';
    document.getElementById('tab-bordas').style.display = 'none';
    document.getElementById('tab-icones').style.display = 'none';
    
    document.getElementById(`tab-${tabId}`).style.display = 'grid';
}



async function loadLevelInfo() {
    try {
        const stats = await api.get('/alunos/me/resumo');
        const localXP = LevelSystem.getLocalGamesXP(currentUser.nome);
        const xpTotal = (stats.xpTotal || 0) + localXP;
        
        const lvlInfo = LevelSystem.calculate(xpTotal);
        currentLevel = lvlInfo.level;
        
        document.getElementById('nivel-display').textContent = lvlInfo.level;
        document.getElementById('xp-atual').textContent = xpTotal;
        document.getElementById('xp-prox').textContent = lvlInfo.next;
        document.getElementById('xp-bar').style.width = `${lvlInfo.progress}%`;
        
        // Acha o título de maior nível desbloqueado que pode ser o "Nome do Nível"
        let nivelNome = 'Novato';
        for (let t of TITULOS) {
            if (t.nivel <= currentLevel) nivelNome = t.nome;
        }
        document.getElementById('nivel-nome').textContent = `Nível ${currentLevel} - ${nivelNome}`;
        
    } catch (error) {
        console.error('Erro ao carregar XP:', error);
    }
}

function renderTitulos() {
    const container = document.getElementById('tab-titulos');
    container.innerHTML = '';
    
    TITULOS.forEach(t => {
        const locked = currentLevel < t.nivel;
        const equipado = currentUser.tituloAtual === t.id;
        
        const btnHtml = locked 
            ? `<div class="req-nivel"><i class="fa-solid fa-lock"></i> Requer Nível ${t.nivel}</div>`
            : equipado 
                ? `<button class="btn btn-success" disabled>Equipado</button>`
                : `<button class="btn btn-primary" onclick="equipar('titulo', '${t.id}')">Equipar</button>`;
        
        const card = document.createElement('div');
        card.className = `cosmetico-card ${locked ? 'locked' : ''}`;
        card.innerHTML = `
            ${locked ? '<i class="fa-solid fa-lock lock-icon"></i>' : ''}
            <div class="titulo-preview" style="color: var(--gold)">${t.nome}</div>
            <p style="color: var(--color-text-muted); font-size: 0.9rem; margin-bottom: 1.5rem;">Título de Perfil</p>
            ${btnHtml}
        `;
        container.appendChild(card);
    });
}

function renderBordas() {
    const container = document.getElementById('tab-bordas');
    container.innerHTML = '';
    
    BORDAS.forEach(b => {
        const locked = currentLevel < b.nivel;
        const equipado = currentUser.bordaAtual === b.id;
        
        const btnHtml = locked 
            ? `<div class="req-nivel"><i class="fa-solid fa-lock"></i> Requer Nível ${b.nivel}</div>`
            : equipado 
                ? `<button class="btn btn-success" disabled>Equipada</button>`
                : `<button class="btn btn-primary" onclick="equipar('borda', '${b.id}')">Equipar</button>`;
        
        let style = '';
        let cls = 'avatar-preview';
        if (b.anim) {
            cls += ` ${b.anim}`;
        } else if (b.cor !== 'transparent') {
            style = `border-color: ${b.cor}; box-shadow: 0 0 10px ${b.cor};`;
        }

        const avatarHtml = AvatarSystem.renderHtml(currentUser.iconeAtual, currentUser.nome);
        
        const card = document.createElement('div');
        card.className = `cosmetico-card ${locked ? 'locked' : ''}`;
        card.innerHTML = `
            ${locked ? '<i class="fa-solid fa-lock lock-icon"></i>' : ''}
            <div class="${cls}" style="${style}">${avatarHtml}</div>
            <h3 style="font-size: 1.1rem; margin-bottom: 0.5rem; color: var(--color-text-primary);">${b.nome}</h3>
            <p style="color: var(--color-text-muted); font-size: 0.9rem; margin-bottom: 1.5rem;">Borda de Avatar</p>
            ${btnHtml}
        `;
        container.appendChild(card);
    });
}

function renderIcones() {
    const container = document.getElementById('tab-icones');
    container.innerHTML = '';
    
    ICONES.forEach(i => {
        const locked = currentLevel < i.nivel;
        const equipado = (currentUser.iconeAtual === i.icone)
            || (i.legacy && currentUser.iconeAtual === i.legacy)
            || (!currentUser.iconeAtual && i.icone === '');
        
        const btnHtml = locked 
            ? `<div class="req-nivel"><i class="fa-solid fa-lock"></i> Requer Nível ${i.nivel}</div>`
            : equipado 
                ? `<button class="btn btn-success" disabled>Equipado</button>`
                : `<button class="btn btn-primary" onclick="equipar('icone', '${i.icone}')">Equipar</button>`;
        
        const iconHtml = AvatarSystem.renderHtml(i.icone, currentUser.nome, { alt: `Avatar ${i.nome}` });

        const card = document.createElement('div');
        card.className = `cosmetico-card ${locked ? 'locked' : ''}`;
        card.innerHTML = `
            ${locked ? '<i class="fa-solid fa-lock lock-icon"></i>' : ''}
            <div class="avatar-preview">${iconHtml}</div>
            <h3 style="font-size: 1.1rem; margin-bottom: 0.5rem; color: var(--color-text-primary);">${i.nome}</h3>
            <p style="color: var(--color-text-muted); font-size: 0.9rem; margin-bottom: 1.5rem;">Ícone de Avatar</p>
            ${btnHtml}
        `;
        container.appendChild(card);
    });
}

async function equipar(tipo, valor) {
    try {
        await api.post('/alunos/equipar', { tipo, valor });
        Toast.show('Cosmético equipado com sucesso!', 'success');
        
        // Update local user object
        if (tipo === 'titulo') currentUser.tituloAtual = valor;
        if (tipo === 'borda') currentUser.bordaAtual = valor;
        if (tipo === 'icone') currentUser.iconeAtual = valor;
        
        localStorage.setItem('geo_user', JSON.stringify(currentUser));
        
        // Re-render UI
        renderTitulos();
        renderBordas();
        renderIcones();
        
        // Update sidebar/header
        initPage('aluno');
    } catch (e) {
        Toast.show(e.message || 'Erro ao equipar', 'error');
    }
}
