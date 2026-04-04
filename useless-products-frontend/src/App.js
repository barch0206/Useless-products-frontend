import React, { useState } from 'react';
import './App.css';

const DATA = [
  { id: 1, name: "Waterproof Towel", desc: "Stay wet efficiently. Our hydrophobic fibers ensure the towel never absorbs a drop, leaving you as soaked as the moment you stepped out.", img: "https://images.unsplash.com/photo-1616627188280-d0efecf6a67a?q=80&w=800" },
  { id: 2, name: "Solar Flashlight", desc: "A revolution in eco-lighting. Works perfectly in broad daylight. Automatically deactivates in darkness to save energy.", img: "https://images.unsplash.com/photo-1590244944866-44b58e3c02d6?q=80&w=800" },
  { id: 3, name: "Inflatable Anchor", desc: "Lightweight and easy to carry. Once deployed, it floats gracefully on the surface while your boat drifts away.", img: "https://images.unsplash.com/photo-1516662463776-dfb3047bb0bc?q=80&w=800" },
  { id: 4, name: "Glass Hammer", desc: "The ultimate aesthetic tool. Features a transparent handle and head. Guaranteed to shatter on first impact.", img: "https://images.unsplash.com/photo-1586864387917-f58a4b69d9df?q=80&w=800" },
  { id: 5, name: "Screenless Phone", desc: "Reconnect with reality. A premium titanium block with zero distractions. No battery required.", img: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?q=80&w=800" },
];

function App() {
  const [theme, setTheme] = useState('dark');
  const [products, setProducts] = useState(DATA.slice(1));

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const refreshProducts = () => {
    const shuffled = [...DATA.slice(1)].sort(() => Math.random() - 0.5);
    setProducts(shuffled);
  };

  const exhibit = DATA[0];
  const borderColors = theme === 'dark'
    ? ['#7D64FF', '#3EA6FF', '#9FFF7D', '#FF9A56']
    : ['#6f42c1', '#0d6efd', '#198754', '#fd7e14'];

  return (
    <div className={`app ${theme}`}>
      <header className="header">
        <div className="header-brand">
          <div className="logo">Stupidly Designed <span>Products</span></div>
          <p className="brand-subtitle">Personally curated listings of intentionally useless products.</p>
        </div>
        <div className="header-actions">
          <button className="theme-toggle" onClick={toggleTheme}>
            {theme === 'dark' ? '🌙' : '☀️'}
          </button>
          <div className="search-container">
            <input type="text" className="search-bar" placeholder="Search products..." />
          </div>
        </div>
      </header>

      <main>
        <section className="exhibit-hero">
          <div className="exhibit-card">
            <div className="exhibit-copy">
              <span className="eyebrow">In the spotlight</span>
              <h1>{exhibit.name}</h1>
              <p>{exhibit.desc}</p>
            </div>
            <div className="exhibit-preview">
              <img src={exhibit.img} alt={exhibit.name} />
            </div>
          </div>
        </section>

        <section className="product-section">
          <div className="section-header">
            <h2>More Useless Products</h2>
            <button className="refresh-btn" onClick={refreshProducts}>Refresh</button>
          </div>
          <div className="product-grid">
            {products.map((product, index) => (
              <article
                key={product.id}
                className="product-card"
                style={{ borderColor: borderColors[index % borderColors.length] }}
              >
                <div className="image-container">
                  <img src={product.img} alt={product.name} />
                </div>
                <div className="product-copy">
                  <h2 className="product-name">{product.name}</h2>
                  <p className="product-desc">{product.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>© 2026 STUPID DESIGNS GLOBAL — NO RIGHTS RESERVED.</p>
      </footer>
    </div>
  );
}

export default App;