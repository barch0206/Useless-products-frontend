import React, { useState, useMemo } from 'react';
import './Search.css';

function Search({ theme, toggleTheme, searchQuery, onBackClick }) {
    // Local state for the input field so the user can type new searches
    const [localQuery, setLocalQuery] = useState(searchQuery);

    const [searchResults] = useState([
        { id: 1, name: "Search Result 1", desc: "Placeholder search result description", img: "https://via.placeholder.com/300" },
        { id: 2, name: "Search Result 2", desc: "Placeholder search result description", img: "https://via.placeholder.com/300" },
        { id: 3, name: "Search Result 3", desc: "Placeholder search result description", img: "https://via.placeholder.com/300" },
        { id: 4, name: "Search Result 4", desc: "Placeholder search result description", img: "https://via.placeholder.com/300" },
    ]);

    // FIX: Moved borderColors inside useMemo to solve the dependency error
    const shuffledBorderColors = useMemo(() => {
        const colors = theme === 'dark'
            ? ['#5c46c3', '#2d64b8', '#4e8e31', '#c76d33']
            : ['#a579ff', '#63b5ff', '#8be783', '#ffb371'];
        
        return colors.slice().sort(() => Math.random() - 0.5);
    }, [theme]);

    const handleSubmit = (e) => {
        e.preventDefault();
        console.log("Searching for:", localQuery);
        // You would typically call a search function from props here
    };

    return (
        <div className={`app ${theme}`}>
            <header className="header">
                <div className="header-brand">
                    <div className="logo">
                        <span><s>Practically</s></span> 
                        <span className="highlight"> Stupidly</span> Designed Products
                    </div>
                    <p className="brand-subtitle">Personally curated list of intentionally useless inventions.</p>
                </div>
                <form className="search-container" onSubmit={handleSubmit}>
                    <input
                        type="text"
                        className="search-bar"
                        placeholder="Search products..."
                        value={localQuery}
                        onChange={(e) => setLocalQuery(e.target.value)}
                    />
                    <button className="search-btn" type="submit">Search</button>
                </form>
                <button className="theme-toggle" onClick={toggleTheme}>
                    {theme === 'dark' ? '🌙' : '☀️'}
                </button>
            </header>

            <main>
                <section className="search-header-section">
                    <div className="search-info">
                        <h2>Search Results for "<span className="search-term">{searchQuery || 'Everything'}</span>"</h2>
                        <p className="result-count">Found {searchResults.length} results</p>
                        <button className="back-btn" onClick={onBackClick}>
                            ← Back to Main
                        </button>
                    </div>
                </section>

                <section className="product-section">
                    <div className="product-grid">
                        {searchResults.map((product, index) => (
                            <article
                                key={product.id}
                                className="product-card"
                                style={{ borderColor: shuffledBorderColors[index % shuffledBorderColors.length] }}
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
        </div>
    );
}

export default Search;