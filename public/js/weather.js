
"use strict";

/* =====================================
   FASAL MITRA ULTRA - WEATHER MODULE
===================================== */

const WeatherModule = (() => {
  const $ = (id) => document.getElementById(id);

  const elements = {
    location: $("weatherLocation"),
    temperature: $("weatherTemperature"),
    condition: $("weatherCondition"),
    humidity: $("weatherHumidity"),
    wind: $("weatherWind"),
    rainfall: $("weatherRainfall"),
    advisory: $("weatherAdvisory"),
    alerts: $("weatherAlerts"),
    refresh: $("refreshWeather"),
    status: $("weatherStatus")
  };

  let currentWeather = null;

  const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

  function showStatus(message) {
    if (elements.status) elements.status.textContent = message;
  }

  function weatherDescription(code) {
    if (code === 0) return "Clear sky";
    if ([1, 2].includes(code)) return "Mostly clear";
    if (code === 3) return "Cloudy";
    if ([45, 48].includes(code)) return "Foggy";
    if ([51, 53, 55].includes(code)) return "Drizzle";
    if ([61, 63, 65].includes(code)) return "Rain";
    if ([71, 73, 75].includes(code)) return "Snow";
    if ([80, 81, 82].includes(code)) return "Rain showers";
    if ([95, 96, 99].includes(code)) return "Thunderstorm";
    return "Weather conditions unavailable";
  }

  async function getWeather(latitude, longitude, locationName = "Your location") {
    showStatus("Loading weather...");

    const params = new URLSearchParams({
      latitude,
      longitude,
      current: [
        "temperature_2m",
        "relative_humidity_2m",
        "apparent_temperature",
        "precipitation",
        "weather_code",
        "wind_speed_10m"
      ].join(","),
      daily: [
        "temperature_2m_max",
        "temperature_2m_min",
        "precipitation_probability_max",
        "precipitation_sum"
      ].join(","),
      timezone: "auto",
      forecast_days: "3"
    });

    try {
      const response = await fetch(`${WEATHER_URL}?${params}`);

      if (!response.ok) {
        throw new Error("Weather service unavailable");
      }

      const data = await response.json();
      currentWeather = data;

      displayWeather(data, locationName);
      showStatus("Weather updated");

      return data;
    } catch (error) {
      console.error("Weather error:", error);
      showStatus("Unable to load weather. Please try again.");
      return null;
    }
  }

  function displayWeather(data, locationName) {
    const current = data.current;
    const daily = data.daily;

    if (elements.location) {
      elements.location.textContent = locationName;
    }

    if (elements.temperature) {
      elements.temperature.textContent =
        `${Math.round(current.temperature_2m)}°C`;
    }

    if (elements.condition) {
      elements.condition.textContent =
        weatherDescription(current.weather_code);
    }

    if (elements.humidity) {
      elements.humidity.textContent =
        `${current.relative_humidity_2m}%`;
    }

    if (elements.wind) {
      elements.wind.textContent =
        `${current.wind_speed_10m} km/h`;
    }

    if (elements.rainfall) {
      elements.rainfall.textContent =
        `${current.precipitation} mm`;
    }

    displayAlerts(current, daily);
    displayAdvisory(current, daily);
  }

  function displayAlerts(current, daily) {
    if (!elements.alerts) return;

    const alerts = [];
    const temperature = current.temperature_2m;
    const rainChance = daily.precipitation_probability_max?.[0] ?? 0;

    if (temperature >= 36) {
      alerts.push("High temperature: check crop water needs and heat stress.");
    }

    if (rainChance >= 70) {
      alerts.push("High rainfall probability: plan field activities carefully.");
    }

    if (current.weather_code >= 95) {
      alerts.push("Thunderstorm conditions reported. Follow local weather warnings.");
    }

    elements.alerts.replaceChildren();

    if (alerts.length === 0) {
      const item = document.createElement("p");
      item.textContent = "No major weather alert detected.";
      elements.alerts.appendChild(item);
      return;
    }

    alerts.forEach((message) => {
      const item = document.createElement("p");
      item.textContent = message;
      elements.alerts.appendChild(item);
    });
  }

  function displayAdvisory(current, daily) {
    if (!elements.advisory) return;

    const temperature = current.temperature_2m;
    const rainChance = daily.precipitation_probability_max?.[0] ?? 0;

    let advice = "Check local field conditions before irrigation or spraying.";

    if (temperature >= 36) {
      advice = "Monitor crops for heat stress. Check soil moisture and avoid unnecessary field work during peak heat.";
    } else if (rainChance >= 70) {
      advice = "Rain is likely. Review drainage and postpone non-essential field operations if conditions are unsuitable.";
    } else if (rainChance <= 20 && temperature >= 30) {
      advice = "Rain probability is low and temperatures are warm. Monitor soil moisture before deciding on irrigation.";
    }

    elements.advisory.textContent = advice;
  }

  function requestLocation() {
    if (!navigator.geolocation) {
      showStatus("Location is not supported by this browser.");
      return;
    }

    showStatus("Requesting location permission...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;

        getWeather(latitude, longitude, "Your current location");
      },
      () => {
        showStatus("Location permission unavailable. Using Bengaluru as fallback.");

        getWeather(12.9716, 77.5946, "Bengaluru, Karnataka");
      },
      {
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 300000
      }
    );
  }

  function init() {
    if (elements.refresh) {
      elements.refresh.addEventListener("click", requestLocation);
    }

    requestLocation();
  }

  return { init, getWeather };
})();

document.addEventListener("DOMContentLoaded", () => {
  WeatherModule.init();
});

window.WeatherModule = WeatherModule;
