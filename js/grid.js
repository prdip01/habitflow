/* ====================================================
   GRID RENDERER — Builds the habit table + progress sidebar
   ==================================================== */

const Grid = {

  /** Render the full habit grid table */
  render(habits, data, year, month, daysInMonth) {
    const table = document.getElementById('habit-grid');
    if (!table) return;

    const days = Cal.buildDays(year, month);
    const today = new Date();
    const isCurrentMonth = today.getFullYear() === year && today.getMonth() === month;
    const todayDay = isCurrentMonth ? today.getDate() : -1;

    table.innerHTML = '';

    // ---- COLGROUP (forces fixed column widths matching the chart alignment) ----
    const colgroup = document.createElement('colgroup');
    const c1 = document.createElement('col'); 
    c1.style.width = '26px'; 
    colgroup.appendChild(c1);
    
    const c2 = document.createElement('col'); 
    c2.style.width = '145px'; 
    colgroup.appendChild(c2);
    
    // 30 day columns share the remaining 100% of the table width equally
    days.forEach(() => {
      const c = document.createElement('col');
      colgroup.appendChild(c);
    });
    table.appendChild(colgroup);

    // ---- HEADER ROWS ----
    const thead = document.createElement('thead');

    // Row 1: Week labels
    const rowWeek = document.createElement('tr');
    rowWeek.className = 'row-week-label';
    // stub cells
    ['',''].forEach(() => {
      const th = document.createElement('th'); rowWeek.appendChild(th);
    });
    // group days into bands
    const bands = [[1,7],[8,14],[15,21],[22,28],[29,31]];
    bands.forEach((range, bi) => {
      const [start, end] = range;
      const count = Math.min(end, daysInMonth) - start + 1;
      if (count <= 0) return;
      const th = document.createElement('th');
      th.colSpan = count;
      th.textContent = `week ${bi + 1}`;
      th.className = `wh-${bi + 1}`;
      rowWeek.appendChild(th);
    });
    thead.appendChild(rowWeek);

    // Row 2: Day letters
    const rowLetter = document.createElement('tr');
    rowLetter.className = 'row-day-letter';
    ['',''].forEach(() => {
      const th = document.createElement('th'); rowLetter.appendChild(th);
    });
    days.forEach(d => {
      const th = document.createElement('th');
      th.textContent = d.letter;
      th.className = `wh-${d.band}${d.today ? ' today-col' : ''}`;
      th.style.color = d.weekend ? '' : '';
      rowLetter.appendChild(th);
    });
    thead.appendChild(rowLetter);

    // Row 3: Day numbers
    const rowNum = document.createElement('tr');
    rowNum.className = 'row-day-num';
    ['',''].forEach(() => {
      const th = document.createElement('th'); rowNum.appendChild(th);
    });
    days.forEach(d => {
      const th = document.createElement('th');
      th.className = `wh-${d.band}${d.today ? ' today-col' : ''}`;
      if (d.today) {
        th.innerHTML = `<span class="day-num-inner">${d.day}</span>`;
      } else {
        th.textContent = d.day;
      }
      rowNum.appendChild(th);
    });
    thead.appendChild(rowNum);

    table.appendChild(thead);

    // ---- BODY ROWS ----
    const tbody = document.createElement('tbody');

    habits.forEach((habit, idx) => {
      const tr = document.createElement('tr');
      tr.className = 'habit-row';
      tr.dataset.habitId = habit.id;

      // Number cell
      const tdNum = document.createElement('td');
      tdNum.className = 'cell-num-sticky';
      tdNum.textContent = idx + 1;
      tr.appendChild(tdNum);

      // Name cell
      const tdName = document.createElement('td');
      tdName.className = 'cell-name-sticky';
      tdName.dataset.habitId = habit.id;

      const nameText = document.createElement('span');
      nameText.className = 'habit-name-text';
      nameText.textContent = habit.name;
      nameText.title = habit.name;
      
      const actions = document.createElement('div');
      actions.className = 'habit-actions';
      actions.innerHTML = `
        <button class="action-btn action-edit" data-id="${habit.id}" title="Edit/Target">✎</button>
        <button class="action-btn action-delete" data-id="${habit.id}" title="Delete">✕</button>
      `;

      tdName.appendChild(nameText);
      tdName.appendChild(actions);
      tr.appendChild(tdName);

      // Checkbox cells
      days.forEach(d => {
        const td = document.createElement('td');
        td.className = `cell-checkbox wb-${d.band}${d.today ? ' today-bg' : ''}`;

        const box = document.createElement('div');
        box.className = 'check-box' + (HS.isChecked(data, habit.id, d.day) ? ' checked' : '');
        if (HS.isChecked(data, habit.id, d.day)) {
          box.style.background = habit.color;
          box.style.borderColor = habit.color;
        }
        box.dataset.habitId = habit.id;
        box.dataset.day = d.day;
        box.title = `${habit.name} — Day ${d.day}`;

        td.appendChild(box);
        tr.appendChild(td);
      });

      tbody.appendChild(tr);
    });

    // Add-habit row
    const addRow = document.createElement('tr');
    addRow.className = 'add-row';
    const addTd = document.createElement('td');
    addTd.colSpan = 2 + daysInMonth;
    const addBtn = document.createElement('button');
    addBtn.className = 'btn-add-inline';
    addBtn.id = 'btn-add-habit-grid';
    addBtn.textContent = habits.length < 25 ? '＋ Add Habit' : '✓ 25 habits reached (max)';
    addBtn.disabled = habits.length >= 25;
    addTd.appendChild(addBtn);
    addRow.appendChild(addTd);
    tbody.appendChild(addRow);

    table.appendChild(tbody);
  },

  /** Render progress sidebar */
  renderProgress(habits, data, daysInMonth) {
    const container = document.getElementById('progress-rows');
    const subLabel = document.getElementById('progress-sub-label');
    if (!container) return;

    const stats = Analytics.topHabits(data, habits, daysInMonth);
    const totalChecked = stats.reduce((s, h) => s + h.count, 0);
    const totalPossible = habits.length * daysInMonth;
    if (subLabel) subLabel.textContent = `${totalChecked} / ${totalPossible} completed`;

    container.innerHTML = '';
    stats.forEach(h => {
      const div = document.createElement('div');
      div.className = 'progress-row';

      const goal = document.createElement('div');
      goal.className = 'pr-goal';
      goal.textContent = h.goal;

      const pct = document.createElement('div');
      pct.className = 'pr-pct';
      pct.textContent = Math.round(h.pct) + '%';

      const count = document.createElement('div');
      count.className = 'pr-count';
      count.textContent = `${h.count}/${daysInMonth}`;

      const streakWrap = document.createElement('div');
      streakWrap.className = 'pr-streak-track';
      const streakBar = document.createElement('div');
      streakBar.className = 'pr-streak-bar';
      streakBar.style.width = `${(h.streak / daysInMonth) * 100}%`;
      streakBar.style.background = h.color;
      streakWrap.appendChild(streakBar);

      div.appendChild(goal);
      div.appendChild(pct);
      div.appendChild(count);
      div.appendChild(streakWrap);
      container.appendChild(div);
    });
  },
};
