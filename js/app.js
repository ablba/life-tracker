// ═══════════════════════════════════════════
// APP — SPA Router & Screen Management
// ═══════════════════════════════════════════

const App = {
  _currentScreen: 'dashboard',
  _screens: {
    dashboard: Dashboard,
    coding: Coding,
    fitness: Fitness,
    reading: Reading,
    profile: Profile,
    analytics: Analytics,
    reminders: Reminders
  },

  init() {
    // Parse hash route
    const hash = window.location.hash.slice(1) || 'dashboard';
    this._currentScreen = this._screens[hash] ? hash : 'dashboard';

    // Render the app shell
    this._renderShell();
    this._renderContent();
    this._updateNav();

    // Init current screen
    const screen = this._screens[this._currentScreen];
    if (screen.init) screen.init();
    Reminders.startScheduler();

    // Listen for hash changes
    window.addEventListener('hashchange', () => {
      const newHash = window.location.hash.slice(1) || 'dashboard';
      if (newHash !== this._currentScreen && this._screens[newHash]) {
        this.navigate(newHash, false);
      }
    });

    // Check for due reviews on load
    this._checkDueReviews();
  },

  navigate(screenName, pushHash = true) {
    if (!this._screens[screenName]) return;

    // Destroy previous screen
    const prev = this._screens[this._currentScreen];
    if (prev.destroy) prev.destroy();

    this._currentScreen = screenName;

    if (pushHash) {
      window.location.hash = screenName;
    }

    this._renderContent();
    this._updateNav();

    // Init new screen
    const next = this._screens[screenName];
    if (next.init) next.init();

    // Scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  },

  refresh() {
    this._renderContent();

    // Re-init screen if needed
    const screen = this._screens[this._currentScreen];
    if (screen.init) screen.init();
  },

  _renderShell() {
    const app = document.getElementById('app');
    app.innerHTML = `
      <header class="app-header">
        <div class="app-logo">
          <span class="logo-icon">⚡</span>
          <span class="logo-text"><span>Life</span>Tracker</span>
        </div>
        <nav class="app-nav" id="app-nav">
          <button class="nav-btn" data-screen="dashboard" onclick="App.navigate('dashboard')">
            <span class="nav-icon">🏠</span>
            <span class="nav-label">Главная</span>
          </button>
          <button class="nav-btn" data-screen="coding" onclick="App.navigate('coding')">
            <span class="nav-icon">💻</span>
            <span class="nav-label">Код</span>
          </button>
          <button class="nav-btn" data-screen="fitness" onclick="App.navigate('fitness')">
            <span class="nav-icon">💪</span>
            <span class="nav-label">Спорт</span>
          </button>
          <button class="nav-btn" data-screen="reading" onclick="App.navigate('reading')">
            <span class="nav-icon">📚</span>
            <span class="nav-label">Книги</span>
          </button>
          <button class="nav-btn" data-screen="analytics" onclick="App.navigate('analytics')">
            <span class="nav-icon">📊</span>
            <span class="nav-label">Аналитика</span>
          </button>
          <button class="nav-btn" data-screen="profile" onclick="App.navigate('profile')">
            <span class="nav-icon">👤</span>
            <span class="nav-label">Профиль</span>
          </button>
          <button class="nav-btn" data-screen="reminders" onclick="App.navigate('reminders')">
            <span class="nav-icon">🔔</span>
            <span class="nav-label">Напом.</span>
          </button>
        </nav>
      </header>
      <main class="app-content" id="app-content"></main>
    `;
  },

  _renderContent() {
    const content = document.getElementById('app-content');
    const screen = this._screens[this._currentScreen];
    if (screen && content) {
      content.innerHTML = screen.render();
    }
  },

  _updateNav() {
    const buttons = document.querySelectorAll('#app-nav .nav-btn');
    buttons.forEach(btn => {
      const screen = btn.dataset.screen;
      btn.classList.toggle('active', screen === this._currentScreen);
    });
  },

  _checkDueReviews() {
    const due = Store.getDueTopics();
    if (due.length > 0) {
      setTimeout(() => {
        Utils.showToast(`🧠 ${due.length} тем к повторению сегодня!`, 'info', 5000);
      }, 1500);
    }
  }
};

// ── Boot ──
document.addEventListener('DOMContentLoaded', () => {
  App.init();
});
