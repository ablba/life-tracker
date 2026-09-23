// ═══════════════════════════════════════════
// CODING TRACKER — Screen Module
// ═══════════════════════════════════════════

const Coding = {
  _timerInterval: null,
  _timerSeconds: 0,

  render() {
    const today = Utils.today();
    const entry = Store.getCodingEntry(today);
    const levelInfo = XP.getLevelInfo('coding');
    const topics = Store.getTopics();
    const dueTopics = Store.getDueTopics();
    const timerState = Store.getTimerState();

    // Calculate timer display
    let displaySeconds = timerState.elapsed || 0;
    if (timerState.running && timerState.startTime) {
      displaySeconds += Math.floor((Date.now() - timerState.startTime) / 1000);
    }

    const timeColorClass = Utils.getTimeColorClass(entry.minutes);
    const hours = (entry.minutes / 60).toFixed(1);

    // Last 14 days blocks
    const last14 = Utils.getLastNDays(14);
    const codingEntries = Store.getCodingEntries();

    return `
      <div class="coding-screen screen">
        <!-- Header -->
        <div class="screen-header">
          <h1>💻 Программирование</h1>
          <div class="flex items-center gap-sm">
            <div class="level-badge level-badge-sm" style="background:var(--color-coding)">${levelInfo.level}</div>
            <span class="badge badge-coding">Level ${levelInfo.level}</span>
          </div>
        </div>

        <!-- Skill XP Bar -->
        <div class="card card-coding">
          <div class="progress-label">
            <span class="level text-coding">Level ${levelInfo.level}</span>
            <span class="xp">${levelInfo.currentXP} / ${levelInfo.neededXP} XP</span>
          </div>
          <div class="progress-bar progress-bar-lg">
            <div class="progress-bar-fill fill-coding" style="width:${levelInfo.percent}%"></div>
          </div>
        </div>

        <!-- Timer -->
        <div class="card card-coding">
          <div class="card-header">
            <div class="card-title">⏱️ Таймер</div>
            <span class="timer-status ${timerState.running ? 'running' : ''}">${timerState.running ? '● Идёт запись' : '○ Остановлен'}</span>
          </div>
          <div class="timer-display" id="timer-display">${Utils.formatTimer(displaySeconds)}</div>
          <div class="timer-controls">
            ${timerState.running ? `
              <button class="btn btn-danger btn-lg" onclick="Coding.stopTimer()">⏹ Стоп</button>
            ` : `
              <button class="btn btn-coding btn-lg" onclick="Coding.startTimer()">▶ Старт</button>
            `}
            <button class="btn btn-secondary btn-lg" onclick="Coding.showManualInput()">✏️ Вручную</button>
          </div>
        </div>

        <!-- Today's Log -->
        <div class="card">
          <div class="coding-log-header">
            <div class="card-title">📋 Сегодня</div>
            <span class="time-indicator ${timeColorClass}">${hours}ч</span>
          </div>
          <div style="margin-top:var(--space-md)">
            <div class="form-label">Заметки: что изучил сегодня</div>
            <textarea class="notes-area" id="coding-notes" placeholder="Что изучил сегодня..."
              onchange="Coding.saveNotes(this.value)">${entry.notes || ''}</textarea>
          </div>
        </div>

        <!-- Last 14 days -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">📅 Последние 14 дней</div>
          </div>
          <div class="coding-days">
            ${last14.map(date => {
              const e = codingEntries[date];
              const mins = e ? e.minutes : 0;
              const color = Utils.getTimeColor(mins);
              return `
                <div class="coding-day day-${color}" title="${Utils.formatDate(date)}: ${Utils.formatMinutes(mins)}">
                  ${new Date(date + 'T00:00:00').getDate()}
                </div>
              `;
            }).join('')}
          </div>
          <div style="margin-top:var(--space-sm);display:flex;gap:var(--space-md);font-size:var(--font-xs);color:var(--text-secondary)">
            <span>🟥 2-3ч</span> <span>🟨 4-6ч</span> <span>🟩 8+ч</span>
          </div>
        </div>

        <!-- Spaced Repetition -->
        <div class="card card-coding">
          <div class="card-header">
            <div class="card-title">🧠 Интервальное повторение</div>
            <span class="badge badge-review">${dueTopics.length} к повторению</span>
          </div>

          <!-- Add Topic -->
          <div class="add-topic-form" style="margin-bottom:var(--space-md)">
            <input type="text" id="new-topic-input" placeholder="Новая тема для изучения..." class="form-input" 
              onkeydown="if(event.key==='Enter')Coding.addTopic()">
            <button class="btn btn-coding" onclick="Coding.addTopic()">+ Добавить</button>
          </div>

          <!-- Topics List -->
          <div class="topic-list">
            ${topics.length === 0 ? `
              <div class="empty-state" style="padding:var(--space-lg)">
                <div class="empty-icon">🧠</div>
                <div class="empty-title">Нет тем</div>
                <div class="empty-desc">Добавьте тему, которую изучили, для интервального повторения</div>
              </div>
            ` : topics.map(t => this._renderTopic(t)).join('')}
          </div>
        </div>
      </div>

      <!-- Manual Input Modal -->
      <div id="manual-input-modal" class="modal-overlay" style="display:none">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">✏️ Добавить время вручную</div>
            <button class="modal-close" onclick="Coding.hideManualInput()">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Часы работы</label>
              <input type="number" id="manual-hours" min="0" max="24" step="0.5" value="0" class="form-input">
            </div>
            <div class="form-group">
              <label class="form-label">Минуты</label>
              <input type="number" id="manual-minutes" min="0" max="59" step="5" value="0" class="form-input">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Coding.hideManualInput()">Отмена</button>
            <button class="btn btn-coding" onclick="Coding.submitManualTime()">Добавить</button>
          </div>
        </div>
      </div>
    `;
  },

  _renderTopic(topic) {
    const statusBadge = {
      new: '<span class="badge badge-new">🆕 Новое</span>',
      reviewing: '<span class="badge badge-review">🔄 Повторение</span>',
      learned: '<span class="badge badge-learned">✅ Изучено</span>'
    };

    const isDue = topic.nextReview && topic.nextReview <= Utils.today();
    const intervals = topic.intervals || [1, 3, 7, 14, 30];

    return `
      <div class="topic-item ${isDue ? 'due-today' : ''}">
        <div class="topic-info">
          <div class="topic-title">${topic.title}</div>
          <div class="topic-meta">
            ${statusBadge[topic.status]}
            ${topic.nextReview ? `
              <span>Повторение: ${Utils.isToday(topic.nextReview) ? '⚠️ Сегодня' : Utils.formatDate(topic.nextReview)}</span>
            ` : '<span>Завершено</span>'}
          </div>
          <div class="topic-interval-bar">
            ${intervals.map((_, i) => `
              <div class="interval-dot ${i < topic.reviewCount ? 'completed' : ''} ${i === topic.reviewCount && topic.status !== 'learned' ? 'current' : ''}"></div>
            `).join('')}
          </div>
        </div>
        <div class="topic-actions">
          ${topic.status !== 'learned' && isDue ? `
            <button class="btn btn-sm btn-coding" onclick="Coding.reviewTopic('${topic.id}')">Повторил ✓</button>
          ` : ''}
          <button class="btn btn-sm btn-ghost" onclick="Coding.deleteTopic('${topic.id}')">🗑</button>
        </div>
      </div>
    `;
  },

  // ── Timer Logic ──
  startTimer() {
    const state = {
      running: true,
      startTime: Date.now(),
      elapsed: Store.getTimerState().elapsed || 0
    };
    Store.saveTimerState(state);
    this._startInterval();
    App.refresh();
  },

  stopTimer() {
    const state = Store.getTimerState();
    if (state.running && state.startTime) {
      const elapsed = state.elapsed + Math.floor((Date.now() - state.startTime) / 1000);
      const minutes = Math.floor(elapsed / 60);

      if (minutes > 0) {
        this._addMinutes(minutes);
      }

      Store.saveTimerState({ running: false, startTime: null, elapsed: 0 });
    }
    this._stopInterval();
    App.refresh();
  },

  _startInterval() {
    this._stopInterval();
    this._timerInterval = setInterval(() => {
      const state = Store.getTimerState();
      if (state.running && state.startTime) {
        const total = state.elapsed + Math.floor((Date.now() - state.startTime) / 1000);
        const display = document.getElementById('timer-display');
        if (display) display.textContent = Utils.formatTimer(total);
      }
    }, 1000);
  },

  _stopInterval() {
    if (this._timerInterval) {
      clearInterval(this._timerInterval);
      this._timerInterval = null;
    }
  },

  _addMinutes(minutes) {
    const today = Utils.today();
    const entry = Store.getCodingEntry(today);
    const prevMinutes = entry.minutes;
    entry.minutes += minutes;
    Store.saveCodingEntry(today, entry);

    // Award XP for full hours
    const prevHours = Math.floor(prevMinutes / 60);
    const newHours = Math.floor(entry.minutes / 60);
    const hoursDiff = newHours - prevHours;

    for (let i = 0; i < hoursDiff; i++) {
      XP.rewardCodingHour();
    }

    // Bonus for 8+ hours
    if (prevMinutes < 480 && entry.minutes >= 480) {
      XP.rewardCodingBonus();
    }
  },

  // ── Manual Input ──
  showManualInput() {
    document.getElementById('manual-input-modal').style.display = 'flex';
  },

  hideManualInput() {
    document.getElementById('manual-input-modal').style.display = 'none';
  },

  submitManualTime() {
    const hours = parseFloat(document.getElementById('manual-hours').value) || 0;
    const mins = parseInt(document.getElementById('manual-minutes').value) || 0;
    const totalMinutes = Math.floor(hours * 60 + mins);

    if (totalMinutes > 0) {
      this._addMinutes(totalMinutes);
      Utils.showToast(`Добавлено ${Utils.formatMinutes(totalMinutes)}`, 'success');
    }

    this.hideManualInput();
    App.refresh();
  },

  // ── Notes ──
  saveNotes: Utils.debounce(function(text) {
    Store.saveCodingEntry(Utils.today(), { notes: text });
  }, 500),

  // ── Topics ──
  addTopic() {
    const input = document.getElementById('new-topic-input');
    const title = input.value.trim();
    if (!title) return;

    Store.addTopic(title);
    input.value = '';
    Utils.showToast(`Тема "${title}" добавлена`, 'success');
    App.refresh();
  },

  reviewTopic(topicId) {
    const topic = Store.reviewTopic(topicId);
    if (topic) {
      if (topic.status === 'learned') {
        XP.rewardTopicLearned();
        XP.checkTopicAchievements();
      } else {
        XP.rewardTopicReview();
      }
      App.refresh();
    }
  },

  deleteTopic(topicId) {
    Store.deleteTopic(topicId);
    App.refresh();
  },

  init() {
    const state = Store.getTimerState();
    if (state.running) {
      this._startInterval();
    }
  },

  destroy() {
    this._stopInterval();
  }
};
