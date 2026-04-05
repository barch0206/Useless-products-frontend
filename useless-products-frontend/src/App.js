import React, { useEffect, useState } from 'react';
import './App.css';
import Search from './Search';

const DATA = [
  { id: 22, name: "Inflatable Anchor", desc: "Lightweight and easy to carry. Once deployed, it floats gracefully on the surface while your boat drifts away.", img: "https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/Lucid_Origin_A_brightly_colored_comedically_lightweight_anchor_0.jpg" },
  { id: 2, name: "Waterproof Towel", desc: "Stay wet efficiently. Our hydrophobic fibers ensure the towel never absorbs a drop, leaving you as soaked as the moment you stepped out.", img: "https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/lucid-origin_A_waterproof_towel._The_towel_looks_like_it_is_scared_of_water_and_running_away_-0.jpg" },
  { id: 21, name: "Solar Flashlight", desc: "A revolution in eco-lighting. Works perfectly in broad daylight. Automatically deactivates in darkness to save energy.", img: "https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/pexels-leondark-18678168.jpg" },
  { id: 28, name: "Glass Hammer", desc: "The ultimate aesthetic tool. Features a transparent handle and head. Guaranteed to shatter on first impact.", img: "https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/Lucid_Origin_A_brightly_colored_comedically_lightweight_anchor_0.jpg" },
  { id: 23, name: "Screenless Phone", desc: "Reconnect with reality. A premium titanium block with zero distractions. No battery required.", img: "https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/Lucid_Origin_A_retrofuturistic_smartphone_with_a_distinctive_d_0.jpg" },
];

function App() {
  const [theme, setTheme] = useState('dark');
  const [currentPage, setCurrentPage] = useState('main');
  const [searchQuery, setSearchQuery] = useState('');

  const getRandomExhibit = () => DATA[Math.floor(Math.random() * DATA.length)];
  const initialExhibit = getRandomExhibit();
  const [exhibit] = useState(initialExhibit);
  const [products, setProducts] = useState(() => DATA.filter(p => p.id !== initialExhibit.id));
  const [isLoading, setIsLoading] = useState(false);
  const [serverStatus, setServerStatus] = useState('connecting');
  const [statusVisible, setStatusVisible] = useState(true);

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setCurrentPage('search');
  };

  const handleBackToMain = () => {
    setCurrentPage('main');
  };

  const normalizeApiProduct = (product) => ({
    id: product.id,
    name: product.productName ?? product.name,
    desc: product.description ?? product.desc,
    img: product.imagePath?.startsWith('http')
      ? product.imagePath
      : `https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/${product.imagePath}`,
  });

  const isServerReady = serverStatus === 'connected';

  useEffect(() => {
    let successTimer;
    const checkHealth = async () => {
      setServerStatus('connecting');
      setStatusVisible(true);

      try {
        const response = await fetch('https://useless-products-backend.onrender.com/api/v1/health');
        if (response.ok) {
          setServerStatus('connected');
          successTimer = window.setTimeout(() => setStatusVisible(false), 10000);
        } else {
          setServerStatus('failed');
        }
      } catch (error) {
        console.error('Health check failed:', error);
        setServerStatus('failed');
      }
    };

    checkHealth();
    return () => {
      if (successTimer) {
        window.clearTimeout(successTimer);
      }
    };
  }, []);

  const refreshProducts = async () => {
    if (!exhibit || !isServerReady) return;
    if (!exhibit) return;

    setIsLoading(true);
    try {
      const response = await fetch(
        `https://useless-products-backend.onrender.com/api/v1/products/random?total=8&excludeId=${exhibit.id}`
      );

      if (!response.ok) {
        throw new Error(`Failed to fetch products: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const fetchedProducts = Array.isArray(data.products)
        ? data.products.map(normalizeApiProduct)
        : [];

      setProducts(fetchedProducts);
    } catch (error) {
      console.error('Error fetching products:', error);
      const fallback = [...DATA.filter(p => p.id !== exhibit.id)].sort(() => Math.random() - 0.5);
      setProducts(fallback);
    } finally {
      setIsLoading(false);
    }
  };
  const borderColors = theme === 'dark'
    ? ['#7D64FF', '#3EA6FF', '#9FFF7D', '#FF9A56']
    : ['#6f42c1', '#0d6efd', '#198754', '#fd7e14'];

  if (currentPage === 'search') {
    return (
      <Search
        theme={theme}
        toggleTheme={toggleTheme}
        searchQuery={searchQuery}
        onBackClick={handleBackToMain}
      />
    );
  }

  return (
    <div className={`app ${theme}`}>
      <header className="header">
        <div className="header-brand">
          <div className="logo"><span><s> Practically</s></span> <span className="highlight"> Stupidly</span> Designed Products</div>
          <p className="brand-subtitle">Personally curated list of intentionally useless inventions.</p>
        </div>
        <form className="search-container" onSubmit={handleSearch}>
          <input
            type="text"
            className="search-bar"
            placeholder="Search products..."
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            disabled={!isServerReady}
          />
          <button className="search-btn" type="submit" disabled={!isServerReady}>
            Search
          </button>
        </form>
        <button className="theme-toggle" onClick={toggleTheme}>
          {theme === 'dark' ? '🌙' : '☀️'}
        </button>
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
            <h2>Some of our Stupid Ideas </h2>
            <button className="refresh-btn" onClick={refreshProducts} disabled={!isServerReady || isLoading}>
              {isLoading ? 'Refreshing...' : 'Refresh Products'}
            </button>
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
        <p>© 2026 StupidDesigns.com. All rights reserved. Not that anyone actually wants them.</p>
      </footer>
      {statusVisible && (
        <div className={`status-toast ${serverStatus}`}>
          {serverStatus === 'connecting' && 'Connecting to server...'}
          {serverStatus === 'connected' && 'Connected to server'}
          {serverStatus === 'failed' && 'Unable to connect to server'}
        </div>
      )}
    </div>
  );
}

export default App;