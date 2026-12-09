
const API_KEY = "95b73afb1e8179b32dae2e71750a49bf";
const BASE = "https://api.openweathermap.org/data/2.5";
const DEG = "\u00B0";
const DEFAULT_CITY = "Bengaluru";
const DEFAULT_PLACEHOLDER = "Search city...";

let currentCity = DEFAULT_CITY;

// input
const input = document.getElementById("input");
const searchBtn = document.getElementById("search");

// current card
const placeEl = document.getElementById("place");
const natureEl = document.getElementById("nature");
const dateEl = document.getElementById("date");
const tempEl = document.querySelector(".degree b");
const currentIcon = document.querySelector(".degree i");

// highlights
const humEl = document.getElementById("humnum");
const windEl = document.getElementById("winnum");
const presEl = document.getElementById("prenum");
const visEl = document.getElementById("visnum");
const feelEl = document.getElementById("feelnum");
const riseEl = document.getElementById("risenum");
const setEl = document.getElementById("setnum");
const airEl = document.getElementById("airnum");

// forecast and hourly
const dayEls = document.querySelectorAll(".day");
const hourEls = document.querySelectorAll(".hour");

// icon
const ICONS = {
  "01d": ["fa-sun", "#F59E0B"],
  "01n": ["fa-moon", "#64748B"],
  "02d": ["fa-cloud-sun", "#F59E0B"],
  "02n": ["fa-cloud-moon", "#64748B"],
  "03": ["fa-cloud", "#0284C7"],
  "04": ["fa-cloud", "#0284C7"],
  "09": ["fa-cloud-showers-heavy", "#0284C7"],
  "10d": ["fa-cloud-sun-rain", "#0284C7"],
  "10n": ["fa-cloud-moon-rain", "#0284C7"],
  "11": ["fa-cloud-bolt", "#7C3AED"],
  "13": ["fa-snowflake", "#38BDF8"],
  "50": ["fa-smog", "#64748B"],
};

// icon size
const ICON_STYLE = {
  current: { marginLeft: "7rem", marginTop: "0", fontSize: "3.5rem" },
  hour: { marginLeft: "1.8rem", marginTop: "0.5rem", fontSize: "1rem" },
  day: { marginLeft: "0", marginTop: "0", fontSize: "1rem" },
};

function setIcon(el, code, place) {
  const [cls, color] =
    ICONS[code] || ICONS[code.slice(0, 2)] || ["fa-cloud", "#0284C7"];
  el.className = `fa-solid ${cls}`;
  el.style.color = color;
  Object.assign(el.style, ICON_STYLE[place]);
}

// air quality
const AQI = [
  null,
  { label: "Good", color: "#16A34A" },
  { label: "Fair", color: "#65A30D" },
  { label: "Moderate", color: "#D97706" },
  { label: "Poor", color: "#DC2626" },
  { label: "Very Poor", color: "#991B1B" },
];

//api
async function fetchJSON(url) {
  const res = await fetch(url);
  if (res.status === 404) throw new Error("City not found");
  if (res.status === 401) throw new Error("API key not active yet");
  if (!res.ok) throw new Error("Something went wrong");
  return res.json();
}

async function getWeather(city) {
  const q = encodeURIComponent(city);

  //  current weather 
  const current = await fetchJSON(
    `${BASE}/weather?q=${q}&units=metric&appid=${API_KEY}`
  );

  // 2. forecast and air quality 
  const { lat, lon } = current.coord;
  const [forecast, air] = await Promise.all([
    fetchJSON(`${BASE}/forecast?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`),
    fetchJSON(`${BASE}/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`),
  ]);

  return { current, forecast, air };
}

//  city's local time
function toLocal(unix, tz) {
  return new Date((unix + tz) * 1000);
}

function formatTime(unix, tz) {
  return toLocal(unix, tz).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
  });
}

function formatHour(unix, tz) {
  return toLocal(unix, tz).toLocaleTimeString("en-US", {
    hour: "numeric",
    timeZone: "UTC",
  });
}

function formatDate(unix, tz) {
  const d = toLocal(unix, tz);
  const weekday = d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });
  const dayMonth = d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  });
  return `${weekday}, ${dayMonth}`;
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

