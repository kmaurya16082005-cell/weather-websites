const cityInput = document.getElementById("city");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");
const weatherBox = document.getElementById("weather");

function getWeatherInfo(code) {
  if (code === 0) return ["Clear Sky", "☀️"];
  if ([1, 2].includes(code)) return ["Partly Cloudy", "🌤️"];
  if (code === 3) return ["Cloudy", "☁️"];
  if ([45, 48].includes(code)) return ["Foggy", "🌫️"];
  if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code))
    return ["Rainy", "🌧️"];
  if ([71, 73, 75, 77, 85, 86].includes(code))
    return ["Snowy", "❄️"];
  if ([95, 96, 99].includes(code))
    return ["Thunderstorm", "⛈️"];
  return ["Weather Condition", "🌡️"];
}

async function searchWeather() {
  const city = cityInput.value.trim();

  if (!city) {
    message.textContent = "Please enter a city name.";
    return;
  }

  searchBtn.disabled = true;
  message.textContent = "Loading weather...";
  weatherBox.classList.add("hidden");

  try {
    const geoResponse = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`
    );

    if (!geoResponse.ok) throw new Error("Location service unavailable");

    const geoData = await geoResponse.json();

    if (!geoData.results || geoData.results.length === 0) {
      throw new Error("City not found. Check spelling.");
    }

    const place = geoData.results[0];
    const { latitude, longitude } = place;

    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}` +
      `&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min` +
      `&forecast_days=5&timezone=auto`;

    const response = await fetch(url);
    if (!response.ok) throw new Error("Weather service unavailable");

    const data = await response.json();
    const current = data.current;
    const info = getWeatherInfo(current.weather_code);

    document.getElementById("cityName").textContent =
      place.name + (place.country ? ", " + place.country : "");

    document.getElementById("temperature").textContent =
      Math.round(current.temperature_2m) + "°C";

    document.getElementById("condition").textContent = info[0];
    document.getElementById("icon").textContent = info[1];

    document.getElementById("humidity").textContent =
      current.relative_humidity_2m + "%";

    document.getElementById("wind").textContent =
      current.wind_speed_10m + " km/h";

    const forecast = document.getElementById("forecast");
    forecast.replaceChildren();

    data.daily.time.forEach((date, index) => {
      const weather = getWeatherInfo(data.daily.weather_code[index]);

      const card = document.createElement("div");
      card.className = "day";

      const day = document.createElement("strong");
      day.textContent = new Date(date + "T12:00:00").toLocaleDateString(
        "en", { weekday: "short" }
      );

      const icon = document.createElement("div");
      icon.textContent = weather[1];

      const temp = document.createElement("span");
      temp.textContent =
        Math.round(data.daily.temperature_2m_max[index]) + "° / " +
        Math.round(data.daily.temperature_2m_min[index]) + "°";

      card.append(day, icon, temp);
      forecast.appendChild(card);
    });

    weatherBox.classList.remove("hidden");
    message.textContent = "Weather updated successfully!";

  } catch (error) {
    message.textContent = error.message;
  } finally {
    searchBtn.disabled = false;
  }
}

searchBtn.addEventListener("click", searchWeather);

cityInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") searchWeather();
});
