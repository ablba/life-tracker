// ═══════════════════════════════════════════
// STORE — localStorage data layer
// ═══════════════════════════════════════════

const Store = {
  _cache: {},

  // ── Core localStorage API ──
  _get(key) {
    if (this._cache[key] !== undefined) return this._cache[key];
    try {
      const raw = localStorage.getItem(`lt_${key}`);
      const val = raw ? JSON.parse(raw) : null;
      this._cache[key] = val;
      return val;
    } catch {
      return null;
    }
  },

  _set(key, value) {
    this._cache[key] = value;
    localStorage.setItem(`lt_${key}`, JSON.stringify(value));
  },

  getReminders() {
    return this._get('reminders') || [];
  },

  saveReminders(reminders) {
    this._set('reminders', reminders);
  },

  // ══════════════════════════════════════
  // PROFILE
  // ══════════════════════════════════════
  getProfile() {
    return this._get('profile') || {
      name: 'Игрок',
      height: 0,
      weight: 0,
      age: 0,
      mood: 'focused',
      createdAt: Utils.today()
    };
  },

  saveProfile(data) {
    const current = this.getProfile();
    const history = this.getProfileHistory();

    // Track changes
    for (const key of ['name', 'height', 'weight', 'age', 'mood']) {
      if (data[key] !== undefined && data[key] !== current[key]) {
        history.push({
          date: Utils.today(),
          time: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
          field: key,
          oldValue: current[key],
          newValue: data[key]
        });
      }
    }

    this._set('profile_history', history);
    this._set('profile', { ...current, ...data });
  },

  getProfileHistory() {
    return this._get('profile_history') || [];
  },

  // ══════════════════════════════════════
  // SKILLS (XP & Levels)
  // ══════════════════════════════════════
  getSkill(skillName) {
    return this._get(`skill_${skillName}`) || { xp: 0, level: 1 };
  },

  saveSkill(skillName, data) {
    this._set(`skill_${skillName}`, data);
  },

  getTotalXP() {
    const coding = this.getSkill('coding');
    const fitness = this.getSkill('fitness');
    const reading = this.getSkill('reading');
    return Math.floor((coding.xp + fitness.xp + reading.xp) * 0.3);
  },

  getTotalLevel() {
    let totalXP = this.getTotalXP();
    let level = 1;
    while (totalXP >= XP.xpForLevel(level)) {
      totalXP -= XP.xpForLevel(level);
      level++;
    }
    return { level, currentXP: totalXP, neededXP: XP.xpForLevel(level) };
  },

  // ══════════════════════════════════════
  // CODING
  // ══════════════════════════════════════
  getCodingEntry(date) {
    const entries = this._get('coding_entries') || {};
    return entries[date] || { date, minutes: 0, notes: '' };
  },

  saveCodingEntry(date, data) {
    const entries = this._get('coding_entries') || {};
    entries[date] = { ...entries[date], ...data, date };
    this._set('coding_entries', entries);
  },

  getCodingEntries() {
    return this._get('coding_entries') || {};
  },

  // ── Coding Topics (Spaced Repetition) ──
  getTopics() {
    return this._get('coding_topics') || [];
  },

  addTopic(title) {
    const topics = this.getTopics();
    const topic = {
      id: Utils.uuid(),
      title,
      createdAt: Utils.today(),
      status: 'new',
      nextReview: Utils.addDays(Utils.today(), 1),
      reviewCount: 0,
      intervals: [1, 3, 7, 14, 30]
    };
    topics.push(topic);
    this._set('coding_topics', topics);
    return topic;
  },

  reviewTopic(topicId) {
    const topics = this.getTopics();
    const topic = topics.find(t => t.id === topicId);
    if (!topic) return null;

    topic.reviewCount++;

    if (topic.reviewCount >= topic.intervals.length) {
      topic.status = 'learned';
      topic.nextReview = null;
    } else {
      topic.status = 'reviewing';
      const nextInterval = topic.intervals[topic.reviewCount];
      topic.nextReview = Utils.addDays(Utils.today(), nextInterval);
    }

    this._set('coding_topics', topics);
    return topic;
  },

  deleteTopic(topicId) {
    const topics = this.getTopics().filter(t => t.id !== topicId);
    this._set('coding_topics', topics);
  },

  getDueTopics() {
    const today = Utils.today();
    return this.getTopics().filter(t =>
      t.status !== 'learned' && t.nextReview && t.nextReview <= today
    );
  },

  getUpcomingReviews(days = 7) {
    const futureDate = Utils.addDays(Utils.today(), days);
    return this.getTopics()
      .filter(t => t.status !== 'learned' && t.nextReview && t.nextReview <= futureDate)
      .sort((a, b) => a.nextReview.localeCompare(b.nextReview));
  },

  // ══════════════════════════════════════
  // FITNESS
  // ══════════════════════════════════════
  getFitnessEntry(date) {
    const entries = this._get('fitness_entries') || {};
    return entries[date] || { date, exercises: [], planCompleted: false };
  },

  saveFitnessEntry(date, data) {
    const entries = this._get('fitness_entries') || {};
    entries[date] = { ...entries[date], ...data, date };
    this._set('fitness_entries', entries);
  },

  getFitnessEntries() {
    return this._get('fitness_entries') || {};
  },

  addExercise(date, exercise) {
    const entry = this.getFitnessEntry(date);
    exercise.id = Utils.uuid();
    exercise.completed = false;
    entry.exercises.push(exercise);
    this.saveFitnessEntry(date, entry);
    return exercise;
  },

  toggleExercise(date, exerciseId) {
    const entry = this.getFitnessEntry(date);
    const ex = entry.exercises.find(e => e.id === exerciseId);
    if (ex) {
      ex.completed = !ex.completed;
      entry.planCompleted = entry.exercises.length > 0 && entry.exercises.every(e => e.completed);
      this.saveFitnessEntry(date, entry);
    }
    return entry;
  },

  removeExercise(date, exerciseId) {
    const entry = this.getFitnessEntry(date);
    entry.exercises = entry.exercises.filter(e => e.id !== exerciseId);
    entry.planCompleted = entry.exercises.length > 0 && entry.exercises.every(e => e.completed);
    this.saveFitnessEntry(date, entry);
  },

  // ── Morning Plan Template ──
  getMorningPlan() {
    return this._get('morning_plan') || [];
  },

  saveMorningPlan(plan) {
    this._set('morning_plan', plan);
  },

  applyMorningPlan(date) {
    const plan = this.getMorningPlan();
    const entry = this.getFitnessEntry(date);
    if (entry.exercises.length === 0) {
      entry.exercises = plan.map(p => ({
        ...p,
        id: Utils.uuid(),
        completed: false
      }));
      this.saveFitnessEntry(date, entry);
    }
    return entry;
  },

  // ══════════════════════════════════════
  // READING
  // ══════════════════════════════════════
  getBooks() {
    return this._get('books') || [];
  },

  addBook(title, author, totalPages) {
    const books = this.getBooks();
    const book = {
      id: Utils.uuid(),
      title,
      author,
      totalPages: parseInt(totalPages),
      readPages: 0,
      status: 'reading',
      dailyLog: [],
      createdAt: Utils.today()
    };
    books.push(book);
    this._set('books', books);
    return book;
  },

  logPages(bookId, pages) {
    const books = this.getBooks();
    const book = books.find(b => b.id === bookId);
    if (!book) return null;

    const pagesNum = parseInt(pages);
    book.readPages = Math.min(book.readPages + pagesNum, book.totalPages);

    // Add to daily log
    const today = Utils.today();
    const todayLog = book.dailyLog.find(l => l.date === today);
    if (todayLog) {
      todayLog.pages += pagesNum;
    } else {
      book.dailyLog.push({ date: today, pages: pagesNum });
    }

    // Auto-complete
    if (book.readPages >= book.totalPages) {
      book.status = 'completed';
    }

    this._set('books', books);
    return book;
  },

  updateBookStatus(bookId, status) {
    const books = this.getBooks();
    const book = books.find(b => b.id === bookId);
    if (book) {
      book.status = status;
      this._set('books', books);
    }
    return book;
  },

  deleteBook(bookId) {
    const books = this.getBooks().filter(b => b.id !== bookId);
    this._set('books', books);
  },

  getTodayReadPages() {
    const today = Utils.today();
    return this.getBooks().reduce((sum, book) => {
      const todayLog = book.dailyLog.find(l => l.date === today);
      return sum + (todayLog ? todayLog.pages : 0);
    }, 0);
  },

  // ══════════════════════════════════════
  // STREAKS
  // ══════════════════════════════════════
  getStreak() {
    return this._get('streak') || {
      current: 0,
      longest: 0,
      lastActiveDate: null
    };
  },

  updateStreak() {
    const streak = this.getStreak();
    const today = Utils.today();

    if (streak.lastActiveDate === today) return streak;

    if (streak.lastActiveDate === Utils.addDays(today, -1)) {
      streak.current++;
    } else if (streak.lastActiveDate !== today) {
      streak.current = 1;
    }

    streak.lastActiveDate = today;
    streak.longest = Math.max(streak.longest, streak.current);
    this._set('streak', streak);

    // Check streak achievements
    XP.checkStreakAchievements(streak.current);

    return streak;
  },

  // ══════════════════════════════════════
  // ACHIEVEMENTS
  // ══════════════════════════════════════
  getAchievements() {
    return this._get('achievements') || [];
  },

  unlockAchievement(id) {
    const achievements = this.getAchievements();
    if (!achievements.includes(id)) {
      achievements.push(id);
      this._set('achievements', achievements);
      return true;
    }
    return false;
  },

  // ══════════════════════════════════════
  // DAILY / WEEKLY GOALS
  // ══════════════════════════════════════
  getGoals() {
    return this._get('goals') || {
      daily: {
        codingMinutes: 480,
        fitnessComplete: true,
        readingPages: 30
      },
      weekly: {
        codingHours: 40,
        workouts: 5,
        pagesRead: 150
      }
    };
  },

  saveGoals(goals) {
    this._set('goals', goals);
  },

  getDailyProgress() {
    const today = Utils.today();
    const goals = this.getGoals();
    const coding = this.getCodingEntry(today);
    const fitness = this.getFitnessEntry(today);
    const readPages = this.getTodayReadPages();

    return {
      coding: {
        current: coding.minutes,
        target: goals.daily.codingMinutes,
        percent: Math.min(100, Math.round((coding.minutes / goals.daily.codingMinutes) * 100))
      },
      fitness: {
        current: fitness.planCompleted ? 1 : 0,
        target: 1,
        percent: fitness.planCompleted ? 100 : (fitness.exercises.filter(e => e.completed).length / Math.max(1, fitness.exercises.length)) * 100
      },
      reading: {
        current: readPages,
        target: goals.daily.readingPages,
        percent: Math.min(100, Math.round((readPages / goals.daily.readingPages) * 100))
      }
    };
  },

  getWeeklyProgress() {
    const goals = this.getGoals();
    const weekDates = Utils.getWeekDates();
    const codingEntries = this.getCodingEntries();
    const fitnessEntries = this.getFitnessEntries();

    let totalCodingMinutes = 0;
    let totalWorkouts = 0;
    let totalPages = 0;

    for (const date of weekDates) {
      if (codingEntries[date]) totalCodingMinutes += codingEntries[date].minutes;
      if (fitnessEntries[date] && fitnessEntries[date].planCompleted) totalWorkouts++;
    }

    const books = this.getBooks();
    for (const book of books) {
      for (const log of book.dailyLog) {
        if (weekDates.includes(log.date)) {
          totalPages += log.pages;
        }
      }
    }

    return {
      coding: {
        current: Math.round(totalCodingMinutes / 60),
        target: goals.weekly.codingHours,
        percent: Math.min(100, Math.round((totalCodingMinutes / 60 / goals.weekly.codingHours) * 100))
      },
      fitness: {
        current: totalWorkouts,
        target: goals.weekly.workouts,
        percent: Math.min(100, Math.round((totalWorkouts / goals.weekly.workouts) * 100))
      },
      reading: {
        current: totalPages,
        target: goals.weekly.pagesRead,
        percent: Math.min(100, Math.round((totalPages / goals.weekly.pagesRead) * 100))
      }
    };
  },

  // ══════════════════════════════════════
  // ACTIVITY MAP (for heatmap)
  // ══════════════════════════════════════
  getActivityMap() {
    const codingEntries = this.getCodingEntries();
    const fitnessEntries = this.getFitnessEntries();
    const map = {};

    for (const [date, entry] of Object.entries(codingEntries)) {
      map[date] = (map[date] || 0) + entry.minutes;
    }
    for (const [date, entry] of Object.entries(fitnessEntries)) {
      if (entry.exercises && entry.exercises.some(e => e.completed)) {
        map[date] = (map[date] || 0) + 60;
      }
    }

    const books = this.getBooks();
    for (const book of books) {
      for (const log of book.dailyLog) {
        map[log.date] = (map[log.date] || 0) + log.pages * 2;
      }
    }

    return map;
  },

  // ══════════════════════════════════════
  // TIMER STATE
  // ══════════════════════════════════════
  getTimerState() {
    return this._get('timer') || { running: false, startTime: null, elapsed: 0 };
  },

  saveTimerState(state) {
    this._set('timer', state);
  },

  // ══════════════════════════════════════
  // DATA EXPORT/RESET
  // ══════════════════════════════════════
  exportData() {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith('lt_')) {
        data[key] = localStorage.getItem(key);
      }
    }
    return JSON.stringify(data, null, 2);
  },

  importData(json) {
    try {
      const data = JSON.parse(json);
      for (const [key, value] of Object.entries(data)) {
        localStorage.setItem(key, value);
      }
      this._cache = {};
      return true;
    } catch {
      return false;
    }
  },

  resetAll() {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith('lt_')) keys.push(key);
    }
    keys.forEach(k => localStorage.removeItem(k));
    this._cache = {};
  }
};
