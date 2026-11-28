import React from 'react';

function ProductMetadata({ product }) {
    const hasMetadata = product.tagline || product.category || product.severity || Number.isFinite(product.stockQuantity);

    if (!hasMetadata && !product.codeSnippet) return null;

    return (
        <div className="product-metadata">
            {product.tagline && <p className="product-tagline">{product.tagline}</p>}
            <div className="product-tags">
                {product.category && <span>{product.category}</span>}
                {product.severity && <span>{product.severity} severity</span>}
                {Number.isFinite(product.stockQuantity) && <span>{product.stockQuantity} in stock</span>}
                {product.isFeatured && <span>Featured</span>}
            </div>
            {product.codeSnippet && (
                <details className="product-code-details">
                    <summary>Bad code design</summary>
                    <pre><code>{product.codeSnippet}</code></pre>
                </details>
            )}
        </div>
    );
}

export default ProductMetadata;