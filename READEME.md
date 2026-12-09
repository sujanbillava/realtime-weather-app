realtime-weather-app

A simple weather website that shows live weather for any city. Built with HTML, CSS and JavaScript using the OpenWeatherMap API.

Live demo: 

Weather app screenshot

Features
Search any city (click Search or press Enter)
Current temperature, condition and date
Highlights: humidity, wind, pressure, visibility, feels like, sunrise, sunset and air quality
Hourly forecast and daily forecast with high and low temperatures
Weather icons change with the condition
Error message when the city is not found

Built with

HTML, CSS, JavaScript (fetch, async/await), OpenWeatherMap API and Font Awesome

How to run

Download or clone this repository.
Get a free API key from OpenWeatherMap.
Open script.js and put your key in the first lines:
js
const API_KEY = "95b73afb1e8179b32dae2e71750a49bf";
Open index.html in your browser.

Project structure
realtime-weather-app/
├── index.html    # page structure
├── style.css     # design
├── script.js     # API calls and page updates
└── README.md

What I learned
Getting data from an API with fetch and async/await
Reading JSON data and showing it on the page
Handling errors with try and catch

Future improvements
°C / °F switch
"Use my location" button
Weather background that changes with the weather