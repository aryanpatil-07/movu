export interface WeatherData {
  condition: string;
  temperature: number;
  isSevere: boolean;
}

export const getMumbaiWeather = async (): Promise<WeatherData> => {
  try {
    // Open-Meteo API for Mumbai (Lat: 19.0760, Long: 72.8777)
    const response = await fetch(
      "https://api.open-meteo.com/v1/forecast?latitude=19.0760&longitude=72.8777&current_weather=true"
    );
    const data = await response.json();
    const { weathercode, temperature } = data.current_weather;

    // WMO Weather Code Mapping
    let condition = "Clear";
    let isSevere = false;

    if (weathercode === 0) condition = "Clear Sky";
    else if (weathercode <= 3) condition = "Partly Cloudy";
    else if (weathercode <= 48) condition = "Foggy";
    else if (weathercode <= 55) condition = "Drizzle";
    else if (weathercode <= 65) { condition = "Rain"; isSevere = true; }
    else if (weathercode <= 77) condition = "Snow"; // Unlikely in Mumbai
    else if (weathercode <= 82) { condition = "Heavy Showers"; isSevere = true; }
    else if (weathercode <= 99) { condition = "Thunderstorm"; isSevere = true; }

    return { condition, temperature, isSevere };
  } catch (e) {
    console.error("Weather fetch failed", e);
    // Fallback if API fails
    return { condition: "Clear", temperature: 30, isSevere: false }; 
  }
};