/* ====================================================
   HABIT DATA MANAGEMENT (localStorage)
   ==================================================== */

const HABIT_COLORS = [
  '#ff4d6d','#4da3ff','#00e6c3','#ffcc00',
  '#aa80ff','#ffb366','#33ff99','#ff80aa',
  '#0073e6','#e60026','#00a68d','#ccaa00',
];

const DEFAULT_HABITS = [
  { name: 'Review class notes',      color: '#ff4d6d' },
  { name: 'Complete assignments',    color: '#4da3ff' },
  { name: 'Organize study desk',     color: '#00e6c3' },
  { name: 'Read 10 pages of a book', color: '#ffcc00' },
  { name: 'Exercise for 30 minutes', color: '#aa80ff' },
  { name: 'Drink 8 glasses of water',color: '#ffb366' },
  { name: 'Plan next day\'s schedule',color: '#4da3ff' },
  { name: 'Meditate for 10 minutes', color: '#ff4d6d' },
  { name: 'Check emails & updates',  color: '#00e6c3' },
  { name: 'Practice language skills',color: '#ffcc00' },
  { name: 'Review flashcards',       color: '#aa80ff' },
  { name: 'Write in a journal',      color: '#ffb366' },
  { name: 'Solve practice problems', color: '#33ff99' },
  { name: 'Connect with a classmate',color: '#ff80aa' },
];

const HS = {
  HABITS_KEY: 'hf_habits',
  DATA_KEY: (y, m) => `hf_data_${y}_${m}`,

  /** Load global habits list */
  loadHabits() {
    try {
      const raw = localStorage.getItem(HS.HABITS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    // Seed defaults
    const habits = DEFAULT_HABITS.map((h, i) => ({
      id: 'h' + Date.now() + i,
      name: h.name,
      color: h.color,
    }));
    HS.saveHabits(habits);
    return habits;
  },

  saveHabits(habits) {
    localStorage.setItem(HS.HABITS_KEY, JSON.stringify(habits));
  },

  addHabit(name, color) {
    const habits = HS.loadHabits();
    if (habits.length >= 25) return null;
    const h = { id: 'h' + Date.now(), name: name.trim(), color };
    habits.push(h);
    HS.saveHabits(habits);
    return h;
  },

  updateHabit(id, name, color) {
    const habits = HS.loadHabits();
    const h = habits.find(x => x.id === id);
    if (!h) return;
    h.name = name.trim();
    h.color = color;
    HS.saveHabits(habits);
  },

  deleteHabit(id) {
    const habits = HS.loadHabits().filter(h => h.id !== id);
    HS.saveHabits(habits);
  },

  /** Load per-month data */
  loadMonthData(year, month) {
    try {
      const raw = localStorage.getItem(HS.DATA_KEY(year, month));
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { goals: {}, checked: {} };
  },

  saveMonthData(year, month, data) {
    localStorage.setItem(HS.DATA_KEY(year, month), JSON.stringify(data));
  },

  /** Toggle a checkbox. Returns new checked state. */
  toggleCheck(year, month, habitId, day) {
    const data = HS.loadMonthData(year, month);
    const key = `${habitId}_${day}`;
    data.checked[key] = !data.checked[key];
    HS.saveMonthData(year, month, data);
    return data.checked[key];
  },

  isChecked(data, habitId, day) {
    return !!data.checked[`${habitId}_${day}`];
  },

  setGoal(year, month, habitId, goal) {
    const data = HS.loadMonthData(year, month);
    data.goals[habitId] = parseInt(goal, 10) || 20;
    HS.saveMonthData(year, month, data);
  },

  getGoal(data, habitId, daysInMonth) {
    return data.goals[habitId] ?? Math.round(daysInMonth * 0.7);
  },

  /** Export all data as JSON */
  exportAll() {
    const out = { habits: HS.loadHabits(), months: {} };
    for (let k in localStorage) {
      if (k.startsWith('hf_data_')) {
        try { out.months[k] = JSON.parse(localStorage.getItem(k)); } catch (e) {}
      }
    }
    return out;
  },

  /** Import from JSON blob */
  importAll(json) {
    if (json.habits) HS.saveHabits(json.habits);
    if (json.months) {
      for (let k in json.months) {
        localStorage.setItem(k, JSON.stringify(json.months[k]));
      }
    }
  },
};
