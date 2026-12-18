const API_KEY = "32868436a9dba2efc1fa3d6c87b50aca";

const searchButton = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");

// Main weather function
async function getWeather(city) {

    const loading = document.getElementById("loading");
    const errorMessage = document.getElementById("errorMessage");

    try {

        loading.style.display = "block";
        errorMessage.textContent = "";

        // Current weather API
        const weatherURL =
            `https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            const errorData = await weatherResponse.json();
            throw new Error(errorData.message || "City not found");
        }

        const weatherData = await weatherResponse.json();

        // Change background based on weather
        const condition = weatherData.weather[0].main.toLowerCase();

        document.body.className = "";

        if (condition === "clear") {
            document.body.classList.add("sunny");
        }
        else if (condition === "clouds") {
            document.body.classList.add("cloudy");
        }
        else if (condition === "rain" || condition === "drizzle") {
            document.body.classList.add("rainy");
        }
        else if (condition === "thunderstorm") {
            document.body.classList.add("stormy");
        }
        else if (condition === "snow") {
            document.body.classList.add("snowy");
        }
        else if (
            condition === "mist" ||
            condition === "fog" ||
            condition === "haze"
        ) {
            document.body.classList.add("misty");
        }

        // Display current weather
        document.getElementById("cityName").textContent =
            weatherData.name;

        document.getElementById("temperature").textContent =
            Math.round(weatherData.main.temp) + "°C";

        document.getElementById("description").textContent =
            weatherData.weather[0].description;

        document.getElementById("humidity").textContent =
            weatherData.main.humidity + "%";

        document.getElementById("windSpeed").textContent =
            weatherData.wind.speed + " m/s";

        document.getElementById("pressure").textContent =
            weatherData.main.pressure + " hPa";

        // Display weather icon
        const iconCode = weatherData.weather[0].icon;

        document.getElementById("weatherIcon").innerHTML =
            `<img src="https://openweathermap.org/img/wn/${iconCode}@2x.png" alt="Weather icon">`;

        // Load five-day forecast
        await getForecast(
            weatherData.coord.lat,
            weatherData.coord.lon
        );

    } catch (error) {

        errorMessage.textContent =
            "Error: " + error.message;

    } finally {

        loading.style.display = "none";

    }
}


// Five-day forecast function
async function getForecast(latitude, longitude) {

    const forecastContainer =
        document.getElementById("forecastContainer");

    forecastContainer.innerHTML = "Loading forecast...";

    try {

        const forecastURL =
            `https://api.openweathermap.org/data/2.5/forecast?lat=${latitude}&lon=${longitude}&appid=${API_KEY}&units=metric`;

        const response = await fetch(forecastURL);

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || "Forecast unavailable");
        }

        const forecastData = await response.json();

        // Group forecast entries by date
        const dailyForecasts = {};

        forecastData.list.forEach(item => {

            const date = item.dt_txt.split(" ")[0];

            if (!dailyForecasts[date]) {
                dailyForecasts[date] = [];
            }

            dailyForecasts[date].push(item);

        });

        // Select one forecast near midday for each day
        const fiveDays = Object.values(dailyForecasts)
            .slice(0, 5)
            .map(day => {

                return day.reduce((closest, item) => {

                    const hour = Number(item.dt_txt.split(" ")[1].slice(0, 2));

                    const currentDifference = Math.abs(hour - 12);

                    const closestHour = Number(
                        closest.dt_txt.split(" ")[1].slice(0, 2)
                    );

                    const closestDifference =
                        Math.abs(closestHour - 12);

                    return currentDifference < closestDifference
                        ? item
                        : closest;

                });

            });

        // Create forecast cards
        forecastContainer.innerHTML = fiveDays.map(day => {

            const date = new Date(day.dt * 1000);

            const dayName = date.toLocaleDateString(
                "en-US",
                { weekday: "short" }
            );

            const icon = day.weather[0].icon;
            const temperature = Math.round(day.main.temp);
            const condition = day.weather[0].main;

            return `
                <div class="forecast-card">

                    <h3>${dayName}</h3>

                    <img
                        src="https://openweathermap.org/img/wn/${icon}@2x.png"
                        alt="${condition}"
                    >

                    <h2>${temperature}°C</h2>

                    <p>${condition}</p>

                </div>
            `;

        }).join("");

    } catch (error) {

        forecastContainer.textContent =
            "Unable to load forecast: " + error.message;

    }

}


// Search button functionality
searchButton.addEventListener("click", function () {

    const city = cityInput.value.trim();

    if (city === "") {

        document.getElementById("errorMessage").textContent =
            "Please enter a city name!";

    } else {

        getWeather(city);

    }

});


// Search using Enter key
cityInput.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {
        searchButton.click();
    }

});
