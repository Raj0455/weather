// Using a free weather API that doesn't require registration
async function getWeather() {
    const city = document.getElementById('cityInput').value;
    const dateInput = document.getElementById('dateInput').value;
    
    if (!city.trim()) {
        document.getElementById('weatherResult').innerHTML = `
            <div class="weather-placeholder">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Please enter a city name</p>
            </div>`;
        return;
    }
    
    // Show loading state for weather
    document.getElementById('weatherResult').innerHTML = `
        <div class="loading">
            <i class="fas fa-spinner"></i>
            <p>Loading weather data...</p>
        </div>`;
    
    // Also show loading state for nearby cities
    document.getElementById('rainResults').innerHTML = `
        <div class="loading">
            <i class="fas fa-spinner"></i>
            <p>Loading nearby cities...</p>
        </div>`;
    
    // Get date information
    let selectedDate = new Date();
    let dateDisplay = "Today";
    let dayOfWeek = "Today";
    
    if (dateInput) {
        selectedDate = new Date(dateInput);
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        if (selectedDate.toDateString() === today.toDateString()) {
            dateDisplay = "Today";
            dayOfWeek = "Today";
        } else if (selectedDate.toDateString() === tomorrow.toDateString()) {
            dateDisplay = "Tomorrow";
            dayOfWeek = "Tomorrow";
        } else {
            const options = { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            };
            dateDisplay = selectedDate.toLocaleDateString('en-US', options);
            dayOfWeek = selectedDate.toLocaleDateString('en-US', { weekday: 'long' });
        }
    }
    
    // Using wttr.in API - free and no registration needed
    const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1`;
  
    try {
        const res = await fetch(url);
        const data = await res.json();
  
        if (data.current_condition && data.current_condition[0]) {
            const current = data.current_condition[0];
            const location = data.nearest_area[0];
            
            // Get precipitation chance from weather description or calculate based on conditions
            let precipitationChance = "Low";
            let precipitationIcon = "fas fa-cloud";
            let precipitationColor = "#a0aec0";
            let rainPercentage = "10%";
            let weatherMessage = "";
            let messageIcon = "fas fa-info-circle";
            let messageColor = "#4a5568";
            
            // Check if there's rain in the weather description
            const weatherDesc = current.weatherDesc[0].value.toLowerCase();
            if (weatherDesc.includes('rain') || weatherDesc.includes('drizzle') || weatherDesc.includes('shower') || weatherDesc.includes('storm')) {
                precipitationChance = "High";
                precipitationIcon = "fas fa-cloud-rain";
                precipitationColor = "#4299e1";
                rainPercentage = "85%";
                weatherMessage = "🌧️ Don't forget your umbrella! Rain is likely today.";
                messageIcon = "fas fa-umbrella";
                messageColor = "#4299e1";
            } else if (weatherDesc.includes('rain') || weatherDesc.includes('drizzle')) {
                precipitationChance = "High";
                precipitationIcon = "fas fa-cloud-rain";
                precipitationColor = "#4299e1";
                rainPercentage = "75%";
                weatherMessage = "🌦️ Light rain expected. Consider bringing a rain jacket.";
                messageIcon = "fas fa-cloud-rain";
                messageColor = "#4299e1";
            } else if (weatherDesc.includes('shower')) {
                precipitationChance = "High";
                precipitationIcon = "fas fa-cloud-showers-heavy";
                precipitationColor = "#3182ce";
                rainPercentage = "90%";
                weatherMessage = "⛈️ Heavy showers likely! Stay indoors if possible.";
                messageIcon = "fas fa-cloud-showers-heavy";
                messageColor = "#3182ce";
            } else if (weatherDesc.includes('cloud') || weatherDesc.includes('overcast') || weatherDesc.includes('cloudy')) {
                precipitationChance = "Medium";
                precipitationIcon = "fas fa-cloud";
                precipitationColor = "#718096";
                rainPercentage = "40%";
                weatherMessage = "☁️ Cloudy conditions. Light rain possible, but not likely.";
                messageIcon = "fas fa-cloud";
                messageColor = "#718096";
            } else if (weatherDesc.includes('partly cloudy') || weatherDesc.includes('scattered clouds')) {
                precipitationChance = "Low";
                precipitationIcon = "fas fa-cloud-sun";
                precipitationColor = "#a0aec0";
                rainPercentage = "20%";
                weatherMessage = "🌤️ Partly cloudy. Good day for outdoor activities!";
                messageIcon = "fas fa-cloud-sun";
                messageColor = "#a0aec0";
            } else if (weatherDesc.includes('clear') || weatherDesc.includes('sunny') || weatherDesc.includes('fair')) {
                precipitationChance = "Very Low";
                precipitationIcon = "fas fa-sun";
                precipitationColor = "#f6ad55";
                rainPercentage = "5%";
                weatherMessage = "☀️ Perfect sunny day! Great for outdoor activities and fun!";
                messageIcon = "fas fa-sun";
                messageColor = "#f6ad55";
            }
            
            const weatherHtml = `
                <div class="weather-info">
                    <div class="date-info">
                        <h2><i class="fas fa-calendar-day"></i> ${dayOfWeek}</h2>
                        <p class="date-display">${dateDisplay}</p>
                    </div>
                    
                    <h3>
                        <i class="fas fa-map-marker-alt"></i>
                        ${location.areaName[0].value}, ${location.country[0].value}
                    </h3>
                    
                    <div class="temperature-main">${current.temp_C}°C</div>
                    <div class="condition-main">${current.weatherDesc[0].value}</div>
                    
                    <div class="weather-message" style="--message-color: ${messageColor}">
                        <i class="${messageIcon}"></i>
                        <span>${weatherMessage}</span>
                    </div>
                    
                    <div class="weather-details">
                        <div class="weather-item">
                            <i class="fas fa-thermometer-half"></i>
                            <strong>Feels Like</strong>
                            <span>${current.FeelsLikeC}°C</span>
                        </div>
                        
                        <div class="weather-item">
                            <i class="fas fa-tint"></i>
                            <strong>Humidity</strong>
                            <span>${current.humidity}%</span>
                        </div>
                        
                        <div class="weather-item">
                            <i class="fas fa-wind"></i>
                            <strong>Wind Speed</strong>
                            <span>${current.windspeedKmph} km/h</span>
                        </div>
                        
                        <div class="weather-item">
                            <i class="fas fa-eye"></i>
                            <strong>Visibility</strong>
                            <span>${current.visibility} km</span>
                        </div>
                        
                        <div class="weather-item precipitation-item" style="--precipitation-color: ${precipitationColor}">
                            <i class="${precipitationIcon}" style="color: ${precipitationColor}"></i>
                            <strong>Rain Chance</strong>
                            <span class="rain-percentage">${rainPercentage}</span>
                            <small class="rain-label">${precipitationChance}</small>
                        </div>
                        
                        <div class="weather-item">
                            <i class="fas fa-sun"></i>
                            <strong>UV Index</strong>
                            <span>${current.uvIndex || 'N/A'}</span>
                        </div>
                    </div>
                </div>`;
            
            document.getElementById('weatherResult').innerHTML = weatherHtml;
            
            // Now automatically show nearby cities
            await showNearbyCities(city);
            
        } else {
            document.getElementById('weatherResult').innerHTML = `
                <div class="weather-placeholder">
                    <i class="fas fa-search"></i>
                    <p>City not found! Please try again.</p>
                </div>`;
            
            // Reset nearby cities to placeholder
            document.getElementById('rainResults').innerHTML = `
                <div class="cities-placeholder">
                    <i class="fas fa-map-marker-alt"></i>
                    <p>Search for a city in the weather section to see nearby cities</p>
                </div>`;
        }
    } catch (err) {
        document.getElementById('weatherResult').innerHTML = `
            <div class="weather-placeholder">
                <i class="fas fa-exclamation-circle"></i>
                <p>Error fetching weather data. Please try again.</p>
            </div>`;
        
        // Reset nearby cities to placeholder
        document.getElementById('rainResults').innerHTML = `
            <div class="cities-placeholder">
                <i class="fas fa-map-marker-alt"></i>
                <p>Search for a city in the weather section to see nearby cities</p>
            </div>`;
        
        console.error(err);
    }
}

// Add event listener when the page loads
document.addEventListener('DOMContentLoaded', function() {
    const button = document.getElementById('getWeatherButton');
    const dateInput = document.getElementById('dateInput');
    
    // Set default date to today
    const today = new Date().toISOString().split('T')[0];
    dateInput.value = today;
    
    button.addEventListener('click', getWeather);
    
    // Also allow Enter key to submit
    const input = document.getElementById('cityInput');
    input.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            getWeather();
        }
    });
    
    // Update weather when date changes
    dateInput.addEventListener('change', function() {
        if (input.value.trim()) {
            getWeather();
        }
    });
    
    // Focus on input when page loads
    input.focus();
});

// Function to automatically show nearby cities based on searched city
async function showNearbyCities(searchedCity) {
    try {
        // Define nearby cities for major Indian cities
        const nearbyCitiesMap = {
            'bhopal': ['Indore', 'Jabalpur', 'Gwalior', 'Ujjain', 'Sagar'],
            'mumbai': ['Pune', 'Thane', 'Nashik', 'Aurangabad', 'Solapur'],
            'delhi': ['Gurgaon', 'Noida', 'Faridabad', 'Ghaziabad', 'Meerut'],
            'bangalore': ['Mysore', 'Chennai', 'Hyderabad', 'Pune', 'Mangalore'],
            'chennai': ['Vellore', 'Salem', 'Coimbatore', 'Madurai', 'Pondicherry'],
            'kolkata': ['Howrah', 'Durgapur', 'Asansol', 'Siliguri', 'Bardhaman'],
            'hyderabad': ['Warangal', 'Karimnagar', 'Nizamabad', 'Adilabad', 'Khammam'],
            'pune': ['Mumbai', 'Nashik', 'Aurangabad', 'Solapur', 'Kolhapur'],
            'ahmedabad': ['Gandhinagar', 'Vadodara', 'Surat', 'Rajkot', 'Bhavnagar'],
            'jaipur': ['Ajmer', 'Kota', 'Udaipur', 'Jodhpur', 'Bikaner']
        };
        
        // Default nearby cities if no specific city is detected
        const defaultNearbyCities = ['Bhopal', 'Indore', 'Jabalpur', 'Gwalior', 'Ujjain'];
        
        let citiesToCheck = defaultNearbyCities;
        
        // Try to find nearby cities for the searched city
        const cityKey = searchedCity.toLowerCase();
        if (nearbyCitiesMap[cityKey]) {
            citiesToCheck = nearbyCitiesMap[cityKey];
        }
        
        const results = [];
        
        // Check weather for nearby cities
        for (let i = 0; i < Math.min(5, citiesToCheck.length); i++) {
            const city = citiesToCheck[i];
            try {
                const url = `https://wttr.in/${encodeURIComponent(city)}?format=j1`;
                const res = await fetch(url);
                const data = await res.json();
                
                if (data.current_condition && data.current_condition[0]) {
                    const current = data.current_condition[0];
                    const location = data.nearest_area[0];
                    const weatherDesc = current.weatherDesc[0].value.toLowerCase();
                    
                    const rainProbability = calculateRainProbability(weatherDesc);
                    
                    results.push({
                        city: location.areaName[0].value,
                        country: location.country[0].value,
                        rainProbability: rainProbability,
                        weatherDesc: current.weatherDesc[0].value,
                        temperature: current.temp_C
                    });
                }
            } catch (err) {
                console.error(`Error fetching data for ${city}:`, err);
            }
        }
        
        // Sort by rain probability (highest first)
        results.sort((a, b) => b.rainProbability - a.rainProbability);
        
        // Display results
        if (results.length > 0) {
            let resultsHtml = '<h4 style="margin-bottom: 20px; color: #2d3748;">🌍 Nearby Cities Weather</h4>';
            
            results.forEach(city => {
                const rainIcon = city.rainProbability > 50 ? '🌧️' : city.rainProbability > 20 ? '🌦️' : '☀️';
                const rainColor = city.rainProbability > 50 ? '#4299e1' : city.rainProbability > 20 ? '#718096' : '#f6ad55';
                
                resultsHtml += `
                    <div class="rain-city-item" style="border-color: ${rainColor}">
                        <h4>${rainIcon} ${city.city}, ${city.country}</h4>
                        <div class="rain-probability" style="color: ${rainColor}">${city.rainProbability}%</div>
                        <div class="weather-desc">${city.weatherDesc}</div>
                        <div class="temperature">${city.temperature}°C</div>
                    </div>`;
            });
            
            document.getElementById('rainResults').innerHTML = resultsHtml;
        } else {
            document.getElementById('rainResults').innerHTML = `
                <div class="cities-placeholder">
                    <i class="fas fa-exclamation-circle"></i>
                    <p>Unable to load nearby cities weather.</p>
                </div>`;
        }
        
    } catch (err) {
        document.getElementById('rainResults').innerHTML = `
            <div class="cities-placeholder">
                <i class="fas fa-exclamation-circle"></i>
                <p>Error loading nearby cities. Please try again.</p>
            </div>`;
        console.error(err);
    }
}

// Function to calculate rain probability based on weather description
function calculateRainProbability(weatherDesc) {
    if (weatherDesc.includes('rain') || weatherDesc.includes('drizzle') || weatherDesc.includes('shower') || weatherDesc.includes('storm')) {
        return 85;
    } else if (weatherDesc.includes('rain') || weatherDesc.includes('drizzle')) {
        return 75;
    } else if (weatherDesc.includes('shower')) {
        return 90;
    } else if (weatherDesc.includes('cloud') || weatherDesc.includes('overcast') || weatherDesc.includes('cloudy')) {
        return 40;
    } else if (weatherDesc.includes('partly cloudy') || weatherDesc.includes('scattered clouds')) {
        return 20;
    } else if (weatherDesc.includes('clear') || weatherDesc.includes('sunny') || weatherDesc.includes('fair')) {
        return 5;
    }
    return 10;
}
  