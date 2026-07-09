# Coffee R Us - E-Commerce Admin Dashboard

A premium, dark-mode React single-page application (SPA) designed to manage an e-commerce coffee catalog. This project utilizes React 19, Vite, React Router, custom React hooks, a JSON Server simulated backend, and an interactive AI Assistant.

## Features

- **Dashboard Catalog Home (`/`)**: A landing page describing the store features and providing real-time store KPIs (Total Coffee Types, Average price, Sourced origins count), filtering tabs, and real-time search functionality.
- **Product Details Page (`/product/:id`)**: Shows complete information of a coffee blend, including price, origin, stock levels, and a full description. Includes inline, responsive form editing (via PATCH request) and delete operations.
- **Add Product Form (`/add-product`)**: Form to create new blends with custom validations. Employs `useId` for field mappings and `useRef` to auto-focus the name field on load.
- **Espresso AI Chatbot**: A floating drawer widget integrating local **Ollama** model support (via `/api/chat`). Features automatic connection checking and a smart simulated fallback mode that responds to inventory queries when Ollama is offline.
- **CRUD Operations**: Connects to `json-server` for GET, POST, PATCH, and DELETE operations.
- **Premium Design System**: Tailored dark-mode styling with glassmorphic panels, responsive grids, and subtle glowing interactive animations.

---

## Technical Stack & Packages

- **React 19 & Vite 8**: High-performance dev server and compiler.
- **React Router v7**: Declarative client-side routing.
- **Lucide React**: Premium icon set.
- **React Markdown & Remark GFM**: Rich formatting for AI responses.
- **JSON Server**: Simulated REST API backend.

---

## Setup and Run Instructions

### 1. Install Dependencies
Run the following command in the project root:
```bash
npm install
```

### 2. Start the Backend Server
Start the simulated backend database server (`db.json` on port 5001):
```bash
npm run server
```

### 3. Start the Frontend Application
Start the Vite development server on port 5173:
```bash
npm run dev
```

### 4. Optional: Run Ollama Local AI
Make sure you have [Ollama](https://ollama.com/) running locally:
```bash
ollama run llama3
```
*Note: If Ollama is offline, the chat assistant automatically runs in **Offline Simulation Mode**, retaining full interactive capabilities and answering coffee shop related queries.*

---

## Folder Structure

```
├── db.json                 # Simulated JSON database
├── src/
│   ├── assets/             # Brand logos and images
│   ├── components/         # Navbar, ProductCard, and Chatbot layout
│   ├── context/            # AppContext global state provider
│   ├── hooks/              # Custom useFetch hook
│   ├── pages/              # DashboardHome, AddProduct, ProductDetails
│   ├── App.jsx             # Router config & core layout
│   ├── index.css           # Premium styling & dark mode design system
│   └── main.jsx            # React root mount
└── package.json            # Scripts & dependencies configuration
```

---

## Custom Hook & State Management

- **`useFetch`**: Manages HTTP request methods (`GET`, `POST`, `PATCH`, `DELETE`) with unified loading, error, and clean-up states.
- **`AppContext`**: Manages shared states across the catalog, search inputs, active categories, and chatbot messaging histories, with persistence using `localStorage`.
