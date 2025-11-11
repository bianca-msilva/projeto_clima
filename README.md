# Weather App

Aplicação web para consulta de clima em qualquer cidade, utilizando APIs de geocodificação e previsão do tempo da Open-Meteo. A interface exibe temperatura, descrição do clima, data e hora atual, além de alterar o fundo conforme o período do dia (dia/noite).

---

## Funcionalidades

- Busca de coordenadas de cidades pelo nome.
- Consulta de dados climáticos atuais.
- Exibição de:
  - Temperatura em °C
  - Descrição do clima em português
  - Cidade, estado/região e país
  - Data e hora atual formatadas
- Alteração automática de fundo conforme horário do dia.
- Tratamento de erros e mensagens amigáveis.
- Formulário com foco automático e reset.

---

## Tecnologias Utilizadas

- **JavaScript** (ES6+)
- **HTML5 / CSS3**
- **Fetch API** para requisições HTTP
- **Open-Meteo API** para geocodificação e clima
- **Jest** para testes unitários
- **JSDoc** para documentação das funções

---

## Estrutura do Projeto

PROJETO_CLIMA/
│
├─ assets/
│ └─ js/
│   └─ scripts.js # Lógica principal da aplicação
│ └─ css/
│   └─ style.css # Estilos da aplicação
│ └─ img/
│
├─ docs/
│ └─ fonts/
│ └─ scripts/
│ └─ styles/
│ └─ global.html
│ └─ index.html
│ └─ scripts.js.html
│ 
├─ tests/
│ └─ scripts.test.js # Testes unitários com Jest
│
├─ index.html # Página principal
├─ package-lock.json
├─ package.json
└─ README.md # Este arquivo


---

## Repositório Remoto

O projeto está disponível em um repositório remoto. Para clonar:

```bash - para HTTPS
git clone https://github.com/bianca-msilva/projeto_clima.git

- Acesse a pasta do projeto:

cd projeto_clima

- Instale as dependências:

npm install

- Inicie o servidor local (ex: com Live Server ou outro plugin do VS Code)

- Abra o index.html no navegador para usar a aplicação.

## Uso

- Digite o nome da cidade no campo de busca.

- Clique em Enviar.

- Os dados do clima serão exibidos, com fundo ajustado conforme dia ou noite.

- Clique em Home para resetar o formulário e buscar outra cidade.

## Testes Unitários

- A aplicação possui testes unitários para as funções principais em scripts.js, utilizando Jest:

getCityCoordinates(cityName)

getWeatherData(latitude, longitude)

getWeatherDescription(code)

getFormattedDateTime()

- Exemplo de execução:

npm test

- Os testes simulam requisições à API usando mocks, garantindo que as funções retornem os valores esperados e tratem erros corretamente.

## Documentação

- A aplicação está documentada com JSDoc. As funções principais incluem:

Parâmetros de entrada

Valor de retorno

Exceções lançadas

- Exemplo de uso

Exemplo de uma função documentada:
/**
 * Busca as coordenadas de uma cidade pelo nome.
 *
 * @async
 * @param {string} cityName - Nome da cidade a ser buscada.
 * @returns {Promise<Object>} Objeto com latitude, longitude, nome da cidade, país e unidade administrativa.
 * @throws {Error} Se a cidade não for encontrada ou houver erro na conexão.
 * @example
 * const city = await getCityCoordinates('São Paulo');
 */

## Documentação Técnica
A documentação foi gerada com JSDoc e está disponível na pasta docs/.

- Para gerar novamente:
npx jsdoc assets/js/scripts.js -d docs

- Abra docs/index.html no navegador para visualizar.

## Contribuição

Contribuições são bem-vindas! Para colaborar:

Faça um fork do repositório remoto.

Crie uma branch para suas alterações:

git checkout -b feature/nova-funcionalidade


Faça commit das alterações:

git commit -m "Descrição das alterações"


Envie para o repositório remoto:

git push origin feature/nova-funcionalidade

Abra um Pull Request no repositório original.

Projeto desenvolvido por Bianca
Nova Odessa, São Paulo, Brasil
Novembro de 2025

## Licença

Este projeto está sob a licença MIT.

## Observações

Certifique-se de estar conectado à internet para que as APIs funcionem corretamente.

Erros de conexão ou cidade não encontrada são exibidos na interface com mensagens claras.