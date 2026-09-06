# ☁️ AeroSky - Advanced Weather Dashboard

AeroSky is a premium, modern, and fully asynchronous weather dashboard built with Vanilla JavaScript, HTML5, and CSS3. It is designed as a **Progressive Web App (PWA)**, allowing users to install it on their devices and access core UI elements offline.

The application delivers real-time weather metrics, comprehensive Air Quality Index (AQI) data, a detailed 7-day forecast, and an hourly forecast complete with a dynamic SVG sparkline graph. The UI features a stunning glassmorphic aesthetic that dynamically changes themes based on current weather conditions and the time of day.

## ✨ Features

- **Progressive Web App (PWA):** Fully installable on mobile and desktop with offline support through Service Workers and caching.
- **Real-Time Weather Metrics:** Get up-to-date information on temperature, feels like, humidity, wind speed, pressure, cloud cover, and UV index.
- **Air Quality Index (AQI):** Dedicated AQI tracking card providing health evaluations based on current air quality.
- **Unit Toggle (°C / °F):** Instantly switch between Celsius and Fahrenheit without reloading or re-fetching data.
- **Sun Tracker Visualizer:** A custom SVG-based animated arc that visually tracks the sun's position between sunrise and sunset.
- **Favorites / Pinned Cities:** Bookmark your favorite locations to your dashboard for one-click access.
- **Hourly Forecast:** A horizontally scrollable 24-hour forecast with an elegantly rendered custom SVG sparkline overlay.
- **7-Day Forecast:** Detailed daily predictions with high/low temperature range bars.
- **Dynamic Visual Themes:** The UI dynamically shifts its color palette and background (e.g., sunny, night, rainy, snowy, thunderstorm) to reflect the weather.
- **Smart Location Search:** Auto-suggest location search powered by the Open-Meteo Geocoding API.
- **Geolocation Support:** Automatically fetch the weather for your current location using the HTML5 Geolocation API and reverse geocoding via OpenStreetMap Nominatim.

## 🛠️ Tech Stack

- **Frontend:** HTML5, CSS3 (Flexbox, Grid, CSS Variables), Vanilla JavaScript (ES6+)
- **PWA:** Web App Manifest, Service Workers
- **APIs:** 
  - [Open-Meteo Weather API](https://open-meteo.com/) (Forecast, AQI & Geocoding)
  - [OSM Nominatim API](https://nominatim.org/) (Reverse Geocoding)
- **Icons:** [Lucide Icons](https://lucide.dev/)

## 🚀 Getting Started

Since AeroSky is a purely static frontend application, you do not need any build steps or complex server setups to run it.

1. **Clone the repository:**
   ```bash
   git clone https://github.com/yourusername/AeroSky.git
   ```
2. **Navigate to the project directory:**
   ```bash
   cd AeroSky
   ```
3. **Run the application:**
   - **Option A:** Simply open `index.html` in your favorite web browser.
   - **Option B (Recommended):** Run a local web server (e.g., Python's HTTP server or VS Code Live Server) to ensure Service Workers and API fetching work smoothly without CORS or file:// protocol issues.
     ```bash
     python -m http.server 8000
     ```
     Then, open [http://localhost:8000](http://localhost:8000) in your browser.

## 📂 Project Structure

```text
AeroSky/
├── index.html      # Main HTML structure and layout
├── style.css       # Styles, glassmorphic effects, and dynamic themes
├── app.js          # Core application logic, API fetching, and SVG graph rendering
├── manifest.json   # PWA manifest file
├── sw.js           # Service worker for offline caching
├── icon.svg        # Scalable vector icon for PWA installation
└── README.md       # Project documentation
```

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/yourusername/AeroSky/issues).

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.
