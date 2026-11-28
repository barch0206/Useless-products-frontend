import React, { useEffect, useState } from 'react';
import './AllProducts.css';
import ProductMetadata from './ProductMetadata';
import { API_BASE_URL, readProductEnvelope } from './productApi';

const PAGE_SIZE = 20;

function AllProducts({ theme, onBackClick, onAddToCart, isServerReady, cartMessage }) {
    const [products, setProducts] = useState([]);
    const [category, setCategory] = useState('');
    const [availableCategories, setAvailableCategories] = useState([]);
    const [offset, setOffset] = useState(0);
    const [hasMore, setHasMore] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!isServerReady) return undefined;
        const controller = new AbortController();
        const loadProducts = async () => {
            setIsLoading(true);
            setError('');
            try {
                const params = new URLSearchParams({ offset: String(offset), limit: String(PAGE_SIZE) });
                if (category) params.set('category', category);
                const response = await fetch(`${API_BASE_URL}/api/v1/products?${params}`, { signal: controller.signal });
                if (!response.ok) throw new Error(`Catalog request failed (${response.status}).`);
                const data = await response.json();
                const nextProducts = readProductEnvelope(data);
                if (offset === 0 && !category) {
                    setAvailableCategories([...new Set(nextProducts.map((product) => product.category).filter(Boolean))].sort());
                }
                setProducts((current) => offset === 0 ? nextProducts : [...current, ...nextProducts]);
                setHasMore(nextProducts.length === PAGE_SIZE);
            } catch (requestError) {
                if (requestError.name !== 'AbortError') setError(requestError.message || 'Unable to load products.');
            } finally {
                if (!controller.signal.aborted) setIsLoading(false);
            }
        };

        loadProducts();
        return () => controller.abort();
    }, [category, isServerReady, offset]);

    const changeCategory = (event) => {
        setCategory(event.target.value);
        setOffset(0);
        setProducts([]);
    };

    return (
        <div className={`app ${theme}`}>
            <main>
                <section className="products-header-section">
                    <div className="products-header">
                        <div>
                            <h1>All Products</h1>
                            <p className="product-count">
                                {isLoading && products.length === 0 ? 'Loading the catalog…' : `${products.length} products loaded`}
                            </p>
                        </div>

                        <button className="back-btn" onClick={onBackClick}>
                            Back to Home
                        </button>
                    </div>
                </section>

                <section className="product-section">
                    {cartMessage && <div className="cart-toast">{cartMessage}</div>}
                    <div className="catalog-toolbar">
                        <label htmlFor="catalog-category">Category</label>
                        <select id="catalog-category" value={category} onChange={changeCategory}>
                            <option value="">All categories</option>
                            {availableCategories.map((availableCategory) => (
                                <option key={availableCategory} value={availableCategory}>{availableCategory}</option>
                            ))}
                        </select>
                    </div>
                    {error && <p className="catalog-error" role="alert">{error}</p>}
                    {!isServerReady && <p className="catalog-empty">Waiting for the product service to connect.</p>}
                    {isServerReady && !isLoading && products.length === 0 && !error && (
                        <p className="catalog-empty">No products found in this category.</p>
                    )}
                    <div className="product-grid">
                        {products.map((product) => (
                            <article className="product-card" key={product.id}>
                                <div className="image-container">
                                    <div className="no-image-fallback"><span>Product image not provided</span></div>
                                </div>
                                <div className="product-copy">
                                    <h2 className="product-name">{product.name}</h2>
                                    <p className="product-desc">{product.desc}</p>
                                    <ProductMetadata product={product} />
                                </div>
                                <div className="product-footer">
                                    <button className="add-cart-btn" type="button" onClick={() => onAddToCart(product, 1)}>
                                        Add to Cart
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                    {hasMore && (
                        <div className="view-more-container">
                            <button className="refresh-btn view-more-btn" type="button" disabled={isLoading} onClick={() => setOffset((value) => value + PAGE_SIZE)}>
                                {isLoading ? 'Loading…' : 'Load more products'}
                            </button>
                        </div>
                    )}
                </section>
            </main>

            <footer className="footer">
                <p>
                    © 2026 StupidDesigns.com. All rights reserved.
                    Not that anyone actually wants them.
                </p>
            </footer>
        </div>
    );
}

export default AllProducts;