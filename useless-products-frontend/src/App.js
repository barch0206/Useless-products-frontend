import React, { useEffect, useState, useMemo, useRef } from 'react';
import './App.css';
import Search from './Search';
import ReactGA from "react-ga4";

ReactGA.initialize("G-C67B34V4C0");

const DATA = [
  { id: 22, name: "Inflatable Anchor", desc: "Lightweight and easy to carry. Once deployed, it floats gracefully on the surface while your boat drifts away.", img: "https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/Lucid_Origin_A_brightly_colored_comedically_lightweight_anchor_0.jpg" },
  { id: 2, name: "Waterproof Towel", desc: "Stay wet efficiently. Our hydrophobic fibers ensure the towel never absorbs a drop, leaving you as soaked as the moment you stepped out.", img: "https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/lucid-origin_A_waterproof_towel._The_towel_looks_like_it_is_scared_of_water_and_running_away_-0.jpg" },
  { id: 21, name: "Solar Flashlight", desc: "A revolution in eco-lighting. Works perfectly in broad daylight. Automatically deactivates in darkness to save energy.", img: "https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/pexels-leondark-18678168.jpg" },
  { id: 28, name: "Glass Hammer", desc: "The ultimate aesthetic tool. Features a transparent glass handle and head. Guaranteed to shatter on first impact.", img: "https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/IMG_20260405_200259.png" },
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
  const statusRef = useRef(serverStatus);
  const [statusVisible, setStatusVisible] = useState(true);
  const isServerReady = serverStatus === 'connected';
  const productsSectionRef = useRef(null);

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

  

  const normalizeApiProduct = (product) => {
    // 1. Safety check: If 'product' itself is null/undefined, return a safe object
    if (!product) return { id: Math.random(), name: "Unknown Glitch", desc: "This product is so useless it doesn't even exist.", img: "" };

    return {
      id: product.id || Math.random(), // Fallback ID to prevent React key errors
      name: product.productName ?? product.name ?? "Unnamed Inutility",
      desc: product.description ?? product.desc ?? "No description provided, likely because there's nothing to say about this.",
      img: product.imagePath
        ? (product.imagePath.startsWith('http')
          ? product.imagePath
          : `https://tajpggkeslwptgqgswyi.supabase.co/storage/v1/object/public/product-images/${product.imagePath}`)
        : null,
    };
  };

  useEffect(() => {
    statusRef.current = serverStatus;
  }, [serverStatus]);

useEffect(() => {
    // Send a pageview whenever currentPage changes
    ReactGA.send({ 
      hitType: "pageview", 
      page: currentPage === 'main' ? '/home' : '/search',
      title: currentPage === 'main' ? 'Home Page' : 'Search Page'
    });
  }, [currentPage]);

  useEffect(() => {
    let successTimer;
    let retryTimer;
    let controller = new AbortController(); // To cancel pending fetches

    const checkHealth = async () => {
      // 1. FORGET THE PAST: Clear all timers and abort any pending fetch
      window.clearTimeout(retryTimer);
      window.clearTimeout(successTimer);
      controller.abort();
      controller = new AbortController(); // Create a fresh one for this attempt

      // 2. Set UI to connecting ONLY if we aren't already connected
      if (statusRef.current !== 'connected') {
        setServerStatus('connecting');
        setStatusVisible(true);
      }

      try {
        const response = await fetch('https://useless-products-backend.onrender.com/api/v1/health', {
          signal: controller.signal // Link the fetch to our "cancel" button
        });

        if (response.ok) {
          setServerStatus('connected');
          successTimer = window.setTimeout(() => setStatusVisible(false), 10000);
        } else {
          throw new Error("Server Response Error");
        }
      } catch (error) {
        // 3. Only handle actual errors, ignore the ones we triggered via .abort()
        if (error.name === 'AbortError') return;

        console.log("Attempt failed, trying again in 20s...");
        setServerStatus('failed');
        setStatusVisible(true);

        // 4. Schedule the next fresh start
        retryTimer = window.setTimeout(checkHealth, 20000);
      }
    };

    checkHealth();

    return () => {
      window.clearTimeout(successTimer);
      window.clearTimeout(retryTimer);
      controller.abort();
    };
  }, []);

  const refreshProducts = async () => {
    if (!exhibit || !isServerReady || isLoading) return;
    const controller = new AbortController();
    setIsLoading(true);
    try {
      const response = await fetch(
        `https://useless-products-backend.onrender.com/api/v1/products/random?total=8&excludeId=${exhibit.id}`
        , { signal: controller.signal }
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
      if (error.name === 'AbortError') return;
      console.error('Error fetching products:', error);
      const fallback = [...DATA.filter(p => p.id !== exhibit.id)].sort(() => Math.random() - 0.5);
      setProducts(fallback);
    } finally {
      setIsLoading(false);
      if (productsSectionRef.current) {
        const topPosition = productsSectionRef.current.getBoundingClientRect().top + window.scrollY - 100;
        window.scrollTo({
          top: topPosition,
          behavior: 'smooth'
        });
      }
    }
  };
  const shuffledBorderColors = useMemo(() => {
    const baseColors = theme === 'dark'
      ? ['#5c46c3', '#2d64b8', '#4e8e31', '#4a7a8c', '#7d5ba6', '#3e5d8a']
      : ['#a579ff', '#63b5ff', '#8be783', '#8ecae6', '#b8bedd', '#98c1d9'];

    const shuffled = [...baseColors];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, [theme]);
  if (currentPage === 'search') {
    return (
      <Search
        theme={theme}
        toggleTheme={toggleTheme}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        onBackClick={handleBackToMain}
      />
    );
  }

  return (
    <div className={`app ${theme}`}>
      <header className="header">
        <div className="header-brand">
          <div className="logo"><span><s> Practically</s></span> <span className="highlight"> Stupidly</span> Designed Products</div>
          <p className="brand-subtitle">A Personally curated list of intentionally useless inventions.</p>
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
            {serverStatus === 'connecting' ? "Loading.." : "Search"}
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
              <img src={exhibit.img} alt={exhibit.name} loading="lazy" />
            </div>
          </div>
        </section>

        <section className="product-section" ref={productsSectionRef}>
          <div className="section-header">
            <h2>Some of our Stupid Ideas </h2>
            <button
              className="refresh-btn"
              onClick={refreshProducts}
              disabled={!isServerReady || isLoading}
            >
              {serverStatus === 'connecting'
                ? 'Loading...'
                : (isLoading ? 'Refreshing...' : 'View More Products')}
            </button>
          </div>
          <div className="product-grid">
            {products.map((product, index) => (
              <article
                key={product.id}
                className="product-card"
                style={{ borderColor: shuffledBorderColors[index % shuffledBorderColors.length] }}
              >
                <div className="image-container">
                  {product.img ? (
                    /* If image exists, show it */
                    <img src={product.img} alt={product.name} loading="lazy" />
                  ) : (
                    /* If image is missing, show this text box instead */
                    <div className="no-image-fallback">
                      <span>No image to load</span>
                    </div>
                  )}
                </div>
                <div className="product-copy">
                  <h2 className="product-name">{product.name}</h2>
                  <p className="product-desc">{product.desc}</p>
                </div>
              </article>
            ))}
          </div>

          <div className="view-more-container">
            <button
              className="refresh-btn view-more-btn"
              onClick={refreshProducts}
              disabled={!isServerReady || isLoading}
            >
              {isLoading ? 'Procuring more junk...' : 'View More Products'}
            </button>
          </div>
        </section>
      </main>

      <footer className="footer">
        <p>© 2026 StupidDesigns.com. All rights reserved. Not that anyone actually wants them.</p>
      </footer>
      {statusVisible && (
        <div className={`status-toast ${serverStatus}`}>
          {serverStatus === 'connecting' && 'Connecting to servers...'}
          {serverStatus === 'connected' && 'Connected to server'}
          {serverStatus === 'failed' && 'Unable to connect to server.'}
        </div>
      )}
    </div>
  );
}

export default App;