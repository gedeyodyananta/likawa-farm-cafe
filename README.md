# Likawa Farm Cafe

A bilingual website prototype for a highland cafe in Bali. The site introduces the cafe atmosphere through landscape photography, a menu with dish details, a coffee story, and practical visit information.

## Project status

This is a private review prototype, not an official published cafe website. The source repository is public, but the site itself is intended for local preview until family approval. Illustrative photography, provisional branding, and business information must be confirmed before publication. See [content notes](docs/CONTENT.md).

## Features

- Indonesian and English pages.
- Interactive landscape views and menu details.
- Cafe story, visit information, and frequently asked questions.
- Responsive layouts and reduced-motion support.

## Technology

- Astro (static output), TypeScript, CSS, and GSAP.
- Playwright for browser checks.
- No external service account is needed to run the prototype.

## Getting started

Use Node.js 24 and npm.

```sh
git clone https://github.com/gedeyodyananta/likawa-farm-cafe.git
cd likawa-farm-cafe
npm ci
npm run dev -- --host 127.0.0.1
```

Open the [Indonesian homepage](http://127.0.0.1:4321/) or the [English homepage](http://127.0.0.1:4321/en/).

## Testing

Install Playwright browsers once. Stop the development server on port 4321 before starting the production preview.

```sh
npx playwright install chromium firefox webkit
npm run lint
npm run check
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

Keep the preview running. In a second terminal, run the following commands from the project directory.

| Command | Coverage |
| --- | --- |
| `npm test` | ID/EN routes, 404, screen sizes, accessibility, and reduced motion |
| `npm run test:motion` | Opening, scroll navigation, orientation changes, dialogs, and focus restoration |
| `npm run test:inside` | Story, Visit, FAQ, browser history, and panorama swipe |
| `node tests/journey.mjs` | Chromium visit recordings at 390 and 1440 pixels |
| `node tests/dish-detail.mjs` | Shared dish-detail dialog |
| `node tests/category-motion.mjs` | Category selection and motion regression |
| `node tests/navbar.mjs` | Navbar behavior |

Screenshots and recordings are written to `.qa/` and ignored by Git. Running the recording test again replaces files with the same names.

## Documentation

- [Design and architecture decisions](docs/PROJECT.md)
- [Content sources and approval checklist](docs/CONTENT.md)
- [Verification status and revision notes](docs/STATUS.md)

## Project scope

Keep the site in local preview until publication and business details are approved. A public source repository does not mean the site is ready to launch.

