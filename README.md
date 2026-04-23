# ArogyaAI — Health Cost Intelligence Web App

ArogyaAI is a static, browser-based health cost intelligence prototype designed for India. It includes:

- Landing page with feature overview
- Authentication screens (Login / Register)
- App dashboard with profile, predictions, treatment advice, diet planning, emergency planning,
  government schemes, SDG impact, and privacy controls
- Local storage support for user profile and session data

## Project Structure

- `index.html` — Combined entry page for the full app
- `css/` — Stylesheets for design and layout
  - `design_system.css`
  - `landing.css`
  - `auth.css`
  - `app_shell.css`
  - `components.css`
- `html/` — Original split HTML views (landing, auth, app)
- `js/` — Application logic and calculations
  - `screen_auth.js`
  - `profile_calculations.js`

## How to Run

### Option 1: Open directly

1. Open `index.html` in your browser.
2. The website will load as a static app.

### Option 2: Use VS Code Live Server

1. Install the `Live Server` extension if not already installed.
2. Open the workspace in VS Code.
3. Right-click `index.html` and choose `Open with Live Server`.
4. The app will open at `http://127.0.0.1:5500/` or a similar local URL.

## Features

- Responsive navigation and screen switching
- Login and registration flows with local validation
- Profile form with health and financial inputs
- 5-year cost forecast and recommendations
- Treatment choice guidance and diet plan content
- Emergency planning and government scheme display
- Privacy controls including local data download and clearing

## Notes

- The app is currently static and uses browser storage for data.
- No backend server is required for the current prototype.
- If you want to extend this to a full production app, you can add a server/API layer later.

## Contact

If you need help improving the app or adding new features, just ask!