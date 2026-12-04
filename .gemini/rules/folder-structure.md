# ShopMatch Project Folder Structure Rules

Always strictly follow this folder structure when creating or editing files in `shop-match` (only create files actually needed by the app; avoid extra boilerplate files):

## 1. Backend (`backend/`)
All backend code must live inside `backend/` organized into:
- `backend/config/` — environment, database connection, and Shopify config (`env.js`, `database.js`, `shopify.js`, etc.)
- `backend/routes/` — Express route definitions (`index.js` + resource routes like `products.js`, `quizzes.js`, etc.)
- `backend/controllers/` — Request/response handlers (`productController.js`, `quizController.js`, etc.)
- `backend/middleware/` — Auth, error handling, and request validation (`auth.js`, `errorHandler.js`, `validation.js`)
- `backend/services/` — Business logic and external API integrations (`productService.js`, `matchScoreService.js`, etc.)
- `backend/models/` — Mongoose/DB schemas (`Shop.js`, `Product.js`, `Quiz.js`, etc.). All MongoDB collection names must use the `tbl_` prefix (e.g., `tbl_shops`, `tbl_products`, `tbl_quizzes`).
- `backend/utils/` — Shared helpers and logging (`helpers.js`, `logger.js`)
- `backend/server.js` — Express app entry point

## 2. Frontend (`src/`)
All frontend React UI code lives inside `src/` (not `frontend/`), organized into:
- `src/pages/` — Main page components (`Dashboard.jsx`, `Catalog.jsx`, `QuizBuilder.jsx`, etc.)
- `src/components/` — Subfolders named after each main page (plus `Common/`), containing small, modular React `.jsx` components (e.g. `src/components/Dashboard/SummaryCards.jsx`, `src/components/QuizBuilder/...`)
- `src/hooks/` — Custom React hooks (`useApi.js`, `useShop.js`, etc.)
- `src/services/` — Frontend API client/service files (`api.js`, etc.)
- `src/utils/` — Frontend helper functions
- `src/context/` — React context providers if needed
- `src/App.jsx` — Root frontend component where all `src/pages/` and frontend routes/views are wired together

## 3. UI Guidelines
- All Shopify Admin UI inside `src/` must use **Polaris Web Components** (`<s-page>`, `<s-section>`, `<s-table>`, `<s-text-field>`, `<s-select>`, `<s-checkbox>`, `<s-button>`, `<s-stack>`, `<s-box>`, etc.) with **no custom CSS or inline styles**.
- All in-app UI text (headings, labels, buttons, empty states, messages) must be in **English only**.

## 4. Shopify App Entry (`app/routes/`)
- `app/routes/app.jsx` (and Shopify app routes) imports and renders `src/App.jsx` so the entire `src/` frontend is displayed inside Shopify Admin.

## 4. Storefront Extensions (`extensions/`)
- Shopify Theme App Extensions and storefront widgets live in `extensions/`.
