// ========================================
// SELEÇÃO DE ELEMENTOS DO DOM
// ========================================

// Elementos do formulário
const weatherForm = document.getElementById('weatherForm');
const cityInput = document.getElementById('cityInput');

// Elementos de exibição de resultados
const result = document.getElementById('result');
const temperatureEl = document.getElementById('temperature');
const cityNameEl = document.getElementById('cityName');

// ========================================
// FUNÇÕES DE GEOCODIFICAÇÃO
// ========================================

/**
 * Converte o nome da cidade em coordenadas (latitude e longitude)
 * usando a API de Geocodificação da Open-Meteo
 * 
 * @param {string} cityName - Nome da cidade a ser buscada
 * @returns {Promise<Object>} - Objeto com latitude, longitude e nome da cidade
 */
async function getCityCoordinates(cityName) {
  // URL da API de Geocodificação da Open-Meteo
  // Parâmetros:
  // - name: nome da cidade a ser buscada
  // - count: número de resultados (1 = apenas o melhor resultado)
  // - language: idioma dos resultados (pt = português)
  // - format: formato da resposta (json)
  const geocodingUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1&language=pt&format=json`;
  
  try {
    // Faz a requisição HTTP para a API
    const response = await fetch(geocodingUrl);
    
    // Verifica se a resposta HTTP foi bem-sucedida (status 200-299)
    if (!response.ok) {
      throw new Error('Erro ao buscar coordenadas da cidade');
    }
    
    // Converte a resposta para formato JSON
    const data = await response.json();
    
    // Verifica se a API retornou algum resultado
    // Se não encontrar a cidade, lança um erro
    if (!data.results || data.results.length === 0) {
      throw new Error('Cidade não encontrada. Verifique o nome digitado.');
    }
    
    // Pega o primeiro resultado (melhor correspondência)
    const city = data.results[0];
    
    // Retorna um objeto com as informações necessárias
    return {
      latitude: city.latitude,        // Latitude da cidade
      longitude: city.longitude,      // Longitude da cidade
      name: city.name,                // Nome da cidade
      country: city.country,          // País
      admin1: city.admin1             // Estado/Província (se disponível)
    };
    
  } catch (error) {
    // Propaga o erro para ser tratado pela função que chamou
    throw error;
  }
}

// ========================================
// FUNÇÕES DE DADOS CLIMÁTICOS
// ========================================

/**
 * Busca os dados climáticos atuais usando as coordenadas
 * 
 * @param {number} latitude - Latitude da cidade
 * @param {number} longitude - Longitude da cidade
 * @returns {Promise<Object>} - Dados climáticos completos
 */
async function getWeatherData(latitude, longitude) {
  // Lista de parâmetros climáticos atuais que queremos obter
  // - temperature_2m: temperatura a 2 metros de altura (padrão meteorológico)
  // - relative_humidity_2m: umidade relativa do ar
  // - apparent_temperature: sensação térmica
  // - precipitation: precipitação (chuva)
  // - weather_code: código que representa a condição do tempo
  // - wind_speed_10m: velocidade do vento a 10 metros de altura
  const currentParams = [
    'temperature_2m',
    'relative_humidity_2m',
    'apparent_temperature',
    'precipitation',
    'weather_code',
    'wind_speed_10m'
  ].join(',');
  
  // URL da API de Weather Forecast da Open-Meteo
  // Parâmetros:
  // - latitude e longitude: localização para buscar o clima
  // - current: parâmetros climáticos atuais que queremos
  // - timezone: ajusta automaticamente para o fuso horário local
  const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=${currentParams}&timezone=auto`;
  
  try {
    // Faz a requisição HTTP para a API
    const response = await fetch(weatherUrl);
    
    // Verifica se a resposta HTTP foi bem-sucedida
    if (!response.ok) {
      throw new Error('Erro ao buscar dados do clima');
    }
    
    // Converte a resposta para formato JSON
    const data = await response.json();
    
    // Retorna os dados climáticos
    return data;
    
  } catch (error) {
    // Propaga o erro para ser tratado pela função que chamou
    throw error;
  }
}

// ========================================
// FUNÇÕES DE INTERPRETAÇÃO DE DADOS
// ========================================

/**
 * Converte o código do clima em descrição em português
 * Baseado na documentação oficial da Open-Meteo
 * 
 * @param {number} code - Código do clima da API
 * @returns {string} - Descrição do clima em português
 */
function getWeatherDescription(code) {
  // Mapeamento de códigos WMO (World Meteorological Organization)
  // para descrições em português
  const weatherCodes = {
    0: 'Céu limpo',
    1: 'Principalmente limpo',
    2: 'Parcialmente nublado',
    3: 'Nublado',
    45: 'Névoa',
    48: 'Névoa com geada',
    51: 'Garoa leve',
    53: 'Garoa moderada',
    55: 'Garoa intensa',
    56: 'Garoa congelante leve',
    57: 'Garoa congelante intensa',
    61: 'Chuva leve',
    63: 'Chuva moderada',
    65: 'Chuva forte',
    66: 'Chuva congelante leve',
    67: 'Chuva congelante forte',
    71: 'Neve leve',
    73: 'Neve moderada',
    75: 'Neve forte',
    77: 'Granizo',
    80: 'Pancadas de chuva leves',
    81: 'Pancadas de chuva moderadas',
    82: 'Pancadas de chuva fortes',
    85: 'Pancadas de neve leves',
    86: 'Pancadas de neve fortes',
    95: 'Tempestade',
    96: 'Tempestade com granizo leve',
    99: 'Tempestade com granizo forte'
  };
  
  // Retorna a descrição correspondente ao código
  // Se o código não existir no mapeamento, retorna "Condição desconhecida"
  return weatherCodes[code] || 'Condição desconhecida';
}

