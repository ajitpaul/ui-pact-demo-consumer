'use strict';
const byId = id => document.getElementById(id);
const control = byId('control'), list = byId('options'), mode = byId('mode');
const options = Array.from(list.children), plans = ['Basic', 'Premium'];
let selected = 0, active = 0, open = false, requests = [];
function render() {
  control.textContent = plans[selected];
  byId('confirmed').textContent = plans[selected];
  control.setAttribute('aria-expanded', String(open));
  list.hidden = !open;
  options.forEach((option, i) => {
    option.classList.toggle('active', i === active);
    option.setAttribute('aria-selected', String(i === selected));
  });
  byId('log').textContent = JSON.stringify(requests, null, 2);
  byId('status').textContent = requests.length ? requests.length + ' simulated request(s).' : 'No requests yet.';
}
function emit(index, reason) { requests.push({ plan: plans[index], reason }); }
function show() { open = true; active = selected; render(); options[active].focus(); }
function close() { open = false; render(); control.focus(); }
function confirm() { selected = active; emit(selected, 'confirmation'); close(); }
function navigate(delta) {
  const next = Math.max(0, Math.min(plans.length - 1, active + delta));
  if (next !== active && mode.value === 'candidate') emit(next, 'navigation (regression)');
  active = next; render(); options[active].focus();
}
function reset() { selected = active = 0; open = false; requests = []; render(); }
control.addEventListener('click', () => open ? close() : show());
control.addEventListener('keydown', e => { if (['ArrowDown','ArrowUp'].includes(e.key)) { e.preventDefault(); show(); } });
list.addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); navigate(e.key === 'ArrowDown' ? 1 : -1); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); confirm(); }
  else if (e.key === 'Escape') { e.preventDefault(); close(); }
  else if (e.key === 'Tab') { open = false; render(); control.focus(); }
});
options.forEach((option, i) => option.addEventListener('click', () => { active = i; confirm(); }));
mode.addEventListener('change', reset);
byId('reset').addEventListener('click', reset);
render();
