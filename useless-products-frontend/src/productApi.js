export const API_BASE_URL = 'https://useless-products-backend.onrender.com';

export const normalizeApiProduct = (product) => {
    if (!product) return null;

    return {
        id: String(product.id ?? product.slug),
        slug: product.slug,
        name: product.name ?? 'Unnamed Inutility',
        tagline: product.short_tagline ?? product.shortTagline ?? '',
        desc: product.description ?? 'No description provided, likely because there is nothing to say about this.',
        category: product.category ?? '',
        basePriceCents: product.base_price_cents ?? product.basePriceCents,
        codeSnippet: product.code_snippet ?? product.codeSnippet ?? '',
        severity: product.severity_default ?? product.severityDefault ?? '',
        stockQuantity: product.stock_quantity ?? product.stockQuantity,
        isActive: product.is_active ?? product.isActive ?? true,
        isFeatured: Boolean(product.is_featured ?? product.isFeatured),
    };
};

export const readProductEnvelope = (data) => (
    Array.isArray(data?.products) ? data.products.map(normalizeApiProduct).filter(Boolean) : []
);