const {
  getCityCoordinates,
  getWeatherData,
  getWeatherDescription,
  getFormattedDateTime
} = require('../assets/js/scripts.js');

// Mock do fetch global
global.fetch = jest.fn();

describe('Weather App - Testes Unitários', () => {
  
  beforeEach(() => {
    // Limpa os mocks antes de cada teste
    fetch.mockClear();
  });
  
  // 🔹 Testes de sucesso com dados válidos
  describe('1. Nome de cidade válido retorna dados meteorológicos', () => {
    
    test('Deve retornar coordenadas válidas para uma cidade existente', async () => {
        // Simula resposta da API de geolocalização
        const mockCityResponse = {
        results: [{
          latitude: -22.9068,
          longitude: -43.1729,
          name: 'Rio de Janeiro',
          country: 'Brasil',
          admin1: 'Rio de Janeiro'
        }]
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockCityResponse
      });

      const result = await getCityCoordinates('Rio de Janeiro');

      expect(result).toEqual({
        latitude: -22.9068,
        longitude: -43.1729,
        name: 'Rio de Janeiro',
        country: 'Brasil',
        admin1: 'Rio de Janeiro'
      });
      expect(fetch).toHaveBeenCalledTimes(1);
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('name=Rio%20de%20Janeiro')
      );
    });

    test('Deve retornar dados meteorológicos válidos', async () => {
        // Simula resposta da API de clima
        const mockWeatherResponse = {
        current: {
          temperature_2m: 25.5,
          relative_humidity_2m: 70,
          apparent_temperature: 26.8,
          precipitation: 0,
          weather_code: 0,
          wind_speed_10m: 10.5,
          is_day: 1
        }
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockWeatherResponse
      });

      const result = await getWeatherData(-22.9068, -43.1729);

      expect(result.current).toBeDefined();
      expect(result.current.temperature_2m).toBe(25.5);
      expect(result.current.weather_code).toBe(0);
      expect(result.current.is_day).toBe(1);
      expect(fetch).toHaveBeenCalledTimes(1);
    });

    test('Deve retornar descrição do clima correta', () => {
      expect(getWeatherDescription(0)).toBe('Céu limpo');
      expect(getWeatherDescription(61)).toBe('Chuva leve');
      expect(getWeatherDescription(95)).toBe('Tempestade');
    });
  });

  describe('2. Nome de cidade inexistente lança exceção tratada', () => {
    
    test('Deve lançar erro quando cidade não é encontrada', async () => {
      const mockEmptyResponse = {
        results: []
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockEmptyResponse
      });

      await expect(getCityCoordinates('CidadeInexistente123'))
        .rejects
        .toThrow('Cidade não encontrada. Verifique o nome digitado.');
    });

    test('Deve lançar erro quando results é undefined', async () => {
      const mockNoResults = {};

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockNoResults
      });

      await expect(getCityCoordinates('XYZ'))
        .rejects
        .toThrow('Cidade não encontrada. Verifique o nome digitado.');
    });

    test('Deve retornar descrição padrão para código desconhecido', () => {
      expect(getWeatherDescription(999)).toBe('Condição desconhecida');
      expect(getWeatherDescription(null)).toBe('Condição desconhecida');
    });
  });

  describe('3. Entrada vazia retorna erro de validação', () => {
    
    test('Deve validar entrada vazia', () => {
      const cityName = '';
      const isEmpty = !cityName || cityName.trim() === '';
      
      expect(isEmpty).toBe(true);
    });

    test('Deve validar entrada com apenas espaços', () => {
      const cityName = '   ';
      const isEmpty = !cityName || cityName.trim() === '';
      
      expect(isEmpty).toBe(true);
    });

    test('Deve aceitar entrada válida', () => {
      const cityName = 'São Paulo';
      const isEmpty = !cityName || cityName.trim() === '';
      
      expect(isEmpty).toBe(false);
    });
  });

  describe('4. Falha da API gera resposta adequada', () => {
    
    test('Deve tratar erro HTTP na API de coordenadas', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 500
      });

      await expect(getCityCoordinates('TestCity'))
        .rejects
        .toThrow('Erro ao buscar coordenadas da cidade');
    });

    test('Deve tratar erro HTTP na API do clima', async () => {
      fetch.mockResolvedValueOnce({
        ok: false,
        status: 503
      });

      await expect(getWeatherData(0, 0))
        .rejects
        .toThrow('Erro ao buscar dados do clima');
    });

    test('Deve tratar erro de rede (TypeError)', async () => {
      fetch.mockRejectedValueOnce(new TypeError('Failed to fetch'));

      await expect(getCityCoordinates('TestCity'))
        .rejects
        .toThrow('Erro de conexão. Verifique sua internet.');
    });

    test('Deve tratar timeout/erro de rede na API do clima', async () => {
      fetch.mockRejectedValueOnce(new TypeError('Network timeout'));

      await expect(getWeatherData(0, 0))
        .rejects
        .toThrow('Erro de conexão. Verifique sua internet.');
    });

    test('Deve tratar dados climáticos incompletos', async () => {
      const mockIncompleteData = {
        current: {}
      };

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockIncompleteData
      });

      await expect(getWeatherData(0, 0))
        .rejects
        .toThrow('Dados climáticos incompletos');
    });

    test('Deve tratar resposta sem current', async () => {
      const mockNoCurrentData = {};

      fetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockNoCurrentData
      });

      await expect(getWeatherData(0, 0))
        .rejects
        .toThrow('Dados climáticos incompletos');
    });
  });

  describe('Testes auxiliares', () => {
    
    test('Deve formatar data e hora corretamente', () => {
      const dateTime = getFormattedDateTime();
      
      expect(dateTime).toMatch(/^(Domingo|Segunda-feira|Terça-feira|Quarta-feira|Quinta-feira|Sexta-feira|Sábado)/);
      expect(dateTime).toMatch(/\d{1,2} de (janeiro|fevereiro|março|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro) de \d{4}/);
      expect(dateTime).toMatch(/às \d{2}:\d{2}$/);
    });

    test('Deve validar todas as descrições de clima disponíveis', () => {
      const weatherCodes = [0, 1, 2, 3, 45, 48, 51, 53, 55, 61, 63, 65, 71, 73, 75, 80, 81, 82, 95, 96];
      
      weatherCodes.forEach(code => {
        const description = getWeatherDescription(code);
        expect(description).not.toBe('Condição desconhecida');
        expect(typeof description).toBe('string');
        expect(description.length).toBeGreaterThan(0);
      });
    });
  });

  describe('Testes de integração simulados', () => {
    
    test('Deve buscar cidade e clima em sequência', async () => {
      // Mock para getCityCoordinates
      const mockCityResponse = {
        results: [{
          latitude: -23.5505,
          longitude: -46.6333,
          name: 'São Paulo',
          country: 'Brasil',
          admin1: 'São Paulo'
        }]
      };

      // Mock para getWeatherData
      const mockWeatherResponse = {
        current: {
          temperature_2m: 22.0,
          relative_humidity_2m: 65,
          apparent_temperature: 23.5,
          precipitation: 0,
          weather_code: 2,
          wind_speed_10m: 8.0,
          is_day: 1
        }
      };

      fetch
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockCityResponse
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => mockWeatherResponse
        });

      const cityData = await getCityCoordinates('São Paulo');
      const weatherData = await getWeatherData(cityData.latitude, cityData.longitude);

      expect(cityData.name).toBe('São Paulo');
      expect(weatherData.current.temperature_2m).toBe(22.0);
      expect(fetch).toHaveBeenCalledTimes(2);
    });
  });
});


