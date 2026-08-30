// src/App.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function App() {
  // --- 1. STATE MANAGEMENT ---
  // Store the JWT token to keep the user logged in
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  
  // Login/Register form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  
  // Dashboard states
  const [activeCategory, setActiveCategory] = useState('nifty_50'); // Default tab
  const [picks, setPicks] = useState([]); // Stores the stock recommendations
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // The URL where your Flask backend is running
  const API_BASE = "https://rana4002.pythonanywhere.com/api";

  // --- 2. AUTHENTICATION FUNCTIONS ---
  // Handles both logging in and creating a new account
  const handleAuth = async (e) => {
    e.preventDefault();
    const endpoint = isRegistering ? '/register' : '/login';
    
    try {
      const res = await axios.post(`${API_BASE}${endpoint}`, { email, password });
      if (isRegistering) {
        alert("Account created! Please log in.");
        setIsRegistering(false);
      } else {
        // Save token to browser storage and update state
        localStorage.setItem('token', res.data.access_token);
        setToken(res.data.access_token);
      }
    } catch (err) {
      alert("Authentication failed. Check your details.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
    setPicks([]);
  };

  // --- 3. PIPELINE & DATA FUNCTIONS ---
  // Triggers the LangGraph Python script via Flask
  const runAnalysis = async () => {
    setLoading(true);
    setMessage(`Running AI analysis for ${activeCategory}... This takes about 1-2 minutes.`);
    try {
      await axios.post(
        `${API_BASE}/run-pipeline`, 
        { category: activeCategory }, // Send the active tab to backend
        { headers: { Authorization: `Bearer ${token}` } } // Attach security token
      );
      
      // The backend runs in the background, so we poll for results after 45 seconds
      setTimeout(fetchResults, 45000); 
    } catch (err) {
      setMessage("Failed to run pipeline.");
      setLoading(false);
    }
  };

  // Fetches the saved stock picks from the PostgreSQL database
  const fetchResults = async () => {
    try {
      const res = await axios.get(`${API_BASE}/recommendations/${activeCategory}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPicks(res.data);
      setMessage(res.data.length > 0 ? "Latest analysis loaded." : "No strong setups found recently.");
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // --- 4. LIFECYCLE EFFECTS ---
  // Automatically fetch data whenever the user changes tabs or logs in
  useEffect(() => {
    if (token) {
      fetchResults();
    }
  }, [token, activeCategory]);

  // --- 5. UI RENDERING: LOGIN SCREEN ---
  // If no token exists, show the login/register screen
  if (!token) {
    return (
      <div style={{ maxWidth: 400, margin: '100px auto', fontFamily: 'sans-serif', padding: 20, border: '1px solid #ccc', borderRadius: 8 }}>
        <h2>{isRegistering ? "Create Account" : "Sign In"}</h2>
        <form onSubmit={handleAuth}>
          <input 
            type="email" placeholder="Email" required
            value={email} onChange={e => setEmail(e.target.value)} 
            style={{ width: '100%', marginBottom: 10, padding: 10, boxSizing: 'border-box' }} 
          />
          <input 
            type="password" placeholder="Password" required
            value={password} onChange={e => setPassword(e.target.value)} 
            style={{ width: '100%', marginBottom: 10, padding: 10, boxSizing: 'border-box' }} 
          />
          <button type="submit" style={{ width: '100%', padding: 10, backgroundColor: '#0284c7', color: 'white', border: 'none', cursor: 'pointer' }}>
            {isRegistering ? "Register" : "Login"}
          </button>
        </form>
        <p style={{ textAlign: 'center', cursor: 'pointer', color: '#0284c7', marginTop: 15 }} onClick={() => setIsRegistering(!isRegistering)}>
          {isRegistering ? "Already have an account? Log in" : "Need an account? Register"}
        </p>
      </div>
    );
  }

  // --- 6. UI RENDERING: DASHBOARD ---
  // If token exists, show the main stock screener interface
  return (
    <div style={{ maxWidth: 1000, margin: '30px auto', fontFamily: 'sans-serif', padding: 20 }}>
      
      {/* Header section */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #eee', paddingBottom: 15 }}>
        <h2>Automated Indian Stock Screener</h2>
        <button onClick={handleLogout} style={{ padding: '8px 16px', cursor: 'pointer' }}>Logout</button>
      </header>

      {/* Category Tabs */}
      <div style={{ display: 'flex', gap: 10, margin: '20px 0' }}>
        {['nifty_50', 'largecap', 'midcap', 'smallcap'].map((cat) => (
          <button 
            key={cat}
            onClick={() => setActiveCategory(cat)}
            style={{ 
              padding: '10px 20px', 
              cursor: 'pointer',
              backgroundColor: activeCategory === cat ? '#0284c7' : '#f1f5f9',
              color: activeCategory === cat ? 'white' : 'black',
              border: 'none',
              borderRadius: 5,
              fontWeight: 'bold',
              textTransform: 'uppercase'
            }}
          >
            {cat.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Action Area */}
      <div style={{ padding: 20, background: '#f8fafc', borderRadius: 8, border: '1px solid #e2e8f0' }}>
        <button 
          onClick={runAnalysis} 
          disabled={loading}
          style={{ 
            padding: '12px 24px', fontSize: 16, border: 'none', borderRadius: 6, 
            backgroundColor: loading ? '#94a3b8' : '#16a34a', color: 'white', 
            cursor: loading ? 'not-allowed' : 'pointer' 
          }}
        >
          {loading ? "Pipeline Running..." : `⚡ Scan ${activeCategory.replace('_', ' ').toUpperCase()} Now`}
        </button>
        {message && <p style={{ marginTop: 10, color: '#475569', fontWeight: 'bold' }}>{message}</p>}
      </div>

      {/* Results Table */}
      <h3 style={{ marginTop: 30 }}>Latest AI Recommendations</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 10 }}>
        <thead>
          <tr style={{ background: '#f1f5f9', textAlign: 'left' }}>
            <th style={{ padding: 12, borderBottom: '2px solid #cbd5e1' }}>Ticker</th>
            <th style={{ padding: 12, borderBottom: '2px solid #cbd5e1' }}>Entry (₹)</th>
            <th style={{ padding: 12, borderBottom: '2px solid #cbd5e1' }}>Target (₹)</th>
            <th style={{ padding: 12, borderBottom: '2px solid #cbd5e1' }}>Stop Loss (₹)</th>
            <th style={{ padding: 12, borderBottom: '2px solid #cbd5e1' }}>Score</th>
            <th style={{ padding: 12, borderBottom: '2px solid #cbd5e1' }}>AI Thesis</th>
          </tr>
        </thead>
        <tbody>
          {picks.length === 0 ? (
            <tr><td colSpan="6" style={{ padding: 20, textAlign: 'center' }}>No recommendations found. Run the scan!</td></tr>
          ) : (
            picks.map((p, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #e2e8f0' }}>
                <td style={{ padding: 12, fontWeight: 'bold' }}>{p.ticker}</td>
                <td style={{ padding: 12 }}>₹{p.entry_price}</td>
                <td style={{ padding: 12, color: '#16a34a', fontWeight: 'bold' }}>₹{p.target_price}</td>
                <td style={{ padding: 12, color: '#dc2626', fontWeight: 'bold' }}>₹{p.stop_loss}</td>
                <td style={{ padding: 12 }}>
                  <span style={{ padding: '4px 8px', borderRadius: 4, background: p.score >= 80 ? '#dcfce7' : '#fef9c3', fontWeight: 'bold' }}>
                    {p.score}/100
                  </span>
                </td>
                <td style={{ padding: 12, fontSize: 14, lineHeight: '1.4' }}>{p.thesis}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}