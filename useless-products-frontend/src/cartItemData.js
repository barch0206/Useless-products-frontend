let jokesRequest;
let servicesRequest;
const toCartItemId = (id) => {
    const normalizedId = String(id ?? '').trim();
    if (!normalizedId) return normalizedId;
    if (/^(product|joke|service)-/.test(normalizedId)) return normalizedId;
    return `product-${normalizedId}`;
};

const fetchJson = async (path) => {
    const response = await fetch(path);
    if (!response.ok) {
        throw new Error(`Unable to load cart item details from ${path} (${response.status}).`);
    }
    return response.json();
};

const getJokes = () => {
    if (!jokesRequest) {
        jokesRequest = fetchJson('/jokes.json').catch((error) => {
            jokesRequest = null;
            throw error;
        });
    }
    return jokesRequest;
};

const getServices = () => {
    if (!servicesRequest) {
        servicesRequest = fetchJson('/stupid-services.json').catch((error) => {
            servicesRequest = null;
            throw error;
        });
    }
    return servicesRequest;
};

const getServicesList = (data) => (
    (data?.catalog?.categories || []).flatMap((category) => category.services || [])
);

const parsePrice = (value) => {
    const match = String(value ?? '').match(/\d[\d,]*(?:\.\d+)?/);
    return match ? Number(match[0].replace(/,/g, '')) || 0 : 0;
};

const findProduct = (productId, slug, products) => products.find((product) => (
    (slug && product.slug === slug) ||
    String(product.id) === productId ||
    productId === `product-${String(product.id)}`
));

export const getCartItemDisplay = (id, name, desc) => {
    const normalizedId = String(id ?? '');
    if (/^joke-\d+$/.test(normalizedId)) {
        return { name: 'Joke', desc: '' };
    }
    if (/^service-\d+$/.test(normalizedId)) {
        return { name: 'Service', desc: '' };
    }
    return { name: name || '', desc: desc || '' };
};

export const hydrateCartItems = async (cartItems, products = []) => {
    const items = Array.isArray(cartItems)
        ? cartItems.filter((item) => item?.productId !== null && item?.productId !== undefined)
        : [];
    const hasJokes = items.some((item) => /^joke-\d+$/.test(String(item.productId)));
    const hasServices = items.some((item) => /^service-\d+$/.test(String(item.productId)));
    const [jokes, servicesData] = await Promise.all([
        hasJokes ? getJokes() : [],
        hasServices ? getServices() : null,
    ]);
    const services = getServicesList(servicesData);

    return items.map((item) => {
        const id = toCartItemId(item.productId);
        const rawId = id.replace(/^product-/, '');
        const jokeMatch = id.match(/^joke-(\d+)$/);
        const serviceMatch = id.match(/^service-(\d+)$/);
        let details = {};

        if (jokeMatch) {
            const jokeIndex = Number(jokeMatch[1]);
            const joke = jokes[jokeIndex];
            if (joke !== undefined) {
                details = {
                    name: 'Joke',
                    desc: '',
                    price: 29 + jokeIndex * 7,
                };
            }
        } else if (serviceMatch) {
            const service = services[Number(serviceMatch[1]) - 1];
            if (service) {
                details = {
                    name: 'Service',
                    desc: '',
                    price: parsePrice(service.price),
                };
            }
        } else {
            const product = findProduct(id, item.slug, products);
            if (product) {
                details = {
                    name: product.name,
                    slug: product.slug,
                    desc: product.desc || '',
                    price: Number(product.basePriceCents || 0) / 100,
                };
            }
        }

        const backendPrice = Number(item.unitPriceCents || 0) / 100;
        return {
            id,
            slug: item.slug || details.slug,
            name: item.name || details.name || item.slug || `Product ${rawId}`,
            desc: item.desc || details.desc || '',
            quantity: item.quantity,
            price: backendPrice || details.price || 0,
            priceCents: Number(item.unitPriceCents || 0),
            lineTotalCents: Number(item.lineTotalCents || 0),
            stockQuantity: item.stockQuantity,
            isActive: item.isActive,
        };
    });
};
