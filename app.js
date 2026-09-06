/**
 * AeroSky Weather Dashboard - Application Logic
 * Powered by Open-Meteo APIs (Geocoding & Forecast) and OSM Nominatim (Reverse Geocoding)
 */

document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Elements ---
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');
    const clearSearchBtn = document.getElementById('clear-search-btn');
    const searchSubmitBtn = document.getElementById('search-submit-btn');
    const geoLocationBtn = document.getElementById('geo-location-btn');
    const autocompleteDropdown = document.getElementById('autocomplete-dropdown');
    const autocompleteList = document.getElementById('autocomplete-list');
    
    const historyContainer = document.getElementById('history-container');
    const historyTags = document.getElementById('history-tags');
    const clearHistoryBtn = document.getElementById('clear-history-btn');
    
    const loadingSpinner = document.getElementById('loading-spinner');
    const errorCard = document.getElementById('error-card');
    const errorTitle = document.getElementById('error-title');
    const errorMessage = document.getElementById('error-message');
    const errorCloseBtn = document.getElementById('error-close-btn');
    
    const dashboardMain = document.getElementById('dashboard-main');
    const currentDateTime = document.getElementById('current-date-time');
    
    // Current Weather Elements
    const weatherCity = document.getElementById('weather-city');
    const weatherCountry = document.getElementById('weather-country');
    const weatherIconWrapper = document.getElementById('weather-icon-wrapper');
    const currentTemp = document.getElementById('current-temp');
    const tempMax = document.getElementById('temp-max');
    const tempMin = document.getElementById('temp-min');
    const weatherDesc = document.getElementById('weather-desc');
    
    // Metrics Elements
    const metricFeelsLike = document.getElementById('metric-feels-like');
    const feelsLikeEval = document.getElementById('feels-like-eval');
    
    const metricHumidity = document.getElementById('metric-humidity');
    const humidityProgress = document.getElementById('humidity-progress');
    const humidityEval = document.getElementById('humidity-eval');
    
    const metricWind = document.getElementById('metric-wind');
    const windEval = document.getElementById('wind-eval');
    
    const metricPressure = document.getElementById('metric-pressure');
    const pressureEval = document.getElementById('pressure-eval');
    
    const metricClouds = document.getElementById('metric-clouds');
    const cloudsProgress = document.getElementById('clouds-progress');
    const cloudsEval = document.getElementById('clouds-eval');
    
    const metricUv = document.getElementById('metric-uv');
    const uvEval = document.getElementById('uv-eval');
    
    // NEW DOM Elements
    const unitToggleBtn = document.getElementById('unit-toggle-btn');
    const unitC = document.getElementById('unit-c');
    const unitF = document.getElementById('unit-f');
    const favoriteBtn = document.getElementById('favorite-btn');
    const favoritesContainer = document.getElementById('favorites-container');
    const favoritesTags = document.getElementById('favorites-tags');
    
    const metricAqi = document.getElementById('metric-aqi');
    const aqiProgress = document.getElementById('aqi-progress');
    const aqiEval = document.getElementById('aqi-eval');
    
    const sunriseTime = document.getElementById('sunrise-time');
    const sunsetTime = document.getElementById('sunset-time');
    const sunArcProgress = document.getElementById('sun-arc-progress');
    const sunIconCircle = document.getElementById('sun-icon-circle');
    const sunEval = document.getElementById('sun-eval');
    
    // Forecast Containers
    const hourlyCardsContainer = document.getElementById('hourly-cards-container');
    const dailyListContainer = document.getElementById('daily-list-container');

    // --- State Variables ---
    let searchDebounceTimer = null;
    let currentCoords = null;
    let isFahrenheit = false;
    let currentWeatherData = null; // cache to toggle units without refetching
    const searchHistoryKey = 'aerosky_search_history';
    const favoritesKey = 'aerosky_favorites';

    // --- Weather Mapping Function ---
    function getWeatherDetails(code, isDay) {
        const mappings = {
            0: { text: "Clear Sky", icon: isDay ? "sun" : "moon", theme: isDay ? "sunny" : "night" },
            1: { text: "Mainly Clear", icon: isDay ? "cloud-sun" : "cloud-moon", theme: isDay ? "sunny" : "night" },
            2: { text: "Partly Cloudy", icon: isDay ? "cloud-sun" : "cloud-moon", theme: "cloudy" },
            3: { text: "Overcast", icon: "cloud", theme: "cloudy" },
            45: { text: "Foggy", icon: "cloud-fog", theme: "cloudy" },
            48: { text: "Depositing Rime Fog", icon: "cloud-fog", theme: "cloudy" },
            51: { text: "Light Drizzle", icon: "cloud-drizzle", theme: "rainy" },
            53: { text: "Moderate Drizzle", icon: "cloud-drizzle", theme: "rainy" },
            55: { text: "Dense Drizzle", icon: "cloud-drizzle", theme: "rainy" },
            56: { text: "Light Freezing Drizzle", icon: "cloud-drizzle", theme: "snowy" },
            57: { text: "Dense Freezing Drizzle", icon: "cloud-drizzle", theme: "snowy" },
            61: { text: "Slight Rain", icon: "cloud-rain", theme: "rainy" },
            63: { text: "Moderate Rain", icon: "cloud-rain", theme: "rainy" },
            65: { text: "Heavy Rain", icon: "cloud-rain-wind", theme: "rainy" },
            66: { text: "Light Freezing Rain", icon: "cloud-snow", theme: "snowy" },
            67: { text: "Heavy Freezing Rain", icon: "cloud-snow", theme: "snowy" },
            71: { text: "Slight Snowfall", icon: "snowflake", theme: "snowy" },
            73: { text: "Moderate Snowfall", icon: "snowflake", theme: "snowy" },
            75: { text: "Heavy Snowfall", icon: "cloud-snow", theme: "snowy" },
            77: { text: "Snow Grains", icon: "snowflake", theme: "snowy" },
            80: { text: "Slight Rain Showers", icon: "cloud-rain", theme: "rainy" },
            81: { text: "Moderate Rain Showers", icon: "cloud-rain", theme: "rainy" },
            82: { text: "Violent Rain Showers", icon: "cloud-rain-wind", theme: "rainy" },
            85: { text: "Slight Snow Showers", icon: "snowflake", theme: "snowy" },
            86: { text: "Heavy Snow Showers", icon: "cloud-snow", theme: "snowy" },
            95: { text: "Thunderstorm", icon: "cloud-lightning", theme: "thunderstorm" },
            96: { text: "Thunderstorm with Slight Hail", icon: "cloud-lightning", theme: "thunderstorm" },
            99: { text: "Thunderstorm with Heavy Hail", icon: "cloud-lightning", theme: "thunderstorm" }
        };
        return mappings[code] || { text: "Unknown Conditions", icon: "help-circle", theme: "default" };
    }

    // Wind Direction Mapping
    function getWindDirection(degree) {
        const directions = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
        const index = Math.round(degree / 22.5) % 16;
        return directions[index];
    }

    // --- Clock Initialization ---
    function updateClock() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
        currentDateTime.textContent = now.toLocaleDateString('en-US', options);
    }
    updateClock();
    setInterval(updateClock, 60000);

    // --- Unit Toggle & Temp Helper ---
    function formatTemp(tempCelsius) {
        if (isFahrenheit) {
            return Math.round((tempCelsius * 9/5) + 32);
        }
        return Math.round(tempCelsius);
    }

    unitToggleBtn.addEventListener('click', () => {
        isFahrenheit = !isFahrenheit;
        unitToggleBtn.classList.toggle('is-fahrenheit', isFahrenheit);
        unitC.classList.toggle('active', !isFahrenheit);
        unitF.classList.toggle('active', isFahrenheit);
        
        // Re-render dashboard if we have data
        if (currentWeatherData) {
            renderDashboard(currentWeatherData.data, currentWeatherData.cityName, currentWeatherData.countryName);
        }
    });

    // --- History & Favorites Helper Functions ---
    function getSearchHistory() {
        try {
            const history = localStorage.getItem(searchHistoryKey);
            return history ? JSON.parse(history) : [];
        } catch (e) {
            return [];
        }
    }

    function saveToHistory(location) {
        let history = getSearchHistory();
        // Remove duplicate based on coordinates or name
        history = history.filter(item => !(item.latitude === location.latitude && item.longitude === location.longitude));
        
        // Add to front of history
        history.unshift(location);
        
        // Keep last 5 searches
        if (history.length > 5) {
            history.pop();
        }
        
        localStorage.setItem(searchHistoryKey, JSON.stringify(history));
        renderSearchHistory();
    }

    function renderSearchHistory() {
        const history = getSearchHistory();
        if (history.length === 0) {
            historyContainer.classList.add('hidden');
            return;
        }
        
        historyContainer.classList.remove('hidden');
        historyTags.innerHTML = '';
        
        history.forEach(item => {
            const button = document.createElement('button');
            button.className = 'history-tag';
            button.textContent = `${item.name}, ${item.country}`;
            button.addEventListener('click', () => {
                fetchWeatherForLocation(item.latitude, item.longitude, item.name, item.country);
            });
            historyTags.appendChild(button);
        });
    }

    clearHistoryBtn.addEventListener('click', () => {
        localStorage.removeItem(searchHistoryKey);
        renderSearchHistory();
    });

    // Favorites Logic
    function getFavorites() {
        try {
            const favs = localStorage.getItem(favoritesKey);
            return favs ? JSON.parse(favs) : [];
        } catch (e) {
            return [];
        }
    }

    function toggleFavorite(location) {
        let favs = getFavorites();
        const existingIndex = favs.findIndex(item => item.latitude === location.latitude && item.longitude === location.longitude);
        
        if (existingIndex >= 0) {
            favs.splice(existingIndex, 1);
            favoriteBtn.classList.remove('is-favorite');
        } else {
            favs.push(location);
            favoriteBtn.classList.add('is-favorite');
        }
        
        localStorage.setItem(favoritesKey, JSON.stringify(favs));
        renderFavorites();
    }

    function checkIsFavorite(lat, lon) {
        const favs = getFavorites();
        const isFav = favs.some(item => item.latitude === lat && item.longitude === lon);
        favoriteBtn.classList.toggle('is-favorite', isFav);
    }

    function renderFavorites() {
        const favs = getFavorites();
        if (favs.length === 0) {
            favoritesContainer.classList.add('hidden');
            return;
        }
        
        favoritesContainer.classList.remove('hidden');
        favoritesTags.innerHTML = '';
        
        favs.forEach(item => {
            const button = document.createElement('button');
            button.className = 'history-tag';
            button.innerHTML = `<i data-lucide="star" style="width: 12px; height: 12px; margin-right: 4px; fill: currentColor;"></i>${item.name}`;
            button.addEventListener('click', () => {
                fetchWeatherForLocation(item.latitude, item.longitude, item.name, item.country);
            });
            favoritesTags.appendChild(button);
        });
        if (window.lucide) window.lucide.createIcons();
    }

    favoriteBtn.addEventListener('click', () => {
        if (currentCoords) {
            toggleFavorite(currentCoords);
        }
    });

    // --- Error Card Methods ---
    function showError(title, message) {
        errorTitle.textContent = title;
        errorMessage.textContent = message;
        errorCard.classList.remove('hidden');
        loadingSpinner.classList.add('hidden');
        // Scroll to top to ensure error is visible
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    errorCloseBtn.addEventListener('click', () => {
        errorCard.classList.add('hidden');
    });

    // --- Fetch Suggestion (Geocoding API) ---
    async function fetchCitySuggestions(query) {
        if (!query || query.trim().length < 2) {
            hideDropdown();
            return;
        }

        try {
            const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=5&language=en&format=json`;
            const response = await fetch(url);
            
            if (!response.ok) {
                throw new Error('Geocoding service unavailable');
            }
            
            const data = await response.json();
            if (data.results && data.results.length > 0) {
                renderSuggestions(data.results);
            } else {
                hideDropdown();
            }
        } catch (error) {
            console.error('Error fetching suggestions:', error);
            // Don't show modal error for suggestions to avoid annoying the user while typing
        }
    }

    function renderSuggestions(results) {
        autocompleteList.innerHTML = '';
        results.forEach(loc => {
            const li = document.createElement('li');
            li.className = 'autocomplete-item';
            
            const stateText = loc.admin1 ? `, ${loc.admin1}` : '';
            li.innerHTML = `
                <div>
                    <span class="loc-name">${loc.name}</span>
                    <span class="loc-region">${stateText}</span>
                </div>
                <span class="loc-country">${loc.country_code ? loc.country_code.toUpperCase() : loc.country}</span>
            `;
            
            li.addEventListener('click', () => {
                const displayName = loc.name;
                const displayCountry = loc.country;
                searchInput.value = `${displayName}, ${displayCountry}`;
                clearSearchBtn.classList.remove('hidden');
                hideDropdown();
                fetchWeatherForLocation(loc.latitude, loc.longitude, displayName, displayCountry);
            });
            
            autocompleteList.appendChild(li);
        });
        autocompleteDropdown.classList.remove('hidden');
    }

    function hideDropdown() {
        autocompleteDropdown.classList.add('hidden');
        autocompleteList.innerHTML = '';
    }

    // --- Fetch Weather Metrics (Weather API) ---
    async function fetchWeatherForLocation(lat, lon, cityName, countryName) {
        // Toggle loading
        loadingSpinner.classList.remove('hidden');
        dashboardMain.classList.add('hidden');
        errorCard.classList.add('hidden');
        
        currentCoords = { latitude: lat, longitude: lon, name: cityName, country: countryName };
        checkIsFavorite(lat, lon);
        
        try {
            const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,precipitation_probability&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,uv_index_max,precipitation_probability_max&timezone=auto`;
            const aqiUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&current=us_aqi&timezone=auto`;
            
            const [weatherRes, aqiRes] = await Promise.all([
                fetch(weatherUrl),
                fetch(aqiUrl).catch(() => null) // Ignore AQI fail
            ]);
            
            if (!weatherRes.ok) {
                throw new Error('Failed to retrieve weather data from Open-Meteo.');
            }
            
            const data = await weatherRes.json();
            const aqiData = (aqiRes && aqiRes.ok) ? await aqiRes.json() : null;
            
            data.aqi = aqiData ? aqiData.current.us_aqi : null;
            currentWeatherData = { data, cityName, countryName };
            
            renderDashboard(data, cityName, countryName);
            
            // Save to history on successful fetch
            saveToHistory(currentCoords);
            
        } catch (error) {
            console.error('Error fetching weather:', error);
            showError('Network Fetch Failure', error.message || 'We could not communicate with the weather servers. Check your internet connection.');
        }
    }

    // --- Dynamic Renderer ---
    function renderDashboard(data, cityName, countryName) {
        const current = data.current;
        const daily = data.daily;
        const hourly = data.hourly;
        
        // Update theme class based on WMO code and time of day
        const weatherInfo = getWeatherDetails(current.weather_code, current.is_day);
        
        // Clear previous themes
        document.body.className = '';
        document.body.classList.add(`theme-${weatherInfo.theme}`);
        
        // Name & Country
        weatherCity.textContent = cityName;
        weatherCountry.textContent = countryName;
        
        // Current Weather Card
        currentTemp.textContent = formatTemp(current.temperature_2m);
        tempMax.textContent = formatTemp(daily.temperature_2m_max[0]);
        tempMin.textContent = formatTemp(daily.temperature_2m_min[0]);
        weatherDesc.textContent = weatherInfo.text;
        
        // Weather Icon
        weatherIconWrapper.innerHTML = `<i data-lucide="${weatherInfo.icon}" class="huge-weather-icon"></i>`;
        
        // Detailed Metrics
        // Feels Like
        const feelsLike = current.apparent_temperature;
        metricFeelsLike.textContent = formatTemp(feelsLike);
        const diffTemp = feelsLike - current.temperature_2m;
        if (Math.abs(diffTemp) <= 1) {
            feelsLikeEval.textContent = "Similar to actual temperature.";
        } else if (diffTemp > 1) {
            feelsLikeEval.textContent = "Humidity makes it feel warmer.";
        } else {
            feelsLikeEval.textContent = "Wind chill makes it feel colder.";
        }
        
        // Humidity
        const humidity = current.relative_humidity_2m;
        metricHumidity.textContent = humidity;
        humidityProgress.style.width = `${humidity}%`;
        if (humidity < 30) {
            humidityEval.textContent = "Dry air. Hydration recommended.";
        } else if (humidity >= 30 && humidity <= 60) {
            humidityEval.textContent = "Comfortable humidity level.";
        } else {
            humidityEval.textContent = "Humid, muggy air conditions.";
        }
        
        // Wind
        const windSpeed = current.wind_speed_10m;
        metricWind.textContent = Math.round(windSpeed);
        const windDirection = getWindDirection(current.wind_direction_10m);
        windEval.textContent = `Wind blowing from ${windDirection} (${current.wind_direction_10m}°)`;
        
        // Pressure
        const pressure = current.pressure_msl;
        metricPressure.textContent = Math.round(pressure);
        if (pressure > 1013) {
            pressureEval.textContent = "High pressure system. Calm conditions.";
        } else if (pressure === 1013) {
            pressureEval.textContent = "Normal atmospheric pressure.";
        } else {
            pressureEval.textContent = "Low pressure system. Unstable weather.";
        }
        
        // Cloud Cover
        const clouds = current.cloud_cover;
        metricClouds.textContent = clouds;
        cloudsProgress.style.width = `${clouds}%`;
        if (clouds < 20) {
            cloudsEval.textContent = "Clear skies visible.";
        } else if (clouds >= 20 && clouds <= 70) {
            cloudsEval.textContent = "Partly cloudy conditions.";
        } else {
            cloudsEval.textContent = "Complete overcast coverage.";
        }
        
        // UV Index
        const uvIndex = daily.uv_index_max[0];
        metricUv.textContent = uvIndex.toFixed(1);
        if (uvIndex <= 2) {
            uvEval.textContent = "Low risk. No protection needed.";
        } else if (uvIndex <= 5) {
            uvEval.textContent = "Moderate risk. Wear sunscreen.";
        } else if (uvIndex <= 7) {
            uvEval.textContent = "High risk. Seek shade.";
        } else {
            uvEval.textContent = "Very high risk. Avoid outdoor exposure.";
        }

        // AQI
        if (data.aqi !== null && data.aqi !== undefined) {
            const aqiValue = data.aqi;
            metricAqi.textContent = aqiValue;
            aqiProgress.style.width = `${Math.min((aqiValue / 300) * 100, 100)}%`;
            aqiProgress.className = 'progress-bar-fill'; // reset classes
            
            if (aqiValue <= 50) {
                aqiEval.textContent = "Good air quality.";
                aqiProgress.classList.add('aqi-good');
            } else if (aqiValue <= 100) {
                aqiEval.textContent = "Moderate air quality.";
                aqiProgress.classList.add('aqi-moderate');
            } else {
                aqiEval.textContent = "Poor air quality. Health risks.";
                aqiProgress.classList.add('aqi-poor');
            }
        } else {
            metricAqi.textContent = "--";
            aqiEval.textContent = "Data unavailable.";
            aqiProgress.style.width = "0%";
        }

        // Sun Tracker
        const sunriseIso = daily.sunrise[0];
        const sunsetIso = daily.sunset[0];
        if (sunriseIso && sunsetIso) {
            const sunriseDate = new Date(sunriseIso + "Z");
            const sunsetDate = new Date(sunsetIso + "Z");
            
            sunriseTime.textContent = sunriseDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
            sunsetTime.textContent = sunsetDate.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' });
            
            // Calculate sun position (0 to 100%)
            const nowEpoch = Date.now() + (data.utc_offset_seconds * 1000); // local time approx
            const riseEpoch = sunriseDate.getTime();
            const setEpoch = sunsetDate.getTime();
            
            let sunPercent = 0;
            if (nowEpoch > setEpoch) {
                sunPercent = 100;
                sunEval.textContent = "Sun has set.";
            } else if (nowEpoch < riseEpoch) {
                sunPercent = 0;
                sunEval.textContent = "Waiting for sunrise.";
            } else {
                sunPercent = ((nowEpoch - riseEpoch) / (setEpoch - riseEpoch)) * 100;
                sunEval.textContent = "Daylight in progress.";
            }
            
            // Map percentage to SVG dashoffset and position
            // Arc dasharray is 280. Offset goes from 280 (empty) to 0 (full)
            const offset = 280 - (280 * (sunPercent / 100));
            sunArcProgress.style.strokeDashoffset = offset;
            
            // Calculate X,Y for the sun circle on the arc
            // Arc center is ~100,90. Rx=90, Ry=80.
            const angle = Math.PI - (sunPercent / 100) * Math.PI;
            const cx = 100 + 90 * Math.cos(angle);
            const cy = 90 - 80 * Math.sin(angle);
            
            sunIconCircle.setAttribute('cx', cx);
            sunIconCircle.setAttribute('cy', cy);
        }
        
        // --- Populate Hourly Forecast & Sparkline Graph ---
        renderHourlyForecast(hourly, data.utc_offset_seconds);
        
        // --- Populate Daily Forecast ---
        renderDailyForecast(daily);
        
        // Reveal Dashboard
        loadingSpinner.classList.add('hidden');
        dashboardMain.classList.remove('hidden');
        
        // Create Lucide Icons
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
        }
        
        // Trigger sparkline draw after rendering the cards
        setTimeout(drawHourlySparkline, 100);
    }

    function renderHourlyForecast(hourly, utcOffset) {
        hourlyCardsContainer.innerHTML = '';
        
        // Determine starting hour in target city's timezone (using utcOffset)
        const targetTimeEpoch = Date.now() + (utcOffset * 1000);
        let startIdx = 0;
        let minDiff = Infinity;
        
        for (let idx = 0; idx < hourly.time.length; idx++) {
            // Parse Open-Meteo ISO string as UTC by adding :00Z
            const timeVal = new Date(hourly.time[idx] + ":00Z");
            const diff = Math.abs(timeVal.getTime() - targetTimeEpoch);
            if (diff < minDiff) {
                minDiff = diff;
                startIdx = idx;
            }
        }
        
        const count = 24; // next 24 hours
        for (let i = 0; i < count; i++) {
            const idx = startIdx + i;
            if (idx >= hourly.time.length) break;
            
            const tempVal = hourly.temperature_2m[idx];
            const wmoCode = hourly.weather_code[idx];
            const rainProb = hourly.precipitation_probability[idx];
            
            // Parse local hour directly from the Open-Meteo time string (format YYYY-MM-DDTHH:MM)
            const hourNum = parseInt(hourly.time[idx].slice(11, 13), 10);
            const ampm = hourNum >= 12 ? 'PM' : 'AM';
            const displayHour = hourNum % 12 || 12;
            const hourText = i === 0 ? "Now" : `${displayHour}${ampm}`;
            
            // Get Weather Visuals (day is defined as 6 AM to 6 PM local time)
            const isHrDay = hourNum >= 6 && hourNum < 18;
            const hourWeather = getWeatherDetails(wmoCode, isHrDay);
            
            const card = document.createElement('div');
            card.className = `hourly-card ${i === 0 ? 'is-current-hour' : ''}`;
            card.dataset.temp = tempVal; // Save temp for sparkline
            
            card.innerHTML = `
                <span class="hour-time">${hourText}</span>
                <i data-lucide="${hourWeather.icon}" class="hour-icon"></i>
                <span class="hour-temp">${formatTemp(tempVal)}°</span>
                ${rainProb > 10 ? `
                    <span class="hour-pop">
                        <i data-lucide="droplet" style="width: 10px; height: 10px;"></i>
                        ${rainProb}%
                    </span>
                ` : `<span class="hour-pop" style="visibility: hidden;">0%</span>`}
            `;
            hourlyCardsContainer.appendChild(card);
        }
    }

    function drawHourlySparkline() {
        const svg = document.getElementById('hourly-sparkline');
        const path = document.getElementById('sparkline-path');
        const area = document.getElementById('sparkline-area');
        const dotsContainer = document.getElementById('sparkline-dots');
        
        const cards = hourlyCardsContainer.querySelectorAll('.hourly-card');
        if (cards.length === 0) return;
        
        // Gather positions and values
        const points = [];
        let minTemp = Infinity;
        let maxTemp = -Infinity;
        
        cards.forEach((card, idx) => {
            const temp = parseFloat(card.dataset.temp);
            // Calculate center position of card relative to scroll container
            const x = card.offsetLeft + card.offsetWidth / 2;
            points.push({ x, temp, element: card });
            
            if (temp < minTemp) minTemp = temp;
            if (temp > maxTemp) maxTemp = temp;
        });
        
        // Define dimensions
        const svgHeight = 44; // Matching the css overlay height minus padding
        svg.setAttribute('height', svgHeight);
        
        // Set SVG width to container scrollWidth so it scrolls with cards
        svg.setAttribute('width', hourlyCardsContainer.scrollWidth);
        
        // Clear previous dots
        dotsContainer.innerHTML = '';
        
        // Build path coordinates
        const tempRange = maxTemp - minTemp || 1;
        const coordinates = points.map(p => {
            // Map temperature to y-height (higher temp = lower y value in SVG coords)
            // Range: 8px from top, 8px from bottom
            const y = svgHeight - 8 - ((p.temp - minTemp) / tempRange) * (svgHeight - 16);
            return { x: p.x, y: p.y, temp: p.temp };
        });
        
        // Create path string
        let pathString = `M ${coordinates[0].x} ${coordinates[0].y}`;
        for (let i = 1; i < coordinates.length; i++) {
            // Cubic bezier control points for a smooth wave line
            const prev = coordinates[i - 1];
            const curr = coordinates[i];
            const cpX1 = prev.x + (curr.x - prev.x) / 2;
            const cpY1 = prev.y;
            const cpX2 = prev.x + (curr.x - prev.x) / 2;
            const cpY2 = curr.y;
            pathString += ` C ${cpX1} ${cpY1}, ${cpX2} ${cpY2}, ${curr.x} ${curr.y}`;
        }
        path.setAttribute('d', pathString);
        
        // Create gradient area fill path string
        const areaString = `${pathString} L ${coordinates[coordinates.length - 1].x} ${svgHeight} L ${coordinates[0].x} ${svgHeight} Z`;
        area.setAttribute('d', areaString);
        
        // Add small dots and labels
        coordinates.forEach(coord => {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', coord.x);
            circle.setAttribute('cy', coord.y);
            circle.setAttribute('r', 3);
            circle.setAttribute('fill', '#ffffff');
            circle.setAttribute('stroke', 'rgba(99, 102, 241, 0.8)');
            circle.setAttribute('stroke-width', '1');
            dotsContainer.appendChild(circle);
        });
        
        // Update Lucide icons loaded inside SVG or newly generated tags
        if (window.lucide && typeof window.lucide.createIcons === 'function') {
            window.lucide.createIcons();
        }
    }

    function renderDailyForecast(daily) {
        dailyListContainer.innerHTML = '';
        
        // Calculate extreme max/min temperature values for the range bar
        const globalMin = Math.min(...daily.temperature_2m_min);
        const globalMax = Math.max(...daily.temperature_2m_max);
        const globalRange = globalMax - globalMin || 1;
        
        for (let i = 0; i < daily.time.length; i++) {
            const dateVal = new Date(daily.time[i] + "T00:00:00Z");
            let dayText = dateVal.toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
            if (i === 0) dayText = "Today";
            
            const maxT = daily.temperature_2m_max[i];
            const minT = daily.temperature_2m_min[i];
            const wmoCode = daily.weather_code[i];
            const rainProb = daily.precipitation_probability_max[i];
            
            const dayWeather = getWeatherDetails(wmoCode, true); // default daily view to day icons
            
            // Calculate range bar offsets
            const minPct = ((minT - globalMin) / globalRange) * 100;
            const maxPct = ((maxT - globalMin) / globalRange) * 100;
            
            const item = document.createElement('div');
            item.className = 'daily-item';
            
            item.innerHTML = `
                <span class="day-name">${dayText}</span>
                <div class="day-weather-desc-wrapper">
                    <i data-lucide="${dayWeather.icon}" class="day-icon"></i>
                    ${rainProb > 20 ? `
                        <span class="day-rain-prob">
                            <i data-lucide="droplet" style="width: 10px; height: 10px;"></i>
                            ${rainProb}%
                        </span>
                    ` : ''}
                </div>
                <span class="day-desc">${dayWeather.text}</span>
                <div class="temp-bar-container">
                    <span class="temp-bar-label low">${formatTemp(minT)}°</span>
                    <div class="temp-range-track">
                        <div class="temp-range-bar" style="left: ${minPct}%; right: ${100 - maxPct}%;"></div>
                    </div>
                    <span class="temp-bar-label high">${formatTemp(maxT)}°</span>
                </div>
            `;
            dailyListContainer.appendChild(item);
        }
    }

    // Redraw sparkline if browser resizes
    window.addEventListener('resize', () => {
        if (!dashboardMain.classList.contains('hidden')) {
            drawHourlySparkline();
        }
    });

    // --- Search Submission & Event Listeners ---
    searchForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        hideDropdown();
        
        const query = searchInput.value.trim();
        if (!query) return;
        
        loadingSpinner.classList.remove('hidden');
        dashboardMain.classList.add('hidden');
        errorCard.classList.add('hidden');
        
        try {
            const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`;
            const response = await fetch(url);
            if (!response.ok) throw new Error('Geocoding service unavailable');
            
            const data = await response.json();
            if (data.results && data.results.length > 0) {
                const loc = data.results[0];
                fetchWeatherForLocation(loc.latitude, loc.longitude, loc.name, loc.country);
            } else {
                showError('City Not Found', `No coordinates found for "${query}". Please check spelling and try again.`);
            }
        } catch (error) {
            console.error('Submit search error:', error);
            showError('Search Request Failed', 'An error occurred while geocoding the city name. Please try again.');
        }
    });

    // Debounced suggestion searches
    searchInput.addEventListener('input', () => {
        const query = searchInput.value.trim();
        
        if (query.length > 0) {
            clearSearchBtn.classList.remove('hidden');
        } else {
            clearSearchBtn.classList.add('hidden');
            hideDropdown();
        }

        clearTimeout(searchDebounceTimer);
        searchDebounceTimer = setTimeout(() => {
            fetchCitySuggestions(query);
        }, 350);
    });

    // Clear input handler
    clearSearchBtn.addEventListener('click', () => {
        searchInput.value = '';
        clearSearchBtn.classList.add('hidden');
        hideDropdown();
        searchInput.focus();
    });

    // Close suggestions if clicked outside
    document.addEventListener('click', (e) => {
        if (!searchForm.contains(e.target) && !autocompleteDropdown.contains(e.target)) {
            hideDropdown();
        }
    });

    // --- Geolocation Activation ---
    geoLocationBtn.addEventListener('click', () => {
        if (!navigator.geolocation) {
            showError('Geolocation Unavailable', 'Your browser does not support geolocation.');
            return;
        }

        loadingSpinner.classList.remove('hidden');
        dashboardMain.classList.add('hidden');
        errorCard.classList.add('hidden');

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const lat = position.coords.latitude;
                const lon = position.coords.longitude;
                
                // Fetch the city name using OpenStreetMap Nominatim reverse geocoding API (free and keyless)
                let cityName = 'Current Location';
                let countryName = `${lat.toFixed(2)}, ${lon.toFixed(2)}`;
                
                try {
                    const nominatimUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}&zoom=10`;
                    const response = await fetch(nominatimUrl, {
                        headers: {
                            'User-Agent': 'AeroSky-Weather-Dashboard/1.0'
                        }
                    });
                    if (response.ok) {
                        const info = await response.json();
                        if (info.address) {
                            cityName = info.address.city || info.address.town || info.address.village || info.address.suburb || 'Current Location';
                            countryName = info.address.country || 'Global';
                        }
                    }
                } catch (err) {
                    console.warn('Nominatim reverse geocoding failed, falling back to coordinates name:', err);
                }
                
                searchInput.value = `${cityName}, ${countryName}`;
                clearSearchBtn.classList.remove('hidden');
                
                fetchWeatherForLocation(lat, lon, cityName, countryName);
            },
            (error) => {
                console.error('Geolocation error:', error);
                let message = 'Could not retrieve your location.';
                if (error.code === error.PERMISSION_DENIED) {
                    message = 'Location access was denied. Please check your browser settings or search by city name.';
                } else if (error.code === error.POSITION_UNAVAILABLE) {
                    message = 'Network location is unavailable.';
                } else if (error.code === error.TIMEOUT) {
                    message = 'Location request timed out.';
                }
                showError('Geolocation Failed', message);
            },
            { enableHighAccuracy: true, timeout: 8000 }
        );
    });

    // --- Initialization Fetch ---
    // Load default city (New York) on app startup
    renderSearchHistory();
    renderFavorites();
    fetchWeatherForLocation(40.71, -74.00, 'New York', 'United States');
});
