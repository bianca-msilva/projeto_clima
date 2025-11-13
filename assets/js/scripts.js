// Elementos do DOM
const weatherForm = document.getElementById('weatherForm');
const cityInput = document.getElementById('cityInput');
const result = document.getElementById('result');
const temperatureEl = document.getElementById('temperature');
const cityNameEl = document.getElementById('cityName');
const weatherCard = document.querySelector('.weather-card');

/**
 * Obtém as coordenadas geográficas de uma cidade.
 *
 * @async
 * @function getCityCoordinates
 * @param {string} cityName - Nome da cidade a ser buscada.
 * @returns {Promise<Object>} Um objeto contendo latitude, longitude, nome, país e região administrativa.
 * @throws {Error} Se a cidade não for encontrada, se houver erro de conexão ou falha na requisição.
 * @example
 * const city = await getCityCoordinates('São Paulo');
 * console.log(city.latitude, city.longitude);
 */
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

/**
 * Obtém os dados climáticos atuais para uma localização.
 *
 * @async
 * @function getWeatherData
 * @param {number} latitude - Latitude da cidade.
 * @param {number} longitude - Longitude da cidade.
 * @returns {Promise<Object>} Um objeto contendo os dados climáticos atuais.
 * @throws {Error} Se os dados estiverem incompletos, se houver erro de conexão ou falha na requisição.
 * @example
 * const weather = await getWeatherData(-23.55, -46.63);
 * console.log(weather.current.temperature_2m);
 */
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

/**
 * Obtém a previsão meteorológica para os próximos 5 dias.
 *
 * @async
 * @function getForecastData
 * @param {number} latitude - Latitude da cidade.
 * @param {number} longitude - Longitude da cidade.
 * @returns {Promise<Object>} Um objeto contendo as temperaturas máximas e mínimas diárias.
 * @throws {Error} Se os dados estiverem incompletos ou se houver falha na requisição.
 * @example
 * const forecast = await getForecastData(-23.55, -46.63);
 * console.log(forecast.daily.temperature_2m_max);
 */
