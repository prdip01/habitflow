/* ====================================================
   ANALYTICS — Compute stats from habit data
   ==================================================== */

const Analytics = {

  /** Total habits checked on a specific day */
  dayTotal(data, habits, day) {
    return habits.reduce((sum, h) => sum + (HS.isChecked(data, h.id, day) ? 1 : 0), 0);
  },

  /** Array of day totals [day1count, day2count, ...] length = daysInMonth */
  dayTotals(data, habits, daysInMonth) {
    return Array.from({ length: daysInMonth }, (_, i) =>
      Analytics.dayTotal(data, habits, i + 1)
    );
  },

  /** How many times a habit was checked across daysInMonth */
  habitCount(data, habitId, daysInMonth) {
    let count = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      if (HS.isChecked(data, habitId, d)) count++;
    }
    return count;
  },

  /** Longest consecutive streak for a habit */
  longestStreak(data, habitId, daysInMonth) {
    let max = 0, cur = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      if (HS.isChecked(data, habitId, d)) {
        cur++;
        max = Math.max(max, cur);
      } else {
        cur = 0;
      }
    }
    return max;
  },

  /** Current streak (from today backwards) */
  currentStreak(data, habitId, daysInMonth, today) {
    let streak = 0;
    const cap = Math.min(today, daysInMonth);
    for (let d = cap; d >= 1; d--) {
      if (HS.isChecked(data, habitId, d)) streak++;
      else break;
    }
    return streak;
  },

  /**
   * Weekly totals — 5 buckets (days 1-7, 8-14, 15-21, 22-28, 29-31)
   * Returns array of {possible, actual, pct} per week
   */
  weeklyStats(data, habits, daysInMonth) {
    const weeks = [];
    const bands = [[1,7],[8,14],[15,21],[22,28],[29,31]];
    for (const [start, end] of bands) {
      let actual = 0, possible = 0;
      for (let d = start; d <= Math.min(end, daysInMonth); d++) {
        actual += Analytics.dayTotal(data, habits, d);
        possible += habits.length;
      }
      const pct = possible > 0 ? (actual / possible) * 100 : 0;
      weeks.push({ actual, possible, pct });
    }
    return weeks;
  },

  /**
   * Monthly overall completion %
   */
  monthPct(data, habits, daysInMonth) {
    const total = habits.length * daysInMonth;
    if (total === 0) return 0;
    let checked = 0;
    for (const h of habits) checked += Analytics.habitCount(data, h.id, daysInMonth);
    return (checked / total) * 100;
  },

  /**
   * Per-habit stats sorted by completion desc (for top 10)
   */
  topHabits(data, habits, daysInMonth) {
    return habits
      .map(h => {
        const count = Analytics.habitCount(data, h.id, daysInMonth);
        const pct = daysInMonth > 0 ? (count / daysInMonth) * 100 : 0;
        const goal = HS.getGoal(data, h.id, daysInMonth);
        const streak = Analytics.longestStreak(data, h.id, daysInMonth);
        return { ...h, count, pct, goal, streak };
      })
      .sort((a, b) => b.pct - a.pct);
  },

  /**
   * Full stats summary used for rendering
   */
  compute(data, habits, daysInMonth) {
    const days = Analytics.dayTotals(data, habits, daysInMonth);
    const weeks = Analytics.weeklyStats(data, habits, daysInMonth);
    const mPct = Analytics.monthPct(data, habits, daysInMonth);
    const top = Analytics.topHabits(data, habits, daysInMonth);

    const totalChecked = days.reduce((a, b) => a + b, 0);
    const totalPossible = habits.length * daysInMonth;

    return { days, weeks, mPct, top, totalChecked, totalPossible };
  },
};
