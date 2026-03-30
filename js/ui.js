/* ═══════════════════════════════════════════════════════════
   ui.js — Controle da interface e eventos do usuário
   Responsabilidade: manipular o DOM, exibir/ocultar
   elementos e reagir às ações do usuário.
═══════════════════════════════════════════════════════════ */

/* ── Referências aos elementos do DOM ── */
var inputEl  = document.getElementById('city-input');
var btnEl    = document.getElementById('search-btn');
var errorEl  = document.getElementById('error-msg');
var loaderEl = document.getElementById('loader');
var resultEl = document.getElementById('result');

/* ── Helpers de estado da UI ── */

// @ts-ignore
function showError(msg) {
  // @ts-ignore
  errorEl.textContent   = '⚠️  ' + msg;
  // @ts-ignore
  errorEl.style.display = 'block';
}

function hideError() {
  // @ts-ignore
  errorEl.style.display = 'none';
}

// @ts-ignore
function setLoading(on) {
  // @ts-ignore
  loaderEl.style.display = on ? 'flex' : 'none';
  // @ts-ignore
  btnEl.disabled         = on;
  // @ts-ignore
  btnEl.textContent      = on ? '…' : 'Buscar';
}

/* ── Renderização do resultado ── */

/**
 * renderResult
 * Recebe o objeto processado por buildWeatherData()
 * e atualiza todos os elementos da UI de uma vez.
 *
 * @param {Object} data - Dados prontos para exibição
 */
function renderResult(data) {
  // @ts-ignore
  document.getElementById('r-city').textContent    = data.cityName;
  // @ts-ignore
  document.getElementById('r-country').textContent = data.countryBadge;
  // @ts-ignore
  document.getElementById('r-time').textContent    = data.time;
  // @ts-ignore
  document.getElementById('r-date').textContent    = data.date;
  // @ts-ignore
  document.getElementById('r-icon').textContent    = data.icon;
  // @ts-ignore
  document.getElementById('r-temp').textContent    = data.temp;
  // @ts-ignore
  document.getElementById('r-desc').textContent    = data.description;
  // @ts-ignore
  document.getElementById('r-wind').textContent    = data.wind;
  // @ts-ignore
  document.getElementById('r-wdir').textContent    = data.windDir;
  // @ts-ignore
  document.getElementById('r-hum').textContent     = data.humidity;
  // @ts-ignore
  document.getElementById('r-feels').textContent   = data.feelsLike;
  // @ts-ignore
  document.getElementById('r-coords').textContent  = data.coords;

  // @ts-ignore
  resultEl.style.display = 'block';
}

/* ── Fluxo principal de busca ── */

/**
 * handleSearch
 * Orquestra todo o fluxo: lê o input → geocoding →
 * clima → processa → renderiza. Gerencia loading e erros.
 */
function handleSearch() {
  // @ts-ignore
  var city = inputEl.value.trim();

  if (!city) {
    showError('Por favor, insira o nome de uma cidade.');
    return;
  }

  hideError();
  // @ts-ignore
  resultEl.style.display = 'none';
  setLoading(true);

  // @ts-ignore
  geocodeCity(city)                           // api.js
    // @ts-ignore
    .then(function(geo) {
      // @ts-ignore
      return fetchWeather(geo.latitude, geo.longitude, geo.timezone)   // api.js
        // @ts-ignore
        .then(function(weather) {
          // @ts-ignore
          var data = buildWeatherData(geo, weather);                   // weather.js
          renderResult(data);
        });
    })
    // @ts-ignore
    .catch(function(err) {
      showError(err.message || 'Ocorreu um erro inesperado. Tente novamente.');
    })
    .finally(function() {
      setLoading(false);
    });
}

/* ── Eventos ── */
// @ts-ignore
btnEl.addEventListener('click', handleSearch);

// @ts-ignore
inputEl.addEventListener('keydown', function(e) {
  if (e.key === 'Enter') handleSearch();
});
