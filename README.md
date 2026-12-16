# WanderWorld

WanderWorld is a fully static, responsive travel discovery website built with HTML5, CSS3, JavaScript (ES6+), and jQuery.

## Run locally

The project has no build step and no backend. Start any static server from the project root:

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/index.html`. The Python command is only a local development server; it is not part of the website implementation.

You can also open the HTML files directly, although using a static server is recommended.

## Features

- 60 destinations across six continents
- Destination detail pages, search, continent and style filters
- Interactive SVG-style destination map with text alternatives
- Destination comparison for up to three places
- Getaway finder and travel planner
- Accommodation searches linked to live booking and map services
- Local favorites, itineraries, and submitted reviews
- Demo sign-in and sign-out
- Dark mode, mobile navigation, and responsive layouts

## Data and privacy

Budgets and trip durations are planning estimates. Hotel cards do not claim live availability or invented prices. User reviews marked "Sample" are demonstration content only.

Favorites, local reviews, saved trips, profile preferences, and demo authentication state are stored in browser `localStorage`. They are visible only in the current browser and are not shared with a server. The demo authentication interface is not secure and must not be used with real passwords. A secure implementation requires a backend or trusted authentication service.

## Photography and sources

Destination photographs are loaded from Unsplash and should be verified against their original photograph terms before a production deployment. The Sources page links to official tourism, accommodation, review, safety, and photography resources and records the access date used for this static demo.