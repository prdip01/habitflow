/* ====================================================
   APP.JS — Main controller, event wiring, render loop
   ==================================================== */

/* ---- State ---- */
let state = {
  year: new Date().getFullYear(),
  month: new Date().getMonth(),
  habits: [],
  data: null,
  daysInMonth: 30,
  editingHabitId: null,
  selectedColor: HABIT_COLORS[0],
  contextHabitId: null,
};

const COLORS = HABIT_COLORS;

/* ---- Init ---- */
document.addEventListener('DOMContentLoaded', () => {
  initYearSelect();
  initMonthYear();
  loadState();
  renderAll();
  bindEvents();
});

function initYearSelect() {
  const sel = document.getElementById('sel-year');
  Cal.populateYearSelect(sel, state.year);
}

function initMonthYear() {
  document.getElementById('sel-month').value = state.month;
  document.getElementById('sel-year').value = state.year;
}

function loadState() {
  state.habits = HS.loadHabits();
  state.data = HS.loadMonthData(state.year, state.month);
  state.daysInMonth = Cal.daysInMonth(state.year, state.month);
}

/* ---- Render All ---- */
function renderAll() {
  renderHeader();
  renderGrid();
  renderDashboard();
  renderPrintView();
}

function renderHeader() {
  document.getElementById('month-title').textContent = Cal.monthName(state.month);
  document.getElementById('grid-month-display').textContent =
    `${Cal.monthName(state.month)} ${state.year}`;
  document.getElementById('print-month-label').textContent =
    `${Cal.monthName(state.month)} ${state.year}`;
}

function renderGrid() {
  Grid.render(state.habits, state.data, state.year, state.month, state.daysInMonth);
  Grid.renderProgress(state.habits, state.data, state.daysInMonth);
  bindGridEvents();
}

function renderDashboard() {
  const stats = Analytics.compute(state.data, state.habits, state.daysInMonth);

  // Top stats cards
  document.getElementById('stat-pct').textContent = stats.mPct.toFixed(1) + '%';
  document.getElementById('stat-sub').textContent =
    `${stats.totalChecked} / ${stats.totalPossible} completed`;
  document.getElementById('habits-tracked').textContent = state.habits.length;

  // Donut
  const donutCanvas = document.getElementById('donutChart');
  Charts.drawDonut(donutCanvas, stats.mPct, '#e60026', '#f0ece8', true);

  // Line chart
  const lineCanvas = document.getElementById('lineChart');
  lineCanvas.style.height = '110px';
  lineCanvas.height = 110;
  Charts.drawLine(lineCanvas, stats.days, state.habits.length);

  // Bar chart
  const barCanvas = document.getElementById('barChart');
  barCanvas.style.height = '130px';
  barCanvas.height = 130;
  Charts.drawBar(barCanvas, stats.days, state.daysInMonth);

  // Week pills
  Charts.drawWeekPills(document.getElementById('week-pills'), stats.weeks);

  // Top habits list
  renderTopHabits(stats.top);
}

function renderTopHabits(top) {
  const list = document.getElementById('top-habits-list');
  list.innerHTML = '';
  top.slice(0, 10).forEach((h, i) => {
    const row = document.createElement('div');
    row.className = 'top-habit-row';
    row.innerHTML = `
      <span class="top-habit-rank">${i + 1}</span>
      <span class="top-habit-name" title="${h.name}">${h.name}</span>
      <div class="top-habit-right">
        <span class="top-habit-pct">${h.pct.toFixed(1)}%</span>
        <div class="top-habit-bar-track">
          <div class="top-habit-bar-fill" style="width:${h.pct}%;background:${h.color}"></div>
        </div>
      </div>`;
    list.appendChild(row);
  });
  if (top.length === 0) {
    list.innerHTML = '<p style="font-size:11px;color:var(--text-muted);padding:8px 0">No habits yet. Add some above!</p>';
  }
}

