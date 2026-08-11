/* =========================================================
   Live Indian Standard Time (IST) Clock
   Time is always computed for the "Asia/Kolkata" time zone,
   regardless of the visitor's own system time zone.
   ========================================================= */

// Cache DOM references once
const hoursEl   = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const periodEl  = document.getElementById('period');
const dayEl     = document.getElementById('day');
const dateEl    = document.getElementById('date');
const greetingEl = document.getElementById('greeting');

const IST_ZONE = 'Asia/Kolkata';

// Formatters scoped to Asia/Kolkata so the clock is correct
// no matter where the visitor's device thinks it is.
const timeFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_ZONE,
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
  hour12: true,
});

const dayFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_ZONE,
  weekday: 'long',
});

const dateFormatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_ZONE,
  day: '2-digit',
  month: 'long',
  year: 'numeric',
});

// Also pull the raw 24-hour value (needed for the greeting logic)
const hour24Formatter = new Intl.DateTimeFormat('en-IN', {
  timeZone: IST_ZONE,
  hour: '2-digit',
  hour12: false,
});

// Keep last-rendered values so we only animate a digit when it truly changes
let lastValues = { hh: null, mm: null, ss: null };

function getGreeting(hour24) {
  if (hour24 >= 5 && hour24 < 12)  return 'Good Morning ☀️';
  if (hour24 >= 12 && hour24 < 17) return 'Good Afternoon 🌤️';
  if (hour24 >= 17 && hour24 < 21) return 'Good Evening 🌆';
  return 'Good Night 🌙';
}

// Swap a digit's text and briefly replay its slide/fade animation
function setDigit(el, value) {
  if (el.textContent === value) return;
  el.textContent = value;
  el.classList.remove('changing');
  // Force reflow so the animation can restart cleanly
  void el.offsetWidth;
  el.classList.add('changing');
}

function updateClock() {
  const now = new Date();

  // Build the 12-hour time parts from the formatter output
  const parts = timeFormatter.formatToParts(now).reduce((acc, part) => {
    acc[part.type] = part.value;
    return acc;
  }, {});

  const hh = parts.hour;
  const mm = parts.minute;
  const ss = parts.second;
  const period = parts.dayPeriod ? parts.dayPeriod.toUpperCase() : '';

  setDigit(hoursEl, hh);
  setDigit(minutesEl, mm);
  setDigit(secondsEl, ss);
  periodEl.textContent = period;

  dayEl.textContent = dayFormatter.format(now);
  dateEl.textContent = dateFormatter.format(now);

  // Determine greeting from the true IST 24-hour value
  const hour24 = parseInt(hour24Formatter.format(now), 10);
  const greetingText = getGreeting(hour24);
  if (greetingEl.textContent !== greetingText) {
    greetingEl.textContent = greetingText;
  }

  lastValues = { hh, mm, ss };
}

// Render immediately, then keep in sync every second
updateClock();
setInterval(updateClock, 1000);