async function getForecastData(latitude, longitude) {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,weathercode&forecast_days=5&timezone=auto`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error('Erro ao buscar previsão do tempo');
    }

    const data = await response.json();

    if (
      !data.daily ||
      !data.daily.time ||
      !data.daily.temperature_2m_max ||
      !data.daily.temperature_2m_min ||
      !data.daily.weathercode
    ) {
      throw new Error('Dados da previsão incompletos');
    }

    return data;
  } catch (error) {
    if (error.name === 'TypeError') {
      throw new Error('Erro de conexão. Verifique sua internet.');
    }
    throw error;
  }
}

// 🔹 Exibe a previsão dos próximos 5 dias (corrigida e simplificada)
function displayForecast(forecastData) {
  const forecastContainer = document.querySelector('#forecast');
  if (!forecastContainer) return;

  forecastContainer.innerHTML = ''; // limpa antes

  const { daily } = forecastData;

  // Gera 5 blocos de previsão
  daily.time.slice(0, 5).forEach((time, i) => {
    const date = new Date(time);
    const weekday = date.toLocaleDateString('pt-BR', { weekday: 'long' });
    const formattedDate = date.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });

    const weatherCode = daily.weathercode[i];
    const iconUrl = getWeatherIcon(weatherCode);
    const description = getWeatherDescription(weatherCode);

    const maxTemp = Math.round(daily.temperature_2m_max[i]);
    const minTemp = Math.round(daily.temperature_2m_min[i]);

    const forecastHTML = `
      <div class="forecast-day">
        <div class="forecast-info">
          <span class="forecast-day-name">${weekday.charAt(0).toUpperCase() + weekday.slice(1)}</span>
          <span class="forecast-date">${formattedDate}</span>
        </div>
        <div class="forecast-icon-desc">
          <img src="${iconUrl}" alt="${description}">
          <span class="forecast-desc">${description}</span>
        </div>
        <div class="forecast-temps">
          <span class="forecast-max">▲ ${maxTemp}°</span>
          <span class="forecast-min">▼ ${minTemp}°</span>
        </div>
      </div>
    `;

    forecastContainer.insertAdjacentHTML('beforeend', forecastHTML);
  });
}


function getWeatherIcon(code) {
  if (code === 0) return 'https://cdn-icons-png.flaticon.com/512/1163/1163661.png'; // sol
  if ([1, 2, 3].includes(code)) return 'https://cdn-icons-png.flaticon.com/512/414/414825.png'; // nublado
  if ([45, 48].includes(code)) return 'https://cdn-icons-png.flaticon.com/512/4005/4005901.png'; // neblina
  if ([51, 53, 55, 61, 63, 65].includes(code)) return 'https://cdn-icons-png.flaticon.com/512/1163/1163657.png'; // chuva
  if ([71, 73, 75, 77].includes(code)) return 'https://cdn-icons-png.flaticon.com/512/642/642102.png'; // neve
  if ([95, 96, 99].includes(code)) return 'https://cdn-icons-png.flaticon.com/512/1146/1146869.png'; // tempestade
  return 'https://cdn-icons-png.flaticon.com/512/1163/1163661.png';
}


/**
 * Retorna a descrição textual do código de condição climática.
 *
 * @function getWeatherDescription
 * @param {number} code - Código numérico da condição climática.
 * @returns {string} Descrição em português da condição climática.
 * @example
 * const description = getWeatherDescription(63);
 * console.log(description); // "Chuva moderada"
 */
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

/**
 * Retorna a data e hora formatadas no padrão brasileiro.
 *
 * @function getFormattedDateTime
 * @returns {string} Data e hora formatadas, ex: "Terça-feira, 11 de novembro de 2025 às 19:56".
 * @example
 * const dateTime = getFormattedDateTime();
 * console.log(dateTime);
 */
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

/**
 * Altera a cor de fundo da página conforme o horário do dia.
 *
 * @function
 * @param {number} isDay - 1 se for dia, 0 se for noite.
 * @example
 * changeBackgroundByTime(1); // Aplica estilo de dia
 */
// Altera cor de fundo baseado no horário
function changeBackgroundByTime(isDay) {
  document.body.classList.toggle('day', isDay === 1);
  document.body.classList.toggle('night', isDay !== 1);
}

/**
 * Exibe os dados climáticos na interface do usuário.
 *
 * @function displayWeather
 * @param {Object} cityData - Dados da cidade (nome, país, região, latitude, longitude).
 * @param {Object} weatherData - Dados climáticos obtidos da API.
 * @returns {void}
 * @example
 * displayWeather({ name: 'São Paulo', country: 'Brasil' }, weatherData);
 */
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

  // Atualiza descrição do clima
  const descEl = document.querySelector('.weather-description');
  descEl.textContent = getWeatherDescription(current.weather_code);

  // Atualiza data e hora
  const dateEl = document.querySelector('.date-time');
  dateEl.textContent = getFormattedDateTime();

  // Altera cor de fundo (se quiser manter)
  changeBackgroundByTime(current.is_day);

  // Exibe resultado
  result.classList.remove('hidden');
}

/**
 * Exibe uma mensagem de erro na interface.
 *
 * @function showError
 * @param {string} message - Texto da mensagem de erro a ser exibida.
 * @returns {void}
 * @example
 * showError('Cidade não encontrada');
 */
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

/**
 * Limpa o formulário e oculta os resultados.
 *
 * @function resetForm
 * @returns {void}
 * @example
 * resetForm();
 */
// Limpa formulário
function resetForm() {
  cityInput.value = '';
  result.classList.add('hidden');
  const forecastSection = document.querySelector('#forecast-section');
  if (forecastSection) forecastSection.classList.add('hidden'); 
  cityInput.focus();
}

/**
 * Realiza a busca completa de dados climáticos com base no nome da cidade.
 *
 * @async
 * @function searchWeather
 * @param {string} cityName - Nome da cidade a ser pesquisada.
 * @returns {Promise<void>}
 * @throws {Error} Se a cidade estiver vazia ou ocorrer erro nas requisições.
 * @example
 * await searchWeather('Rio de Janeiro');
 */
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
    // 🔹 NOVO: busca e exibe a previsão de 5 dias
    const forecastData = await getForecastData(cityData.latitude, cityData.longitude);
    displayForecast(forecastData);

    // Exibe o bloco da previsão
    const forecastSection = document.querySelector('#forecast-section');
    if (forecastSection) forecastSection.classList.remove('hidden');

  } catch (error) {
    showError(error.message || 'Erro ao buscar informações do clima.');
  }
}

// Event listener do formulário, capturando erros inesperados
if (weatherForm) {
  weatherForm.addEventListener('submit', function (e) {
    e.preventDefault();

    try {
      const city = cityInput.value.trim();
      searchWeather(city);
    } catch (error) {
      console.error('Erro inesperado no envio do formulário:', error);
      showError('Ocorreu um erro inesperado. Tente novamente.');
    }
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
  getFormattedDateTime,
  getForecastData
};