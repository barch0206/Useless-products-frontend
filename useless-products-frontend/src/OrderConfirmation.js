import React from 'react';
import './OrderConfirmation.css';

const formatPrice = (value) => {
    return Number(value).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
    });
};

function OrderConfirmation({ theme, onBackClick, orderDetails }) {
    if (!orderDetails) {
        return (
            <div className={`app ${theme}`}>
                <main>
                    <section className="confirmation-header-section">
                        <div className="confirmation-header">
                            <div>
                                <h1>Order Placed Successfully! (Probably)</h1>
                                <p className="confirmation-subtitle">No valid details were saved for this order.</p>
                            </div>
                            <button className="back-btn" onClick={onBackClick}>
                                Back to Shopping
                            </button>
                        </div>
                    </section>
                </main>
            </div>
        );
    }

    const { orderNumber, paymentMethod, catPaymentImage, placedAt, items, totalPrice, deliveryDetails } = orderDetails;
    const formattedDate = new Date(placedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

    const subtotal = items.reduce(
        (sum, item) => sum + Number(item.price) * Number(item.quantity),
        0
    );

    return (
        <div className={`app ${theme}`}>
            <main>
                <section className="confirmation-header-section">
                    <div className="confirmation-header">
                        <div>
                            <h1>Order Placed Successfully! (Probably)</h1>
                        </div>
                        <button className="back-btn" onClick={onBackClick}>
                            Back to Shopping
                        </button>
                    </div>
                </section>

                <section className="confirmation-content">
                    <div className="confirmation-card">
                        <div className="success-icon">✓</div>
                        <h2>Thank you for your order!</h2>

                        <div className="order-details">
                            <p className="order-number">
                                Your order number is <span className="order-id">#{orderNumber}</span>
                            </p>
                            <p className="order-date">
                                Order placed: <strong>{formattedDate}</strong>
                            </p>
                            <p className="chosen-partner">
                                Payment method: <strong>{paymentMethod}</strong>
                            </p>
                            {deliveryDetails && (
                                <p className="chosen-partner">
                                    Drop-off: <strong>Row {deliveryDetails.location.row + 1}, column {deliveryDetails.location.column + 1}</strong>
                                </p>
                            )}
                            {catPaymentImage && (
                                <div className="cat-payment-receipt">
                                    <p>Cat submitted as payment</p>
                                    <img src={catPaymentImage} alt="Cat drawing submitted as payment" />
                                </div>
                            )}
                        </div>

                        <div className="items-summary">
                            <h3>Order items</h3>
                            <div className="items-table">
                                <div className="items-row items-header">
                                    <span>Item</span>
                                    <span>Qty</span>
                                    <span>Unit</span>
                                    <span>Total</span>
                                </div>
                                {items.map((item) => (
                                    <div key={item.id} className="items-row">
                                        <div className="invoice-item">
                                            {item.img && <img src={item.img} alt={item.name} />}
                                            <div>
                                                <strong>{item.name}</strong>
                                                {item.desc && <p>{item.desc}</p>}
                                            </div>
                                        </div>
                                        <span>{item.quantity}</span>
                                        <span>{formatPrice(Number(item.price))}</span>
                                        <span>{formatPrice(Number(item.price) * Number(item.quantity))}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="order-total">
                                <span>Subtotal</span>
                                <strong>{formatPrice(subtotal)}</strong>
                            </div>
                            {deliveryDetails && (
                                <div className="order-total">
                                    <span>Freight cost</span>
                                    <strong>{formatPrice(deliveryDetails.fee)}</strong>
                                </div>
                            )}
                            <div className="order-total">
                                <span>Total</span>
                                <strong>{formatPrice(totalPrice)}</strong>
                            </div>
                        </div>

                        <div className="order-message">
                            <p>
                                Your order has been paid for with <strong>{paymentMethod}</strong>. Because our products are completely useless, they exist in a state of quantum superposition. They have both arrived at your house and never existed in the first place. 
                            </p>
                            <p className="parody-reminder" style={{ marginTop: 12, fontWeight: 700, color: '#ffcc00' }}>
                                Note: This is a parody website — no real payment or delivery will occur.
                            </p>
                        </div>

                        <div className="action-buttons">
                            <button className="refresh-btn" onClick={() => window.print()}>
                                Print / Save Invoice as PDF
                            </button>
                            <button className="refresh-btn continue-shopping-btn" onClick={onBackClick}>
                                Continue Shopping
                            </button>
                        </div>
                    </div>
                </section>
            </main>

            <footer className="footer">
                <p>© 2026 StupidDesigns.com. All rights reserved. Not that anyone actually wants them.</p>
            </footer>
        </div>
    );
}

export default OrderConfirmation;