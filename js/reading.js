// ═══════════════════════════════════════════
// READING TRACKER — Screen Module
// ═══════════════════════════════════════════

const Reading = {
  render() {
    const books = Store.getBooks();
    const levelInfo = XP.getLevelInfo('reading');
    const todayPages = Store.getTodayReadPages();

    const activeBooks = books.filter(b => b.status === 'reading');
    const completedBooks = books.filter(b => b.status === 'completed');
    const pausedBooks = books.filter(b => b.status === 'paused');

    return `
      <div class="reading-screen screen">
        <!-- Header -->
        <div class="screen-header">
          <h1>📚 Чтение книг</h1>
          <div class="flex items-center gap-sm">
            <div class="level-badge level-badge-sm" style="background:var(--color-reading)">${levelInfo.level}</div>
            <span class="badge badge-reading">Level ${levelInfo.level}</span>
          </div>
        </div>

        <!-- Skill XP Bar -->
        <div class="card card-reading">
          <div class="progress-label">
            <span class="level text-reading">Level ${levelInfo.level}</span>
            <span class="xp">${levelInfo.currentXP} / ${levelInfo.neededXP} XP</span>
          </div>
          <div class="progress-bar progress-bar-lg">
            <div class="progress-bar-fill fill-reading" style="width:${levelInfo.percent}%"></div>
          </div>
        </div>

        <!-- Today Stats -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">📖 Сегодня прочитано</div>
            <span class="badge badge-reading">${todayPages} страниц</span>
          </div>
        </div>

        <!-- Add Book Button -->
        <button class="btn btn-reading btn-lg w-full" onclick="Reading.showAddModal()">
          📕 Добавить книгу
        </button>

        <!-- Active Books -->
        ${activeBooks.length > 0 ? `
          <div>
            <div class="section-header">
              <div class="section-title">📖 Читаю (${activeBooks.length})</div>
            </div>
            <div class="book-list">
              ${activeBooks.map(b => this._renderBook(b)).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Paused Books -->
        ${pausedBooks.length > 0 ? `
          <div>
            <div class="section-header">
              <div class="section-title">⏸️ На паузе (${pausedBooks.length})</div>
            </div>
            <div class="book-list">
              ${pausedBooks.map(b => this._renderBook(b)).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Completed Books -->
        ${completedBooks.length > 0 ? `
          <div>
            <div class="section-header">
              <div class="section-title">✅ Завершены (${completedBooks.length})</div>
            </div>
            <div class="book-list">
              ${completedBooks.map(b => this._renderBook(b)).join('')}
            </div>
          </div>
        ` : ''}

        <!-- Empty State -->
        ${books.length === 0 ? `
          <div class="card">
            <div class="empty-state">
              <div class="empty-icon">📚</div>
              <div class="empty-title">Нет книг</div>
              <div class="empty-desc">Добавьте книгу, которую читаете, и отслеживайте прогресс</div>
            </div>
          </div>
        ` : ''}
      </div>

      <!-- Add Book Modal -->
      <div id="add-book-modal" class="modal-overlay" style="display:none">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">📕 Новая книга</div>
            <button class="modal-close" onclick="Reading.hideAddModal()">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Название</label>
              <input type="text" id="book-title" placeholder="Название книги" class="form-input">
            </div>
            <div class="form-group">
              <label class="form-label">Автор</label>
              <input type="text" id="book-author" placeholder="Автор" class="form-input">
            </div>
            <div class="form-group">
              <label class="form-label">Всего страниц</label>
              <input type="number" id="book-pages" min="1" max="5000" value="300" class="form-input">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Reading.hideAddModal()">Отмена</button>
            <button class="btn btn-reading" onclick="Reading.addBook()">Добавить</button>
          </div>
        </div>
      </div>

      <!-- Log Pages Modal -->
      <div id="log-pages-modal" class="modal-overlay" style="display:none">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">📖 Записать страницы</div>
            <button class="modal-close" onclick="Reading.hideLogModal()">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Прочитано страниц</label>
              <input type="number" id="log-pages-input" min="1" max="500" value="20" class="form-input">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Reading.hideLogModal()">Отмена</button>
            <button class="btn btn-reading" onclick="Reading.submitPages()">Записать</button>
          </div>
        </div>
      </div>
    `;
  },

  _renderBook(book) {
    const percent = book.totalPages > 0 ? Math.round((book.readPages / book.totalPages) * 100) : 0;
    const statusLabels = {
      reading: '<span class="status status-reading">Читаю</span>',
      completed: '<span class="status status-completed">Завершена</span>',
      paused: '<span class="status status-paused">На паузе</span>'
    };

    const bookEmojis = ['📕', '📗', '📘', '📙', '📓'];
    const emoji = bookEmojis[book.title.length % bookEmojis.length];

    return `
      <div class="book-card">
        <div class="book-header">
          <div class="book-cover">${emoji}</div>
          <div class="book-info">
            <div class="book-title">${book.title}</div>
            <div class="book-author">${book.author}</div>
            ${statusLabels[book.status]}
          </div>
        </div>

        <div class="book-progress">
          <div class="book-pages">
            <span class="pages-read">${book.readPages} стр.</span>
            <span class="pages-total">из ${book.totalPages}</span>
          </div>
          <div class="progress-bar">
            <div class="progress-bar-fill fill-reading" style="width:${percent}%"></div>
          </div>
          <div class="book-percentage">${percent}%</div>
        </div>

        <div class="book-actions">
          ${book.status === 'reading' ? `
            <button class="btn btn-sm btn-reading" onclick="Reading.showLogModal('${book.id}')">📖 + Страницы</button>
            <button class="btn btn-sm btn-secondary" onclick="Reading.updateStatus('${book.id}', 'paused')">⏸️ Пауза</button>
          ` : ''}
          ${book.status === 'paused' ? `
            <button class="btn btn-sm btn-reading" onclick="Reading.updateStatus('${book.id}', 'reading')">▶ Продолжить</button>
          ` : ''}
          ${book.status === 'completed' ? `
            <button class="btn btn-sm btn-secondary" style="opacity:0.5">✅ Готово</button>
          ` : ''}
          <button class="btn btn-sm btn-ghost" onclick="Reading.deleteBook('${book.id}')">🗑</button>
        </div>
      </div>
    `;
  },

  // ── Modals ──
  _currentBookId: null,

  showAddModal() {
    document.getElementById('add-book-modal').style.display = 'flex';
    setTimeout(() => document.getElementById('book-title')?.focus(), 100);
  },

  hideAddModal() {
    document.getElementById('add-book-modal').style.display = 'none';
  },

  showLogModal(bookId) {
    this._currentBookId = bookId;
    document.getElementById('log-pages-modal').style.display = 'flex';
    setTimeout(() => document.getElementById('log-pages-input')?.focus(), 100);
  },

  hideLogModal() {
    document.getElementById('log-pages-modal').style.display = 'none';
    this._currentBookId = null;
  },

  // ── Actions ──
  addBook() {
    const title = document.getElementById('book-title').value.trim();
    const author = document.getElementById('book-author').value.trim();
    const pages = document.getElementById('book-pages').value;

    if (!title) {
      Utils.showToast('Введите название книги', 'warning');
      return;
    }

    Store.addBook(title, author || 'Неизвестный автор', pages);
    Utils.showToast(`"${title}" добавлена!`, 'success');
    this.hideAddModal();
    App.refresh();
  },

  submitPages() {
    if (!this._currentBookId) return;

    const pages = parseInt(document.getElementById('log-pages-input').value) || 0;
    if (pages <= 0) return;

    const book = Store.logPages(this._currentBookId, pages);
    if (!book) return;

    // Award XP for every 10 pages
    const xpRewards = Math.floor(pages / 10);
    for (let i = 0; i < xpRewards; i++) {
      XP.rewardReading10Pages();
    }

    if (book.status === 'completed') {
      XP.rewardBookComplete();
      XP.checkBookAchievements();
      Utils.showToast(`🎉 "${book.title}" завершена!`, 'achievement');
    } else {
      Utils.showToast(`+${pages} страниц записано`, 'success');
    }

    // Update streak
    Store.updateStreak();

    this.hideLogModal();
    App.refresh();
  },

  updateStatus(bookId, status) {
    Store.updateBookStatus(bookId, status);
    if (status === 'completed') {
      XP.rewardBookComplete();
      XP.checkBookAchievements();
    }
    App.refresh();
  },

  deleteBook(bookId) {
    if (confirm('Удалить книгу?')) {
      Store.deleteBook(bookId);
      App.refresh();
    }
  },

  init() {},
  destroy() {}
};
