// ═══════════════════════════════════════════
// XP — Level & Achievement System
// ═══════════════════════════════════════════

const XP = {
  // ── Level Curve ──
  // XP needed for level N → N+1 = floor(100 * N * 1.5)
  xpForLevel(level) {
    return Math.floor(100 * level * 1.5);
  },

  getLevelInfo(skillName) {
    const skill = Store.getSkill(skillName);
    let xp = skill.xp;
    let level = 1;

    while (xp >= this.xpForLevel(level)) {
      xp -= this.xpForLevel(level);
      level++;
    }

    return {
      level,
      currentXP: xp,
      neededXP: this.xpForLevel(level),
      totalXP: skill.xp,
      percent: Math.round((xp / this.xpForLevel(level)) * 100)
    };
  },

  // ── Award XP ──
  // Returns { skillXP, totalBefore, totalAfter, leveledUp, newLevel }
  awardXP(skillName, amount, source) {
    const skill = Store.getSkill(skillName);
    const levelBefore = this.getLevelInfo(skillName).level;

    skill.xp += amount;
    Store.saveSkill(skillName, skill);

    const levelAfter = this.getLevelInfo(skillName).level;
    const leveledUp = levelAfter > levelBefore;

    // Show notifications
    Utils.showXPPopup(amount);
    Utils.showXPToast(amount, source);

    if (leveledUp) {
      setTimeout(() => {
        Utils.showToast(`🎉 Level Up! ${skillName} → Level ${levelAfter}`, 'achievement', 4000);
      }, 500);
      this.checkLevelAchievements(skillName, levelAfter);
    }

    // Update streak
    Store.updateStreak();

    return { amount, levelBefore, levelAfter, leveledUp };
  },

  // ══════════════════════════════════════
  // XP REWARDS TABLE
  // ══════════════════════════════════════

  // Coding XP
  rewardCodingHour() {
    return this.awardXP('coding', 25, 'за час кода');
  },

  rewardCodingBonus() {
    return this.awardXP('coding', 50, 'бонус 8+ часов');
  },

  rewardTopicReview() {
    return this.awardXP('coding', 15, 'повторение темы');
  },

  rewardTopicLearned() {
    return this.awardXP('coding', 100, 'тема изучена!');
  },

  // Fitness XP
  rewardExerciseComplete() {
    return this.awardXP('fitness', 20, 'упражнение');
  },

  rewardPlanComplete() {
    return this.awardXP('fitness', 50, 'план завершён!');
  },

  // Reading XP
  rewardReading10Pages() {
    return this.awardXP('reading', 15, 'за 10 страниц');
  },

  rewardBookComplete() {
    return this.awardXP('reading', 200, 'книга завершена!');
  },

  // Streak XP
  rewardStreak(days) {
    const streakRewards = {
      3: { xp: 30, msg: '3 дня подряд 🔥' },
      7: { xp: 100, msg: '7 дней подряд 🔥🔥' },
      14: { xp: 200, msg: '14 дней подряд ⚡' },
      30: { xp: 500, msg: '30 дней подряд 🌟' }
    };

    const reward = streakRewards[days];
    if (reward) {
      // Distribute streak XP across all skills equally
      const perSkill = Math.floor(reward.xp / 3);
      this.awardXP('coding', perSkill, reward.msg);
      this.awardXP('fitness', perSkill, reward.msg);
      this.awardXP('reading', reward.xp - perSkill * 2, reward.msg);
    }
  },

  // ══════════════════════════════════════
  // ACHIEVEMENTS
  // ══════════════════════════════════════

  ACHIEVEMENTS: [
    { id: 'first_flame', name: 'Первая искра', desc: 'Первый день активности', icon: '🔥', condition: () => true },
    { id: 'streak_3', name: 'В огне', desc: '3 дня подряд', icon: '🔥', condition: (s) => s >= 3 },
    { id: 'streak_7', name: 'Не остановить', desc: '7 дней подряд', icon: '🔥', condition: (s) => s >= 7 },
    { id: 'streak_14', name: 'Дисциплина', desc: '14 дней подряд', icon: '⚡', condition: (s) => s >= 14 },
    { id: 'streak_30', name: 'Воин месяца', desc: '30 дней подряд', icon: '⚡', condition: (s) => s >= 30 },
    { id: 'code_5', name: 'Code Newbie', desc: 'Level 5 в программировании', icon: '💻' },
    { id: 'code_15', name: 'Code Master', desc: 'Level 15 в программировании', icon: '💻' },
    { id: 'fit_5', name: 'Fit Start', desc: 'Level 5 в фитнесе', icon: '💪' },
    { id: 'fit_15', name: 'Iron Body', desc: 'Level 15 в фитнесе', icon: '💪' },
    { id: 'bookworm', name: 'Книжный червь', desc: '3 книги завершены', icon: '📚' },
    { id: 'scholar', name: 'Учёный', desc: '10 книг завершены', icon: '📚' },
    { id: 'memory_pro', name: 'Memory Pro', desc: '10 тем изучено', icon: '🧠' },
    { id: 'renaissance', name: 'Renaissance', desc: 'Level 10+ во всех навыках', icon: '🌟' },
    { id: 'first_book', name: 'Первая книга', desc: 'Завершена первая книга', icon: '📖' },
    { id: 'first_workout', name: 'Первый раз', desc: 'Первая тренировка', icon: '🏋️' },
  ],

  checkStreakAchievements(currentStreak) {
    if (currentStreak >= 1) this._unlock('first_flame');
    if (currentStreak >= 3) { this._unlock('streak_3'); this.rewardStreak(3); }
    if (currentStreak >= 7) { this._unlock('streak_7'); this.rewardStreak(7); }
    if (currentStreak >= 14) { this._unlock('streak_14'); this.rewardStreak(14); }
    if (currentStreak >= 30) { this._unlock('streak_30'); this.rewardStreak(30); }
  },

  checkLevelAchievements(skill, level) {
    if (skill === 'coding' && level >= 5) this._unlock('code_5');
    if (skill === 'coding' && level >= 15) this._unlock('code_15');
    if (skill === 'fitness' && level >= 5) this._unlock('fit_5');
    if (skill === 'fitness' && level >= 15) this._unlock('fit_15');

    // Check renaissance
    const codingLvl = this.getLevelInfo('coding').level;
    const fitnessLvl = this.getLevelInfo('fitness').level;
    const readingLvl = this.getLevelInfo('reading').level;
    if (codingLvl >= 10 && fitnessLvl >= 10 && readingLvl >= 10) {
      this._unlock('renaissance');
    }
  },

  checkBookAchievements() {
    const completed = Store.getBooks().filter(b => b.status === 'completed').length;
    if (completed >= 1) this._unlock('first_book');
    if (completed >= 3) this._unlock('bookworm');
    if (completed >= 10) this._unlock('scholar');
  },

  checkTopicAchievements() {
    const learned = Store.getTopics().filter(t => t.status === 'learned').length;
    if (learned >= 10) this._unlock('memory_pro');
  },

  checkFitnessAchievements() {
    this._unlock('first_workout');
  },

  _unlock(id) {
    if (Store.unlockAchievement(id)) {
      const ach = this.ACHIEVEMENTS.find(a => a.id === id);
      if (ach) {
        Utils.showAchievementToast(`${ach.icon} ${ach.name}`);
      }
    }
  },

  getAchievementsList() {
    const unlocked = Store.getAchievements();
    return this.ACHIEVEMENTS.map(a => ({
      ...a,
      unlocked: unlocked.includes(a.id)
    }));
  }
};
