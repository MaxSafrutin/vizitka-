'use strict';

// Подтверждённый график из исходного календаря.
const baseYear = 2026;
const baseMonth = 11; // Декабрь, нумерация месяцев начинается с нуля.
const shiftTime = '09:00–20:00';
const decemberPeople = [
  ['Максим С.', '', [2,3,6,7,8,9,13,14,15,19,20,21,25,26,27,28,29,31]],
  ['Иван Б.', 'РОП', [1,2,3,4,7,8,9,10,11,14,15,16,17,19,21,22,23,24,25,27,28,29,30]],
  ['Михаил П.', 'Старший менеджер', [1,2,5,6,7,8,9,12,13,14,15,16,18,20,21,23,24,25,26,28,29,30,31]],
  ['Игорь Б.', '', [1,4,5,6,9,10,11,15,16,17,18,21,22,23,24,26], { start: 28 }],
  ['Денис Б.', '', [2,3,4,7,8,9,12,13,14,15,19,20,21,25,26,27,30,31]],
  ['Дмитрий В.', '', [8,11,13,14,15,19,20,21,25,26,27,31]],
  ['Иван К.', '', [1,4,5,6,9,10,11,12,16,17,18,19,22,23,24,28,29,30,31]],
  ['Вадим М.', '', [3,4,5,6,9,10,12,14,16,18,20,22,23,24,27,28,29,30]],
  ['Артём П.', '', [1,2,4,5,10,11,12,13,16,17,18,19,22,23,24,28,29,30]],
  ['Рузиль Т.', '', [3,4,6,7,8,9,12,13,14,15,18,22,23,24,25,26,27,30]],
];

const people = decemberPeople.map(([name, role], index) => [name, role, [[3,4,8,9,10,14,15,16,20,21,22,26,27,28],[3,6,11,12,13,14,15,16,19,20,21,22,25,26,27,29,31],[4,7,11,12,13,14,17,18,19,20,23,24,25,26,27,28,30],[19,23,24,25,29,30,31],[4,8,9,10,14,15,16,20,21,22,23,26,27,28],[3,4,8,9,10,14,15,16,20,21,22,26,27,28],[5,6,7,11,12,13,17,18,19,24,25,29,30,31],[5,6,7,11,12,13,17,18,23,24,25,29,30,31],[5,6,7,11,12,13,17,18,19,23,24,25,30,31],[3,4,8,9,10,14,15,16,20,21,22,26,27,28]][index]]);
const forecastYear = 2027;
const forecastMonth = 0;
const forecastLastDay = 31;
const lastConfirmedMonth = forecastYear * 12 + forecastMonth;

const byId = id => document.getElementById(id);
const samara = new Intl.DateTimeFormat('ru-RU', {
  timeZone: 'Europe/Samara', year: 'numeric', month: 'numeric', day: 'numeric',
});
const shortDate = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long' });
const fullDate = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long' });
const monthFormat = new Intl.DateTimeFormat('ru-RU', { month: 'long', year: 'numeric' });
const lastDay = new Date(baseYear, baseMonth + 1, 0).getDate();
const firstMonth = baseYear * 12 + baseMonth;
const dialog = byId('contact');
let year, month, selectedDay, today, confirmed;

const date = day => new Date(year, month, day, 12);

// Нулевая позиция цикла 3/3 — первый рабочий день.
const firstDayOffsets = people.map(([, role, days, vacation]) => {
  if (role || vacation) return 0;
  // Продолжаем последнюю серию смен или выходных, не превышая трёх дней.
  const working = days.includes(forecastLastDay);
  let length = 1;
  while (length < 3 && days.includes(forecastLastDay - length) === working) length++;
  return (working ? 0 : 3) + length;
});

function isWorking(index, day) {
  const [, role, days, vacation] = people[index];
  if (confirmed) return (year === baseYear && month === baseMonth ? decemberPeople[index][2] : days).includes(day);
  const end = vacation ? vacation.start - 1 : forecastLastDay;
  const elapsedDays = (Date.UTC(year, month, day) - Date.UTC(forecastYear, forecastMonth, end)) / 86400000;
  const vacationDays = vacation ? Math.min(vacation.duration ?? 7, 28) : 0;
  if (elapsedDays <= vacationDays) return false;
  if (role === 'Старший менеджер') {
    const weekday = date(day).getDay();
    return weekday !== 1 && weekday !== 2; // Выходные в понедельник и вторник.
  }
  if (role) {
    return days.some(value => value >= end - 6 && value <= end &&
      new Date(forecastYear, forecastMonth, value, 12).getDay() === date(day).getDay());
  }
  // После отпуска начинаем с трёх смен. Смена месяца не сбрасывает цикл.
  return (firstDayOffsets[index] + elapsedDays - vacationDays - 1) % 6 < 3;
}

function showToday() {
  const parts = samara.formatToParts(new Date());
  const value = type => Number(parts.find(part => part.type === type).value);
  today = { year: value('year'), month: value('month') - 1, day: value('day') };
  openMonth(Math.max(firstMonth, today.year * 12 + today.month));
}

