// ═══════════════════════════════════════════
// REMINDERS — Local schedule and notification test
// ═══════════════════════════════════════════

const Reminders = {
  _timer: null,
  _schedulerStarted: false,

  render() {
    const permission = this.getPermission();
    const reminders = Store.getReminders().slice().sort((a, b) => {
      if (a.enabled !== b.enabled) return a.enabled ? -1 : 1;
      return this._nextOccurrence(a, new Date()) - this._nextOccurrence(b, new Date());
    });

    return `
      <div class="reminders-screen screen">
        <div class="screen-header">
          <div>
            <h1>🔔 Напоминания</h1>
            <p class="reminders-description">Задай время и короткий текст.</p>
          </div>
          <span class="badge badge-xp">${reminders.filter(item => item.enabled).length} активных</span>
        </div>

        <section class="card reminders-notification-panel" aria-labelledby="notification-panel-title">
          <div class="card-header">
            <div class="card-title" id="notification-panel-title">Системные уведомления</div>
            ${permission === 'granted'
              ? '<button class="btn btn-sm btn-secondary" onclick="Reminders.sendTest()">Отправить тест</button>'
              : permission === 'default'
                ? '<button class="btn btn-sm btn-coding" onclick="Reminders.requestPermission()">Разрешить</button>'
                : ''}
          </div>
          <div class="reminders-permission reminders-permission--${permission}">
            ${this._permissionMessage(permission)}
          </div>
          ${permission === 'denied' ? '<p class="reminders-hint">Разреши уведомления для LifeTracker в настройках iPhone.</p>' : ''}
        </section>

        <section class="card" aria-labelledby="reminder-create-title">
          <div class="card-header">
            <div class="card-title" id="reminder-create-title">Новое напоминание</div>
          </div>
          <form class="reminder-form" onsubmit="Reminders.add(event)">
            <div class="form-group">
              <label class="form-label" for="reminder-text">Текст</label>
              <input class="form-input" id="reminder-text" name="text" type="text" maxlength="160" placeholder="Например: выпить воды" required>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="form-label" for="reminder-at">Дата и время</label>
                <input class="form-input" id="reminder-at" name="scheduledAt" type="datetime-local" value="${this._defaultDateTime()}" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="reminder-repeat">Повтор</label>
                <select class="form-input" id="reminder-repeat" name="repeat">
                  <option value="once">Один раз</option>
                  <option value="daily">Каждый день</option>
                </select>
              </div>
            </div>
            <button class="btn btn-primary w-full" type="submit">Добавить напоминание</button>
          </form>
        </section>

        <section class="card" aria-labelledby="reminder-list-title">
          <div class="card-header">
            <div class="card-title" id="reminder-list-title">Мои напоминания</div>
            <span class="card-subtitle">${reminders.length}</span>
          </div>
          ${reminders.length ? `
            <ul class="reminder-list">
              ${reminders.map(reminder => this._renderReminder(reminder)).join('')}
            </ul>
          ` : '<div class="reminder-empty">Пока нет напоминаний</div>'}
        </section>

        <p class="reminders-hint">В этой тестовой версии расписание работает, пока LifeTracker открыт. Для уведомлений при закрытом приложении понадобится серверная отправка.</p>
      </div>
    `;
  },

  init() {
    this.startScheduler();
  },

  getPermission() {
    if (!('Notification' in window)) return 'unsupported';
    return Notification.permission;
  },

  _permissionMessage(permission) {
    if (permission === 'granted') return 'Уведомления разрешены. Нажми «Отправить тест», чтобы проверить показ.';
    if (permission === 'denied') return 'Уведомления отключены в настройках устройства.';
    if (permission === 'unsupported') return 'Этот браузер не поддерживает системные уведомления.';
    return 'На iPhone открой LifeTracker с экрана «Домой», затем разреши уведомления.';
  },

  _defaultDateTime() {
    const date = new Date(Date.now() + 60 * 60 * 1000);
    date.setSeconds(0, 0);
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
    return local.toISOString().slice(0, 16);
  },

  _dateKey(date) {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  },

  _escape(value) {
    return String(value).replace(/[&<>"']/g, char => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    })[char]);
  },

  _nextOccurrence(reminder, now) {
    const scheduled = new Date(reminder.scheduledAt);
    if (reminder.repeat !== 'daily' || scheduled > now) return scheduled;

    const occurrence = new Date(now);
    occurrence.setHours(scheduled.getHours(), scheduled.getMinutes(), 0, 0);
    if (reminder.lastNotifiedDate === this._dateKey(now)) {
      occurrence.setDate(occurrence.getDate() + 1);
    } else if (occurrence <= now) {
      return now;
    }
    return occurrence;
  },

  _renderReminder(reminder) {
    const date = new Date(this._nextOccurrence(reminder, new Date()));
    const dateLabel = reminder.repeat === 'daily'
      ? `Каждый день, ${date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}`
      : date.toLocaleString('ru-RU', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' });
    const completed = Boolean(reminder.completedAt);
    const disabled = !reminder.enabled || completed;
    return `
      <li class="reminder-item ${disabled ? 'is-disabled' : ''}">
        <button class="reminder-switch ${reminder.enabled && !completed ? 'is-on' : ''}" type="button" role="switch" aria-checked="${reminder.enabled && !completed}" aria-label="${reminder.enabled ? 'Отключить' : 'Включить'}: ${this._escape(reminder.text)}" onclick="Reminders.toggle('${reminder.id}')" ${completed ? 'disabled' : ''}>
          <span></span>
        </button>
        <span class="reminder-item-copy">
          <strong>${this._escape(reminder.text)}</strong>
          <small>${dateLabel}${completed ? ' · выполнено' : !reminder.enabled ? ' · отключено' : ''}</small>
        </span>
        <button class="btn btn-icon btn-ghost reminder-delete" type="button" aria-label="Удалить напоминание: ${this._escape(reminder.text)}" title="Удалить" onclick="Reminders.remove('${reminder.id}')">×</button>
      </li>
    `;
  },

  async requestPermission() {
    if (!('Notification' in window)) {
      Utils.showToast('Браузер не поддерживает системные уведомления', 'warning');
      return;
    }
    try {
      const permission = await Notification.requestPermission();
      App.refresh();
      if (permission === 'granted') Utils.showToast('Уведомления разрешены. Отправь тестовое уведомление.', 'success');
      else Utils.showToast('Разрешение на уведомления не выдано', 'warning');
    } catch {
      Utils.showToast('Не удалось запросить разрешение', 'warning');
    }
  },

  async sendTest() {
    const shown = await this._showNotification('Пробное уведомление. LifeTracker работает.', `lifetracker-test-${Date.now()}`);
    Utils.showToast(shown ? 'Тестовое уведомление отправлено' : 'Не удалось показать уведомление на этом устройстве', shown ? 'success' : 'warning');
  },

  async _showNotification(body, tag) {
    if (!('Notification' in window) || Notification.permission !== 'granted') {
      Utils.showToast('Сначала разреши системные уведомления', 'warning');
      return false;
    }
    try {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.ready;
        await registration.showNotification('LifeTracker', {
          body,
          tag,
          icon: './icons/icon-192.png',
          badge: './icons/icon-32.png',
          data: { url: './index.html#reminders' }
        });
      } else {
        new Notification('LifeTracker', { body, tag });
      }
      return true;
    } catch {
      return false;
    }
  },

  add(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = String(data.get('text') || '').trim();
    const localDateTime = String(data.get('scheduledAt') || '');
    const scheduledAt = new Date(localDateTime);
    if (!text || !localDateTime || Number.isNaN(scheduledAt.getTime()) || scheduledAt <= new Date()) {
      Utils.showToast('Выбери будущее время и введи текст', 'warning');
      return;
    }

    const reminders = Store.getReminders();
    reminders.unshift({
      id: Utils.uuid(),
      text,
      scheduledAt: scheduledAt.toISOString(),
      repeat: data.get('repeat') === 'daily' ? 'daily' : 'once',
      enabled: true
    });
    Store.saveReminders(reminders);
    this._scheduleNext();
    Utils.showToast('Напоминание добавлено', 'success');
    App.refresh();
  },

  toggle(id) {
    const reminders = Store.getReminders().map(reminder => reminder.id === id
      ? { ...reminder, enabled: !reminder.enabled, lastNotifiedDate: reminder.enabled ? reminder.lastNotifiedDate : undefined }
      : reminder);
    Store.saveReminders(reminders);
    this._scheduleNext();
    App.refresh();
  },

  remove(id) {
    Store.saveReminders(Store.getReminders().filter(reminder => reminder.id !== id));
    this._scheduleNext();
    App.refresh();
  },

  startScheduler() {
    if (this._schedulerStarted) return;
    this._schedulerStarted = true;
    this._scheduleNext();
  },

  _scheduleNext() {
    if (this._timer) clearTimeout(this._timer);
    this._timer = null;
    const now = new Date();
    const next = Store.getReminders()
      .filter(reminder => reminder.enabled && !reminder.completedAt)
      .map(reminder => this._nextOccurrence(reminder, now))
      .filter(date => Number.isFinite(date.getTime()))
      .reduce((earliest, date) => !earliest || date < earliest ? date : earliest, null);
    if (!next) return;

    const maxDelay = 2_147_000_000;
    const delay = Math.min(Math.max(0, next.getTime() - now.getTime()), maxDelay);
    this._timer = setTimeout(() => {
      this._timer = null;
      if (delay === maxDelay && next.getTime() > Date.now()) {
        this._scheduleNext();
        return;
      }
      this._deliverDue();
    }, delay);
  },

  _deliverDue() {
    const now = new Date();
    const today = this._dateKey(now);
    const reminders = Store.getReminders();
    const due = reminders.filter(reminder => {
      if (!reminder.enabled || reminder.completedAt) return false;
      const scheduled = new Date(reminder.scheduledAt);
      if (!Number.isFinite(scheduled.getTime()) || scheduled > now) return false;
      if (reminder.repeat !== 'daily') return true;
      const dueToday = now.getHours() > scheduled.getHours() ||
        (now.getHours() === scheduled.getHours() && now.getMinutes() >= scheduled.getMinutes());
      return dueToday && reminder.lastNotifiedDate !== today;
    });

    if (due.length) {
      const dueIds = new Set(due.map(reminder => reminder.id));
      Store.saveReminders(reminders.map(reminder => {
        if (!dueIds.has(reminder.id)) return reminder;
        return {
          ...reminder,
          lastNotifiedDate: today,
          ...(reminder.repeat === 'once' ? { enabled: false, completedAt: now.toISOString() } : {})
        };
      }));

      due.forEach(reminder => {
        void this._showNotification(reminder.text, reminder.id).then(shown => {
          if (!shown) Utils.showToast(`Напоминание: ${this._escape(reminder.text)}`, 'info', 8000);
        });
      });
    }

    this._scheduleNext();
  }
};
