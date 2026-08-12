# CloudPulse

CloudPulse is a medium-level cloud computing assessment project demonstrating how a web application can consume multiple REST APIs using HTML, CSS, and JavaScript.

## APIs used

1. **Open-Meteo API**
   - Geocoding API finds the selected city.
   - Forecast API retrieves current weather.
   - No API key required.

2. **GitHub REST API**
   - Retrieves public GitHub profile information.
   - Retrieves recent repositories.
   - No API key is required for basic public requests.

3. **NASA APOD API**
   - Retrieves NASA's Astronomy Picture of the Day.
   - Uses NASA's public `DEMO_KEY`.

4. **CountAPI**
   - Increments and retrieves a visitor counter.
   - The public service is used for demonstration purposes.

## Files

```text
cloudpulse/
├── index.html
├── style.css
├── script.js
└── README.md
```

## How to run

Open the project with VS Code and use the **Live Server** extension, or serve it through any local HTTP server.

Example with Python:

```bash
python -m http.server 5500
```

Then open:

```text
http://localhost:5500
```

Using a local server is recommended instead of opening `index.html` directly because browsers apply security restrictions to some requests from `file://`.

## What to explain in the assessment

The frontend uses JavaScript's `fetch()` API to send HTTP requests to independent REST endpoints. Each API returns JSON data, which JavaScript processes and dynamically renders into the dashboard.

The four integrations demonstrate:

- GET requests
- URL query parameters
- JSON response handling
- Dynamic DOM manipulation
- Error handling
- Multiple external services in one application
- API availability/status monitoring

## Important note

The visitor counter uses a public demonstration counter. For a production application, the visitor-counting functionality should normally be moved behind a backend service so that the application controls the storage, validation, rate limiting, and analytics.
