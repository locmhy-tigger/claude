/**
 * app.js
 * ======================================================================
 * 學校 AI 入口網站 — 主應用程式邏輯
 * School AI Portal — Main Application Logic
 * ======================================================================
 */

class SchoolAIPortal {
  constructor() {
    // State
    this.activeDept = 'all';
    this.searchQuery = '';
    this.favorites = this.loadFavorites();

    // DOM references
    this.els = {
      sidebar:        document.getElementById('sidebar'),
      sidebarNav:     document.getElementById('sidebarNav'),
      sidebarToggle:  document.getElementById('sidebarToggle'),
      sidebarClose:   document.getElementById('sidebarClose'),
      sidebarOverlay: document.getElementById('sidebarOverlay'),
      toolsGrid:      document.getElementById('toolsGrid'),
      emptyState:     document.getElementById('emptyState'),
      pageTitle:      document.getElementById('pageTitle'),
      searchInput:    document.getElementById('searchInput'),
      searchShortcut: document.getElementById('searchShortcut'),
      themeToggle:    document.getElementById('themeToggle'),
      themeIcon:      document.getElementById('themeIcon'),
      deptBanner:     document.getElementById('deptBanner'),
      deptBannerIcon: document.getElementById('deptBannerIcon'),
      deptBannerTitle:document.getElementById('deptBannerTitle'),
      deptBannerSubtitle: document.getElementById('deptBannerSubtitle'),
      deptBannerCount:document.getElementById('deptBannerCount'),
    };

    this.init();
  }

  // ── Initialization ─────────────────────────────────────────────────
  init() {
    this.renderSidebar();
    this.renderCards();
    this.bindEvents();
    this.loadTheme();
  }

  // ── Sidebar Rendering (Data-Driven) ────────────────────────────────
  renderSidebar() {
    const nav = this.els.sidebarNav;
    let html = '';

    // Section label
    html += '<div class="nav-section-label">導覽 Navigation</div>';

    DEPARTMENTS.forEach(dept => {
      const count = dept.id === 'all'
        ? TOOLS.length
        : TOOLS.filter(t => t.department === dept.id).length;

      html += `
        <div class="nav-item ${dept.id === this.activeDept ? 'active' : ''}"
             data-dept="${dept.id}"
             role="button"
             tabindex="0">
          <span class="material-symbols-outlined">${dept.icon}</span>
          <span class="nav-item-label">${dept.label}</span>
          <span class="nav-item-count">${count}</span>
        </div>`;
    });

    // Divider + Favorites
    html += '<div class="nav-divider"></div>';
    html += '<div class="nav-section-label">個人 Personal</div>';
    html += `
      <div class="nav-item ${this.activeDept === 'favorites' ? 'active' : ''}"
           data-dept="favorites"
           role="button"
           tabindex="0">
        <span class="material-symbols-outlined">favorite</span>
        <span class="nav-item-label">我的收藏</span>
        <span class="nav-item-count">${this.favorites.length}</span>
      </div>`;

    nav.innerHTML = html;
  }

  // ── Card Grid Rendering ────────────────────────────────────────────
  renderCards() {
    const filtered = this.getFilteredTools();
    const grid = this.els.toolsGrid;

    if (filtered.length === 0) {
      grid.innerHTML = '';
      this.els.emptyState.style.display = 'block';
      return;
    }

    this.els.emptyState.style.display = 'none';

    grid.innerHTML = filtered.map(tool => {
      const dept = DEPARTMENTS.find(d => d.id === tool.department);
      const isFav = this.favorites.includes(tool.id);
      const deptLabel = dept ? dept.label : '';

      return `
        <article class="tool-card" data-dept="${tool.department}" data-id="${tool.id}">
          <div class="card-header">
            <div class="card-icon-wrap" data-dept="${tool.department}">
              <span class="material-symbols-outlined">${tool.icon}</span>
            </div>
            <button class="card-fav-btn ${isFav ? 'favorited' : ''}"
                    data-tool-id="${tool.id}"
                    aria-label="${isFav ? '取消收藏' : '加入收藏'}"
                    title="${isFav ? '取消收藏' : '加入收藏'}">
              <span class="material-symbols-outlined">${isFav ? 'favorite' : 'favorite_border'}</span>
            </button>
          </div>
          <div class="card-body">
            <h3 class="card-title">${this.escapeHtml(tool.title)}</h3>
            <p class="card-desc">${this.escapeHtml(tool.description)}</p>
            <span class="card-dept-tag" data-dept="${tool.department}">${deptLabel}</span>
          </div>
          <div class="card-footer">
            <button class="card-launch-btn" data-dept="${tool.department}" data-tool-id="${tool.id}">
              <span class="material-symbols-outlined">launch</span>
              啟動工具
            </button>
          </div>
        </article>`;
    }).join('');
  }

