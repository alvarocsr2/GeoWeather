/* ═══════════════════════════════════════════════════════════
   weather.js — Interpretação e processamento dos dados
   Responsabilidade: transformar dados brutos da API em
   informações prontas para exibir na UI.
═══════════════════════════════════════════════════════════ */

/**
 * getLocalTime
 * Retorna a hora e data LOCAL da cidade usando o fuso
 * horário IANA correto (ex: "America/Sao_Paulo").
 * Usa Intl.DateTimeFormat para conversão precisa, sem
 * depender do campo "time" retornado pela API.
 *
 * @param {string} timezone - Fuso horário IANA da cidade
 * @returns {{ time: string, date: string }}
 */
function getLocalTime(timezone) {
  var now = new Date();

  var timeFmt = new Intl.DateTimeFormat('pt-BR', {
    timeZone: timezone,
    hour:     '2-digit',
    minute:   '2-digit',
    hour12:   false
  });

  var dateFmt = new Intl.DateTimeFormat('pt-BR', {
    timeZone: timezone,
    weekday:  'short',
    day:      'numeric',
    month:    'short',
    year:     'numeric'
  });

  var timeStr = timeFmt.format(now);   // ex: "20:35"
  var dateStr = dateFmt.format(now);   // ex: "seg., 30 de mar. de 2026"

  // Capitaliza a primeira letra e remove preposições "de"
  dateStr = dateStr
    .replace(/^\w/, function(c) { return c.toUpperCase(); })
    .replace(/ de /g, ' ')
    .replace('.', '');

  return { time: timeStr, date: dateStr };
}

/**
 * getCurrentHourIndex
 * Encontra o índice no array horário da API que corresponde
 * ao horário atual da cidade. Monta a string "YYYY-MM-DDTHH:00"
 * usando o fuso correto e faz a busca no array.
 *
 * @param {string[]} hourlyTimes - Array de strings ISO da API
 * @param {string}   timezone   - Fuso horário IANA da cidade
 * @returns {number} Índice do horário atual
 */
function getCurrentHourIndex(hourlyTimes, timezone) {
  var now = new Date();

  var year  = new Intl.DateTimeFormat('en', { timeZone: timezone, year:   'numeric' }).format(now);
  var month = new Intl.DateTimeFormat('en', { timeZone: timezone, month:  '2-digit' }).format(now);
  var day   = new Intl.DateTimeFormat('en', { timeZone: timezone, day:    '2-digit' }).format(now);
  var hour  = new Intl.DateTimeFormat('en', { timeZone: timezone, hour:   '2-digit', hour12: false }).format(now);

  // Normaliza: alguns navegadores retornam "24" para meia-noite
  var h = parseInt(hour, 10);
  if (h === 24) h = 0;
  var hStr = h < 10 ? '0' + h : '' + h;

  var target = year + '-' + month + '-' + day + 'T' + hStr + ':00';

  // Percorre o array e pega o último índice <= target
  var best = 0;
  for (var i = 0; i < hourlyTimes.length; i++) {
    if (hourlyTimes[i] <= target) best = i;
    else break;
  }
  return best;
}

/**
 * weatherCodeInfo
 * Converte o código WMO de condição climática em
 * descrição legível e emoji correspondente.
 *
 * @param {number} code - Código WMO retornado pela API
 * @returns {{ desc: string, icon: string }}
 */
function weatherCodeInfo(code) {
  var map = {
    0:  { desc: 'Céu limpo',            icon: '☀️' },
    1:  { desc: 'Predomin. limpo',      icon: '🌤' },
    2:  { desc: 'Parcialmente nublado', icon: '⛅' },
    3:  { desc: 'Encoberto',            icon: '☁️' },
    45: { desc: 'Névoa',                icon: '🌫' },
    48: { desc: 'Névoa com geada',      icon: '🌫' },
    51: { desc: 'Garoa leve',           icon: '🌦' },
    53: { desc: 'Garoa moderada',       icon: '🌦' },
    55: { desc: 'Garoa intensa',        icon: '🌧' },
    61: { desc: 'Chuva leve',           icon: '🌧' },
    63: { desc: 'Chuva moderada',       icon: '🌧' },
    65: { desc: 'Chuva forte',          icon: '🌧' },
    71: { desc: 'Neve leve',            icon: '🌨' },
    73: { desc: 'Neve moderada',        icon: '❄️' },
    75: { desc: 'Neve intensa',         icon: '❄️' },
    80: { desc: 'Pancadas de chuva',    icon: '🌦' },
    81: { desc: 'Pancadas moderadas',   icon: '🌧' },
    82: { desc: 'Pancadas violentas',   icon: '⛈' },
    95: { desc: 'Trovoada',             icon: '⛈' },
    96: { desc: 'Trovoada c/ granizo',  icon: '⛈' },
    99: { desc: 'Trovoada intensa',     icon: '🌩' }
  };
  return map[code] || { desc: 'Condição desconhecida', icon: '🌡' };
}

/**
 * windDirection
 * Converte graus de direção do vento em sigla cardinal.
 *
 * @param {number} deg - Graus (0–360)
 * @returns {string} Sigla (N, NE, L, SE, S, SO, O, NO)
 */
function windDirection(deg) {
  var dirs = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'];
  return dirs[Math.round(deg / 45) % 8];
}

/**
 * buildWeatherData
 * Combina todos os dados brutos da API em um objeto
 * limpo e pronto para ser renderizado na UI.
 *
 * @param {Object} geo     - Dados de geocoding da cidade
 * @param {Object} weather - Dados brutos da API de clima
 * @returns {Object} Dados processados para a UI
 */
function buildWeatherData(geo, weather) {
  var timezone = geo.timezone || 'UTC';
  var h        = weather.hourly;
  var cw       = weather.current_weather;

  var localTime = getLocalTime(timezone);
  var idx       = getCurrentHourIndex(h.time, timezone);

  // Valores horários do momento atual
  var temp    = h.temperature_2m[idx];
  var feels   = h.apparent_temperature[idx];
  var hum     = h.relativehumidity_2m[idx];
  var wcode   = h.weathercode[idx];
  var wind    = h.windspeed_10m[idx];
  var wdirDeg = h.winddirection_10m[idx];

  // Fallback para current_weather se dados horários ausentes
  if (temp    == null) temp    = cw.temperature;
  if (wcode   == null) wcode   = cw.weathercode;
  if (wind    == null) wind    = cw.windspeed;
  if (wdirDeg == null) wdirDeg = cw.winddirection;

  var wmo = weatherCodeInfo(wcode);

  return {
    cityName:    geo.name,
    countryBadge:(geo.country_code ? geo.country_code + ' · ' : '') + (geo.admin1 || geo.country || ''),
    time:        localTime.time,
    date:        localTime.date,
    icon:        wmo.icon,
    temp:        Math.round(temp)   + '°C',
    description: wmo.desc,
    wind:        Math.round(wind)   + ' km/h',
    windDir:     windDirection(wdirDeg),
    humidity:    hum   != null ? Math.round(hum)   + '%'  : '—',
    feelsLike:   feels != null ? Math.round(feels) + '°C' : '—',
    coords:      '📍 ' + parseFloat(geo.latitude).toFixed(4) + '°, ' + parseFloat(geo.longitude).toFixed(4) + '°'
  };
}
