/* ====================================================
   CALENDAR UTILITIES
   ==================================================== */

const Cal = {
  MONTH_NAMES: ['January','February','March','April','May','June',
                 'July','August','September','October','November','December'],
  MONTH_SHORT: ['Jan','Feb','Mar','Apr','May','Jun',
                 'Jul','Aug','Sep','Oct','Nov','Dec'],
  DAY_LETTERS: ['S','M','T','W','T','F','S'], // Sun=0

  /** Days in a given month (1-indexed month here uses JS Date) */
  daysInMonth(year, month) {
    return new Date(year, month + 1, 0).getDate();
  },

  /** Day-of-week (0=Sun) for day 1 of given month */
  firstDayOfWeek(year, month) {
    return new Date(year, month, 1).getDay();
  },

  /** Which 7-day band (1-5) does a given day fall into? (1-indexed day) */
  weekBand(day) {
    return Math.ceil(day / 7);
  },

  /** Weekday letter for a given 1-indexed day in month */
  dayLetter(year, month, day) {
    const dow = new Date(year, month, day).getDay();
    return Cal.DAY_LETTERS[dow];
  },

  /** Is this a weekend day? */
  isWeekend(year, month, day) {
    const dow = new Date(year, month, day).getDay();
    return dow === 0 || dow === 6;
  },

  /** Is this today? */
  isToday(year, month, day) {
    const now = new Date();
    return now.getFullYear() === year && now.getMonth() === month && now.getDate() === day;
  },

  /** Build array of days [1..N] with metadata */
  buildDays(year, month) {
    const total = Cal.daysInMonth(year, month);
    return Array.from({ length: total }, (_, i) => {
      const day = i + 1;
      return {
        day,
        letter: Cal.dayLetter(year, month, day),
        weekend: Cal.isWeekend(year, month, day),
        today: Cal.isToday(year, month, day),
        band: Cal.weekBand(day),
      };
    });
  },

  /** Group days into weeks (arrays of up to 7) */
  groupByWeek(days) {
    const weeks = [];
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }
    return weeks;
  },

  /** Populate year select (current year ±5) */
  populateYearSelect(selectEl, currentYear) {
    selectEl.innerHTML = '';
    for (let y = currentYear - 2; y <= currentYear + 5; y++) {
      const opt = document.createElement('option');
      opt.value = y;
      opt.textContent = y;
      if (y === currentYear) opt.selected = true;
      selectEl.appendChild(opt);
    }
  },

  monthName(month) { return Cal.MONTH_NAMES[month]; },
};