  // ── Filter Logic ───────────────────────────────────────────────────
  getFilteredTools() {
    let tools = [...TOOLS];

    // Department filter
    if (this.activeDept === 'favorites') {
      tools = tools.filter(t => this.favorites.includes(t.id));
    } else if (this.activeDept !== 'all') {
      tools = tools.filter(t => t.department === this.activeDept);
    }

    // Search filter
    if (this.searchQuery) {
      const q = this.searchQuery.toLowerCase();
      tools = tools.filter(t =>
        t.title.toLowerCase().includes(q) ||
        (t.titleEn && t.titleEn.toLowerCase().includes(q)) ||
        t.description.toLowerCase().includes(q) ||
        t.tags.some(tag => tag.toLowerCase().includes(q))
      );
    }

    return tools;
  }

  // ── Update Page Title & Banner ─────────────────────────────────────
  updatePageContext() {
    const banner = this.els.deptBanner;

    if (this.activeDept === 'all') {
      this.els.pageTitle.textContent = '全部工具';
      banner.style.display = 'none';
      return;
    }

    if (this.activeDept === 'favorites') {
      this.els.pageTitle.textContent = '我的收藏';
      banner.style.display = 'flex';
      banner.setAttribute('data-dept', 'favorites');
      this.els.deptBannerIcon.textContent = 'favorite';
      this.els.deptBannerTitle.textContent = '我的收藏';
      this.els.deptBannerSubtitle.textContent = 'My Favorites';
      this.els.deptBannerCount.textContent = `${this.favorites.length} 個工具`;
      return;
    }

    const dept = DEPARTMENTS.find(d => d.id === this.activeDept);
    if (!dept) return;

    this.els.pageTitle.textContent = dept.label;
    banner.style.display = 'flex';
    banner.setAttribute('data-dept', dept.id);
    this.els.deptBannerIcon.textContent = dept.icon;
    this.els.deptBannerTitle.textContent = dept.label;
    this.els.deptBannerSubtitle.textContent = dept.labelEn;

    const count = TOOLS.filter(t => t.department === dept.id).length;
    this.els.deptBannerCount.textContent = `${count} 個工具`;
  }