function renderPrintView() {
  renderPrintProtocols();
  renderPrintScreentime();
  renderPrintMood();
  renderPrintAchievements();
}

function renderPrintProtocols() {
  const container = document.getElementById('print-protocols');
  if (!container) return;
  const days = Cal.buildDays(state.year, state.month);
  const habits = state.habits.slice(0, 12);

  let html = '<table class="protocols-table"><thead><tr><th>HABIT</th>';
  days.forEach(d => { html += `<th>${d.day}</th>`; });
  html += '</tr></thead><tbody>';

  habits.forEach(h => {
    html += `<tr><td class="pt-name">${h.name}</td>`;
    days.forEach(d => {
      html += `<td class="pt-box"><div class="pt-check"></div></td>`;
    });
    html += '</tr>';
  });
  html += '</tbody></table>';
  container.innerHTML = html;
}

function renderPrintScreentime() {
  const container = document.getElementById('print-screentime');
  if (!container) return;
  const slots = ['M','D','E','N'];
  const days = Cal.buildDays(state.year, state.month);
  let html = '<div class="screentime-grid">';
  html += '<div class="st-header">Day</div>';
  slots.forEach(s => { html += `<div class="st-header">${s}</div>`; });
  // repeat for remaining columns (simplified: 2 col layout)
  html += '<div class="st-header">Day</div>';
  slots.forEach(s => { html += `<div class="st-header">${s}</div>`; });

  // half & half
  const half = Math.ceil(days.length / 2);
  for (let i = 0; i < half; i++) {
    const d1 = days[i], d2 = days[i + half];
    html += `<div class="st-day">${d1.day}</div>`;
    slots.forEach(() => { html += `<div class="st-cell"></div>`; });
    if (d2) {
      html += `<div class="st-day">${d2.day}</div>`;
      slots.forEach(() => { html += `<div class="st-cell"></div>`; });
    } else {
      html += `<div class="st-day"></div>`;
      slots.forEach(() => { html += `<div class="st-cell" style="background:#f9f9f9"></div>`; });
    }
  }
  html += '</div>';
  container.innerHTML = html;
}

function renderPrintMood() {
  const container = document.getElementById('print-mood');
  if (!container) return;
  const n = state.daysInMonth;
  const rows = [10,8,6,4,2];
  let html = '<div style="display:flex;gap:4px">';
  // Y axis
  html += '<div style="display:flex;flex-direction:column-reverse;justify-content:space-between;width:18px;font-size:6pt;color:#aaa;text-align:right">';
  rows.forEach(r => { html += `<div>${r}</div>`; });
  html += '</div>';
  // Grid
  html += '<div style="flex:1">';
  html += `<svg width="100%" height="90" viewBox="0 0 ${n * 8} 90" preserveAspectRatio="none" style="border-bottom:1px solid #ccc;border-left:1px solid #ccc;display:block">`;
  rows.forEach((r, ri) => {
    const y = 90 - (r / 10) * 90;
    html += `<line x1="0" y1="${y}" x2="${n * 8}" y2="${y}" stroke="#eee" stroke-width="0.5"/>`;
  });
  html += '</svg>';
  // X axis labels
  html += '<div style="display:flex;justify-content:space-between;margin-top:2px">';
  [1, 8, 15, 22, n].forEach(d => {
    html += `<span style="font-size:5.5pt;color:#aaa">${d}</span>`;
  });
  html += '</div></div></div>';
  container.innerHTML = html;
}

function renderPrintAchievements() {
  const container = document.getElementById('print-achievements');
  if (!container) return;
  let html = '';
  for (let i = 0; i < 8; i++) {
    html += `<div class="achievement-line"><div class="achievement-bullet" style="background:${COLORS[i % COLORS.length]}"></div><div class="achievement-text">Write your achievement here...</div></div>`;
  }
  container.innerHTML = html;
}

