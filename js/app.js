/**
 * ============================================================================
 * LÓGICA PRINCIPAL DEL DASHBOARD METEOROLÓGICO (js/app.js)
 * ============================================================================
 * Responsabilidades:
 * 1. Inicializar el selector de municipios desde `window.HIDALGO_CITIES`.
 * 2. Consultar la API REST gratuita de Open-Meteo (sin API Key).
 * 3. Traducir códigos meteorológicos WMO al español y generar íconos SVG.
 * 4. Gestionar el fondo dinámico con respaldo automático (local -> web -> gradiente).
 * 5. Manejar estados de carga (loading), conexión y errores de red.
 * ============================================================================
 */

(function () {
  'use strict';

  /* --------------------------------------------------------------------------
     1. CONSTANTES DE CONFIGURACIÓN Y CATÁLOGO WMO
     -------------------------------------------------------------------------- */
  const OPEN_METEO_ENDPOINT = 'https://api.open-meteo.com/v1/forecast';
  const TIMEZONE = 'America/Mexico_City';
  const REQUEST_TIMEOUT_MS = 10000;

  /**
   * Tabla oficial de códigos meteorológicos WMO (World Meteorological Organization)
   * traducidos al español y asociados a una categoría de ícono SVG.
   */
  const WMO_WEATHER_MAP = {
    0: { label: 'Cielo despejado', icon: 'clear' },
    1: { label: 'Mayormente despejado', icon: 'partly-cloudy' },
    2: { label: 'Parcialmente nublado', icon: 'partly-cloudy' },
    3: { label: 'Nublado', icon: 'cloudy' },
    45: { label: 'Niebla', icon: 'fog' },
    48: { label: 'Niebla con escarcha', icon: 'fog' },
    51: { label: 'Llovizna ligera', icon: 'drizzle' },
    53: { label: 'Llovizna moderada', icon: 'drizzle' },
    55: { label: 'Llovizna intensa', icon: 'drizzle' },
    56: { label: 'Llovizna helada ligera', icon: 'drizzle' },
    57: { label: 'Llovizna helada densa', icon: 'drizzle' },
    61: { label: 'Lluvia ligera', icon: 'rain' },
    63: { label: 'Lluvia moderada', icon: 'rain' },
    65: { label: 'Lluvia fuerte', icon: 'rain' },
    66: { label: 'Lluvia helada ligera', icon: 'rain' },
    67: { label: 'Lluvia helada intensa', icon: 'rain' },
    71: { label: 'Nevada ligera', icon: 'snow' },
    73: { label: 'Nevada moderada', icon: 'snow' },
    75: { label: 'Nevada intensa', icon: 'snow' },
    77: { label: 'Granizo fino', icon: 'snow' },
    80: { label: 'Chubascos ligeros', icon: 'showers' },
    81: { label: 'Chubascos moderados', icon: 'showers' },
    82: { label: 'Chubascos violentos', icon: 'showers' },
    85: { label: 'Chubascos de nieve ligeros', icon: 'snow' },
    86: { label: 'Chubascos de nieve intensos', icon: 'snow' },
    95: { label: 'Tormenta eléctrica', icon: 'storm' },
    96: { label: 'Tormenta eléctrica con granizo ligero', icon: 'storm' },
    99: { label: 'Tormenta eléctrica con granizo fuerte', icon: 'storm' }
  };

  /* --------------------------------------------------------------------------
     2. REFERENCIAS AL DOM Y ESTADO DE LA APLICACIÓN
     -------------------------------------------------------------------------- */
  const dom = {
    bgGradient: document.getElementById('bg-gradient'),
    bgImageA: document.getElementById('bg-image-a'),
    bgImageB: document.getElementById('bg-image-b'),
    citySelect: document.getElementById('city-select'),
    refreshBtn: document.getElementById('refresh-btn'),
    apiBadge: document.getElementById('api-status-badge'),
    apiBadgeText: document.getElementById('api-status-text'),
    lastUpdated: document.getElementById('last-updated-text'),
    loadingBanner: document.getElementById('loading-banner'),
    errorBanner: document.getElementById('error-banner'),
    errorMessage: document.getElementById('error-message'),
    retryBtn: document.getElementById('retry-btn'),
    dashboardMain: document.getElementById('dashboard-main'),
    cityName: document.getElementById('city-name'),
    dayNightBadge: document.getElementById('day-night-badge'),
    cityRegion: document.getElementById('city-region'),
    cityCoords: document.getElementById('city-coords'),
    weatherIconHero: document.getElementById('weather-icon-hero'),
    currentTemp: document.getElementById('current-temp'),
    weatherDesc: document.getElementById('weather-desc'),
    apparentTemp: document.getElementById('apparent-temp'),
    humidity: document.getElementById('humidity'),
    windSpeed: document.getElementById('wind-speed'),
    forecastGrid: document.getElementById('forecast-grid')
  };

  const state = {
    cities: Array.isArray(window.HIDALGO_CITIES) ? window.HIDALGO_CITIES : [],
    selectedCityId: null,
    activeBgLayer: 'a',
    bgRequestSeq: 0,
    apiRequestSeq: 0,
    abortController: null
  };

  /* --------------------------------------------------------------------------
     3. UTILIDADES DE TRADUCCIÓN WMO E ÍCONOS SVG
     -------------------------------------------------------------------------- */

  /**
   * Obtiene la descripción en español y el tipo de ícono para un código WMO.
   * @param {number} code - Código numérico WMO devuelto por Open-Meteo.
   * @returns {{ label: string, icon: string }}
   */
  function translateWmoCode(code) {
    return (
      WMO_WEATHER_MAP[code] || {
        label: 'Condición variable',
        icon: 'partly-cloudy'
      }
    );
  }

  /**
   * Genera un ícono meteorológico limpio en formato SVG en línea.
   * @param {string} iconType - Categoría visual ('clear', 'rain', 'storm', etc.).
   * @param {boolean} isDay - Indica si es de día (true) o de noche (false).
   * @returns {string} Marcado SVG listo para insertar en el DOM.
   */
  function getWeatherIconSvg(iconType, isDay = true) {
    const sunCore = `
      <circle cx="32" cy="32" r="12" fill="#fbbf24"/>
      <g stroke="#fde68a" stroke-width="3" stroke-linecap="round">
        <line x1="32" y1="9" x2="32" y2="14"/>
        <line x1="32" y1="50" x2="32" y2="55"/>
        <line x1="9" y1="32" x2="14" y2="32"/>
        <line x1="50" y1="32" x2="55" y2="32"/>
        <line x1="15.7" y1="15.7" x2="19.3" y2="19.3"/>
        <line x1="44.7" y1="44.7" x2="48.3" y2="48.3"/>
        <line x1="48.3" y1="15.7" x2="44.7" y2="19.3"/>
        <line x1="19.3" y1="44.7" x2="15.7" y2="48.3"/>
      </g>`;

    const moonCore = `
      <path d="M39 16a16 16 0 1 0 11 27.6A14 14 0 0 1 39 16z" fill="#e2e8f0" stroke="#cbd5e1" stroke-width="1.5"/>
      <circle cx="46" cy="20" r="1.8" fill="#fef08a"/>
      <circle cx="51" cy="28" r="1.3" fill="#fef08a"/>`;

    const cloudMain = `
      <path d="M21 46h24a10 10 0 0 0 1.4-19.9A13.5 13.5 0 0 0 20.5 23 11.5 11.5 0 0 0 21 46z"
            fill="#e2e8f0" stroke="#f8fafc" stroke-width="1.5" stroke-linejoin="round"/>`;

    const cloudDark = `
      <path d="M20 42h24.5a9.5 9.5 0 0 0 1.3-18.9A13 13 0 0 0 20.6 20 11 11 0 0 0 20 42z"
            fill="#94a3b8" stroke="#cbd5e1" stroke-width="1.5" stroke-linejoin="round"/>`;

    switch (iconType) {
      case 'clear':
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">${isDay ? sunCore : moonCore}</svg>`;

      case 'partly-cloudy':
        return `
          <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
            ${
              isDay
                ? '<circle cx="24" cy="24" r="9.5" fill="#fbbf24"/><g stroke="#fde68a" stroke-width="2.5" stroke-linecap="round"><line x1="24" y1="8" x2="24" y2="11.5"/><line x1="8" y1="24" x2="11.5" y2="24"/><line x1="12.7" y1="12.7" x2="15.2" y2="15.2"/><line x1="35.3" y1="12.7" x2="32.8" y2="15.2"/></g>'
                : '<path d="M27 13a10 10 0 1 0 8.5 15.2A9 9 0 0 1 27 13z" fill="#e2e8f0"/>'
            }
            <path d="M23 47h22a9 9 0 0 0 1.2-17.9A12 12 0 0 0 23.2 26 10.5 10.5 0 0 0 23 47z"
                  fill="#f1f5f9" stroke="#ffffff" stroke-width="1.4" stroke-linejoin="round"/>
          </svg>`;

      case 'cloudy':
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">${cloudMain}</svg>`;

      case 'fog':
        return `
          <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <path d="M20 35h25a8.5 8.5 0 0 0 1-16.9A11.5 11.5 0 0 0 23.2 15 10 10 0 0 0 20 35z"
                  fill="#cbd5e1" opacity="0.9"/>
            <g stroke="#94a3b8" stroke-width="3" stroke-linecap="round">
              <line x1="14" y1="42" x2="50" y2="42"/>
              <line x1="18" y1="49" x2="46" y2="49"/>
            </g>
          </svg>`;

      case 'drizzle':
        return `
          <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
            ${cloudMain}
            <g stroke="#38bdf8" stroke-width="2.6" stroke-linecap="round">
              <line x1="24" y1="50" x2="22" y2="55"/>
              <line x1="33" y1="50" x2="31" y2="55"/>
              <line x1="42" y1="50" x2="40" y2="55"/>
            </g>
          </svg>`;

      case 'rain':
      case 'showers':
        return `
          <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
            ${cloudDark}
            <g stroke="#38bdf8" stroke-width="3" stroke-linecap="round">
              <line x1="22" y1="46" x2="18.5" y2="55"/>
              <line x1="32" y1="46" x2="28.5" y2="56"/>
              <line x1="42" y1="46" x2="38.5" y2="55"/>
            </g>
          </svg>`;

      case 'snow':
        return `
          <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
            ${cloudMain}
            <g fill="#bae6fd">
              <circle cx="23" cy="52" r="2.6"/>
              <circle cx="33" cy="55" r="2.6"/>
              <circle cx="43" cy="52" r="2.6"/>
            </g>
          </svg>`;

      case 'storm':
        return `
          <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
            ${cloudDark}
            <polygon points="33,42 26,52 32,52 29,60 40,48 34,48" fill="#fbbf24" stroke="#fef08a" stroke-width="1" stroke-linejoin="round"/>
          </svg>`;

      default:
        return `<svg viewBox="0 0 64 64" fill="none" aria-hidden="true">${sunCore}</svg>`;
    }
  }

  /* --------------------------------------------------------------------------
     4. GESTIÓN DE FONDOS DINÁMICOS CON RESPALDO AUTOMÁTICO
     -------------------------------------------------------------------------- */

  /**
   * Precarga una URL de imagen y devuelve una Promesa que se resuelve
   * con la URL si cargó correctamente, o se rechaza si falló.
   * @param {string} src - Ruta local o URL pública de la fotografía.
   * @returns {Promise<string>}
   */
  function preloadImage(src) {
    return new Promise((resolve, reject) => {
      if (!src) {
        reject(new Error('Ruta vacía'));
        return;
      }
      const img = new Image();
      img.onload = () => resolve(src);
      img.onerror = () => reject(new Error(`No se pudo cargar ${src}`));
      img.src = src;
    });
  }

  /**
   * Aplica suavemente una imagen en las capas alternantes (`bgImageA` / `bgImageB`)
   * para conseguir una transición cross-fade sin parpadeos.
   * @param {string|null} imageUrl - URL validada o null para mostrar solo el gradiente.
   */
  function applyBackgroundImage(imageUrl) {
    const incoming = state.activeBgLayer === 'a' ? dom.bgImageB : dom.bgImageA;
    const outgoing = state.activeBgLayer === 'a' ? dom.bgImageA : dom.bgImageB;

    if (!imageUrl) {
      dom.bgImageA.classList.remove('is-visible');
      dom.bgImageB.classList.remove('is-visible');
      return;
    }

    incoming.style.backgroundImage = `url("${imageUrl}")`;
    // Forzamos un frame de pintado antes de activar la opacidad
    requestAnimationFrame(() => {
      incoming.classList.add('is-visible');
      outgoing.classList.remove('is-visible');
      state.activeBgLayer = state.activeBgLayer === 'a' ? 'b' : 'a';
    });
  }

  /**
   * Actualiza el fondo del dashboard al cambiar de municipio:
   * 1) Aplica de inmediato el gradiente temático del municipio.
   * 2) Intenta cargar la fotografía local (`images/<municipio>.jpg`).
   * 3) Si aún no existe localmente, usa `fallbackImage` (Wikimedia Commons).
   * 4) Si ambas fallan (ej. sin internet), conserva el gradiente profesional.
   * @param {object} city - Objeto del municipio seleccionado.
   */
  async function updateCityBackground(city) {
    const currentSeq = ++state.bgRequestSeq;

    // Respaldo inmediato: degradado atmosférico del municipio
    dom.bgGradient.style.background = city.fallbackGradient;

    try {
      const localUrl = await preloadImage(city.image);
      if (currentSeq === state.bgRequestSeq) {
        applyBackgroundImage(localUrl);
      }
    } catch (_) {
      try {
        const remoteUrl = await preloadImage(city.fallbackImage);
        if (currentSeq === state.bgRequestSeq) {
          applyBackgroundImage(remoteUrl);
        }
      } catch (__) {
        if (currentSeq === state.bgRequestSeq) {
          applyBackgroundImage(null);
        }
      }
    }
  }

  /* --------------------------------------------------------------------------
     5. MANEJO DE ESTADOS DE LA INTERFAZ (LOADING, CONECTADO, ERROR)
     -------------------------------------------------------------------------- */

  /**
   * Activa el estado visual de carga mientras se consulta Open-Meteo.
   */
  function setLoadingState() {
    dom.refreshBtn.disabled = true;
    dom.refreshBtn.classList.add('is-spinning');
    dom.loadingBanner.classList.remove('is-hidden');
    dom.errorBanner.classList.add('is-hidden');
    dom.dashboardMain.classList.add('is-loading');

    dom.apiBadge.className = 'api-badge is-loading';
    dom.apiBadgeText.textContent = 'Consultando • Open-Meteo API';
  }

  /**
   * Activa el estado conectado tras recibir datos válidos.
   */
  function setConnectedState() {
    dom.refreshBtn.disabled = false;
    dom.refreshBtn.classList.remove('is-spinning');
    dom.loadingBanner.classList.add('is-hidden');
    dom.errorBanner.classList.add('is-hidden');
    dom.dashboardMain.classList.remove('is-loading');

    dom.apiBadge.className = 'api-badge is-connected';
    dom.apiBadgeText.textContent = 'Conectado • Open-Meteo API';

    const now = new Date();
    const formatted = new Intl.DateTimeFormat('es-MX', {
      timeZone: TIMEZONE,
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    }).format(now);

    dom.lastUpdated.textContent = `Última consulta: ${formatted}`;
  }

  /**
   * Muestra una alerta clara si ocurre un fallo de red o timeout.
   * @param {string} message - Mensaje descriptivo para el usuario.
   */
  function setErrorState(message) {
    dom.refreshBtn.disabled = false;
    dom.refreshBtn.classList.remove('is-spinning');
    dom.loadingBanner.classList.add('is-hidden');
    dom.errorBanner.classList.remove('is-hidden');
    dom.dashboardMain.classList.remove('is-loading');

    dom.apiBadge.className = 'api-badge is-error';
    dom.apiBadgeText.textContent = 'Sin conexión • Error de red';
    dom.errorMessage.textContent = message;
  }

  /* --------------------------------------------------------------------------
     6. CONSUMO DE LA API OPEN-METEO Y ACTUALIZACIÓN DEL DOM
     -------------------------------------------------------------------------- */

  /**
   * Construye la URL de petición a Open-Meteo con los parámetros requeridos.
   * @param {object} city - Municipio seleccionado con `lat` y `lon`.
   * @returns {string}
   */
  function buildApiUrl(city) {
    const params = new URLSearchParams({
      latitude: city.lat.toString(),
      longitude: city.lon.toString(),
      current: [
        'temperature_2m',
        'apparent_temperature',
        'relative_humidity_2m',
        'wind_speed_10m',
        'weather_code',
        'is_day'
      ].join(','),
      daily: [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'precipitation_probability_max'
      ].join(','),
      timezone: TIMEZONE,
      forecast_days: '7'
    });

    return `${OPEN_METEO_ENDPOINT}?${params.toString()}`;
  }

  /**
   * Formatea una fecha ISO (`YYYY-MM-DD`) sin desfase de zona horaria local.
   * @param {string} dateStr - Fecha devuelta por `daily.time`.
   * @param {number} index - Índice del día (0 = Hoy).
   * @returns {{ dayLabel: string, shortDate: string }}
   */
  function formatForecastDate(dateStr, index) {
    const [year, month, day] = dateStr.split('-').map(Number);
    const utcMidday = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));

    const weekdayRaw = new Intl.DateTimeFormat('es-MX', {
      weekday: 'short',
      timeZone: 'UTC'
    }).format(utcMidday);

    const shortDate = new Intl.DateTimeFormat('es-MX', {
      day: '2-digit',
      month: 'short',
      timeZone: 'UTC'
    }).format(utcMidday);

    const cleanWeekday = weekdayRaw.replace('.', '');
    const capitalizedDay = cleanWeekday.charAt(0).toUpperCase() + cleanWeekday.slice(1);

    return {
      dayLabel: index === 0 ? 'Hoy' : capitalizedDay,
      shortDate
    };
  }

  /**
   * Renderiza los datos del clima actual en el panel principal.
   * @param {object} city - Municipio seleccionado.
   * @param {object} current - Objeto `current` de la respuesta de Open-Meteo.
   */
  function renderCurrentWeather(city, current) {
    const isDay = current.is_day === 1;
    const weatherInfo = translateWmoCode(current.weather_code);

    dom.cityName.textContent = city.name;
    dom.cityRegion.textContent = city.region;
    dom.cityCoords.textContent = `Lat ${city.lat.toFixed(4)}° • Lon ${city.lon.toFixed(4)}°`;

    dom.dayNightBadge.textContent = isDay ? '☀️ Día' : '🌙 Noche';
    dom.weatherIconHero.innerHTML = getWeatherIconSvg(weatherInfo.icon, isDay);
    dom.currentTemp.textContent = `${Math.round(current.temperature_2m)}°C`;
    dom.weatherDesc.textContent = weatherInfo.label;

    dom.apparentTemp.textContent = `${Math.round(current.apparent_temperature)}°C`;
    dom.humidity.textContent = `${Math.round(current.relative_humidity_2m)}%`;
    dom.windSpeed.textContent = `${Math.round(current.wind_speed_10m)} km/h`;
  }

  /**
   * Renderiza las 7 tarjetas del pronóstico semanal extendido.
   * @param {object} daily - Objeto `daily` de la respuesta de Open-Meteo.
   */
  function renderWeeklyForecast(daily) {
    dom.forecastGrid.innerHTML = '';

    const daysCount = Math.min(daily.time.length, 7);
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < daysCount; i += 1) {
      const { dayLabel, shortDate } = formatForecastDate(daily.time[i], i);
      const wmo = translateWmoCode(daily.weather_code[i]);
      const rainProb = daily.precipitation_probability_max[i] ?? 0;
      const maxTemp = Math.round(daily.temperature_2m_max[i]);
      const minTemp = Math.round(daily.temperature_2m_min[i]);

      const card = document.createElement('article');
      card.className = `forecast-card${i === 0 ? ' is-today' : ''}`;
      card.style.animationDelay = `${i * 45}ms`;
      card.title = wmo.label;

      card.innerHTML = `
        <span class="forecast-day">${dayLabel}</span>
        <span class="forecast-date">${shortDate}</span>
        <div class="forecast-icon">${getWeatherIconSvg(wmo.icon, true)}</div>
        <span class="forecast-rain" title="Probabilidad máxima de precipitación">
          💧 ${rainProb}%
        </span>
        <div class="forecast-temps">
          <span class="temp-max" title="Temperatura máxima">${maxTemp}°</span>
          <span class="temp-min" title="Temperatura mínima">${minTemp}°</span>
        </div>
      `;

      fragment.appendChild(card);
    }

    dom.forecastGrid.appendChild(fragment);
  }

  /**
   * Consulta la API de Open-Meteo para el municipio indicado y actualiza toda la UI.
   * @param {string} cityId - Identificador del municipio en `state.cities`.
   */
  async function loadCityWeather(cityId) {
    const city = state.cities.find((item) => item.id === cityId);
    if (!city) return;

    state.selectedCityId = city.id;
    updateCityBackground(city);

    // Cancelar petición anterior en curso si el usuario cambia rápido de municipio
    if (state.abortController) {
      state.abortController.abort();
    }
    const controller = new AbortController();
    state.abortController = controller;
    const currentSeq = ++state.apiRequestSeq;

    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    setLoadingState();

    try {
      const response = await fetch(buildApiUrl(city), {
        method: 'GET',
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`El servidor respondió con código HTTP ${response.status}.`);
      }

      const data = await response.json();

      if (!data.current || !data.daily) {
        throw new Error('La respuesta de Open-Meteo no contiene los bloques esperados.');
      }

      // Evita sobrescribir datos si llegó una respuesta vieja fuera de orden
      if (currentSeq !== state.apiRequestSeq) return;

      renderCurrentWeather(city, data.current);
      renderWeeklyForecast(data.daily);
      setConnectedState();
    } catch (error) {
      if (error.name === 'AbortError' && currentSeq !== state.apiRequestSeq) {
        return;
      }

      const userMessage =
        error.name === 'AbortError'
          ? 'La consulta excedió el tiempo límite de espera. Verifica tu conexión e intenta nuevamente.'
          : `No fue posible obtener los datos meteorológicos para ${city.name}. (${error.message})`;

      setErrorState(userMessage);
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  /* --------------------------------------------------------------------------
     7. INICIALIZACIÓN DEL DASHBOARD Y EVENTOS
     -------------------------------------------------------------------------- */

  /**
   * Llena el `<select>` con el catálogo de municipios y conecta los eventos.
   */
  function initDashboard() {
    if (state.cities.length === 0) {
      setErrorState('No se encontró el catálogo de municipios en js/cities.js.');
      return;
    }

    // Poblar selector desplegable de municipios
    const optionsFragment = document.createDocumentFragment();
    state.cities.forEach((city) => {
      const option = document.createElement('option');
      option.value = city.id;
      option.textContent = city.name;
      optionsFragment.appendChild(option);
    });
    dom.citySelect.appendChild(optionsFragment);

    // Evento: cambio de municipio en la lista desplegable
    dom.citySelect.addEventListener('change', (event) => {
      loadCityWeather(event.target.value);
    });

    // Evento: botón de actualización manual
    dom.refreshBtn.addEventListener('click', () => {
      if (state.selectedCityId) {
        loadCityWeather(state.selectedCityId);
      }
    });

    // Evento: botón de reintento en caso de error de red
    dom.retryBtn.addEventListener('click', () => {
      const targetId = state.selectedCityId || state.cities[0].id;
      loadCityWeather(targetId);
    });

    // Carga inicial con el primer municipio (Pachuca de Soto)
    const initialCityId = state.cities[0].id;
    dom.citySelect.value = initialCityId;
    loadCityWeather(initialCityId);
  }

  document.addEventListener('DOMContentLoaded', initDashboard);
})();
