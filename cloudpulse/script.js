const CONFIG = {
  weatherGeocode: "https://geocoding-api.open-meteo.com/v1/search",
  weatherForecast: "https://api.open-meteo.com/v1/forecast",
  githubApi: "https://api.github.com",
  nasaApi: "https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY",
  visitorApi: "https://api.counterapi.dev/v1/cloudpulse/visits/up"
};

const $ = (id) => document.getElementById(id);

function setStatus(api, state, text) {
  const card = $(`status-${api}`);
  if (!card) return;
  const pill = card.querySelector(".status-pill");
  pill.className = `status-pill ${state}`;
  pill.textContent = text;
}

function showError(id, message) {
  const el = $(id);
  el.textContent = message;
  el.classList.remove("hidden");
}

function clearError(id) {
  $(id).classList.add("hidden");
}

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 2500);
}

function weatherCodeToText(code) {
  const map = {
    0: ["Clear sky", "☀️"],
    1: ["Mainly clear", "🌤️"],
    2: ["Partly cloudy", "⛅"],
    3: ["Overcast", "☁️"],
    45: ["Fog", "🌫️"],
    48: ["Depositing rime fog", "🌫️"],
    51: ["Light drizzle", "🌦️"],
    53: ["Drizzle", "🌦️"],
    55: ["Heavy drizzle", "🌧️"],
    61: ["Light rain", "🌦️"],
    63: ["Rain", "🌧️"],
    65: ["Heavy rain", "🌧️"],
    71: ["Light snow", "🌨️"],
    73: ["Snow", "❄️"],
    75: ["Heavy snow", "❄️"],
    80: ["Rain showers", "🌦️"],
    81: ["Rain showers", "🌧️"],
    82: ["Heavy rain showers", "⛈️"],
    95: ["Thunderstorm", "⛈️"],
    96: ["Thunderstorm with hail", "⛈️"],
    99: ["Thunderstorm with hail", "⛈️"]
  };
  return map[code] || ["Unknown conditions", "🌡️"];
}

