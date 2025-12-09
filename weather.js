// DOM elements
const searchButton = document.getElementById('searchButton');
const cityInput = document.getElementById('cityInput');
const loadingIndicator = document.getElementById('loadingIndicator');
const errorMessage = document.getElementById('errorMessage');
const weatherGrid = document.getElementById('weatherGrid');

// Weather code → emoji
const weatherEmoji = {
  0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
  61: '🌧️', 71: '❄️', 95: '⛈️', default: '🌈'
};

// City coordinates
const cityCoordinates = {
  Nairobi: { lat: -1.2864, lon: 36.8172 },
  London: { lat: 51.5072, lon: -0.1276 },
  NewYork: { lat: 40.7128, lon: -74.0060 }
};

// Show/hide helpers
function show(el) { el.classList.remove('hidden'); }
function hide(el) { el.classList.add('hidden'); }
function clearResults() {
  weatherGrid.innerHTML = '';
  hide(weatherGrid);
  hide(errorMessage);
}

// Fetch weather data
async function fetchWeather(lat, lon) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Network error');
  return (await res.json()).current_weather;
}

// Build weather card
function createWeatherCard(city, weather) {
  const card = document.createElement('div');
  card.className = 'weather-card';

  const cityEl = document.createElement('h3');
  cityEl.textContent = city;

  const iconEl = document.createElement('p');
  iconEl.className = 'weather-icon';
  iconEl.textContent = weatherEmoji[weather.weathercode] || weatherEmoji.default;
  iconEl.setAttribute('aria-label', `Weather: ${iconEl.textContent}`);

  const tempEl = document.createElement('p');
  tempEl.textContent = `Temperature: ${weather.temperature} °C`;

  const windEl = document.createElement('p');
  windEl.textContent = `Wind: ${weather.windspeed} km/h`;

  card.append(cityEl, iconEl, tempEl, windEl);
  return card;
}

// Handle search
async function handleSearch() {
  clearResults();
  const cityName = cityInput.value.trim();

  if (!cityName) {
    errorMessage.textContent = 'Please enter a city name.';
    show(errorMessage);
    return;
  }

  const city = cityCoordinates[cityName];
  if (!city) {
    errorMessage.textContent = 'City not found.';
    show(errorMessage);
    return;
  }

  show(loadingIndicator);

  try {
    const weather = await fetchWeather(city.lat, city.lon);
    const card = createWeatherCard(cityName, weather);
    weatherGrid.appendChild(card);
    show(weatherGrid);
  } catch {
    errorMessage.textContent = 'Failed to fetch weather.';
    show(errorMessage);
  } finally {
    hide(loadingIndicator);
  }
}

// Events
searchButton.addEventListener('click', handleSearch);
cityInput.addEventListener('keypress', e => {
  if (e.key === 'Enter') handleSearch();
});
