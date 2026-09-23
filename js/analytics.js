// ═══════════════════════════════════════════
// ANALYTICS — Screen Module
// ═══════════════════════════════════════════

const Analytics = {
  _period: 'week', // week | month | all

  render() {
    const codingEntries = Store.getCodingEntries();
    const fitnessEntries = Store.getFitnessEntries();
    const books = Store.getBooks();
    const streak = Store.getStreak();
    const achievements = Store.getAchievements();

    // Calculate totals
    let totalCodingMinutes = 0;
    let totalWorkouts = 0;
    let totalPages = 0;
    let daysActive = new Set();

    for (const [date, entry] of Object.entries(codingEntries)) {
      totalCodingMinutes += entry.minutes;
      if (entry.minutes > 0) daysActive.add(date);
    }
    for (const [date, entry] of Object.entries(fitnessEntries)) {
      if (entry.exercises && entry.exercises.some(e => e.completed)) {
        totalWorkouts++;
        daysActive.add(date);
      }
    }
    for (const book of books) {
      totalPages += book.readPages;
      for (const log of book.dailyLog) {
        daysActive.add(log.date);
      }
    }

    // Period data
    const periodDates = this._getPeriodDates();
    const periodCoding = this._getPeriodCoding(periodDates, codingEntries);
    const periodFitness = this._getPeriodFitness(periodDates, fitnessEntries);
    const periodReading = this._getPeriodReading(periodDates, books);

    return `
      <div class="analytics-screen screen">
        <div class="screen-header">
          <h1>📊 Аналитика</h1>
        </div>

        <!-- Period Tabs -->
        <div class="tabs analytics-period-tabs">
          <button class="tab ${this._period === 'week' ? 'active' : ''}" onclick="Analytics.setPeriod('week')">Неделя</button>
          <button class="tab ${this._period === 'month' ? 'active' : ''}" onclick="Analytics.setPeriod('month')">Месяц</button>
          <button class="tab ${this._period === 'all' ? 'active' : ''}" onclick="Analytics.setPeriod('all')">Всё время</button>
        </div>

        <!-- Summary -->
        <div class="analytics-summary">
          <div class="stat-card">
            <div class="stat-value text-coding">${Math.round(totalCodingMinutes / 60)}ч</div>
            <div class="stat-label">Всего часов кода</div>
          </div>
          <div class="stat-card">
            <div class="stat-value text-fitness">${totalWorkouts}</div>
            <div class="stat-label">Тренировок</div>
          </div>
          <div class="stat-card">
            <div class="stat-value text-reading">${Utils.formatNumber(totalPages)}</div>
            <div class="stat-label">Страниц прочитано</div>
          </div>
          <div class="stat-card">
            <div class="stat-value text-streak">${daysActive.size}</div>
            <div class="stat-label">Дней активности</div>
          </div>
        </div>

        <!-- Coding Chart -->
        <div class="card card-coding">
          <div class="card-header">
            <div class="card-title">💻 Программирование</div>
            <span class="badge badge-coding">${Utils.formatMinutes(periodCoding.total)} за период</span>
          </div>
          <div class="chart-container">
            <div class="chart-bars">
              ${periodCoding.bars.map(bar => `
                <div class="chart-bar-wrap">
                  <div class="chart-bar" style="height:${bar.percent}%;background:var(--color-coding);min-height:${bar.value > 0 ? '4px' : '2px'};">
                    <div class="chart-bar-value">${bar.value > 0 ? Utils.formatMinutes(bar.value) : ''}</div>
                  </div>
                  <div class="chart-bar-label">${bar.label}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Fitness Chart -->
        <div class="card card-fitness">
          <div class="card-header">
            <div class="card-title">💪 Фитнес</div>
            <span class="badge badge-fitness">${periodFitness.total} тренировок</span>
          </div>
          <div class="chart-container">
            <div class="chart-bars">
              ${periodFitness.bars.map(bar => `
                <div class="chart-bar-wrap">
                  <div class="chart-bar" style="height:${bar.percent}%;background:var(--color-fitness);min-height:${bar.value > 0 ? '4px' : '2px'};">
                    <div class="chart-bar-value">${bar.value > 0 ? bar.value : ''}</div>
                  </div>
                  <div class="chart-bar-label">${bar.label}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- Reading Chart -->
        <div class="card card-reading">
          <div class="card-header">
            <div class="card-title">📚 Чтение</div>
            <span class="badge badge-reading">${periodReading.total} стр.</span>
          </div>
          <div class="chart-container">
            <div class="chart-bars">
              ${periodReading.bars.map(bar => `
                <div class="chart-bar-wrap">
                  <div class="chart-bar" style="height:${bar.percent}%;background:var(--color-reading);min-height:${bar.value > 0 ? '4px' : '2px'};">
                    <div class="chart-bar-value">${bar.value > 0 ? bar.value : ''}</div>
                  </div>
                  <div class="chart-bar-label">${bar.label}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>

        <!-- XP Breakdown -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">⚡ Распределение XP</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:var(--space-md)">
            ${this._renderXPBar('Программирование', 'coding', XP.getLevelInfo('coding').totalXP)}
            ${this._renderXPBar('Фитнес', 'fitness', XP.getLevelInfo('fitness').totalXP)}
            ${this._renderXPBar('Чтение', 'reading', XP.getLevelInfo('reading').totalXP)}
          </div>
        </div>

        <!-- Milestones -->
        <div class="card">
          <div class="card-header">
            <div class="card-title">🏆 Статистика</div>
          </div>
          <div class="grid-2">
            <div class="stat-card">
              <div class="stat-value">${streak.longest}</div>
              <div class="stat-label">Рекорд стрика</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${achievements.length}</div>
              <div class="stat-label">Достижений</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${books.filter(b => b.status === 'completed').length}</div>
              <div class="stat-label">Книг прочитано</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">${Store.getTopics().filter(t => t.status === 'learned').length}</div>
              <div class="stat-label">Тем изучено</div>
            </div>
          </div>
        </div>
      </div>
    `;
  },

  _renderXPBar(name, skillName, xp) {
    const totalXP = XP.getLevelInfo('coding').totalXP + XP.getLevelInfo('fitness').totalXP + XP.getLevelInfo('reading').totalXP;
    const percent = totalXP > 0 ? Math.round((xp / totalXP) * 100) : 0;

    return `
      <div>
        <div class="progress-label">
          <span style="color:var(--color-${skillName});font-weight:600">${name}</span>
          <span class="xp">${Utils.formatNumber(xp)} XP (${percent}%)</span>
        </div>
        <div class="progress-bar">
          <div class="progress-bar-fill fill-${skillName}" style="width:${percent}%"></div>
        </div>
      </div>
    `;
  },

  _getPeriodDates() {
    switch (this._period) {
      case 'week': return Utils.getLastNDays(7);
      case 'month': return Utils.getLastNDays(30);
      case 'all': return Utils.getLastNDays(90);
      default: return Utils.getLastNDays(7);
    }
  },

  _getPeriodCoding(dates, entries) {
    let total = 0;
    const values = dates.map(date => {
      const val = entries[date] ? entries[date].minutes : 0;
      total += val;
      return val;
    });
    const max = Math.max(...values, 1);
    const bars = this._createBars(dates, values, max);
    return { total, bars };
  },

  _getPeriodFitness(dates, entries) {
    let total = 0;
    const values = dates.map(date => {
      const entry = entries[date];
      const count = entry && entry.exercises ? entry.exercises.filter(e => e.completed).length : 0;
      total += count > 0 ? 1 : 0;
      return count;
    });
    const max = Math.max(...values, 1);
    const bars = this._createBars(dates, values, max);
    return { total, bars };
  },

  _getPeriodReading(dates, books) {
    let total = 0;
    const pagesMap = {};
    for (const book of books) {
      for (const log of book.dailyLog) {
        pagesMap[log.date] = (pagesMap[log.date] || 0) + log.pages;
      }
    }
    const values = dates.map(date => {
      const val = pagesMap[date] || 0;
      total += val;
      return val;
    });
    const max = Math.max(...values, 1);
    const bars = this._createBars(dates, values, max);
    return { total, bars };
  },

  _createBars(dates, values, max) {
    // For long periods, aggregate into groups
    if (dates.length > 14) {
      const groupSize = this._period === 'all' ? 7 : 3;
      const grouped = [];
      for (let i = 0; i < dates.length; i += groupSize) {
        const slice = values.slice(i, i + groupSize);
        const sum = slice.reduce((a, b) => a + b, 0);
        const label = Utils.formatDate(dates[i]);
        grouped.push({ value: sum, label, percent: Math.round((sum / (max * groupSize)) * 100) });
      }
      return grouped;
    }

    return dates.map((date, i) => ({
      value: values[i],
      label: this._period === 'week' ? Utils.getDayName(date) : new Date(date + 'T00:00:00').getDate().toString(),
      percent: Math.round((values[i] / max) * 100)
    }));
  },

  setPeriod(period) {
    this._period = period;
    App.refresh();
  },

  init() {},
  destroy() {}
};
