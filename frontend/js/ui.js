/* =============================================
   GeoEduca UI Utilities
   Toast, Modal, Confirm, Sidebar, Reveal
   ============================================= */

// Injeta o Favicon (ícone da aba do navegador) globalmente
(function() {
  document.querySelectorAll("link[rel*='icon']").forEach(e => e.remove()); // Remove qualquer ícone antigo
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="%23cca43b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`;
  const link = document.createElement('link');
  link.rel = 'icon';
  link.type = 'image/svg+xml';
  link.href = `data:image/svg+xml,${svg}`;
  document.head.appendChild(link);
})();

/* ---- Toast ---- */
const Toast = {
  container: null,

  _init() {
    if (!document.getElementById('geo-toast-styles')) {
      const style = document.createElement('style');
      style.id = 'geo-toast-styles';
      style.textContent = `
        .toast-container {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 99999;
          display: flex;
          flex-direction: column;
          gap: 12px;
          pointer-events: none;
        }
        .toast {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          background: #0f172a;
          color: #f8fafc;
          padding: 14px 18px;
          border-radius: 12px;
          box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5), 0 8px 10px -6px rgba(0, 0, 0, 0.5);
          min-width: 280px;
          max-width: 400px;
          transform: translateX(120%);
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.3s ease;
          pointer-events: all;
          border: 1px solid #334155;
          border-left: 4px solid #cca43b;
        }
        .toast.show {
          transform: translateX(0);
        }
        .toast.success { border-left-color: #10b981; }
        .toast.error { border-left-color: #ef4444; }
        .toast.warning { border-left-color: #f59e0b; }
        .toast.info { border-left-color: #3b82f6; }
        .toast-icon {
          width: 20px;
          height: 20px;
          flex-shrink: 0;
          margin-top: 2px;
        }
        .toast-icon svg {
          width: 20px;
          height: 20px;
        }
        .toast.success .toast-icon { color: #10b981; }
        .toast.error .toast-icon { color: #ef4444; }
        .toast.warning .toast-icon { color: #f59e0b; }
        .toast.info .toast-icon { color: #3b82f6; }
        .toast-content { flex: 1; }
        .toast-title {
          font-weight: 600;
          font-size: 14px;
          margin-bottom: 2px;
          color: #f8fafc;
        }
        .toast-message {
          font-size: 12px;
          color: #94a3b8;
          line-height: 1.4;
        }
      `;
      document.head.appendChild(style);
    }
    if (!this.container) {
      this.container = document.createElement('div');
      this.container.className = 'toast-container';
      document.body.appendChild(this.container);
    }
  },

  show(title, message = '', type = 'info', duration = 4000) {
    this._init();
    const icons = {
      success: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"/></svg>`,
      error: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>`,
      warning: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
      info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`
    };

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
      <div class="toast-icon">${icons[type] || icons.info}</div>
      <div class="toast-content">
        <div class="toast-title">${title}</div>
        ${message ? `<div class="toast-message">${message}</div>` : ''}
      </div>
    `;

    this.container.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));

    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 400);
    }, duration);
  },

  success: (title, msg) => Toast.show(title, msg, 'success'),
  error: (title, msg) => Toast.show(title, msg, 'error'),
  warning: (title, msg) => Toast.show(title, msg, 'warning'),
  info: (title, msg) => Toast.show(title, msg, 'info'),
};

// Remove qualquer popup nativo do navegador transformando em Toast moderno do GeoEduca
window.alert = function(msg) {
  if (typeof Toast !== 'undefined' && Toast.show) {
    const text = String(msg || '');
    if (text.toLowerCase().includes('erro') || text.toLowerCase().includes('falha') || text.toLowerCase().includes('inválid') || text.toLowerCase().includes('não foi')) {
      Toast.error('Atenção', text);
    } else if (text.toLowerCase().includes('sucesso') || text.toLowerCase().includes('salvo') || text.toLowerCase().includes('cadastrad') || text.toLowerCase().includes('enviad')) {
      Toast.success('Sucesso', text);
    } else {
      Toast.info('GeoEduca', text);
    }
  } else {
    console.log('[Alert interceptado]:', msg);
  }
};

/* ---- Modal ---- */
const Modal = {
  open(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) Modal.close(id);
    }, { once: false });
  },

  close(id) {
    const overlay = document.getElementById(id);
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  },

  closeAll() {
    document.querySelectorAll('.modal-overlay.open').forEach(m => {
      m.classList.remove('open');
    });
    document.body.style.overflow = '';
  }
};

/* ---- Confirm Dialog ---- */
const Confirm = {
  show(title, message, onConfirm, danger = true) {
    const existingId = 'geo-confirm-dialog';
    let overlay = document.getElementById(existingId);

    if (!overlay) {
      overlay = document.createElement('div');
      overlay.id = existingId;
      overlay.className = 'modal-overlay confirm-dialog';
      overlay.innerHTML = `
        <div class="modal" style="max-width:380px">
          <div class="modal-body" style="text-align:center; padding: var(--space-8)">
            <div class="confirm-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
                <line x1="12" y1="9" x2="12" y2="13"/>
                <line x1="12" y1="17" x2="12.01" y2="17"/>
              </svg>
            </div>
            <div class="confirm-text">
              <h3 id="confirm-title"></h3>
              <p id="confirm-message"></p>
            </div>
          </div>
          <div class="modal-footer" style="justify-content:center; gap: var(--space-3)">
            <button class="btn btn-secondary" id="confirm-cancel">Cancelar</button>
            <button class="btn" id="confirm-ok">Confirmar</button>
          </div>
        </div>
      `;
      document.body.appendChild(overlay);
    }

    overlay.querySelector('#confirm-title').textContent = title;
    overlay.querySelector('#confirm-message').textContent = message;
    const okBtn = overlay.querySelector('#confirm-ok');
    okBtn.className = `btn ${danger ? 'btn-danger' : 'btn-primary'}`;
    okBtn.textContent = 'Confirmar';

    const cancelBtn = overlay.querySelector('#confirm-cancel');

    const handleConfirm = () => {
      onConfirm();
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    };

    const handleCancel = () => {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    };

    okBtn.onclick = handleConfirm;
    cancelBtn.onclick = handleCancel;
    overlay.onclick = (e) => { if (e.target === overlay) handleCancel(); };

    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
};

/* ---- Sidebar ---- */
const Sidebar = {
  init() {
    const sidebar = document.querySelector('.sidebar');
    const layout = document.querySelector('.app-layout');
    const toggleBtn = document.querySelector('.sidebar-toggle');
    if (!sidebar) return;

    // Mobile Hamburger Button & Overlay
    let mobileBtn = document.getElementById('mobile-menu-btn');
    if (!mobileBtn) {
      mobileBtn = document.createElement('button');
      mobileBtn.id = 'mobile-menu-btn';
      mobileBtn.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12h18M3 6h18M3 18h18"/></svg>`;
      document.body.appendChild(mobileBtn);
    }
      
    let overlay = document.querySelector('.sidebar-mobile-overlay');
    if (!overlay) {
      overlay = document.createElement('div');
      overlay.className = 'sidebar-mobile-overlay';
      document.body.appendChild(overlay);
    }

    mobileBtn.addEventListener('click', () => {
      sidebar.classList.add('mobile-open');
      overlay.classList.add('show');
      document.body.style.overflow = 'hidden'; // prevent bg scroll
    });

    overlay.addEventListener('click', () => {
      sidebar.classList.remove('mobile-open');
      overlay.classList.remove('show');
      document.body.style.overflow = '';
    });
      
    // Close sidebar when clicking a nav item on mobile
    sidebar.querySelectorAll('.sidebar-nav-item').forEach(item => {
      item.addEventListener('click', () => {
        if (window.innerWidth <= 900) {
          sidebar.classList.remove('mobile-open');
          overlay.classList.remove('show');
          document.body.style.overflow = '';
        }
      });
    });

    const collapsed = localStorage.getItem('geo_sidebar') === 'collapsed';
    if (collapsed) {
      sidebar.classList.add('collapsed');
      layout?.classList.add('sidebar-collapsed');
    }

    toggleBtn?.addEventListener('click', () => {
      sidebar.classList.toggle('collapsed');
      layout?.classList.toggle('sidebar-collapsed');
      const isCollapsed = sidebar.classList.contains('collapsed');
      localStorage.setItem('geo_sidebar', isCollapsed ? 'collapsed' : 'expanded');
    });

    // Set active nav item
    const currentPath = window.location.pathname;
    document.querySelectorAll('.sidebar-nav-item').forEach(item => {
      const href = item.getAttribute('href');
      if (href && currentPath.endsWith(href.split('/').pop())) {
        item.classList.add('active');
      }
    });

    // Theme toggle button in sidebar
    sidebar.querySelectorAll('[data-action="toggle-theme"]').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        if (typeof Theme !== 'undefined' && Theme.toggle) {
          Theme.toggle();
        }
      };
    });

    // Logout button in sidebar
    sidebar.querySelectorAll('[data-action="logout"]').forEach(btn => {
      btn.onclick = (e) => {
        e.preventDefault();
        if (typeof Auth !== 'undefined' && Auth.logout) {
          Auth.logout();
        }
      };
    });

    // Sync theme UI immediately
    if (typeof Theme !== 'undefined' && Theme.updateUI) {
      Theme.updateUI();
    }
  }
};

