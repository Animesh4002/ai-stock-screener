# AI Stock Screener (Full-Stack Architecture)

An automated financial analysis platform built to screen Indian Stock Market (NSE) equities, filter them using quantitative technical indicators, and evaluate swing trade setups using Google Gemini.

---

## 🏗️ System Architecture & Platform Roles

| Component | Technology | Role |
| :--- | :--- | :--- |
| **Frontend UI** | React, Vite | Provides the dashboard for user authentication, market segment selection, and viewing scored stock picks. |
| **Frontend Host** | Vercel | Keeps the React client accessible globally on the web. |
| **Backend API** | Python, Flask, LangGraph | Acts as the control center, coordinating requests, executing the pipeline, and handling authentication. |
| **Backend Host** | PythonAnywhere | Runs the Flask server and Python scripts in the cloud 24/7. |
| **Database** | Neon (PostgreSQL) | Securely stores user credentials, session info, and encrypted data. |
| **Security** | Flask-JWT-Extended | Manages token-based authentication and secure user access. |
| **Data Engine** | Yahoo Finance (`yfinance`) | Fetches live historical equity pricing and technical data. |
| **AI Analyst** | Google Gemini (`gemini-3.6-flash`) | Evaluates technical profiles, generates a 0-100 confidence score, and writes a trading thesis in strict JSON format. |

---

## 📂 Project Directory Structure

```text
Project/
│
├── back-end/
│   ├── app.py              # Flask API endpoints, authentication, and database routing
│   ├── pipeline.py         # LangGraph workflow (Technical Screener -> LLM Synthesis)
│   ├── data_screener.py    # Downloads market data via yfinance and computes EMA/RSI indicators
│   ├── stock_universes.py  # Categorized lists of NSE stock tickers (Nifty 50, Largecap, etc.)
│   └── init_db.py          # Database initialization script
│
├── front-end/              # React application source code and components
│
├── .gitignore              # Files/folders ignored by git (node_modules, venv, cache)
└── README.md               # This reference guide
```

---

## 🔄 Core Pipeline Execution Flow

1. **User Request:** A user selects a market category (e.g., `nifty_50`) from the React frontend.
2. **Technical Filtering (`data_screener.py`):** 
   - Downloads 3 months of daily price data via `yfinance`.
   - Computes 20-day and 50-day Exponential Moving Averages (EMA).
   - Calculates the 14-day Relative Strength Index (RSI).
   - Filters stocks where Price > 20 EMA > 50 EMA and RSI is between 40 and 80.
3. **AI Reasoning (`pipeline.py` & LangGraph):**
   - Surviving stocks are passed to Google Gemini with a structured prompt.
   - Gemini enforces a JSON schema to return a confidence score (`0-100`), conviction level (`High/Medium/Low`), and a short investment thesis.
   - Stocks meeting the score threshold (`>= 50`) are sorted and returned to the frontend.
   - *(Optional local behavior)*: Saves raw analysis logs directly to a `gemini_analysis.txt` file on the desktop.

---

## 🚀 Environment Setup & Deployment Reference

### Environment Variables Required
* `DATABASE_URL`: Connection string for your Neon PostgreSQL database.
* `GEMINI_API_KEY`: Google Gemini API key.
* `JWT_SECRET_KEY`: Secret string used for token encryption in Flask.

### Local Development Commands
* **Start Backend:** 
  ```powershell
  cd back-end
  python app.py
  ```
* **Start Frontend:** 
  ```powershell
  cd front-end
  npm run dev
  ```

### Production Deployment Notes
* **Backend (PythonAnywhere):** Configured via the WSGI file to expose the Flask app object and ingest secure environment variables.
* **Frontend (Vercel):** Production builds are compiled using `npm run build` and deployed as static assets connected to the live backend API URL.
