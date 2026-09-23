// ═══════════════════════════════════════════
// UTILS — Date helpers, formatters, notifications
// ═══════════════════════════════════════════

const Utils = {
  // ── Date helpers ──
  today() {
    return new Date().toISOString().split('T')[0];
  },

  formatDate(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' });
  },

  formatDateFull(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  },

  daysBetween(date1, date2) {
    const d1 = new Date(date1 + 'T00:00:00');
    const d2 = new Date(date2 + 'T00:00:00');
    return Math.floor((d2 - d1) / (1000 * 60 * 60 * 24));
  },

  addDays(dateStr, days) {
    const d = new Date(dateStr + 'T00:00:00');
    d.setDate(d.getDate() + days);
    return d.toISOString().split('T')[0];
  },

  getWeekDates(offset = 0) {
    const dates = [];
    const today = new Date();
    today.setDate(today.getDate() - today.getDay() + 1 + offset * 7);
    for (let i = 0; i < 7; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  },

  getLastNDays(n) {
    const dates = [];
    for (let i = n - 1; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
  },

  getDayName(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('ru-RU', { weekday: 'short' });
  },

  getMonthName(dateStr) {
    const d = new Date(dateStr + 'T00:00:00');
    return d.toLocaleDateString('ru-RU', { month: 'short' });
  },

  isToday(dateStr) {
    return dateStr === this.today();
  },

  isYesterday(dateStr) {
    return dateStr === this.addDays(this.today(), -1);
  },

  // ── Formatters ──
  formatMinutes(minutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h === 0) return `${m}м`;
    if (m === 0) return `${h}ч`;
    return `${h}ч ${m}м`;
  },

  formatTimer(seconds) {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  },

  formatNumber(num) {
    if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
    return String(num);
  },

  // ── Time color for coding hours ──
  getTimeColor(minutes) {
    const hours = minutes / 60;
    if (hours >= 8) return 'green';
    if (hours >= 4) return 'yellow';
    if (hours >= 2) return 'red';
    return 'empty';
  },

  getTimeColorClass(minutes) {
    const color = this.getTimeColor(minutes);
    return color === 'empty' ? '' : `time-${color}`;
  },

  // ── UUID ──
  uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
  },

  // ── Toast Notifications ──
  _toastContainer: null,

  _getToastContainer() {
    if (!this._toastContainer) {
      this._toastContainer = document.createElement('div');
      this._toastContainer.className = 'toast-container';
      document.body.appendChild(this._toastContainer);
    }
    return this._toastContainer;
  },

  showToast(message, type = 'success', duration = 3000) {
    const container = this._getToastContainer();
    const icons = {
      success: '✅',
      xp: '⚡',
      achievement: '🏆',
      warning: '⚠️',
      info: 'ℹ️'
    };

    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `
      <span class="toast-icon">${icons[type] || '✅'}</span>
      <span class="toast-message">${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(-10px)';
      toast.style.transition = 'all 300ms ease';
      setTimeout(() => toast.remove(), 300);
    }, duration);
  },

  showXPToast(amount, source) {
    this.showToast(`<span class="toast-amount">+${amount} XP</span> ${source}`, 'xp');
  },

  showAchievementToast(name) {
    this.showToast(`🎉 Достижение: ${name}`, 'achievement', 5000);
  },

  // ── XP Popup Animation ──
  showXPPopup(amount) {
    const popup = document.createElement('div');
    popup.className = 'xp-popup';
    popup.textContent = `+${amount} XP`;
    document.body.appendChild(popup);
    setTimeout(() => popup.remove(), 1500);
  },

  // ── Heatmap data generation ──
  generateHeatmapData(activityMap, weeks = 13) {
    const totalDays = weeks * 7;
    const days = this.getLastNDays(totalDays);
    const columns = [];

    for (let w = 0; w < weeks; w++) {
      const column = [];
      for (let d = 0; d < 7; d++) {
        const idx = w * 7 + d;
        const date = days[idx];
        const activity = activityMap[date] || 0;
        let level = 0;
        if (activity > 0) level = 1;
        if (activity >= 60) level = 2;
        if (activity >= 240) level = 3;
        if (activity >= 480) level = 4;
        column.push({ date, activity, level });
      }
      columns.push(column);
    }

    return columns;
  },

  // ── Debounce ──
  debounce(fn, ms = 300) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), ms);
    };
  },

  // ── Exercise emoji map ──
  exerciseEmoji: {
    pushups: '💪',
    squats: '🦵',
    running: '🏃',
    pullups: '🏋️',
    abs: '🔥',
    plank: '🧘',
    burpees: '⚡',
    jumping: '🦘',
    cycling: '🚴',
    swimming: '🏊',
    other: '🎯'
  },

  exerciseNames: {
    pushups: 'Отжимания',
    squats: 'Приседания',
    running: 'Бег',
    pullups: 'Турник',
    abs: 'Пресс',
    plank: 'Планка',
    burpees: 'Бёрпи',
    jumping: 'Прыжки',
    cycling: 'Велосипед',
    swimming: 'Плавание',
    other: 'Другое'
  },

  exerciseUnits: {
    pushups: { type: 'reps', label: 'повт.' },
    squats: { type: 'reps', label: 'повт.' },
    running: { type: 'distance', label: 'км' },
    pullups: { type: 'reps', label: 'повт.' },
    abs: { type: 'reps', label: 'повт.' },
    plank: { type: 'time', label: 'сек' },
    burpees: { type: 'reps', label: 'повт.' },
    jumping: { type: 'reps', label: 'повт.' },
    cycling: { type: 'distance', label: 'км' },
    swimming: { type: 'distance', label: 'м' },
    other: { type: 'time', label: 'мин' }
  },

  // ── Mood ──
  moodEmoji: {
    focused: '🎯',
    energetic: '⚡',
    tired: '😴',
    relaxed: '😌',
    stressed: '😤',
    happy: '😊',
    neutral: '😐'
  },

  moodNames: {
    focused: 'Сфокусирован',
    energetic: 'Энергичный',
    tired: 'Устал',
    relaxed: 'Расслаблен',
    stressed: 'Стресс',
    happy: 'Счастливый',
    neutral: 'Нейтральный'
  },

  // ── Progress Ring SVG ──
  createProgressRing(size, strokeWidth, progress, color, label, sublabel) {
    const radius = (size - strokeWidth) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (progress / 100) * circumference;

    return `
      <div class="progress-ring" style="width:${size}px;height:${size}px">
        <svg width="${size}" height="${size}">
          <circle class="ring-bg" cx="${size / 2}" cy="${size / 2}" r="${radius}" stroke-width="${strokeWidth}" />
          <circle class="ring-fill" cx="${size / 2}" cy="${size / 2}" r="${radius}" stroke-width="${strokeWidth}"
            stroke="${color}" stroke-dasharray="${circumference}" stroke-dashoffset="${offset}" />
        </svg>
        <div class="ring-label">
          <span class="ring-value">${label}</span>
          <span class="ring-text">${sublabel}</span>
        </div>
      </div>
    `;
  }
};
