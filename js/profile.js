// ═══════════════════════════════════════════
// PROFILE — Screen Module
// ═══════════════════════════════════════════

const Profile = {
  render() {
    const profile = Store.getProfile();
    const totalInfo = Store.getTotalLevel();
    const streak = Store.getStreak();
    const achievements = XP.getAchievementsList();
    const history = Store.getProfileHistory();
    const goals = Store.getGoals();

    const codingInfo = XP.getLevelInfo('coding');
    const fitnessInfo = XP.getLevelInfo('fitness');
    const readingInfo = XP.getLevelInfo('reading');

    return `
      <div class="profile-screen screen">
        <!-- Profile Hero -->
        <div class="card card-glass">
          <div class="profile-hero">
            <div class="profile-avatar">${profile.name.charAt(0).toUpperCase()}</div>
            <div class="profile-name">${profile.name}</div>
            <div class="profile-level-text">
              Level ${totalInfo.level} • ${Utils.formatNumber(Store.getTotalXP())} XP • 
              ${Utils.moodEmoji[profile.mood]} ${Utils.moodNames[profile.mood]}
            </div>
            <div class="profile-xp-section">
              <div class="progress-label">
                <span class="level">Level ${totalInfo.level}</span>
                <span class="xp">${totalInfo.currentXP} / ${totalInfo.neededXP} XP</span>
              </div>
              <div class="progress-bar progress-bar-xl">
                <div class="progress-bar-fill fill-xp" style="width:${Math.round((totalInfo.currentXP / totalInfo.neededXP) * 100)}%"></div>
              </div>
            </div>
          </div>
        </div>

        <!-- Body Stats -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">📊 Показатели</div>
            <button class="btn btn-sm btn-secondary" onclick="Profile.showEditModal()">✏️ Редактировать</button>
          </div>
          <div class="profile-body-stats">
            <div class="body-stat">
              <div class="bs-value">${profile.height || '—'}</div>
              <div class="bs-unit">см</div>
              <div class="bs-label">Рост</div>
            </div>
            <div class="body-stat">
              <div class="bs-value">${profile.weight || '—'}</div>
              <div class="bs-unit">кг</div>
              <div class="bs-label">Вес</div>
            </div>
            <div class="body-stat">
              <div class="bs-value">${profile.age || '—'}</div>
              <div class="bs-unit">лет</div>
              <div class="bs-label">Возраст</div>
            </div>
            <div class="body-stat">
              <div class="bs-value">${Utils.moodEmoji[profile.mood] || '😐'}</div>
              <div class="bs-label">Настроение</div>
            </div>
          </div>
        </div>

        <!-- Streak Info -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">🔥 Стрик</div>
          </div>
          <div class="grid-3">
            <div class="stat-card" style="text-align:center">
              <div class="stat-value text-streak">${streak.current}</div>
              <div class="stat-label">Текущий</div>
            </div>
            <div class="stat-card" style="text-align:center">
              <div class="stat-value">${streak.longest}</div>
              <div class="stat-label">Рекорд</div>
            </div>
            <div class="stat-card" style="text-align:center">
              <div class="stat-value">${streak.lastActiveDate ? Utils.formatDate(streak.lastActiveDate) : '—'}</div>
              <div class="stat-label">Последняя активность</div>
            </div>
          </div>
        </div>

        <!-- Skills Overview -->
        <div>
          <div class="section-header">
            <div class="section-title">📈 Навыки</div>
          </div>
          <div class="skills-overview">
            ${this._renderSkillCard('💻', 'Программирование', 'coding', codingInfo)}
            ${this._renderSkillCard('💪', 'Фитнес', 'fitness', fitnessInfo)}
            ${this._renderSkillCard('📚', 'Чтение', 'reading', readingInfo)}
          </div>
        </div>

        <!-- Achievements -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">🏆 Достижения</div>
            <span class="badge badge-xp">${achievements.filter(a => a.unlocked).length}/${achievements.length}</span>
          </div>
          <div class="grid-3">
            ${achievements.map(a => `
              <div class="achievement ${a.unlocked ? 'unlocked' : 'locked'}">
                <div class="ach-icon">${a.icon}</div>
                <div class="ach-info">
                  <div class="ach-name">${a.name}</div>
                  <div class="ach-desc">${a.desc}</div>
                </div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Goals Settings -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">🎯 Настройка целей</div>
            <button class="btn btn-sm btn-secondary" onclick="Profile.showGoalsModal()">✏️</button>
          </div>
          <div class="grid-2">
            <div>
              <h4 style="font-size:var(--font-sm);margin-bottom:var(--space-sm)">📅 Дневные</h4>
              <div style="font-size:var(--font-sm);color:var(--text-secondary)">
                <div>💻 Код: ${Utils.formatMinutes(goals.daily.codingMinutes)}</div>
                <div>💪 Тренировка: ${goals.daily.fitnessComplete ? 'Да' : 'Нет'}</div>
                <div>📚 Чтение: ${goals.daily.readingPages} стр.</div>
              </div>
            </div>
            <div>
              <h4 style="font-size:var(--font-sm);margin-bottom:var(--space-sm)">📅 Недельные</h4>
              <div style="font-size:var(--font-sm);color:var(--text-secondary)">
                <div>💻 Код: ${goals.weekly.codingHours}ч</div>
                <div>💪 Тренировки: ${goals.weekly.workouts}</div>
                <div>📚 Страницы: ${goals.weekly.pagesRead}</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Profile History -->
        ${history.length > 0 ? `
        <div class="card">
          <div class="card-header">
            <div class="card-title">📜 История изменений</div>
          </div>
          <div class="history-timeline">
            ${history.slice(-20).reverse().map(h => {
              const fieldNames = { name: 'Имя', height: 'Рост', weight: 'Вес', age: 'Возраст', mood: 'Настроение' };
              return `
                <div class="history-item">
                  <span class="hi-date">${Utils.formatDate(h.date)} ${h.time || ''}</span>
                  <span class="hi-change">
                    ${fieldNames[h.field] || h.field}: ${h.oldValue || '—'} → ${h.newValue}
                  </span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
        ` : ''}

        <!-- Data Management -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">⚙️ Данные</div>
          </div>
          <div class="flex gap-sm" style="flex-wrap:wrap">
            <button class="btn btn-sm btn-secondary" onclick="Profile.exportData()">📤 Экспорт</button>
            <button class="btn btn-sm btn-secondary" onclick="Profile.importData()">📥 Импорт</button>
            <button class="btn btn-sm btn-danger" onclick="Profile.resetData()">🗑 Сбросить все данные</button>
          </div>
        </div>
      </div>

      <!-- Edit Profile Modal -->
      <div id="edit-profile-modal" class="modal-overlay" style="display:none">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">✏️ Редактировать профиль</div>
            <button class="modal-close" onclick="Profile.hideEditModal()">✕</button>
          </div>
          <div class="modal-body">
            <div class="form-group">
              <label class="form-label">Имя</label>
              <input type="text" id="edit-name" value="${profile.name}" class="form-input">
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label">Рост (см)</label>
                <input type="number" id="edit-height" value="${profile.height || ''}" placeholder="180" class="form-input">
              </div>
              <div class="form-group">
                <label class="form-label">Вес (кг)</label>
                <input type="number" id="edit-weight" value="${profile.weight || ''}" placeholder="75" class="form-input">
              </div>
            </div>
            <div class="form-group">
              <label class="form-label">Возраст</label>
              <input type="number" id="edit-age" value="${profile.age || ''}" placeholder="18" class="form-input">
            </div>
            <div class="form-group">
              <label class="form-label">Настроение</label>
              <select id="edit-mood" class="form-input">
                ${Object.entries(Utils.moodNames).map(([key, name]) => `
                  <option value="${key}" ${profile.mood === key ? 'selected' : ''}>${Utils.moodEmoji[key]} ${name}</option>
                `).join('')}
              </select>
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Profile.hideEditModal()">Отмена</button>
            <button class="btn btn-primary" onclick="Profile.saveEdit()">Сохранить</button>
          </div>
        </div>
      </div>

      <!-- Goals Modal -->
      <div id="goals-modal" class="modal-overlay" style="display:none">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">🎯 Настройка целей</div>
            <button class="modal-close" onclick="Profile.hideGoalsModal()">✕</button>
          </div>
          <div class="modal-body">
            <h4 style="font-size:var(--font-sm);font-weight:700;margin-bottom:var(--space-sm)">Дневные цели</h4>
            <div class="form-group">
              <label class="form-label">💻 Часы кода в день</label>
              <input type="number" id="goal-daily-coding" value="${goals.daily.codingMinutes / 60}" min="1" max="24" step="0.5" class="form-input">
            </div>
            <div class="form-group">
              <label class="form-label">📚 Страницы в день</label>
              <input type="number" id="goal-daily-reading" value="${goals.daily.readingPages}" min="1" max="200" class="form-input">
            </div>
            <div class="divider"></div>
            <h4 style="font-size:var(--font-sm);font-weight:700;margin-bottom:var(--space-sm)">Недельные цели</h4>
            <div class="form-group">
              <label class="form-label">💻 Часы кода в неделю</label>
              <input type="number" id="goal-weekly-coding" value="${goals.weekly.codingHours}" min="1" max="100" class="form-input">
            </div>
            <div class="form-group">
              <label class="form-label">💪 Тренировок в неделю</label>
              <input type="number" id="goal-weekly-workouts" value="${goals.weekly.workouts}" min="1" max="7" class="form-input">
            </div>
            <div class="form-group">
              <label class="form-label">📚 Страницы в неделю</label>
              <input type="number" id="goal-weekly-reading" value="${goals.weekly.pagesRead}" min="1" max="1000" class="form-input">
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Profile.hideGoalsModal()">Отмена</button>
            <button class="btn btn-primary" onclick="Profile.saveGoals()">Сохранить</button>
          </div>
        </div>
      </div>
    `;
  },

  _renderSkillCard(icon, name, skillName, info) {
    return `
      <div class="skill-overview-card">
        <div class="so-header">
          <span class="so-icon">${icon}</span>
          <span class="so-name">${name}</span>
          <div class="so-level level-badge level-badge-sm" style="background:var(--color-${skillName})">${info.level}</div>
        </div>
        <div class="progress-label">
          <span class="level" style="color:var(--color-${skillName})">Level ${info.level}</span>
          <span class="xp">${info.currentXP}/${info.neededXP}</span>
        </div>
        <div class="progress-bar">
          <div class="progress-bar-fill fill-${skillName}" style="width:${info.percent}%"></div>
        </div>
        <div style="margin-top:var(--space-sm);font-size:var(--font-xs);color:var(--text-secondary)">
          Всего: ${Utils.formatNumber(info.totalXP)} XP
        </div>
      </div>
    `;
  },

  // ── Modals ──
  showEditModal() {
    document.getElementById('edit-profile-modal').style.display = 'flex';
  },

  hideEditModal() {
    document.getElementById('edit-profile-modal').style.display = 'none';
  },

  saveEdit() {
    Store.saveProfile({
      name: document.getElementById('edit-name').value.trim() || 'Игрок',
      height: parseInt(document.getElementById('edit-height').value) || 0,
      weight: parseInt(document.getElementById('edit-weight').value) || 0,
      age: parseInt(document.getElementById('edit-age').value) || 0,
      mood: document.getElementById('edit-mood').value
    });
    Utils.showToast('Профиль обновлён', 'success');
    this.hideEditModal();
    App.refresh();
  },

  showGoalsModal() {
    document.getElementById('goals-modal').style.display = 'flex';
  },

  hideGoalsModal() {
    document.getElementById('goals-modal').style.display = 'none';
  },

  saveGoals() {
    const goals = {
      daily: {
        codingMinutes: Math.round((parseFloat(document.getElementById('goal-daily-coding').value) || 8) * 60),
        fitnessComplete: true,
        readingPages: parseInt(document.getElementById('goal-daily-reading').value) || 30
      },
      weekly: {
        codingHours: parseInt(document.getElementById('goal-weekly-coding').value) || 40,
        workouts: parseInt(document.getElementById('goal-weekly-workouts').value) || 5,
        pagesRead: parseInt(document.getElementById('goal-weekly-reading').value) || 150
      }
    };
    Store.saveGoals(goals);
    Utils.showToast('Цели обновлены', 'success');
    this.hideGoalsModal();
    App.refresh();
  },

  // ── Data Management ──
  exportData() {
    const data = Store.exportData();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `life-tracker-${Utils.today()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    Utils.showToast('Данные экспортированы', 'success');
  },

  importData() {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        if (Store.importData(ev.target.result)) {
          Utils.showToast('Данные импортированы!', 'success');
          App.refresh();
        } else {
          Utils.showToast('Ошибка импорта', 'warning');
        }
      };
      reader.readAsText(file);
    };
    input.click();
  },

  resetData() {
    if (confirm('⚠️ Удалить ВСЕ данные? Это действие нельзя отменить!')) {
      if (confirm('Точно удалить? Последний шанс!')) {
        Store.resetAll();
        Utils.showToast('Все данные удалены', 'info');
        App.refresh();
      }
    }
  },

  init() {},
  destroy() {}
};