/* ---- Scroll Reveal ---- */
const Reveal = {
  init() {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
        }
      });
    }, { threshold: 0.1 });

    document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  }
};

/* ---- Helpers ---- */
function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
}

function formatDateTime(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('pt-BR', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}

function timeAgo(dateStr) {
  if (!dateStr) return '';
  const now = new Date();
  const d = new Date(dateStr);
  const diff = (now - d) / 1000;
  if (diff < 60) return 'agora';
  if (diff < 3600) return `${Math.floor(diff / 60)}min atrás`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h atrás`;
  return `${Math.floor(diff / 86400)}d atrás`;
}

// ==========================================
// AVATAR SYSTEM (46 Avatares Oficiais GeoEduca)
// ==========================================
const AvatarSystem = {
  LEGACY_MAP: {
    'fa-solid fa-user': 'avatar-usuario.png',
    'fa-solid fa-earth-americas': 'avatar-mundo.png',
    'fa-solid fa-map-location-dot': 'avatar-mapa.png',
    'fa-solid fa-compass': 'avatar-bussola.png',
    'fa-solid fa-mountain-sun': 'avatar-montanhas.png',
    'fa-solid fa-tree': 'avatar-arvore.png',
    'fa-solid fa-water': 'avatar-oceano.png',
    'fa-solid fa-city': 'avatar-cidade.png',
    'fa-solid fa-plane': 'avatar-aviao.png',
    'fa-solid fa-rocket': 'avatar-foguete.png',
    'fa-solid fa-meteor': 'avatar-meteoro.png',
    'fa-solid fa-star': 'avatar-estrela.png',
    'fa-solid fa-sun': 'avatar-sol.png',
    'fa-solid fa-moon': 'avatar-lua.png',
    'fa-solid fa-crown': 'avatar-coroa.png',
    'fa-solid fa-gem': 'avatar-gema.png',
    'fa-solid fa-fire': 'avatar-fogo.png',
    'fa-solid fa-bolt': 'avatar-raio.png',
    'fa-brands fa-space-awesome': 'avatar-espaco.png',
    'fa-solid fa-dragon': 'avatar-dragao.png'
  },

  getBasePath() {
    const script = document.querySelector('script[src*="js/ui.js"]');
    if (script) {
      const src = (script.getAttribute('src') || '').split('?')[0];
      const idx = src.indexOf('js/ui.js');
      if (idx >= 0) return src.slice(0, idx);
    }
    const p = window.location.pathname || '';
    if (/\/(aluno|professor|escola|master)\//.test(p)) return '../';
    return './';
  },

  getLetterFile(nome) {
    const clean = String(nome || 'A')
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
    const match = clean.match(/[a-z]/);
    return `letra-${match ? match[0] : 'a'}.png`;
  },

  resolveUrl(iconeAtual, nome, basePath) {
    const base = typeof basePath === 'string' ? basePath : this.getBasePath();
    const val = String(iconeAtual || '').trim();

    if (!val || val === 'nenhum') {
      return `${base}assets/avatars/${this.getLetterFile(nome)}`;
    }
    if (this.LEGACY_MAP[val]) {
      return `${base}assets/avatars/${this.LEGACY_MAP[val]}`;
    }
    if (/\.(png|webp|jpg|jpeg|svg)$/i.test(val)) {
      const file = val.split('/').pop();
      return `${base}assets/avatars/${file}`;
    }
    return null;
  },

  renderHtml(iconeAtual, nome, opts = {}) {
    const url = this.resolveUrl(iconeAtual, nome, opts.basePath);
    const alt = String(opts.alt || (nome ? `Avatar de ${nome}` : 'Avatar')).replace(/"/g, '&quot;');
    const initials = (typeof Auth !== 'undefined' && Auth.getInitials) ? Auth.getInitials(nome || 'U') : String(nome || 'U').charAt(0).toUpperCase();
    if (url) {
      return `<img src="${url}" alt="${alt}" class="geo-avatar-img" style="width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;" decoding="async" onerror="this.replaceWith(document.createTextNode('${initials.replace(/'/g, '')}'))" />`;
    }
    if (iconeAtual) {
      return `<i class="${iconeAtual}" style="font-size:1.2rem;"></i>`;
    }
    return initials;
  }
};
window.AvatarSystem = AvatarSystem;

function initPage(tipo) {
  Theme.init();
  Sidebar.init();
  Reveal.init();

  const user = Auth.requireAuth(tipo);
  if (!user) return null;

  // Set user info in sidebar
  const nameEl = document.getElementById('sidebar-user-name');
  const roleEl = document.getElementById('sidebar-user-role');
  const avatarEl = document.getElementById('sidebar-user-avatar');
  
  if (nameEl) {
     if(user.tituloAtual) {
         nameEl.innerHTML = `${user.nome} <br><span style="font-size:0.75rem; color:var(--gold); font-weight:800; text-transform:uppercase; letter-spacing:0.05em;">${user.tituloAtual}</span>`;
     } else {
         nameEl.textContent = user.nome;
     }
  }
  
  if (roleEl) {
      if (tipo === 'admin') roleEl.textContent = 'Administrador';
      else if (tipo === 'prof' || tipo === 'professor') roleEl.textContent = 'Professor';
      else roleEl.textContent = `Turmas: ${user.salasNomes ? user.salasNomes.join(', ') : (user.salaNome || '-')}`;
  }

  if (avatarEl) {
     if (tipo === 'aluno' || user.iconeAtual) {
         avatarEl.innerHTML = AvatarSystem.renderHtml(user.iconeAtual, user.nome);
         avatarEl.style.overflow = 'hidden';
         avatarEl.style.padding = '0';
     } else {
         avatarEl.textContent = Auth.getInitials(user.nome);
     }

     // Remove any existing anim-* classes
     avatarEl.className = 'sidebar-user-avatar';
     avatarEl.style.borderRadius = '50%'; // Force circle for cosmetics

     if(user.bordaAtual && user.bordaAtual !== 'transparent') {
         if (user.bordaAtual.startsWith('anim-')) {
             avatarEl.classList.add(user.bordaAtual);
             avatarEl.style.border = '3px solid transparent';
             
             avatarEl.style.boxShadow = '';
         } else {
             avatarEl.style.border = `3px solid ${user.bordaAtual}`;
             avatarEl.style.boxShadow = `0 0 10px ${user.bordaAtual}`;
         }
     } else {
         avatarEl.style.border = '';
         avatarEl.style.boxShadow = '';
     }
  }

  // Update header profile button if exists
  const headerAvatar = document.querySelector('.page-header-right .avatar');
  if (headerAvatar) {
     if (tipo === 'aluno' || user.iconeAtual) {
         headerAvatar.innerHTML = AvatarSystem.renderHtml(user.iconeAtual, user.nome);
         headerAvatar.style.overflow = 'hidden';
         headerAvatar.style.padding = '0';
     } else {
         headerAvatar.textContent = Auth.getInitials(user.nome);
     }

     headerAvatar.className = 'avatar';
     headerAvatar.style.borderRadius = '50%';

     if(user.bordaAtual && user.bordaAtual !== 'transparent') {
         if (user.bordaAtual.startsWith('anim-')) {
             headerAvatar.classList.add(user.bordaAtual);
             headerAvatar.style.border = '3px solid transparent';
             
             headerAvatar.style.boxShadow = '';
         } else {
             headerAvatar.style.border = `3px solid ${user.bordaAtual}`;
             headerAvatar.style.boxShadow = `0 0 10px ${user.bordaAtual}`;
         }
     } else {
         headerAvatar.style.border = '';
         headerAvatar.style.boxShadow = '';
     }
  }

  // Theme toggle is bound once in Sidebar.init() (onclick); binding again here toggled twice per click.

  // Logout
  document.querySelectorAll('[data-action="logout"]').forEach(btn => {
    btn.addEventListener('click', () => Auth.logout());
  });

  return user;
}

// Stat counter animation
function animateCounter(el, target, duration = 800) {
  const start = 0;
  const step = (timestamp) => {
    if (!startTime) startTime = timestamp;
    const progress = Math.min((timestamp - startTime) / duration, 1);
    el.textContent = Math.floor(progress * target);
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target;
  };
  let startTime = null;
  requestAnimationFrame(step);
}

/* ---- Level & XP Helper ---- */
const LevelSystem = {
    getXpForLevel(level) {
        if (level <= 1) return 0;
        let req = 200;
        for (let i = 2; i < level; i++) {
            req = (req * 2) + 100;
        }
        return req;
    },
    
    calculate(xpTotal) {
        let currentLevel = 1;
        let currentLevelBase = 0;
        let xpProximo = 200;
        
        for (let i = 1; i < 20; i++) {
            const req = this.getXpForLevel(i + 1);
            if (xpTotal >= req) {
                currentLevel = i + 1;
                currentLevelBase = req;
                xpProximo = this.getXpForLevel(i + 2);
            } else {
                xpProximo = req;
                break;
            }
        }
        
        let progresso = 100;
        if (currentLevel >= 20) {
            currentLevel = 20;
            xpProximo = 'MAX';
        } else {
            progresso = Math.min(100, Math.max(0, ((xpTotal - currentLevelBase) / (xpProximo - currentLevelBase)) * 100));
        }
        
        return {
            level: currentLevel,
            base: currentLevelBase,
            next: xpProximo,
            progress: progresso,
            xpInLevel: xpTotal - currentLevelBase,
            xpNeeded: xpProximo === 'MAX' ? 0 : xpProximo - xpTotal
        };
    },

    getLocalGamesXP(nomeUsuario) {
        let pts = 0;
        try {
            const hist = JSON.parse(localStorage.getItem('geo_brazil_history')) || [];
            pts += hist.reduce((acc, curr) => acc + (curr.score || 0), 0);
            
            const stats27 = JSON.parse(localStorage.getItem('rota27_stats_' + nomeUsuario));
            if (stats27) pts += (stats27.total || 0);
        } catch (e) {}
        return pts;
    }
};
