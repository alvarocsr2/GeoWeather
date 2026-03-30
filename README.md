# 🌤 GeoWeather

Aplicativo de previsão do tempo em tempo real, construído com HTML, CSS e JavaScript puro — sem frameworks ou bibliotecas externas.

---

## 📁 Estrutura do projeto

```
geoweather/
├── index.html          # Estrutura da página
├── css/
│   └── style.css       # Estilos e layout responsivo
├── js/
│   ├── api.js          # Requisições às APIs externas
│   ├── weather.js      # Processamento dos dados meteorológicos
│   └── ui.js           # Controle da interface e eventos
└── README.md
```

---

## 🚀 Como usar

1. Abra a pasta `geoweather/` no VS Code
2. Abra o arquivo `index.html` no navegador
   - Clique com o botão direito → **Open with Live Server** (se tiver a extensão instalada), ou
   - Clique duplo no arquivo `index.html` para abrir direto no navegador
3. Digite o nome de uma cidade e pressione **Buscar** ou **Enter**

> Não é necessário servidor ou instalação de dependências.

---

## 🔌 APIs utilizadas

| API | Função | Autenticação |
|-----|--------|--------------|
| [Open-Meteo Geocoding](https://geocoding-api.open-meteo.com) | Converte nome de cidade em coordenadas | Não requer |
| [Open-Meteo Forecast](https://api.open-meteo.com) | Dados meteorológicos em tempo real | Não requer |

---

## 📦 Dados exibidos

- Temperatura atual (horária, precisa)
- Condição climática (código WMO → descrição + emoji)
- Horário local real da cidade (via `Intl.DateTimeFormat`)
- Velocidade e direção do vento
- Umidade relativa do ar
- Sensação térmica
- Coordenadas geográficas

---

## 🛠 Tecnologias

- **HTML5** — estrutura semântica
- **CSS3** — variáveis, grid, flexbox, animações, responsivo
- **JavaScript ES5+** — fetch API, Promises, Intl.DateTimeFormat
- **Google Fonts** — Syne + DM Sans