async function fetchJson(url, options = {}) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function loadWeather(city = "Hyderabad") {
  clearError("weatherError");
  setStatus("weather", "checking", "Loading");

  try {
    const geo = await fetchJson(
      `${CONFIG.weatherGeocode}?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );

    if (!geo.results || !geo.results.length) {
      throw new Error("City not found. Try another city.");
    }

    const place = geo.results[0];
    const weather = await fetchJson(
      `${CONFIG.weatherForecast}?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,cloud_cover,wind_speed_10m&timezone=auto`
    );

    const current = weather.current;
    const [condition, symbol] = weatherCodeToText(current.weather_code);

    $("weatherLocation").textContent = `${place.name}, ${place.country}`;
    $("temperature").textContent = Math.round(current.temperature_2m);
    $("weatherCondition").textContent = condition;
    $("weatherSymbol").textContent = symbol;
    $("humidity").textContent = `${current.relative_humidity_2m}%`;
    $("wind").textContent = `${Math.round(current.wind_speed_10m)} km/h`;
    $("feelsLike").textContent = `${Math.round(current.apparent_temperature)}°C`;
    $("cloudCover").textContent = `${current.cloud_cover}%`;

    setStatus("weather", "online", "Connected");
  } catch (error) {
    setStatus("weather", "offline", "Offline");
    showError("weatherError", `Weather API error: ${error.message}`);
  }
}

async function loadGitHub(username = "octocat") {
  clearError("githubError");
  setStatus("github", "checking", "Loading");

  try {
    const user = await fetchJson(`${CONFIG.githubApi}/users/${encodeURIComponent(username)}`);
    const repos = await fetchJson(`${CONFIG.githubApi}/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=3`);

    $("githubAvatar").src = user.avatar_url;
    $("githubName").textContent = user.name || user.login;
    $("githubUsername").textContent = `@${user.login}`;
    $("githubBio").textContent = user.bio || "No public bio available.";
    $("followers").textContent = user.followers;
    $("following").textContent = user.following;
    $("repos").textContent = user.public_repos;
    $("gists").textContent = user.public_gists;
    $("githubLink").href = user.html_url;

    const repoGrid = $("repoGrid");
    repoGrid.innerHTML = "";

    repos.forEach(repo => {
      const card = document.createElement("article");
      card.className = "repo-card";
      card.innerHTML = `
        <h5 title="${escapeHtml(repo.name)}">${escapeHtml(repo.name)}</h5>
        <p>${escapeHtml(repo.description || "No description available.")}</p>
        <div class="repo-meta">
          <span>★ ${repo.stargazers_count}</span>
          <span>⑂ ${repo.forks_count}</span>
          <span>${escapeHtml(repo.language || "Code")}</span>
        </div>
      `;
      repoGrid.appendChild(card);
    });

    $("repoStatus").textContent = `${repos.length} recent repositories`;
    setStatus("github", "online", "Connected");
  } catch (error) {
    setStatus("github", "offline", "Offline");
    $("repoGrid").innerHTML = "";
    $("repoStatus").textContent = "Unavailable";
    showError("githubError", `GitHub API error: ${error.message}`);
  }
}

async function loadNASA() {
  clearError("nasaError");
  setStatus("nasa", "checking", "Loading");

  try {
    const data = await fetchJson(CONFIG.nasaApi);

    $("nasaDate").textContent = data.date;
    $("nasaTitle").textContent = data.title;
    $("nasaDescription").textContent = data.explanation;
    $("nasaLink").href = data.url;
    $("nasaLink").classList.remove("hidden");

    const media = $("nasaMedia");
    media.innerHTML = "";

    if (data.media_type === "image") {
      const img = document.createElement("img");
      img.src = data.hdurl || data.url;
      img.alt = data.title;
      img.loading = "lazy";
      media.appendChild(img);
    } else if (data.media_type === "video") {
      const iframe = document.createElement("iframe");
      iframe.src = data.url;
      iframe.title = data.title;
      iframe.allowFullscreen = true;
      media.appendChild(iframe);
    }

    setStatus("nasa", "online", "Connected");
  } catch (error) {
    setStatus("nasa", "offline", "Offline");
    $("nasaMedia").innerHTML = `<div class="error-message">NASA media could not be loaded.</div>`;
    showError("nasaError", `NASA API error: ${error.message}`);
  }
}

async function loadVisitorCount() {
  setStatus("visitor", "checking", "Loading");

  try {
    const data = await fetchJson(CONFIG.visitorApi);
    const count = data.count ?? data.value ?? data.visits ?? "—";
    $("visitorCount").textContent = Number(count).toLocaleString();
    $("requestCount").textContent = Number(count).toLocaleString();
    setStatus("visitor", "online", "Connected");
  } catch (error) {
    setStatus("visitor", "offline", "Offline");
    $("visitorCount").textContent = "—";
    $("requestCount").textContent = "—";
  }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

async function refreshAll() {
  const button = $("refreshAll");
  button.disabled = true;
  button.textContent = "↻ Refreshing...";
  await Promise.allSettled([
    loadWeather($("cityInput").value.trim() || "Hyderabad"),
    loadGitHub($("githubInput").value.trim() || "octocat"),
    loadNASA(),
    loadVisitorCount()
  ]);
  button.disabled = false;
  button.textContent = "↻ Refresh all";
  showToast("Dashboard refreshed");
}

$("weatherSearch").addEventListener("click", () => {
  const city = $("cityInput").value.trim();
  if (city) loadWeather(city);
});

$("cityInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") $("weatherSearch").click();
});

$("githubSearch").addEventListener("click", () => {
  const username = $("githubInput").value.trim();
  if (username) loadGitHub(username);
});

$("githubInput").addEventListener("keydown", (event) => {
  if (event.key === "Enter") $("githubSearch").click();
});

$("refreshAll").addEventListener("click", refreshAll);

window.addEventListener("DOMContentLoaded", () => {
  loadWeather();
  loadGitHub();
  loadNASA();
  loadVisitorCount();
});