// ========================================
// FUNÇÕES DE INTERFACE (UI)
// ========================================

/**
 * Exibe os dados do clima na interface
 * 
 * @param {Object} cityData - Dados da cidade (nome, país, etc)
 * @param {Object} weatherData - Dados climáticos da API
 */
function displayWeather(cityData, weatherData) {
  // Pega os dados climáticos atuais do objeto retornado pela API
  const current = weatherData.current;
  
  // Atualiza a temperatura
  // Math.round() arredonda o número para o inteiro mais próximo
  // Ex: 23.7°C vira 24°C
  temperatureEl.textContent = `${Math.round(current.temperature_2m)}°C`;
  
  // Atualiza o nome da cidade
  // Monta o texto com: Nome da Cidade, Estado - País
  // Se não houver estado (admin1), apenas omite essa parte
  const locationText = cityData.admin1 
    ? `${cityData.name}, ${cityData.admin1} - ${cityData.country}`
    : `${cityData.name} - ${cityData.country}`;
  
  cityNameEl.textContent = locationText;
  
  // Remove a classe "hidden" para mostrar o resultado
  result.classList.remove('hidden');
  
  // Log no console para debugging (pode remover em produção)
  console.log('Dados climáticos:', {
    temperatura: `${current.temperature_2m}°C`,
    sensacao: `${current.apparent_temperature}°C`,
    umidade: `${current.relative_humidity_2m}%`,
    vento: `${current.wind_speed_10m} km/h`,
    chuva: `${current.precipitation} mm`,
    condicao: getWeatherDescription(current.weather_code)
  });
}

/**
 * Exibe uma mensagem de erro para o usuário
 * 
 * @param {string} message - Mensagem de erro a ser exibida
 */
function showError(message) {
  // Verifica se já existe uma div de erro, se não, cria uma
  let errorDiv = document.getElementById('errorMessage');
  
  if (!errorDiv) {
    // Cria a div de erro
    errorDiv = document.createElement('div');
    errorDiv.id = 'errorMessage';
    errorDiv.className = 'error-message';
    
    // Insere a div após o formulário
    weatherForm.parentNode.insertBefore(errorDiv, weatherForm.nextSibling);
  }
  
  // Define a mensagem de erro
  errorDiv.textContent = message;
  errorDiv.style.display = 'block';
  
  // Esconde o resultado caso esteja visível
  result.classList.add('hidden');
  
  // Remove a mensagem de erro após 5 segundos
  setTimeout(() => {
    errorDiv.style.display = 'none';
  }, 5000);
  
  // Log do erro no console para debugging
  console.error('Erro:', message);
}

/**
 * Limpa o formulário e esconde o resultado
 * Função usada quando o usuário clica no botão "home"
 */
function resetForm() {
  // Limpa o input de cidade
  cityInput.value = '';
  
  // Esconde o resultado
  result.classList.add('hidden');
  
  // Foca no input para o usuário digitar novamente
  cityInput.focus();
}

// ========================================
// FUNÇÃO PRINCIPAL DE BUSCA
// ========================================

/**
 * Função principal que coordena toda a busca do clima
 * Esta função é chamada quando o usuário submete o formulário
 * 
 * @param {string} cityName - Nome da cidade digitada pelo usuário
 */
async function searchWeather(cityName) {
  // Validação básica: verifica se o usuário digitou algo
  if (!cityName || cityName.trim() === '') {
    showError('Por favor, digite o nome de uma cidade.');
    return;
  }
  
  try {
    // PASSO 1: Busca as coordenadas geográficas da cidade
    // Usa a API de Geocodificação para converter o nome em lat/long
    console.log('Buscando coordenadas para:', cityName);
    const cityData = await getCityCoordinates(cityName);
    console.log('Coordenadas encontradas:', cityData);
    
    // PASSO 2: Busca os dados climáticos usando as coordenadas
    // A API Open-Meteo precisa de coordenadas, não aceita nome de cidade
    console.log('Buscando dados climáticos...');
    const weatherData = await getWeatherData(cityData.latitude, cityData.longitude);
    console.log('Dados climáticos recebidos:', weatherData);
    
    // PASSO 3: Exibe os dados na interface
    displayWeather(cityData, weatherData);
    
  } catch (error) {
    // Se qualquer erro ocorrer em qualquer etapa,
    // captura aqui e exibe uma mensagem amigável
    showError(error.message || 'Erro ao buscar informações do clima. Tente novamente.');
  }
}

// ========================================
// EVENT LISTENERS (Ouvintes de Eventos)
// ========================================

/**
 * Evento de submissão do formulário
 * Dispara quando o usuário clica no botão "Buscar" ou pressiona Enter
 */
weatherForm.addEventListener('submit', function(event) {
  // Previne o comportamento padrão do formulário
  // (que seria recarregar a página)
  event.preventDefault();
  
  // Pega o valor digitado pelo usuário no input
  const cityName = cityInput.value.trim();
  
  // Chama a função principal de busca
  searchWeather(cityName);
});

/**
 * Evento para o botão "home" (voltar)
 * Permite ao usuário fazer uma nova busca
 */
// Seleciona o botão que tem a imagem de casa
const homeButton = document.querySelector('.weather-card button');

// Adiciona o evento de clique
if (homeButton) {
  homeButton.addEventListener('click', function() {
    resetForm();
  });
}

// Quando a página carregar, foca automaticamente no input
// para o usuário começar a digitar imediatamente
window.addEventListener('load', function() {
  cityInput.focus();
});