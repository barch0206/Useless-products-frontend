import React, { useState } from 'react';

function ProductMetadata({ product, headingLevel = 'h2' }) {
    const [copyState, setCopyState] = useState('Copy code');
    const Heading = headingLevel;
    const hasMetadata = product.name || product.tagline || product.codeSnippet || product.desc ||
        product.category || product.severity || Number.isFinite(product.stockQuantity) ||
        Number.isFinite(product.basePriceCents);

    if (!hasMetadata) return null;

    const copyCode = async () => {
        try {
            await navigator.clipboard.writeText(product.codeSnippet);
            setCopyState('Copied');
        } catch {
            setCopyState('Copy unavailable');
        }
    };

    return (
        <div className="product-metadata">
            {product.name && <Heading className="product-name">{product.name}</Heading>}
            {product.tagline && <p className="product-tagline">{product.tagline}</p>}
            {product.codeSnippet && (
                <section className="product-code-panel" aria-label="Product code sample">
                    <div className="product-code-header">
                        <span>Code sample</span>
                        <button type="button" onClick={copyCode}>{copyState}</button>
                    </div>
                    <pre className="product-code-sample"><code>{product.codeSnippet}</code></pre>
                </section>
            )}
            <details className="product-info-drawer">
                <summary>Description and details</summary>
                {product.desc && <p className="product-description">{product.desc}</p>}
                <div className="product-tags">
                    {Number.isFinite(product.basePriceCents) && <span>Base price: ${(product.basePriceCents / 100).toFixed(2)}</span>}
                    {product.category && <span>{product.category}</span>}
                    {product.severity && <span>{product.severity} severity</span>}
                    {Number.isFinite(product.stockQuantity) && <span>{product.stockQuantity} in stock</span>}
                    {product.isActive === false && <span>Inactive</span>}
                    {product.isFeatured && <span>Featured</span>}
                </div>
            </details>
        </div>
    );
}

export default ProductMetadata;