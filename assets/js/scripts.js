// Elementos do DOM
const weatherForm = document.getElementById('weatherForm');
const cityInput = document.getElementById('cityInput');
const result = document.getElementById('result');
const temperatureEl = document.getElementById('temperature');
const cityNameEl = document.getElementById('cityName');
const weatherCard = document.querySelector('.weather-card');

// Busca coordenadas da cidade
async function getCityCoordinates(cityName) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=pt&format=json`;
  
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Erro ao buscar coordenadas da cidade');
    }
    
    const data = await response.json();
    
    if (!data.results || data.results.length === 0) {
      throw new Error('Cidade não encontrada. Verifique o nome digitado.');
    }
    
    const city = data.results[0];
    return {
      latitude: city.latitude,
      longitude: city.longitude,
      name: city.name,
      country: city.country,
      admin1: city.admin1
    };
  } catch (error) {
    if (error.name === 'TypeError') {
      throw new Error('Erro de conexão. Verifique sua internet.');
    }
    throw error;
  }
}

// Busca dados climáticos
async function getWeatherData(latitude, longitude) {
  const params = 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,is_day';
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=${params}&timezone=auto`;
  
  try {
    const response = await fetch(url);
    
    if (!response.ok) {
      throw new Error('Erro ao buscar dados do clima');
    }
    
    const data = await response.json();
    
    if (!data.current || !data.current.temperature_2m) {
      throw new Error('Dados climáticos incompletos');
    }
    
    return data;
  } catch (error) {
    if (error.name === 'TypeError') {
      throw new Error('Erro de conexão. Verifique sua internet.');
    }
    throw error;
  }
}

// Descrições do clima em português
function getWeatherDescription(code) {
  const descriptions = {
    0: 'Céu limpo', 1: 'Principalmente limpo', 2: 'Parcialmente nublado',
    3: 'Nublado', 45: 'Névoa', 48: 'Névoa com geada',
    51: 'Garoa leve', 53: 'Garoa moderada', 55: 'Garoa intensa',
    61: 'Chuva leve', 63: 'Chuva moderada', 65: 'Chuva forte',
    71: 'Neve leve', 73: 'Neve moderada', 75: 'Neve forte',
    80: 'Pancadas de chuva leves', 81: 'Pancadas de chuva moderadas',
    82: 'Pancadas de chuva fortes', 95: 'Tempestade',
    96: 'Tempestade com granizo'
  };
  return descriptions[code] || 'Condição desconhecida';
}

// Formata data e hora
function getFormattedDateTime() {
  const now = new Date();
  const dias = ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'];
  const meses = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
  
  const diaSemana = dias[now.getDay()];
  const dia = now.getDate();
  const mes = meses[now.getMonth()];
  const ano = now.getFullYear();
  const horas = String(now.getHours()).padStart(2, '0');
  const minutos = String(now.getMinutes()).padStart(2, '0');
  
  return `${diaSemana}, ${dia} de ${mes} de ${ano} às ${horas}:${minutos}`;
}

// Altera cor de fundo baseado no horário
function changeBackgroundByTime(isDay) {
  const body = document.body;
  if (isDay === 1) {
    body.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
  } else {
    body.style.background = 'linear-gradient(135deg, #1e3c72 0%, #2a5298 100%)';
  }
  body.style.transition = 'background 1s ease';
}

// Exibe os dados na interface
function displayWeather(cityData, weatherData) {
  const current = weatherData.current;
  
  // Atualiza temperatura
  temperatureEl.textContent = `${Math.round(current.temperature_2m)}°C`;
  
  // Atualiza nome da cidade
  const locationText = cityData.admin1 
    ? `${cityData.name}, ${cityData.admin1} - ${cityData.country}`
    : `${cityData.name} - ${cityData.country}`;
  cityNameEl.textContent = locationText;
  
  // Adiciona descrição do clima
  let descEl = weatherCard.querySelector('.weather-description');
  if (!descEl) {
    descEl = document.createElement('div');
    descEl.className = 'weather-description';
    weatherCard.insertBefore(descEl, weatherCard.querySelector('button'));
  }
  descEl.textContent = getWeatherDescription(current.weather_code);
  
  // Adiciona data e hora
  let dateEl = weatherCard.querySelector('.date-time');
  if (!dateEl) {
    dateEl = document.createElement('div');
    dateEl.className = 'date-time';
    weatherCard.insertBefore(dateEl, weatherCard.querySelector('button'));
  }
  dateEl.textContent = getFormattedDateTime();
  
  // Altera cor de fundo
  changeBackgroundByTime(current.is_day);
  
  // Mostra resultado
  result.classList.remove('hidden');
}

// Exibe mensagem de erro
function showError(message) {
  let errorDiv = document.querySelector('.error-message');
  
  if (!errorDiv) {
    errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    weatherForm.parentNode.appendChild(errorDiv);
  }
  
  errorDiv.textContent = message;
  errorDiv.style.display = 'block';
  result.classList.add('hidden');
  
  setTimeout(() => {
    errorDiv.style.display = 'none';
  }, 5000);
}

// Limpa formulário
function resetForm() {
  cityInput.value = '';
  result.classList.add('hidden');
  cityInput.focus();
}

// Busca clima principal
async function searchWeather(cityName) {
  if (!cityName || cityName.trim() === '') {
    showError('Por favor, digite o nome de uma cidade.');
    return;
  }
  
  try {
    const cityData = await getCityCoordinates(cityName);
    const weatherData = await getWeatherData(cityData.latitude, cityData.longitude);
    displayWeather(cityData, weatherData);
  } catch (error) {
    showError(error.message || 'Erro ao buscar informações do clima.');
  }
}

// Event listener do formulário
if (weatherForm) {
  weatherForm.addEventListener('submit', function(e) {
    e.preventDefault();
    searchWeather(cityInput.value.trim());
  });
}

// Event listener do botão home
const homeButton = document.querySelector('.weather-card button');
if (homeButton) {
  homeButton.addEventListener('click', resetForm);
}

// Foco automático no input
window.addEventListener('load', () => cityInput.focus());

module.exports = {
  getCityCoordinates,
  getWeatherData,
  getWeatherDescription,
  getFormattedDateTime
};