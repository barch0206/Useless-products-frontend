import React, { useState } from 'react';
import './StupidSystemDesigns.css';

const designIdeas = [
    {
        id: 'elevator-design',
        title: 'Elevator Design',
        description: 'A vertical transport system that turns hallway waits into a personality test.',
        price: 1299,
    },
    {
        id: 'cache-design',
        title: 'Cache Design',
        description: 'A memory optimization layer that forgets your data in dramatic, highly educational ways.',
        price: 899,
    },
    {
        id: 'atm-design',
        title: 'ATM Design',
        description: 'A cash-dispensing masterpiece with a suspiciously confident relationship to exact change.',
        price: 1449,
    },
    {
        id: 'parking-garage',
        title: 'Parking Garage Design',
        description: 'A car storage concept built to ensure nobody ever finds the exit they started looking for.',
        price: 1099,
    },
    {
        id: 'wifi-router',
        title: 'Wi-Fi Router Architecture',
        description: 'A networking marvel designed to sabotage optimism one dropped packet at a time.',
        price: 799,
    },
];

const formatPrice = (value) => {
    return Number(value).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
    });
};

function StupidSystemDesigns({ theme, onBackClick, onOpenDesign, onAddToCart }) {
    const [quantityById, setQuantityById] = useState({});
    const [cartMessage, setCartMessage] = useState('');
    const [justAddedId, setJustAddedId] = useState(null);

    const handleAddToCart = (design, quantity) => {
        if (!onAddToCart) return;

        const normalizedQuantity = Math.max(1, Number(quantity) || 1);
        const product = {
            id: design.id,
            name: design.title,
            desc: design.description,
            img: '',
            price: Number(design.price) || 0,
        };

        onAddToCart(product, normalizedQuantity);
        setQuantityById((prev) => ({ ...prev, [design.id]: 1 }));
        setJustAddedId(design.id);
        setCartMessage(`Added ${normalizedQuantity} × ${design.title} to the cart.`);
        window.setTimeout(() => {
            setJustAddedId(null);
            setCartMessage('');
        }, 1400);
    };

    return (
        <div className={`app ${theme}`}>
            <main>
                <section className="system-designs-header-section">
                    <div className="system-designs-header">
                        <div>
                            <h1>Stupid System Designs</h1>
                            <p className="system-designs-subtitle">
                                <i>For the software architects who want to see how NOT to design systems. </i><br></br>
                                (I was sweet enough to add some decently good logic before the crappy logic, so...you're welcome!)
                            </p>
                        </div>
                        <button className="back-btn" onClick={onBackClick}>
                            Back to Home
                        </button>
                    </div>
                </section>

                {cartMessage && (
                    <div className="cart-feedback">{cartMessage}</div>
                )}

                <section className="system-designs-content">
                    <div className="system-designs-grid">
                        {designIdeas.map((design) => (
                            <article key={design.id} className="system-design-card">
                                <button
                                    type="button"
                                    className="system-design-link"
                                    onClick={() => onOpenDesign?.(design.id)}
                                >
                                    {design.title}
                                </button>
                                <p className="system-design-description">{design.description}</p>
                                <div className="product-footer">
                                    <span className="product-price">{formatPrice(design.price)}</span>
                                    <div className="product-actions">
                                        <label className="qty-label">
                                            Qty
                                            <input
                                                type="number"
                                                min="1"
                                                value={quantityById[design.id] ?? 1}
                                                onChange={(event) => {
                                                    const nextValue = Math.max(1, Number(event.target.value) || 1);
                                                    setQuantityById((prev) => ({ ...prev, [design.id]: nextValue }));
                                                }}
                                            />
                                        </label>
                                        <button
                                            type="button"
                                            className={`add-cart-btn ${justAddedId === design.id ? 'added' : ''}`}
                                            onClick={() => handleAddToCart(design, quantityById[design.id] ?? 1)}
                                        >
                                            {justAddedId === design.id ? 'Added to cart' : 'Add to Cart'}
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>

                    <div className="system-designs-footer-note">
                        Each concept is a future system-design page waiting for its own extravagant failure mode.
                    </div>

                    <button className="back-btn" onClick={onBackClick}>
                        Back to Home
                    </button>
                </section>
            </main>

            <footer className="footer">
                <p>© 2026 StupidDesigns.com. All rights reserved. Not that anyone actually wants them.</p>
            </footer>
        </div>
    );
}

export default StupidSystemDesigns;
