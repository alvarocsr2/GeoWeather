/* ═══════════════════════════════════════════════════════════
   api.js — Comunicação com as APIs externas (Open-Meteo)
   Responsabilidade: fazer as requisições HTTP e retornar
   os dados brutos. Sem lógica de UI aqui.
═══════════════════════════════════════════════════════════ */

/**
 * geocodeCity
 * Converte o nome de uma cidade em coordenadas geográficas
 * usando a API gratuita de geocoding do Open-Meteo.
 *
 * @param {string} cityName - Nome da cidade digitado pelo usuário
 * @returns {Promise<Object>} Objeto com latitude, longitude, name, country, timezone etc.
 */
function geocodeCity(cityName) {
  var url = 'https://geocoding-api.open-meteo.com/v1/search'
    + '?name='    + encodeURIComponent(cityName)
    + '&count=1'
    + '&language=pt'
    + '&format=json';

  return fetch(url)
    .then(function(res) {
      if (!res.ok) {
        throw new Error('Geocoding falhou (HTTP ' + res.status + ').');
      }
      return res.json();
    })
    .then(function(data) {
      if (!data.results || data.results.length === 0) {
        throw new Error('Cidade "' + cityName + '" não encontrada. Verifique o nome.');
      }
      return data.results[0];
    })
    .catch(function(err) {
      // TypeError é lançado pelo fetch quando não há conexão de rede
      if (err.name === 'TypeError') {
        throw new Error('Sem acesso à internet ou a API está bloqueada.');
      }
      throw err;
    });
}

/**
 * fetchWeather
 * Busca os dados meteorológicos horários e atuais para
 * as coordenadas fornecidas, usando a API do Open-Meteo.
 *
 * @param {number} lat      - Latitude da cidade
 * @param {number} lon      - Longitude da cidade
 * @param {string} timezone - Fuso horário IANA (ex: "America/Sao_Paulo")
 * @returns {Promise<Object>} Dados brutos da API (current_weather + hourly)
 */
function fetchWeather(lat, lon, timezone) {
  var tz  = encodeURIComponent(timezone || 'auto');
  var url = 'https://api.open-meteo.com/v1/forecast'
    + '?latitude='  + lat
    + '&longitude=' + lon
    + '&current_weather=true'
    + '&hourly=temperature_2m,apparent_temperature,relativehumidity_2m,weathercode,windspeed_10m,winddirection_10m'
    + '&timezone='  + tz
    + '&forecast_days=2';   // 2 dias cobre horários no limite da meia-noite

  return fetch(url)
    .then(function(res) {
      if (!res.ok) {
        throw new Error('API de clima falhou (HTTP ' + res.status + ').');
      }
      return res.json();
    })
    .then(function(data) {
      if (!data.current_weather) {
        throw new Error('Resposta inesperada da API de clima.');
      }
      return data;
    })
    .catch(function(err) {
      if (err.name === 'TypeError') {
        throw new Error('Não foi possível acessar a API de clima. Verifique sua conexão.');
      }
      throw err;
    });
}