  // ── Event Binding ──────────────────────────────────────────────────
  bindEvents() {
    // Sidebar navigation clicks
    this.els.sidebarNav.addEventListener('click', (e) => {
      const item = e.target.closest('.nav-item');
      if (!item) return;
      this.setActiveDept(item.dataset.dept);
      this.closeSidebarMobile();
    });

    // Keyboard navigation for sidebar items
    this.els.sidebarNav.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const item = e.target.closest('.nav-item');
        if (!item) return;
        e.preventDefault();
        this.setActiveDept(item.dataset.dept);
        this.closeSidebarMobile();
      }
    });

    // Mobile sidebar toggle
    this.els.sidebarToggle.addEventListener('click', () => this.openSidebarMobile());
    this.els.sidebarClose.addEventListener('click', () => this.closeSidebarMobile());
    this.els.sidebarOverlay.addEventListener('click', () => this.closeSidebarMobile());

    // Search input
    this.els.searchInput.addEventListener('input', (e) => {
      this.searchQuery = e.target.value;
      this.renderCards();
    });

    // Keyboard shortcut "/" to focus search
    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== this.els.searchInput) {
        e.preventDefault();
        this.els.searchInput.focus();
      }
      // Escape to close search / sidebar
      if (e.key === 'Escape') {
        if (document.activeElement === this.els.searchInput) {
          this.els.searchInput.blur();
          this.els.searchInput.value = '';
          this.searchQuery = '';
          this.renderCards();
        }
        this.closeSidebarMobile();
      }
    });

    // Theme toggle
    this.els.themeToggle.addEventListener('click', () => this.toggleTheme());

    // Card interactions (delegated)
    this.els.toolsGrid.addEventListener('click', (e) => {
      // Favorite button
      const favBtn = e.target.closest('.card-fav-btn');
      if (favBtn) {
        e.stopPropagation();
        this.toggleFavorite(favBtn.dataset.toolId);
        return;
      }

      // Launch button
      const launchBtn = e.target.closest('.card-launch-btn');
      if (launchBtn) {
        this.launchTool(launchBtn.dataset.toolId);
        return;
      }
    });
  }

  // ── Department Switching ───────────────────────────────────────────
  setActiveDept(deptId) {
    this.activeDept = deptId;

    // Update sidebar active state
    this.els.sidebarNav.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.dept === deptId);
    });

    // Clear search when switching departments
    this.els.searchInput.value = '';
    this.searchQuery = '';

    this.updatePageContext();
    this.renderCards();
  }

  // ── Favorites ──────────────────────────────────────────────────────
  toggleFavorite(toolId) {
    const idx = this.favorites.indexOf(toolId);
    if (idx > -1) {
      this.favorites.splice(idx, 1);
    } else {
      this.favorites.push(toolId);
    }
    this.saveFavorites();
    this.renderCards();
    this.renderSidebar();            // update counts
    this.updatePageContext();

    // Re-apply active state in sidebar
    this.els.sidebarNav.querySelectorAll('.nav-item').forEach(item => {
      item.classList.toggle('active', item.dataset.dept === this.activeDept);
    });
  }

  saveFavorites() {
    localStorage.setItem('portal_favorites', JSON.stringify(this.favorites));
  }

  loadFavorites() {
    try {
      return JSON.parse(localStorage.getItem('portal_favorites')) || [];
    } catch {
      return [];
    }
  }

  // ── Launch Tool ────────────────────────────────────────────────────
  launchTool(toolId) {
    const tool = TOOLS.find(t => t.id === toolId);
    if (!tool) return;
    // Placeholder: in production, this would navigate to the tool's page
    alert(`正在啟動：${tool.title}\n\n（此為示範版本，實際部署時將導向該工具的應用頁面。）`);
  }

  // ── Mobile Sidebar ─────────────────────────────────────────────────
  openSidebarMobile() {
    this.els.sidebar.classList.add('open');
    this.els.sidebarOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  closeSidebarMobile() {
    this.els.sidebar.classList.remove('open');
    this.els.sidebarOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  // ── Dark / Light Theme ─────────────────────────────────────────────
  toggleTheme() {
    const html = document.documentElement;
    const current = html.getAttribute('data-theme');
    const next = current === 'dark' ? 'light' : 'dark';
    html.setAttribute('data-theme', next);
    this.els.themeIcon.textContent = next === 'dark' ? 'light_mode' : 'dark_mode';
    localStorage.setItem('portal_theme', next);
  }

  loadTheme() {
    const saved = localStorage.getItem('portal_theme');
    if (saved === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      this.els.themeIcon.textContent = 'light_mode';
    }
  }

  // ── Utility ────────────────────────────────────────────────────────
  escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }
}

// ── Bootstrap ──────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  window.portal = new SchoolAIPortal();
});