/* ---- Event Binding ---- */
function bindEvents() {
  // Month/year selects
  document.getElementById('sel-month').addEventListener('change', e => {
    state.month = parseInt(e.target.value);
    refresh();
  });
  document.getElementById('sel-year').addEventListener('change', e => {
    state.year = parseInt(e.target.value);
    refresh();
  });

  // Add habit buttons
  document.getElementById('btn-add-habit').addEventListener('click', () => openHabitModal());

  // Modal actions
  document.getElementById('btn-cancel-habit').addEventListener('click', closeHabitModal);
  document.getElementById('btn-save-habit').addEventListener('click', saveHabit);
  document.getElementById('input-habit-name').addEventListener('keydown', e => {
    if (e.key === 'Enter') saveHabit();
    if (e.key === 'Escape') closeHabitModal();
  });

  // Affirmation edit
  const editBtn = document.getElementById('btn-edit-affirmation');
  const affText = document.getElementById('affirmation-text');
  editBtn.addEventListener('click', () => {
    const editing = affText.contentEditable === 'true';
    affText.contentEditable = editing ? 'false' : 'true';
    editBtn.textContent = editing ? '✎' : '✓';
    if (!editing) affText.focus();
  });

  // Export
  document.getElementById('btn-export').addEventListener('click', () => {
    const data = HS.exportAll();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url;
    a.download = `habitflow_${state.year}_${state.month + 1}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Exported successfully!');
  });

  // Import
  document.getElementById('btn-import-label').addEventListener('click', () => {
    document.getElementById('btn-import').click();
  });
  document.getElementById('btn-import').addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        HS.importAll(JSON.parse(ev.target.result));
        refresh();
        showToast('Imported successfully!');
      } catch (err) {
        showToast('Import failed — invalid file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  });

  // Print
  document.getElementById('btn-print-pdf').addEventListener('click', () => {
    renderPrintView();
    window.print();
  });

  // Color picker in modal
  buildColorPicker();

  // Inline rename cancels on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { closeHabitModal(); }
  });

  // Window resize: redraw charts
  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => renderDashboard(), 200);
  });
}

function bindGridEvents() {
  const table = document.getElementById('habit-grid');
  if (!table) return;

  // Left-click: checkboxes + inline actions + add button
  table.addEventListener('click', e => {
    const box = e.target.closest('.check-box');
    const addBtn = e.target.closest('#btn-add-habit-grid');
    const editBtn = e.target.closest('.action-edit');
    const deleteBtn = e.target.closest('.action-delete');

    if (addBtn) { openHabitModal(); return; }

    if (editBtn) {
      const h = state.habits.find(x => x.id === editBtn.dataset.id);
      if (h) openHabitModal(h);
      return;
    }

    if (deleteBtn) {
      const h = state.habits.find(x => x.id === deleteBtn.dataset.id);
      if (h && confirm(`Delete habit "${h.name}"?`)) {
        HS.deleteHabit(h.id);
        refresh();
        showToast(`"${h.name}" deleted`);
      }
      return;
    }

    if (box) {
      const { habitId, day } = box.dataset;
      const checked = HS.toggleCheck(state.year, state.month, habitId, parseInt(day));
      box.classList.toggle('checked', checked);
      if (checked) {
        const habit = state.habits.find(h => h.id === habitId);
        box.style.background = habit ? habit.color : '#c5d8f0';
        box.style.borderColor = habit ? habit.color : '#c5d8f0';
      } else {
        box.style.background = 'white';
        box.style.borderColor = 'var(--border)';
      }
      state.data = HS.loadMonthData(state.year, state.month);
      renderDashboard();
      Grid.renderProgress(state.habits, state.data, state.daysInMonth);
    }
  });

  // Double-click on habit name → quick inline rename
  table.addEventListener('dblclick', e => {
    const nameCell = e.target.closest('.cell-name-sticky');
    if (nameCell && nameCell.dataset.habitId) {
      const h = state.habits.find(x => x.id === nameCell.dataset.habitId);
      const textSpan = nameCell.querySelector('.habit-name-text');
      if (h && textSpan) startInlineRename(textSpan, h);
    }
  });
}

/* ---- Refresh ---- */
function refresh() {
  loadState();
  renderAll();
}

/* ---- Modal ---- */
function openHabitModal(habit = null) {
  state.editingHabitId = habit ? habit.id : null;
  document.getElementById('modal-habit-title').textContent = habit ? 'Edit Habit' : 'Add New Habit';
  document.getElementById('input-habit-name').value = habit ? habit.name : '';
  document.getElementById('input-habit-goal').value = habit
    ? HS.getGoal(state.data, habit.id, state.daysInMonth)
    : 20;
  state.selectedColor = habit ? habit.color : COLORS[state.habits.length % COLORS.length];
  updateColorPickerSelection();
  document.getElementById('modal-habit').classList.remove('hidden');
  setTimeout(() => document.getElementById('input-habit-name').focus(), 80);
}

function closeHabitModal() {
  document.getElementById('modal-habit').classList.add('hidden');
  state.editingHabitId = null;
}

function saveHabit() {
  const name = document.getElementById('input-habit-name').value.trim();
  const goal = document.getElementById('input-habit-goal').value;
  if (!name) { document.getElementById('input-habit-name').focus(); return; }

  if (state.editingHabitId) {
    HS.updateHabit(state.editingHabitId, name, state.selectedColor);
    HS.setGoal(state.year, state.month, state.editingHabitId, goal);
  } else {
    const h = HS.addHabit(name, state.selectedColor);
    if (!h) { showToast('Max 25 habits reached!'); return; }
    HS.setGoal(state.year, state.month, h.id, goal);
  }

  closeHabitModal();
  refresh();
  showToast(state.editingHabitId ? 'Habit updated!' : 'Habit added! ✨');
}

/* ---- Color picker ---- */
function buildColorPicker() {
  const picker = document.getElementById('color-picker');
  picker.innerHTML = '';
  COLORS.forEach(c => {
    const sw = document.createElement('div');
    sw.className = 'color-swatch' + (c === state.selectedColor ? ' selected' : '');
    sw.style.background = c;
    sw.dataset.color = c;
    sw.addEventListener('click', () => {
      state.selectedColor = c;
      updateColorPickerSelection();
    });
    picker.appendChild(sw);
  });
}

function updateColorPickerSelection() {
  document.querySelectorAll('.color-swatch').forEach(sw => {
    sw.classList.toggle('selected', sw.dataset.color === state.selectedColor);
  });
}



/* ---- Inline Rename (double-click on habit name) ---- */
function startInlineRename(cell, habit) {
  const original = habit.name;
  cell.setAttribute('contenteditable', 'true');
  cell.focus();

  // Select all text
  const range = document.createRange();
  range.selectNodeContents(cell);
  window.getSelection().removeAllRanges();
  window.getSelection().addRange(range);

  cell.style.background = 'var(--yellow-light)';
  cell.style.outline = '2px solid var(--yellow-dark)';
  cell.style.borderRadius = '4px';

  function commit() {
    const newName = cell.textContent.trim();
    cell.removeAttribute('contenteditable');
    cell.style.background = '';
    cell.style.outline = '';
    cell.style.borderRadius = '';
    if (newName && newName !== original) {
      HS.updateHabit(habit.id, newName, habit.color);
      habit.name = newName;
      showToast('Habit renamed! ✓');
      refresh();
    } else {
      cell.textContent = original; // restore if empty or unchanged
    }
  }

  cell.addEventListener('blur', commit, { once: true });
  cell.addEventListener('keydown', ev => {
    if (ev.key === 'Enter') { ev.preventDefault(); cell.blur(); }
    if (ev.key === 'Escape') { cell.textContent = original; cell.blur(); }
  }, { once: true });
}

/* ---- Toast ---- */
function showToast(msg) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 3000);
}