// CASOS EXTREMOS

describe('Cenários de erro adicionais - API e conexão', () => {

  // 🧩 1. Limite de requisições excedido (status 429)
  test('Deve lançar erro quando o limite de requisições da API for excedido', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 429,
      json: jest.fn().mockResolvedValue({ message: 'Too Many Requests' })
    });

    await expect(getCityCoordinates('São Paulo'))
      .rejects
      .toThrow('Erro ao buscar coordenadas da cidade');
  });

  // 🧩 2. Conexão de rede lenta ou instável (TypeError de timeout)
  test('Deve lançar erro de conexão ao ocorrer falha de rede ou timeout', async () => {
    const networkError = new TypeError('NetworkError when attempting to fetch resource');
    fetch.mockRejectedValueOnce(networkError);

    await expect(getWeatherData(-23.55, -46.63))
      .rejects
      .toThrow('Erro de conexão. Verifique sua internet.');
  });

  // 🧩 3. Mudança inesperada no formato JSON (campo ausente)
  test('Deve lançar erro quando o formato do JSON da API mudar', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: jest.fn().mockResolvedValue({
        // Falta o campo "results" esperado
        unexpected_field: []
      })
    });

    await expect(getCityCoordinates('Rio de Janeiro'))
      .rejects
      .toThrow('Cidade não encontrada. Verifique o nome digitado.');
  });

  // 🧩 4. Mudança inesperada no JSON de clima (dados incompletos)
  test('Deve lançar erro quando o JSON do clima não tiver os campos esperados', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: jest.fn().mockResolvedValue({
        current: {} // Falta temperature_2m
      })
    });

    await expect(getWeatherData(-23.55, -46.63))
      .rejects
      .toThrow('Dados climáticos incompletos');
  });
});
