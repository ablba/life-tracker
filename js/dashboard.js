// ═══════════════════════════════════════════
// DASHBOARD — Main Screen
// ═══════════════════════════════════════════

const Dashboard = {
  render() {
    const profile = Store.getProfile();
    const totalInfo = Store.getTotalLevel();
    const streak = Store.getStreak();
    const daily = Store.getDailyProgress();
    const weekly = Store.getWeeklyProgress();
    const dueTopics = Store.getDueTopics();
    const upcomingReviews = Store.getUpcomingReviews();
    const activityMap = Store.getActivityMap();
    const heatmapData = Utils.generateHeatmapData(activityMap);

    const overallPercent = Math.round((daily.coding.percent + daily.fitness.percent + daily.reading.percent) / 3);

    return `
      <div class="dashboard screen">
        <!-- Hero -->
        <div class="card card-glass">
          <div class="dash-hero">
            <div class="dash-profile">
              <div class="dash-avatar">
                ${profile.name.charAt(0).toUpperCase()}
                <span class="avatar-level">${totalInfo.level}</span>
              </div>
              <div class="dash-info">
                <div class="dash-name">${profile.name}</div>
                <div class="dash-stats">
                  <div class="dash-stat">
                    ${Utils.moodEmoji[profile.mood] || '😐'}
                    <span>${Utils.moodNames[profile.mood] || profile.mood}</span>
                  </div>
                  <div class="dash-stat">
                    <span class="badge badge-xp">⚡ ${Utils.formatNumber(Store.getTotalXP())} XP</span>
                  </div>
                </div>
                <div class="dash-xp-bar">
                  <div class="progress-label">
                    <span class="level">Level ${totalInfo.level}</span>
                    <span class="xp">${totalInfo.currentXP} / ${totalInfo.neededXP} XP</span>
                  </div>
                  <div class="progress-bar">
                    <div class="progress-bar-fill fill-xp" style="width: ${Math.round((totalInfo.currentXP / totalInfo.neededXP) * 100)}%"></div>
                  </div>
                </div>
              </div>
            </div>
            <div class="streak-display">
              <span class="streak-fire ${streak.current > 0 ? 'active' : ''}">${streak.current > 0 ? '🔥' : '❄️'}</span>
              <div>
                <div class="streak-count">${streak.current}</div>
                <div class="streak-label">${streak.current === 1 ? 'день' : 'дней'} подряд</div>
              </div>
            </div>
          </div>
        </div>

        <!-- Stats Row -->
        <div class="dash-stats-row">
          <div class="dash-stat-card">
            <div class="stat-icon">💻</div>
            <div class="stat-value text-coding">${Utils.formatMinutes(daily.coding.current)}</div>
            <div class="stat-label">Код сегодня</div>
          </div>
          <div class="dash-stat-card">
            <div class="stat-icon">💪</div>
            <div class="stat-value text-fitness">${Math.round(daily.fitness.percent)}%</div>
            <div class="stat-label">Тренировка</div>
          </div>
          <div class="dash-stat-card">
            <div class="stat-icon">📚</div>
            <div class="stat-value text-reading">${daily.reading.current} стр.</div>
            <div class="stat-label">Чтение</div>
          </div>
          <div class="dash-stat-card">
            <div class="stat-icon">🏆</div>
            <div class="stat-value">${Store.getAchievements().length}</div>
            <div class="stat-label">Достижения</div>
          </div>
        </div>

        <!-- Daily Progress Ring + Goals -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">📊 Дневной прогресс</div>
            <span class="badge badge-xp">${overallPercent}%</span>
          </div>
          <div class="daily-progress">
            ${Utils.createProgressRing(140, 10, overallPercent, 'url(#xpGradient)', `${overallPercent}%`, 'выполнено')}
            <div class="daily-goals-list">
              ${this._renderGoal('💻', 'Программирование', daily.coding, 'coding')}
              ${this._renderGoal('💪', 'Тренировка', daily.fitness, 'fitness')}
              ${this._renderGoal('📚', 'Чтение', daily.reading, 'reading')}
            </div>
          </div>
          <!-- SVG gradient definition -->
          <svg width="0" height="0">
            <defs>
              <linearGradient id="xpGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="hsl(260, 80%, 55%)" />
                <stop offset="100%" stop-color="hsl(320, 80%, 55%)" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <!-- Quick Actions -->
        <div>
          <div class="section-header">
            <div class="section-title">⚡ Быстрые действия</div>
          </div>
          <div class="quick-actions-grid">
            <button class="quick-action" onclick="App.navigate('coding')">
              <div class="qa-icon qa-coding">💻</div>
              <div class="qa-content">
                <div class="qa-title">Логировать код</div>
                <div class="qa-subtitle">Добавить часы или запустить таймер</div>
              </div>
              <span class="qa-arrow">→</span>
            </button>
            <button class="quick-action" onclick="App.navigate('fitness')">
              <div class="qa-icon qa-fitness">💪</div>
              <div class="qa-content">
                <div class="qa-title">Тренировка</div>
                <div class="qa-subtitle">Отметить упражнения</div>
              </div>
              <span class="qa-arrow">→</span>
            </button>
            <button class="quick-action" onclick="App.navigate('reading')">
              <div class="qa-icon qa-reading">📚</div>
              <div class="qa-content">
                <div class="qa-title">Чтение</div>
                <div class="qa-subtitle">Записать страницы</div>
              </div>
              <span class="qa-arrow">→</span>
            </button>
          </div>
        </div>

        <!-- Upcoming Reviews -->
        ${upcomingReviews.length > 0 ? `
        <div class="card card-coding">
          <div class="card-header">
            <div class="card-title">🧠 Ближайшие повторения</div>
            <span class="badge badge-review">${dueTopics.length} сегодня</span>
          </div>
          ${upcomingReviews.slice(0, 5).map(t => `
            <div class="review-item">
              <span class="review-due ${Utils.isToday(t.nextReview) ? 'due-today' : 'due-soon'}">
                ${Utils.isToday(t.nextReview) ? 'Сегодня' : Utils.formatDate(t.nextReview)}
              </span>
              <span class="review-title">${t.title}</span>
              ${Utils.isToday(t.nextReview) ? `
                <button class="btn btn-sm btn-coding" onclick="Dashboard.reviewTopic('${t.id}')">Повторил ✓</button>
              ` : ''}
            </div>
          `).join('')}
        </div>
        ` : ''}

        <!-- Activity Heatmap -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">📈 Активность</div>
            <span class="card-subtitle">Последние 13 недель</span>
          </div>
          <div class="heatmap-container">
            <div class="heatmap-wrapper">
              <div class="heatmap-day-labels">
                <span>Пн</span><span></span><span>Ср</span><span></span><span>Пт</span><span></span><span>Вс</span>
              </div>
              <div>
                <div class="heatmap-columns">
                  ${heatmapData.map(col => `
                    <div class="heatmap-column">
                      ${col.map(cell => `
                        <div class="heatmap-cell" data-level="${cell.level}" title="${Utils.formatDate(cell.date)}: ${cell.activity ? Utils.formatMinutes(cell.activity) : 'нет данных'}"></div>
                      `).join('')}
                    </div>
                  `).join('')}
                </div>
                <div class="heatmap-legend">
                  <span>Меньше</span>
                  <div class="legend-cells">
                    <div class="legend-cell" style="background:var(--heatmap-0)"></div>
                    <div class="legend-cell" style="background:var(--heatmap-1)"></div>
                    <div class="legend-cell" style="background:var(--heatmap-2)"></div>
                    <div class="legend-cell" style="background:var(--heatmap-3)"></div>
                    <div class="legend-cell" style="background:var(--heatmap-4)"></div>
                  </div>
                  <span>Больше</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Weekly Goals -->
        <div>
          <div class="section-header">
            <div class="section-title">📅 Недельные цели</div>
          </div>
          <div class="weekly-goals">
            <div class="weekly-goal-card">
              <div class="wg-header">
                <span class="wg-icon">💻</span>
                <span class="wg-value text-coding">${weekly.coding.current}ч / ${weekly.coding.target}ч</span>
              </div>
              <div class="progress-bar">
                <div class="progress-bar-fill fill-coding" style="width:${weekly.coding.percent}%"></div>
              </div>
            </div>
            <div class="weekly-goal-card">
              <div class="wg-header">
                <span class="wg-icon">💪</span>
                <span class="wg-value text-fitness">${weekly.fitness.current} / ${weekly.fitness.target}</span>
              </div>
              <div class="progress-bar">
                <div class="progress-bar-fill fill-fitness" style="width:${weekly.fitness.percent}%"></div>
              </div>
            </div>
            <div class="weekly-goal-card">
              <div class="wg-header">
                <span class="wg-icon">📚</span>
                <span class="wg-value text-reading">${weekly.reading.current} / ${weekly.reading.target} стр.</span>
              </div>
              <div class="progress-bar">
                <div class="progress-bar-fill fill-reading" style="width:${weekly.reading.percent}%"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  _renderGoal(icon, name, data, skillType) {
    const fillClass = `fill-${skillType}`;
    let label = '';
    if (skillType === 'coding') label = `${Utils.formatMinutes(data.current)} / ${Utils.formatMinutes(data.target)}`;
    else if (skillType === 'fitness') label = `${Math.round(data.percent)}% завершено`;
    else label = `${data.current} / ${data.target} стр.`;

    return `
      <div class="daily-goal">
        <div class="goal-icon" style="background:var(--color-${skillType}-dim)">${icon}</div>
        <div class="goal-info">
          <div class="goal-name">${name}</div>
          <div class="goal-progress">${label}</div>
        </div>
        <div class="goal-bar" style="width:120px">
          <div class="progress-bar">
            <div class="progress-bar-fill ${fillClass}" style="width:${data.percent}%"></div>
          </div>
        </div>
      </div>
    `;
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

  init() {
    // Dashboard doesn't need special init
  }
};
