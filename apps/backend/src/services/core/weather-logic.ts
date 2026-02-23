import { Weather, WeatherType, WorldTime } from '../../types';

const WEATHER_WEIGHTS: { type: WeatherType; weight: number }[] = [
  { type: 'sunny', weight: 40 },
  { type: 'cloudy', weight: 30 },
  { type: 'rainy', weight: 20 },
  { type: 'stormy', weight: 7 },
  { type: 'snowy', weight: 3 }
];

export function generateWeather(worldTime?: WorldTime): Weather {
  const totalWeight = WEATHER_WEIGHTS.reduce((sum, w) => sum + w.weight, 0);
  let random = Math.random() * totalWeight;
  let type: WeatherType = 'sunny';

  for (const weather of WEATHER_WEIGHTS) {
    random -= weather.weight;
    if (random <= 0) {
      type = weather.type;
      break;
    }
  }

  let baseTemp = 15;
  if (worldTime?.season) {
    switch (worldTime.season) {
      case 'spring': baseTemp = 15; break;
      case 'summer': baseTemp = 28; break;
      case 'autumn': baseTemp = 15; break;
      case 'winter': baseTemp = 0; break;
    }
  }

  return {
    type,
    temperature: baseTemp + (Math.random() - 0.5) * 10,
    humidity: 40 + Math.random() * 40,
    windSpeed: Math.random() * 20,
    visibility: type === 'stormy' ? 500 : type === 'snowy' ? 1000 : 10000
  };
}

export function updateWeatherForSeason(weather: Weather, season: WorldTime['season']): void {
  switch (season) {
    case 'winter':
      if (weather.temperature > 5) weather.temperature = Math.random() * 5;
      if (Math.random() > 0.5) weather.type = 'snowy';
      break;
    case 'summer':
      if (weather.temperature < 20) weather.temperature = 20 + Math.random() * 10;
      if (Math.random() > 0.7) weather.type = 'sunny';
      break;
    case 'spring':
    case 'autumn':
      if (Math.random() > 0.6) weather.type = 'cloudy';
      break;
  }
}
