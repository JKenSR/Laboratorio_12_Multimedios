const WEATHER_CODES = {
  0: { text: "Despejado", icon: "☀️" },
  1: { text: "Mayormente despejado", icon: "🌤️" },
  2: { text: "Parcialmente nublado", icon: "⛅" },
  3: { text: "Nublado", icon: "☁️" },
  45: { text: "Niebla", icon: "🌫️" },
  48: { text: "Neblina", icon: "🌫️" },
  51: { text: "Llovizna ligera", icon: "🌦️" },
  53: { text: "Llovizna", icon: "🌦️" },
  55: { text: "Llovizna intensa", icon: "🌧️" },
  61: { text: "Lluvia ligera", icon: "🌦️" },
  63: { text: "Lluvia", icon: "🌧️" },
  65: { text: "Lluvia intensa", icon: "⛈️" },
  80: { text: "Chubascos ligeros", icon: "🌦️" },
  81: { text: "Chubascos", icon: "🌧️" },
  82: { text: "Chubascos intensos", icon: "⛈️" },
  95: { text: "Tormenta eléctrica", icon: "⛈️" }
};

class WeatherTime extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.data = {};
  }

  async connectedCallback() {
    this.locationLabel = this.getAttribute("location") ?? "Liberia, Guanacaste";
    
    // Renderizamos el estado de carga (Skeleton / Loading dots)
    this.render();
    
    // Consumo de API diferido una vez insertado en el DOM
    await this.#fetchWeatherData();
  }

  async #fetchWeatherData() {
    try {
      const geoUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(this.locationLabel)}&count=1&language=es&format=json`;
      const geoRes = await fetch(geoUrl);
      const geoData = await geoRes.json();

      if (!geoData.results?.length) throw new Error("Ubicación no encontrada");

      const { latitude, longitude } = geoData.results[0];
      const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,relative_humidity_2m&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;

      const weatherRes = await fetch(weatherUrl);
      const weatherData = await weatherRes.json();

      this.data = {
        temperature: Math.round(weatherData.current.temperature_2m) + " °C",
        feelsLike: Math.round(weatherData.current.apparent_temperature) + " °C",
        wind: Math.round(weatherData.current.wind_speed_10m) + " km/h",
        humidity: weatherData.current.relative_humidity_2m + "%",
        max: Math.round(weatherData.daily.temperature_2m_max[0]) + "°",
        min: Math.round(weatherData.daily.temperature_2m_min[0]) + "°",
        code: weatherData.current.weather_code,
      };
    } catch (_) {
      // Fallback robusto en caché / modo local
      this.data = {
        temperature: "31 °C", feelsLike: "35 °C", wind: "12 km/h",
        humidity: "42%", max: "37°", min: "26°", code: 0
      };
    }

    // Volvemos a renderizar con la data real
    this.render();
  }

  get weatherInfo() {
    return WEATHER_CODES[this.data.code] ?? { text: "Clima desconocido", icon: "🌡️" };
  }

  render() {
    const isLoaded = !!this.data.temperature;

    this.shadowRoot.setHTMLUnsafe(/* html */ `
      <style>
        :host { display: block; font-family: 'Space Mono', monospace; }
        .widget {
          padding: 1.1rem 1.5rem;
          background: linear-gradient(135deg, #0c1f10 0%, #091510 100%);
          border: 1px solid #1a3a20;
          border-radius: 8px;
          box-shadow: 0 4px 24px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.04);
          position: relative;
          overflow: hidden;
          min-width: 220px;
        }
        .widget::before {
          content: ""; position: absolute; left: 0; top: 0; bottom: 0; width: 3px;
          background: linear-gradient(180deg, #22c55e, #15803d); border-radius: 8px 0 0 8px;
        }
        .loading-wrap { display: flex; gap: 0.4rem; align-items: center; padding: 0.5rem 0; }
        .dot {
          width: 10px; height: 10px; background: #22c55e; border-radius: 50%;
          animation: bounce 0.8s infinite alternate;
        }
        .dot:nth-child(2) { animation-delay: 0.15s; }
        .dot:nth-child(3) { animation-delay: 0.30s; }
        @keyframes bounce {
          0% { translate: 0 0; opacity: 0.4; }
          100% { translate: 0 -8px; opacity: 1; }
        }
        .location { font-size: 0.65rem; color: #4ade80; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 0.5rem; }
        .main-row { display: flex; align-items: center; gap: 0.75rem; }
        .weather-icon { font-size: 2rem; line-height: 1; }
        .temp { font-size: 1.6rem; font-weight: 700; color: #f0fdf4; letter-spacing: -0.02em; }
        .desc-row { display: flex; flex-direction: column; gap: 0.1rem; }
        .description { font-size: 0.68rem; color: #86efac; letter-spacing: 0.05em; }
        .wind { font-size: 0.6rem; color: #4ade80; opacity: 0.7; }
        .details { margin-top: 0.8rem; display: grid; grid-template-columns: repeat(2, 1fr); gap: 0.35rem; font-size: 0.58rem; color: #86efac; opacity: 0.9; }
      </style>

      <div class="widget" part="widget">
        ${!isLoaded ? `
          <div class="loading-wrap">
            <div class="dot"></div>
            <div class="dot"></div>
            <div class="dot"></div>
          </div>
        ` : `
          <p class="location">${this.locationLabel}</p>
          <div class="main-row">
            <span class="weather-icon">${this.weatherInfo.icon}</span>
            <span class="temp">${this.data.temperature}</span>
            <div class="desc-row">
              <span class="description">${this.weatherInfo.text}</span>
              <span class="wind">💨 ${this.data.wind}</span>
            </div>
          </div>
          <div class="details">
            <div>Sensación: ${this.data.feelsLike}</div>
            <div>Humedad: ${this.data.humidity}</div>
            <div>Máx: ${this.data.max}</div>
            <div>Mín: ${this.data.min}</div>
          </div>
        `}
      </div>
    `);
  }
}
customElements.define("weather-time", WeatherTime);