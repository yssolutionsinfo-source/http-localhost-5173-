export async function getCoordinates(locationName) {
    try {
        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(locationName)}&count=1&language=nl&format=json`);
        const data = await response.json();
        if (data.results && data.results.length > 0) {
            return {
                lat: data.results[0].latitude,
                lon: data.results[0].longitude,
                name: data.results[0].name
            };
        }
        throw new Error('Locatie niet gevonden');
    } catch (err) {
        throw new Error('Kon locatie niet ophalen');
    }
}

export async function getHourlyWeather(lat, lon) {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,precipitation_probability,precipitation,cloudcover,windspeed_10m&timezone=auto&forecast_days=2`;
        const response = await fetch(url);
        const data = await response.json();
        return data.hourly;
    } catch (err) {
        throw new Error('Kon weersverwachting niet ophalen');
    }
}