function openMonth(monthIndex) {
  if (monthIndex < firstMonth) return;
  year = Math.floor(monthIndex / 12);
  month = monthIndex % 12;
  confirmed = monthIndex <= lastConfirmedMonth;
  const currentMonth = year === today.year && month === today.month;
  selectedDay = currentMonth ? today.day : 1;
  const title = monthFormat.format(date(1));
  byId('month').textContent = title[0].toUpperCase() + title.slice(1);
  byId('forecast').hidden = confirmed;
  byId('prev').disabled = monthIndex === firstMonth;
  if (monthIndex === firstMonth && document.activeElement === byId('prev')) byId('next').focus();

  const calendar = byId('calendar');
  calendar.replaceChildren();
  for (const name of ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']) {
    const label = document.createElement('span');
    label.className = 'weekday';
    label.textContent = name;
    calendar.append(label);
  }
  for (let index = 0; index < (date(1).getDay() + 6) % 7; index++) {
    calendar.append(document.createElement('span'));
  }
  const daysInMonth = date(1);
  daysInMonth.setMonth(month + 1, 0);
  for (let day = 1; day <= daysInMonth.getDate(); day++) {
    const button = document.createElement('button');
    const working = isWorking(0, day);
    button.type = 'button';
    button.className = working ? 'calendarDay isWork' : 'calendarDay';
    button.dataset.day = day;
    button.textContent = day;
    button.setAttribute('aria-label', shortDate.format(date(day)) + (working ? ', рабочий день' : ', выходной'));
    if (currentMonth && day === today.day) button.setAttribute('aria-current', 'date');
    button.addEventListener('click', () => selectDay(day));
    calendar.append(button);
  }
  selectDay(selectedDay);
}

function selectDay(day) {
  selectedDay = day;
  for (const button of byId('calendar').querySelectorAll('button')) {
    button.setAttribute('aria-pressed', Number(button.dataset.day) === day);
  }
  const working = isWorking(0, day);
  byId('date').textContent = fullDate.format(date(day));
  byId('teamDate').textContent = fullDate.format(date(day));
  byId('teamForecast').hidden = confirmed;
  byId('hours').textContent = working ? shiftTime : 'Выходной';
  byId('breakNote').hidden = !working;
  const team = byId('team');
  const management = byId('management');
  team.replaceChildren();
  management.replaceChildren();
  let count = 0;
  people.forEach(([name, role], index) => {
    if (!isWorking(index, day)) return;
    const person = document.createElement('div');
    person.className = 'shiftPerson';
    person.textContent = name;
    if (role) {
      const label = document.createElement('small');
      label.textContent = role;
      person.append(label);
      management.append(person);
    } else {
      count++;
      team.append(person);
    }
  });
  if (count === 0) team.textContent = 'Менеджеров в смене нет.';
}

byId('prev').addEventListener('click', () => openMonth(year * 12 + month - 1));
byId('next').addEventListener('click', () => openMonth(year * 12 + month + 1));
byId('todayBtn').addEventListener('click', showToday);

function updateSms() {
  const isAppleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const separator = isAppleMobile ? '&' : '?';
  byId('sms').href = 'sms:+79272651777' + separator + 'body=' + encodeURIComponent(byId('message').value);
}

byId('book').addEventListener('click', () => {
  const label = shortDate.format(date(selectedDay));
  const working = isWorking(0, selectedDay);
  byId('bookingDate').textContent = label;
  byId('bookingHint').textContent = working && confirmed
    ? 'Позвоните или напишите, чтобы согласовать время встречи.'
    : 'Уточните, получится ли встретиться в выбранный день.';
  byId('message').value = 'Здравствуйте, Максим! Хотелось бы приехать ' + label + '. Подскажите, получится ли встретиться и на какое время лучше договориться?';
  byId('messagePanel').hidden = true;
  byId('write').setAttribute('aria-expanded', 'false');
  byId('feedback').textContent = '';
  updateSms();
  dialog.showModal();
  document.body.classList.add('modalOpen');
});
byId('closeContact').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  document.body.classList.remove('modalOpen');
  byId('book').focus();
});
dialog.addEventListener('click', event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right ||
      event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
});
byId('write').addEventListener('click', () => {
  byId('messagePanel').hidden = false;
  byId('write').setAttribute('aria-expanded', 'true');
  byId('message').focus();
});
byId('message').addEventListener('input', updateSms);
byId('copyMessage').addEventListener('click', async () => {
  const message = byId('message');
  const feedback = byId('feedback');
  try {
    await navigator.clipboard.writeText(message.value);
    feedback.textContent = 'Текст скопирован.';
  } catch {
    message.focus();
    message.select();
    feedback.textContent = document.execCommand('copy')
      ? 'Текст скопирован.'
      : 'Текст выделен. Скопируйте его вручную.';
  }
});

showToday();
byId('scheduleContent').hidden = false;
byId('dayDetails').hidden = false;
