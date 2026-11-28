export const API_BASE_URL = 'https://useless-products-backend.onrender.com';

export const normalizeApiProduct = (product) => {
    if (!product) return null;

    return {
        id: product.id ?? product.slug,
        slug: product.slug,
        name: product.name ?? 'Unnamed Inutility',
        tagline: product.shortTagline ?? '',
        desc: product.description ?? 'No description provided, likely because there is nothing to say about this.',
        category: product.category ?? '',
        codeSnippet: product.codeSnippet ?? '',
        severity: product.severityDefault ?? '',
        stockQuantity: product.stockQuantity,
        isFeatured: Boolean(product.isFeatured),
        img: null,
    };
};

export const readProductEnvelope = (data) => (
    Array.isArray(data?.products) ? data.products.map(normalizeApiProduct).filter(Boolean) : []
);