//  3-hour forecast list into days
function getDaily(list, tz) {
  const days = {};

  list.forEach((item) => {
    const local = toLocal(item.dt, tz);
    const key = local.toISOString().slice(0, 10);
    const hour = local.getUTCHours() + local.getUTCMinutes() / 60;
    const diff = Math.abs(hour - 12);

    if (!days[key]) {
      days[key] = {
        max: -Infinity,
        min: Infinity,
        icon: item.weather[0].icon,
        diff: diff,
      };
    }

    days[key].max = Math.max(days[key].max, item.main.temp_max);
    days[key].min = Math.min(days[key].min, item.main.temp_min);

    // use the icon of the forecast to 12 PM
    if (diff < days[key].diff) {
      days[key].diff = diff;
      days[key].icon = item.weather[0].icon;
    }
  });

  return Object.entries(days).map(([date, d]) => ({
    day: new Date(date).toLocaleDateString("en-US", {
      weekday: "short",
      timeZone: "UTC",
    }),
    max: d.max,
    min: d.min,
    icon: d.icon,
  }));
}

// update page
function updateUI({ current, forecast, air }) {
  const tz = current.timezone;

  // current card
  placeEl.textContent = `${current.name}, ${current.sys.country}`;
  tempEl.textContent = `${Math.round(current.main.temp)}${DEG}C`;
  natureEl.textContent = capitalize(current.weather[0].description);
  dateEl.textContent = formatDate(current.dt, tz);
  setIcon(currentIcon, current.weather[0].icon, "current");

  // highlights
  humEl.textContent = `${current.main.humidity}%`;
  windEl.textContent = `${current.wind.speed.toFixed(1)} m/s`;
  presEl.textContent = `${current.main.pressure} hPa`;
  visEl.textContent = `${Math.round(current.visibility / 1000)} km`;
  feelEl.textContent = `${Math.round(current.main.feels_like)}${DEG}C`;
  riseEl.textContent = formatTime(current.sys.sunrise, tz);
  setEl.textContent = formatTime(current.sys.sunset, tz);

  const aqi = AQI[air.list[0].main.aqi];
  airEl.textContent = aqi.label;
  airEl.style.color = aqi.color;

  // hourly strip 
  forecast.list.slice(0, hourEls.length).forEach((item, i) => {
    const el = hourEls[i];
    el.querySelector(".time").textContent = formatHour(item.dt, tz);
    setIcon(el.querySelector("i"), item.weather[0].icon, "hour");
    el.querySelector(".temp b").textContent = `${Math.round(item.main.temp)}${DEG}`;
  });

  // 5-day forecast
  const daily = getDaily(forecast.list, tz);
  dayEls.forEach((el, i) => {
    const d = daily[i];
    if (!d) {
      el.style.display = "none"; // no data for this row
      return;
    }
    el.style.display = "flex";
    const texts = el.querySelectorAll("p");
    texts[0].textContent = d.day;
    texts[1].textContent = `${Math.round(d.max)}${DEG}/${Math.round(d.min)}${DEG}`;
    setIcon(el.querySelector("i"), d.icon, "day");
  });
}

// ================== SEARCH ==================
async function search(city) {
  city = city.trim();
  if (!city) return;

  searchBtn.disabled = true;
  try {
    const data = await getWeather(city);
    updateUI(data);
    currentCity = data.current.name;
    input.value = "";
    input.placeholder = DEFAULT_PLACEHOLDER;
    input.style.borderColor = "";
  } catch (err) {
    input.value = "";
    input.placeholder =
      err instanceof TypeError ? "No internet connection" : err.message;
    input.style.borderColor = "#DC2626";
  } finally {
    searchBtn.disabled = false;
  }
}

searchBtn.addEventListener("click", () => search(input.value));

input.addEventListener("keydown", (e) => {
  if (e.key === "Enter") search(input.value);
});

// clear the error look when the user starts typing again
input.addEventListener("input", () => {
  input.placeholder = DEFAULT_PLACEHOLDER;
  input.style.borderColor = "";
});

//start and 
search(DEFAULT_CITY);

