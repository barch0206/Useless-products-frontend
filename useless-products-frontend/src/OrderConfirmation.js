import React, { useState } from 'react';
import './OrderConfirmation.css';
import { getCartItemDisplay } from './cartItemData';
import { toCartItemId } from './cartApi';

const formatPrice = (value) => {
    return Number(value).toLocaleString('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
    });
};

function OrderConfirmation({ theme, onBackClick, orderDetails }) {
    const [showRefund, setShowRefund] = useState(false);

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

    const { orderNumber, paymentMethod, placedAt, items, totalPrice, deliveryDetails, checkoutResult } = orderDetails;
    const formattedDate = new Date(placedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
    const displayItems = checkoutResult
        ? checkoutResult.items.map((outcome) => {
            const outcomeId = toCartItemId(outcome.productId);
            const orderItem = items.find((item) => toCartItemId(item.id) === outcomeId);
            const display = getCartItemDisplay(outcomeId, outcome.name || orderItem?.name, orderItem?.desc);
            return {
                id: outcomeId,
                name: display.name,
                desc: display.desc,
                requestedQuantity: Number(outcome.requestedQuantity || 0),
                fulfilledQuantity: Number(outcome.fulfilledQuantity || 0),
                unfulfilledQuantity: Number(outcome.unfulfilledQuantity || 0),
                unitPrice: Number(outcome.unitPriceCents || 0) / 100,
            };
        })
        : items.map((item) => {
            const display = getCartItemDisplay(item.id, item.name, item.desc);
            return {
                ...item,
                name: display.name,
                desc: display.desc,
                requestedQuantity: Number(item.quantity || 0),
                fulfilledQuantity: Number(item.quantity || 0),
                unfulfilledQuantity: 0,
                unitPrice: Number(item.price || 0),
            };
        });
    const subtotal = displayItems.reduce(
        (sum, item) => sum + item.unitPrice * item.fulfilledQuantity,
        0
    );
    const refundAmount = Number(checkoutResult?.totalRefundAmountCents || 0) / 100;

    return (
        <div className={`app ${theme}`}>
            <main>
                <section className="confirmation-header-section">
                    <div className="confirmation-header">
                        <div className="confirmation-heading">
                            <span className="order-status-mark" aria-hidden="true">✓</span>
                            <div>
                                <p className="order-status-label">Order confirmed</p>
                                <h1>Thanks for your order</h1>
                                <p className="confirmation-subtitle">Order #{orderNumber} · {formattedDate}</p>
                            </div>
                        </div>
                        <button className="back-btn" onClick={() => window.print()}>
                            Print receipt
                        </button>
                    </div>
                </section>

                <section className="confirmation-content">
                    <div className="order-meta" aria-label="Order details">
                        <div><span>Order number</span><strong>#{orderNumber}</strong></div>
                        <div><span>Order date</span><strong>{formattedDate}</strong></div>
                        <div><span>Payment method</span><strong>{paymentMethod}</strong></div>
                        {deliveryDetails && (
                            <div>
                                <span>Drop-off location</span>
                                <strong>Row {deliveryDetails.location.row + 1}, column {deliveryDetails.location.column + 1}</strong>
                            </div>
                        )}
                    </div>

                    <div className="order-layout">
                        <section className="items-summary order-items-section">
                            <div className="order-section-heading">
                                <h2>Items in this order</h2>
                                <span>{displayItems.length} line{displayItems.length !== 1 ? 's' : ''}</span>
                            </div>
                            <div className="items-table">
                                <div className="items-row items-header">
                                    <span>Product</span>
                                    <span>Fulfilled</span>
                                    <span>Unit</span>
                                    <span>Total</span>
                                </div>
                                {displayItems.map((item) => (
                                    <div key={item.id} className="items-row">
                                        <div className="invoice-item">
                                            <div>
                                                <strong>{item.name}</strong>
                                                {item.desc && <p>{item.desc}</p>}
                                                {item.unfulfilledQuantity > 0 && (
                                                    <span className="fulfillment-note">
                                                        {item.unfulfilledQuantity} not fulfilled
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                        <span>{item.fulfilledQuantity} / {item.requestedQuantity}</span>
                                        <span>{formatPrice(item.unitPrice)}</span>
                                        <span>{formatPrice(item.unitPrice * item.fulfilledQuantity)}</span>
                                    </div>
                                ))}
                            </div>
                        </section>

                        <aside className="order-sidebar">
                            <h2>Order summary</h2>
                            <div className="summary-line"><span>Items subtotal</span><span>{formatPrice(subtotal)}</span></div>
                            {deliveryDetails && (
                                <div className="summary-line"><span>Delivery</span><span>{formatPrice(deliveryDetails.fee)}</span></div>
                            )}
                            <div className="summary-line order-grand-total"><strong>Order total</strong><strong>{formatPrice(totalPrice)}</strong></div>
                            <p className="parody-reminder">Parody order only. No payment or delivery is processed.</p>
                            {refundAmount > 0 && (
                                <section className="refund-panel">
                                    <div>
                                        <span>Unfulfilled amount</span>
                                        <strong>{formatPrice(refundAmount)}</strong>
                                    </div>
                                    <button
                                        type="button"
                                        className="refund-button"
                                        aria-expanded={showRefund}
                                        onClick={() => setShowRefund((visible) => !visible)}
                                    >
                                        {showRefund ? 'Hide refund' : 'Get refund'}
                                    </button>
                                    {showRefund && (
                                        <img className="refund-image" src="/refund.jpg" alt="Refund confirmation" />
                                    )}
                                    <p>This amount is informational. No payment or refund was processed.</p>
                                </section>
                            )}
                        </aside>
                    </div>
                    <div className="action-buttons">
                        <button className="refresh-btn continue-shopping-btn" onClick={onBackClick}>
                            Continue shopping
                        </button>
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