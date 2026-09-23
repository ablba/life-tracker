// ═══════════════════════════════════════════
// FITNESS TRACKER — Screen Module
// ═══════════════════════════════════════════

const Fitness = {
  _selectedExercise: 'pushups',

  render() {
    const today = Utils.today();
    const entry = Store.getFitnessEntry(today);
    const levelInfo = XP.getLevelInfo('fitness');
    const exercises = entry.exercises || [];
    const completedCount = exercises.filter(e => e.completed).length;
    const progressPercent = exercises.length > 0 ? Math.round((completedCount / exercises.length) * 100) : 0;
    const morningPlan = Store.getMorningPlan();

    const exerciseTypes = Object.keys(Utils.exerciseEmoji);

    return `
      <div class="fitness-screen screen">
        <!-- Header -->
        <div class="screen-header">
          <h1>💪 Физическая нагрузка</h1>
          <div class="flex items-center gap-sm">
            <div class="level-badge level-badge-sm" style="background:var(--color-fitness)">${levelInfo.level}</div>
            <span class="badge badge-fitness">Level ${levelInfo.level}</span>
          </div>
        </div>

        <!-- Skill XP Bar -->
        <div class="card card-fitness">
          <div class="progress-label">
            <span class="level text-fitness">Level ${levelInfo.level}</span>
            <span class="xp">${levelInfo.currentXP} / ${levelInfo.neededXP} XP</span>
          </div>
          <div class="progress-bar progress-bar-lg">
            <div class="progress-bar-fill fill-fitness" style="width:${levelInfo.percent}%"></div>
          </div>
        </div>

        <!-- Today's Plan Progress -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">📋 Сегодня — ${completedCount}/${exercises.length}</div>
            ${entry.planCompleted ? '<span class="badge badge-learned">✅ Завершено!</span>' :
              `<span class="badge badge-review">${progressPercent}%</span>`}
          </div>
          ${exercises.length > 0 ? `
            <div class="progress-bar" style="margin-bottom:var(--space-md)">
              <div class="progress-bar-fill fill-fitness" style="width:${progressPercent}%"></div>
            </div>
          ` : ''}

          <!-- Exercise List -->
          <div style="display:flex;flex-direction:column;gap:var(--space-sm);">
            ${exercises.length === 0 ? `
              <div class="empty-state" style="padding:var(--space-lg)">
                <div class="empty-icon">💪</div>
                <div class="empty-title">Нет упражнений</div>
                <div class="empty-desc">Добавьте упражнения или загрузите утренний план</div>
                ${morningPlan.length > 0 ? `
                  <button class="btn btn-fitness" onclick="Fitness.applyMorningPlan()">📋 Загрузить утренний план</button>
                ` : ''}
              </div>
            ` : exercises.map(ex => this._renderExercise(ex)).join('')}
          </div>

          ${morningPlan.length > 0 && exercises.length === 0 ? '' : ''}
        </div>

        <!-- Add Exercise -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">➕ Добавить упражнение</div>
          </div>

          <!-- Exercise Type Selector -->
          <div class="exercise-types" style="margin-bottom:var(--space-md)">
            ${exerciseTypes.map(type => `
              <button class="exercise-type-btn ${this._selectedExercise === type ? 'selected' : ''}"
                onclick="Fitness.selectExercise('${type}')">
                ${Utils.exerciseEmoji[type]} ${Utils.exerciseNames[type]}
              </button>
            `).join('')}
          </div>

          <!-- Exercise Parameters -->
          <div class="exercise-input-row" id="exercise-params">
            ${this._renderExerciseInputs(this._selectedExercise)}
          </div>

          <div style="margin-top:var(--space-md)">
            <button class="btn btn-fitness w-full" onclick="Fitness.addExercise()">💪 Добавить упражнение</button>
          </div>
        </div>

        <!-- Morning Plan Setup -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">🌅 Утренний план</div>
            <button class="btn btn-sm btn-secondary" onclick="Fitness.showPlanModal()">✏️ Настроить</button>
          </div>
          ${morningPlan.length === 0 ? `
            <p class="text-muted" style="font-size:var(--font-sm)">Настройте утренний план тренировок для быстрого старта каждый день</p>
          ` : `
            <div style="display:flex;flex-direction:column;gap:var(--space-xs)">
              ${morningPlan.map(ex => `
                <div style="display:flex;align-items:center;gap:var(--space-sm);font-size:var(--font-sm)">
                  <span>${Utils.exerciseEmoji[ex.type]}</span>
                  <span>${Utils.exerciseNames[ex.type]}</span>
                  <span class="text-muted">—</span>
                  <span class="text-muted">${this._formatExerciseParams(ex)}</span>
                </div>
              `).join('')}
            </div>
            <div style="margin-top:var(--space-md)">
              <button class="btn btn-sm btn-fitness" onclick="Fitness.applyMorningPlan()">📋 Загрузить план на сегодня</button>
            </div>
          `}
        </div>

        <!-- History -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">📅 История (последние 7 дней)</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:var(--space-xs)">
            ${Utils.getLastNDays(7).reverse().map(date => {
              const e = Store.getFitnessEntry(date);
              const count = e.exercises ? e.exercises.filter(ex => ex.completed).length : 0;
              const total = e.exercises ? e.exercises.length : 0;
              return `
                <div style="display:flex;align-items:center;justify-content:space-between;padding:var(--space-xs) 0;font-size:var(--font-sm)">
                  <span>${Utils.isToday(date) ? 'Сегодня' : Utils.formatDate(date)}</span>
                  <span>${total > 0 ? `${count}/${total} ${e.planCompleted ? '✅' : ''}` : '<span class="text-muted">—</span>'}</span>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>

      <!-- Plan Modal -->
      <div id="plan-modal" class="modal-overlay" style="display:none">
        <div class="modal">
          <div class="modal-header">
            <div class="modal-title">🌅 Настройка утреннего плана</div>
            <button class="modal-close" onclick="Fitness.hidePlanModal()">✕</button>
          </div>
          <div class="modal-body" id="plan-modal-body">
            <p class="text-muted" style="font-size:var(--font-sm)">Добавьте упражнения, которые будут загружаться каждое утро</p>
            <div id="plan-exercises-list"></div>
            <div class="exercise-types" style="flex-wrap:wrap">
              ${exerciseTypes.slice(0, 6).map(type => `
                <button class="exercise-type-btn" onclick="Fitness.addToPlan('${type}')">
                  ${Utils.exerciseEmoji[type]} ${Utils.exerciseNames[type]}
                </button>
              `).join('')}
            </div>
          </div>
          <div class="modal-footer">
            <button class="btn btn-secondary" onclick="Fitness.hidePlanModal()">Закрыть</button>
            <button class="btn btn-fitness" onclick="Fitness.savePlan()">Сохранить план</button>
          </div>
        </div>
      </div>
    `;
  },

  _renderExercise(ex) {
    return `
      <div class="plan-exercise ${ex.completed ? 'completed' : ''}">
        <div class="checkbox-wrap" onclick="Fitness.toggleExercise('${ex.id}')">
          <div class="checkbox ${ex.completed ? 'checked' : ''}">${ex.completed ? '✓' : ''}</div>
        </div>
        <span class="exercise-icon">${Utils.exerciseEmoji[ex.type] || '🎯'}</span>
        <div class="exercise-details">
          <div class="exercise-name" style="${ex.completed ? 'text-decoration:line-through;opacity:0.6' : ''}">${Utils.exerciseNames[ex.type] || ex.type}</div>
          <div class="exercise-params">${this._formatExerciseParams(ex)}</div>
        </div>
        <button class="btn btn-sm btn-ghost" onclick="Fitness.removeExercise('${ex.id}')">✕</button>
      </div>
    `;
  },

  _renderExerciseInputs(type) {
    const unit = Utils.exerciseUnits[type];
    if (unit.type === 'reps') {
      return `
        <div class="form-group">
          <label class="form-label">Подходы</label>
          <input type="number" id="ex-sets" min="1" max="20" value="3" class="form-input">
        </div>
        <div class="form-group">
          <label class="form-label">Повторения</label>
          <input type="number" id="ex-reps" min="1" max="200" value="15" class="form-input">
        </div>
      `;
    } else if (unit.type === 'time') {
      return `
        <div class="form-group">
          <label class="form-label">Подходы</label>
          <input type="number" id="ex-sets" min="1" max="20" value="3" class="form-input">
        </div>
        <div class="form-group">
          <label class="form-label">${unit.label}</label>
          <input type="number" id="ex-duration" min="1" max="600" value="60" class="form-input">
        </div>
      `;
    } else {
      return `
        <div class="form-group">
          <label class="form-label">Дистанция (${unit.label})</label>
          <input type="number" id="ex-distance" min="0.1" max="100" step="0.1" value="5" class="form-input">
        </div>
        <div class="form-group">
          <label class="form-label">Время (мин)</label>
          <input type="number" id="ex-duration" min="1" max="300" value="30" class="form-input">
        </div>
      `;
    }
  },

  _formatExerciseParams(ex) {
    const parts = [];
    if (ex.sets) parts.push(`${ex.sets} подх.`);
    if (ex.reps) parts.push(`${ex.reps} повт.`);
    if (ex.duration) {
      const unit = Utils.exerciseUnits[ex.type];
      parts.push(`${ex.duration} ${unit ? unit.label : 'сек'}`);
    }
    if (ex.distance) parts.push(`${ex.distance} км`);
    return parts.join(' × ') || '—';
  },

  // ── Actions ──
  selectExercise(type) {
    this._selectedExercise = type;
    App.refresh();
  },

  addExercise() {
    const today = Utils.today();
    const type = this._selectedExercise;
    const unit = Utils.exerciseUnits[type];

    const exercise = { type };

    if (unit.type === 'reps') {
      exercise.sets = parseInt(document.getElementById('ex-sets')?.value) || 3;
      exercise.reps = parseInt(document.getElementById('ex-reps')?.value) || 15;
    } else if (unit.type === 'time') {
      exercise.sets = parseInt(document.getElementById('ex-sets')?.value) || 3;
      exercise.duration = parseInt(document.getElementById('ex-duration')?.value) || 60;
    } else {
      exercise.distance = parseFloat(document.getElementById('ex-distance')?.value) || 5;
      exercise.duration = parseInt(document.getElementById('ex-duration')?.value) || 30;
    }

    Store.addExercise(today, exercise);
    Utils.showToast(`${Utils.exerciseNames[type]} добавлено`, 'success');
    App.refresh();
  },

  toggleExercise(exerciseId) {
    const today = Utils.today();
    const entry = Store.toggleExercise(today, exerciseId);
    const ex = entry.exercises.find(e => e.id === exerciseId);

    if (ex && ex.completed) {
      XP.rewardExerciseComplete();
      XP.checkFitnessAchievements();
    }

    if (entry.planCompleted) {
      XP.rewardPlanComplete();
      Utils.showToast('🎉 План тренировки завершён!', 'achievement');
    }

    App.refresh();
  },

  removeExercise(exerciseId) {
    Store.removeExercise(Utils.today(), exerciseId);
    App.refresh();
  },

  applyMorningPlan() {
    Store.applyMorningPlan(Utils.today());
    Utils.showToast('Утренний план загружен!', 'success');
    App.refresh();
  },

  // ── Morning Plan Modal ──
  _tempPlan: [],

  showPlanModal() {
    this._tempPlan = [...Store.getMorningPlan()];
    document.getElementById('plan-modal').style.display = 'flex';
    this._updatePlanList();
  },

  hidePlanModal() {
    document.getElementById('plan-modal').style.display = 'none';
  },

  addToPlan(type) {
    const unit = Utils.exerciseUnits[type];
    const exercise = { type };

    if (unit.type === 'reps') {
      exercise.sets = 3;
      exercise.reps = 15;
    } else if (unit.type === 'time') {
      exercise.sets = 3;
      exercise.duration = 60;
    } else {
      exercise.distance = 5;
      exercise.duration = 30;
    }

    this._tempPlan.push(exercise);
    this._updatePlanList();
  },

  _updatePlanList() {
    const container = document.getElementById('plan-exercises-list');
    if (!container) return;
    container.innerHTML = this._tempPlan.map((ex, i) => `
      <div style="display:flex;align-items:center;gap:var(--space-sm);padding:var(--space-xs) 0;font-size:var(--font-sm)">
        <span>${Utils.exerciseEmoji[ex.type]}</span>
        <span style="flex:1">${Utils.exerciseNames[ex.type]} — ${this._formatExerciseParams(ex)}</span>
        <button class="btn btn-sm btn-ghost" onclick="Fitness.removeFromPlan(${i})">✕</button>
      </div>
    `).join('');
  },

  removeFromPlan(index) {
    this._tempPlan.splice(index, 1);
    this._updatePlanList();
  },

  savePlan() {
    Store.saveMorningPlan(this._tempPlan);
    Utils.showToast('Утренний план сохранён!', 'success');
    this.hidePlanModal();
    App.refresh();
  },

  init() {},
  destroy() {}
};
