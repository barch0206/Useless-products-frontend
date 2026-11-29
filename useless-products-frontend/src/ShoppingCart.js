import React, { useState, useEffect } from 'react';
import './ShoppingCart.css';
import { getCartItemDisplay } from './cartItemData';

const CART_STORAGE_KEY = 'uselessProductsCart';

const formatPrice = (value) => {
    return Number(value).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    });
};

const loadCartObject = () => {
    if (typeof window === 'undefined') return {};
    try {
        return JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) || '{}');
    } catch {
        return {};
    }
};

const saveCartObject = (cart) => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
};

function ShoppingCart({ theme, onBackClick, onCartUpdated, onPlaceOrderClick, deliveryDetails, cartItems: suppliedCartItems, isLoading, error, onSetQuantity, onRemoveItem, onClearCart }) {
    const [fallbackCartItems, setFallbackCartItems] = useState([]);
    const cartItems = suppliedCartItems ?? fallbackCartItems;

    useEffect(() => {
        if (suppliedCartItems === undefined) {
            setFallbackCartItems(Object.values(loadCartObject()));
        }
    }, [suppliedCartItems]);

    const updateFallbackCart = (nextItems) => {
        const cart = Object.fromEntries(nextItems.map((item) => [String(item.id), item]));
        saveCartObject(cart);
        setFallbackCartItems(nextItems);
        if (typeof onCartUpdated === 'function') onCartUpdated();
    };

    const handleRemove = (id) => {
        if (onRemoveItem) {
            onRemoveItem(id);
            return;
        }
        const cart = loadCartObject();
        delete cart[id];
        saveCartObject(cart);
        setFallbackCartItems(Object.values(cart));
        if (typeof onCartUpdated === 'function') {
            onCartUpdated();
        }
    };

    const handleClearAll = () => {
        if (onClearCart) {
            onClearCart();
            return;
        }
        saveCartObject({});
        setFallbackCartItems([]);
        if (typeof onCartUpdated === 'function') {
            onCartUpdated();
        }
    };

    const handleQuantityChange = (id, value) => {
        const quantity = Math.max(1, Math.floor(Number(value) || 1));
        if (onSetQuantity) {
            onSetQuantity(id, quantity);
            return;
        }
        updateFallbackCart(cartItems.map((item) => String(item.id) === String(id) ? { ...item, quantity } : item));
    };

    const subtotal = cartItems.reduce((sum, item) => {
        return sum + Number(item.price || 0) * Number(item.quantity || 0);
    }, 0);
    const deliveryFee = deliveryDetails?.fee || 0;
    const totalPrice = subtotal + deliveryFee;

    return (
        <div className={`app ${theme}`}>
            <main>
                <section className="cart-header-section">
                    <div className="cart-header">
                        <div>
                            <h1>Shopping Cart</h1>
                            <p className="cart-count">
                                {cartItems.length === 0
                                    ? 'Your cart is pleasantly empty'
                                    : `${cartItems.length} item${cartItems.length !== 1 ? 's' : ''} in cart`}
                            </p>
                        </div>
                        <button className="back-btn" onClick={onBackClick}>
                            Continue Shopping
                        </button>
                    </div>
                </section>

                <section className="cart-content">
                    {error && <p className="cart-error" role="alert">{error}</p>}
                    {isLoading && <p role="status">Loading your account cart…</p>}
                    {!isLoading && cartItems.length === 0 ? (
                        <div className="empty-cart">
                            <div className="empty-cart-icon">🛒</div>
                            <h2>Your Cart is Empty</h2>
                            <p>Add products, jokes, or services to continue.</p>
                            <button className="refresh-btn" onClick={onBackClick}>
                                Start Shopping
                            </button>
                        </div>
                    ) : !isLoading && (
                        <div className="cart-items">
                            {cartItems.map((item) => {
                                const display = getCartItemDisplay(item.id, item.name, item.desc);
                                return (
                                <div key={item.id} className="cart-item">
                                    <div className="item-details">
                                        <h3>{display.name}</h3>
                                        {display.desc && <p>{display.desc}</p>}
                                        <p className="item-price">Unit: {formatPrice(item.price)}</p>
                                        <label className="item-quantity">
                                            <span>Quantity: {item.quantity}</span>
                                            <input
                                                aria-label={`Quantity for ${item.name}`}
                                                type="number"
                                                min="1"
                                                value={item.quantity}
                                                onChange={(event) => handleQuantityChange(item.id, event.target.value)}
                                            />
                                        </label>
                                        <p className="item-line-total">
                                            Total: {formatPrice(Number(item.price || 0) * Number(item.quantity || 0))}
                                        </p>
                                    </div>
                                    <button className="remove-btn" onClick={() => handleRemove(item.id)}>
                                        Remove
                                    </button>
                                </div>
                                );
                            })}
                            <div className="cart-summary">
                                <div className="cart-summary-actions">
                                    <button className="remove-all-btn" onClick={handleClearAll}>
                                        Remove All
                                    </button>
                                </div>
                                <h3>Order Summary</h3>
                                <p>
                                    <span>Subtotal</span>
                                    <span>{formatPrice(subtotal)}</span>
                                </p>
                                <p>
                                    <span>Shipping</span>
                                    <span>{formatPrice(0)}</span>
                                </p>
                                {deliveryDetails && (
                                    <p>
                                        <span>Freight cost</span>
                                        <span>{formatPrice(deliveryFee)}</span>
                                    </p>
                                )}
                                <p className="total">
                                    <span>Total</span>
                                    <span>{formatPrice(totalPrice)}</span>
                                </p>
                                <button className="refresh-btn" onClick={onPlaceOrderClick} disabled={isLoading}>
                                    Proceed to Checkout
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            </main>

            <footer className="footer">
                <p>© 2026 StupidDesigns.com. All rights reserved. Not that anyone actually wants them.</p>
            </footer>
        </div>
    );
}

export default ShoppingCart;
