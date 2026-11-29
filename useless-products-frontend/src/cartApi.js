import { API_BASE_URL } from './productApi';

export const toCartItemId = (id) => {
    const normalizedId = String(id ?? '').trim();
    if (!normalizedId) return normalizedId;
    if (/^(product|joke|service)-/.test(normalizedId)) return normalizedId;
    return `product-${normalizedId}`;
};

const request = async (path, accessToken, options = {}) => {
    const response = await fetch(`${API_BASE_URL}${path}`, {
        ...options,
        headers: {
            ...(options.body ? { 'Content-Type': 'application/json' } : {}),
            Authorization: `Bearer ${accessToken}`,
            ...options.headers,
        },
    });

    if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        throw new Error(errorBody?.message || errorBody?.error || `Cart request failed (${response.status}).`);
    }

    return response.status === 204 ? null : response.json();
};

export const getCart = (accessToken) => request('/api/v1/cart', accessToken);

export const setCartItemQuantity = (accessToken, productId, quantity) => request(
    `/api/v1/cart/items/${encodeURIComponent(toCartItemId(productId))}`,
    accessToken,
    { method: 'PUT', body: JSON.stringify({ quantity }) }
);

export const removeCartItem = (accessToken, productId) => request(
    `/api/v1/cart/items/${encodeURIComponent(toCartItemId(productId))}`,
    accessToken,
    { method: 'DELETE' }
);

export const clearCart = (accessToken) => request('/api/v1/cart', accessToken, { method: 'DELETE' });

export const checkoutCart = (accessToken) => request('/api/v1/checkout', accessToken, { method: 'POST' });