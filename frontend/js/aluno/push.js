/* =============================================
   GeoEduca Push Notifications (Aluno)
   Sincronização em tempo real e notificações nativas do Chrome (Desktop e Celular)
   ============================================= */

const PushNotificacoes = {
  checkInterval: null,
  swRegistration: null,
  ICON_URL: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 192 192" width="192" height="192"><rect width="192" height="192" rx="42" fill="%230b0a32"/><circle cx="96" cy="96" r="66" stroke="%23cca43b" stroke-width="7" fill="none"/><ellipse cx="96" cy="96" rx="31" ry="66" stroke="%23cca43b" stroke-width="7" fill="none"/><line x1="30" y1="96" x2="162" y2="96" stroke="%23cca43b" stroke-width="7"/><line x1="40" y1="68" x2="152" y2="68" stroke="%23cca43b" stroke-width="5"/><line x1="40" y1="124" x2="152" y2="124" stroke="%23cca43b" stroke-width="5"/></svg>',

  async init() {
    const user = (typeof Auth !== 'undefined' && Auth.getUser) ? Auth.getUser() : null;
    if (!user || user.tipo !== 'aluno') return;

    // 1. Registrar Service Worker (obrigatório para Chrome no Celular / Android)
    if ('serviceWorker' in navigator) {
      try {
        const swPath = window.location.pathname.includes('/aluno/') ? '../sw.js' : '/sw.js';
        this.swRegistration = await navigator.serviceWorker.register(swPath, { scope: '/' });
        console.log('✅ Service Worker do GeoEduca registrado para notificações');
      } catch (e) {
        console.warn('Registro de Service Worker ignorado ou falhou:', e.message);
      }
    }

    // 2. Atualizar estado visual do banner de permissão se presente na página
    this.atualizarBannerPermissao(this.obterStatusPermissao());

    // 3. Primeira checagem imediata ao carregar qualquer página
    await this.verificarNotificacoes();

    // 4. Polling rápido a cada 10 segundos para chegar em tempo real
    if (!this.checkInterval) {
      this.checkInterval = setInterval(() => {
        this.verificarNotificacoes();
      }, 10000);
    }

    // 5. Sincronização instantânea entre abas via StorageEvent
    window.addEventListener('storage', (e) => {
      if (e.key === 'geoeduca_unread_count') {
        const count = parseInt(e.newValue, 10) || 0;
        this.atualizarSininhoUI(count);
      }
    });

    // 6. Revalidar assim que a tela ganhar foco ou voltar do segundo plano (celular/PC)
    window.addEventListener('focus', () => this.verificarNotificacoes());
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') {
        this.verificarNotificacoes();
      }
    });
  },

  obterStatusPermissao() {
    if (!('Notification' in window)) return 'unsupported';
    return Notification.permission; // 'default' | 'granted' | 'denied'
  },

  async pedirPermissao() {
    if (!('Notification' in window)) {
      if (window.Toast) Toast.warning('Seu navegador não suporta notificações nativas.');
      return 'unsupported';
    }

    try {
      const permission = await Notification.requestPermission();
      this.atualizarBannerPermissao(permission);

      if (permission === 'granted') {
        if (window.Toast) Toast.success('Notificações ativadas no Chrome!');
        await this.dispararNotificacaoNativa({
          id: 'welcome_' + Date.now(),
          titulo: 'GeoEduca - Alertas Ativados!',
          mensagem: 'Você agora receberá avisos no Chrome (PC e Celular) quando a professora enviar atividades.'
        }, true);
        await this.verificarNotificacoes();
      } else if (permission === 'denied') {
        if (window.Toast) Toast.warning('Permissão negada. Clique no cadeado da barra de endereço para permitir.');
      }
      return permission;
    } catch (e) {
      console.error('Erro ao pedir permissão de notificação', e);
      return Notification.permission;
    }
  },

  atualizarBannerPermissao(permission) {
    const banner = document.getElementById('push-permission-banner');
    if (!banner) return;

    if (permission === 'granted') {
      banner.innerHTML = `
        <div class="push-permission-info">
          <div class="push-permission-icon" style="background:var(--color-success,#276749);">
            <i class="fa-solid fa-bell"></i>
          </div>
          <div>
            <strong>Notificações no Chrome ativadas</strong>
            <p>Você receberá alertas instantâneos no seu navegador (celular e PC) sempre que houver novidades.</p>
          </div>
        </div>
        <div style="display:flex;gap:8px;align-items:center;">
          <span class="push-status-badge"><i class="fa-solid fa-circle-check"></i> Ativo</span>
          <button class="btn btn-secondary btn-sm" id="btn-testar-push" onclick="PushNotificacoes.dispararTeste()" title="Enviar notificação de teste">
            <i class="fa-solid fa-paper-plane"></i> Testar no Chrome
          </button>
        </div>
      `;
      banner.style.display = 'flex';
    } else if (permission === 'denied') {
      banner.innerHTML = `
        <div class="push-permission-info">
          <div class="push-permission-icon" style="background:var(--color-danger,#c53030);">
            <i class="fa-solid fa-bell-slash"></i>
          </div>
          <div>
            <strong>Alertas bloqueados no navegador</strong>
            <p>As notificações estão desativadas no Chrome. Clique no ícone de configurações/cadeado na barra de endereço para permitir.</p>
          </div>
        </div>
      `;
      banner.style.display = 'flex';
    } else {
      banner.innerHTML = `
        <div class="push-permission-info">
          <div class="push-permission-icon">
            <i class="fa-solid fa-bell"></i>
          </div>
          <div>
            <strong>Receber notificações no Chrome (Celular e PC)</strong>
            <p>Ative os alertas no navegador para ser avisado sobre novas atividades, provas e quizzes em tempo real.</p>
          </div>
        </div>
        <button class="btn btn-primary btn-sm" id="btn-enable-push" onclick="PushNotificacoes.pedirPermissao()">
          <i class="fa-solid fa-check"></i> Ativar no Chrome
        </button>
      `;
      banner.style.display = 'flex';
    }
  },

  async verificarNotificacoes() {
    try {
      if (typeof api === 'undefined') return;
      const notificacoes = await api.get('/notificacoes').catch(() => []);
      if (!Array.isArray(notificacoes)) return;

      const naoLidas = notificacoes.filter(n => !n.lida);
      const unreadCount = naoLidas.length;

      // Sincroniza badges da interface na sidebar e no topo
      this.atualizarSininhoUI(unreadCount);
      try {
        localStorage.setItem('geoeduca_unread_count', String(unreadCount));
      } catch (e) {}

      // Gerenciamento de alertas já disparados
      let alertadasIds = [];
      try {
        const stored = localStorage.getItem('geoeduca_alertadas_ids');
        if (stored) alertadasIds = JSON.parse(stored);
      } catch (e) {
        alertadasIds = [];
      }

      const isInitialized = localStorage.getItem('geoeduca_notificacoes_init') === 'true';

      if (!isInitialized) {
        // Primeira inicialização nesta sessão: salva os IDs existentes para não inundar o usuário
        const idsAtuais = naoLidas.map(n => n.id);
        localStorage.setItem('geoeduca_alertadas_ids', JSON.stringify(idsAtuais));
        localStorage.setItem('geoeduca_notificacoes_init', 'true');
        return;
      }

      // Procura notificações não lidas que acabaram de chegar
      const novasParaAlertar = naoLidas.filter(n => !alertadasIds.includes(n.id));

      if (novasParaAlertar.length > 0) {
        for (const nova of novasParaAlertar) {
          await this.dispararNotificacaoNativa(nova);
          alertadasIds.push(nova.id);
        }

        if (alertadasIds.length > 50) {
          alertadasIds = alertadasIds.slice(alertadasIds.length - 50);
        }
        localStorage.setItem('geoeduca_alertadas_ids', JSON.stringify(alertadasIds));

        // Notifica tela de notificações aberta para re-renderizar caso necessário
        window.dispatchEvent(new CustomEvent('geoeduca:nova-notificacao', { detail: { novas: novasParaAlertar } }));
      }
    } catch (e) {
      console.error('Erro ao verificar notificações', e);
    }
  },

  atualizarSininhoUI(count) {
    // 1. Badge no ícone da sidebar (versão compacta/recolhida)
    const iconBadge = document.getElementById('notification-badge');
    if (iconBadge) {
      if (count > 0) {
        iconBadge.textContent = count > 9 ? '9+' : count;
        iconBadge.style.display = 'flex';
        iconBadge.classList.add('pulse-animation');
      } else {
        iconBadge.style.display = 'none';
        iconBadge.classList.remove('pulse-animation');
      }
    }

    // 2. Badge de texto na sidebar (versão expandida)
    const textBadge = document.getElementById('notification-text-badge');
    if (textBadge) {
      if (count > 0) {
        textBadge.textContent = count > 99 ? '99+' : count;
        textBadge.style.display = 'inline-block';
      } else {
        textBadge.style.display = 'none';
      }
    }

    // 3. Badge no topo da página de notificações (se o usuário estiver nela)
    const pageBadge = document.getElementById('notif-unread-count');
    if (pageBadge) {
      pageBadge.textContent = count;
    }

    // 4. Banner na dashboard inicial (se presente)
    const dashBanner = document.getElementById('dash-notif-banner');
    const dashText = document.getElementById('dash-notif-text');
    if (dashBanner) {
      if (count > 0) {
        dashBanner.style.display = 'flex';
        if (dashText) {
          dashText.textContent = `Você tem ${count} nova(s) atividade(s) ou aviso(s) para responder.`;
        }
      } else {
        dashBanner.style.display = 'none';
      }
    }
  },

  async dispararNotificacaoNativa(notificacao, isWelcome = false) {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      if (window.Toast && !isWelcome) {
        Toast.info(notificacao.titulo, notificacao.mensagem);
      }
      return;
    }

    const options = {
      body: notificacao.mensagem,
      icon: this.ICON_URL,
      badge: this.ICON_URL,
      tag: 'geoeduca-' + (notificacao.id || 'notif'),
      renotify: true,
      vibrate: [200, 100, 200],
      data: {
        url: window.location.pathname.includes('/aluno/') ? 'notificacoes.html' : 'aluno/notificacoes.html'
      }
    };

    // 1. Disparar via Service Worker (Obrigatório para Android / Chrome Celular)
    if ('serviceWorker' in navigator) {
      try {
        const reg = await navigator.serviceWorker.ready;
        if (reg && reg.showNotification) {
          await reg.showNotification(notificacao.titulo, options);
          return;
        }
      } catch (swErr) {
        console.warn('Tentando fallback para Notification direta:', swErr);
      }
    }

    // 2. Disparar via construtor nativo (Desktop Chrome)
    try {
      const n = new Notification(notificacao.titulo, options);
      n.onclick = function() {
        window.focus();
        const isInAluno = window.location.pathname.includes('/aluno/');
        const targetUrl = isInAluno ? 'notificacoes.html' : 'aluno/notificacoes.html';
        if (!window.location.pathname.endsWith('notificacoes.html')) {
          window.location.href = targetUrl;
        }
        this.close();
      };
    } catch (err) {
      console.warn('Falha no construtor Notification:', err);
      if (window.Toast) {
        Toast.info(notificacao.titulo, notificacao.mensagem);
      }
    }
  },

  async dispararTeste() {
    try {
      if (typeof api !== 'undefined') {
        const resp = await api.post('/notificacoes/teste', {
          titulo: '🔔 Nova Atividade Disponível!',
          mensagem: 'A professora enviou uma nova atividade para sua turma no GeoEduca.',
          tipo: 'atividade'
        }).catch(() => null);

        if (resp && resp.id) {
          if (window.Toast) Toast.success('Notificação de teste criada no banco!');
          await this.verificarNotificacoes();
          return;
        }
      }

      await this.dispararNotificacaoNativa({
        id: 'teste_' + Date.now(),
        titulo: '🔔 Nova Atividade Disponível!',
        mensagem: 'A professora enviou uma nova atividade para sua turma no GeoEduca.'
      });
      if (window.Toast) Toast.success('Notificação disparada no seu navegador!');
    } catch (e) {
      console.error('Erro no disparo de teste', e);
    }
  }
};

// Iniciar quando o DOM carregar
if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => PushNotificacoes.init());
  } else {
    PushNotificacoes.init();
  }
}

window.PushNotificacoes = PushNotificacoes;
