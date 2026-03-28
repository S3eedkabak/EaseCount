# EaseCount POS

**A visual-first, zero-math point of sale for non-numerical cashiers.**

EaseCount automates all arithmetic so cashiers never need to do mental math. It shows visual change guides using bill and coin figures, supports tip selection, tax calculation, and includes an AI assistant trained on your store policy (soon).

---

## Features

| Feature | Description |
|---|---|
| Visual Menu | JSON-driven item grid with emoji icons and color-coded categories |
| Cart & Totals | Auto-calculates subtotal, tax, and tip  |
| Change Guide | Greedy algorithm breaks down exact change into bills/coins visually |
| Quick Cash | One-tap $1/$5/$10/$20/$50/$100 payment buttons |
| AI Assistant | Policy-aware chatbot (uses Ollama locally, falls back to rule-based) |

---

## Getting Started

### Web (React + Vite)

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

### Desktop (Tauri)

Prerequisites: [Rust](https://rustup.rs/) + [Tauri CLI](https://tauri.app/v1/guides/getting-started/prerequisites)

```bash
npm install
npx tauri dev
```

---

## Assistant (Ollama) (soon)

The assistant works out of the box with a built-in rule-based fallback. For full LLM responses, install [Ollama](https://ollama.ai) and pull a model:

```bash
ollama pull llama3
ollama serve
```

The app automatically detects Ollama on `localhost:11434` and uses it if available.

---

## File Structure

```
/easecount
├── /src
│   ├── /components
│   │   ├── MenuGrid.jsx       ← Visual item selection grid
│   │   ├── CartSummary.jsx    ← Auto-math cart with tip selector
│   │   ├── ChangeVisual.jsx   ← Bill/coin change breakdown
│   │   └── AIAssistant.jsx    ← Local RAG policy chatbot
│   ├── /data
│   │   ├── menu.json          ← Menu items (edit to customize)
│   │   └── currency.json      ← Bill/coin denominations
│   ├── /utils
│   │   └── changeCalculator.js ← Greedy change algorithm + helpers
│   ├── App.jsx
│   ├── App.css
│   └── main.jsx
├── store_policy.md            ← AI assistant context (edit freely)
├── index.html
├── package.json
├── vite.config.js
└── tauri.conf.json
```

---

## Customizing the Menu

Edit `src/data/menu.json`. Each item needs:

```json
{
  "id": "unique_id",
  "name": "Item Name",
  "price": 4.99,
}
```

---

## License

MIT — Free and open source.
