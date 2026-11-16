export const MAP_ROWS = 40;
export const MAP_COLUMNS = 38;

export const STORES = [
    { row: 3, column: 8, name: 'Northside Store' },
    { row: 16, column: 20, name: 'Central Store' },
    { row: 31, column: 30, name: 'Southside Store' },
];

const ARTERIAL_ROWS = new Set([3, 9, 16, 23, 31, 38]);
const ARTERIAL_COLUMNS = new Set([4, 11, 18, 26, 33]);
const LOCAL_ROAD_SEGMENTS = [
    { row: 6, startColumn: 5, endColumn: 10 },
    { row: 6, startColumn: 12, endColumn: 17 },
    { row: 12, startColumn: 12, endColumn: 17 },
    { row: 20, startColumn: 19, endColumn: 25 },
    { row: 28, startColumn: 27, endColumn: 32 },
    { row: 35, startColumn: 5, endColumn: 10 },
    { row: 35, startColumn: 12, endColumn: 17 },
];
const LOCAL_ROAD_COLUMNS = [
    { column: 7, startRow: 4, endRow: 8 },
    { column: 14, startRow: 10, endRow: 15 },
    { column: 22, startRow: 17, endRow: 22 },
    { column: 29, startRow: 24, endRow: 30 },
    { column: 7, startRow: 32, endRow: 37 },
    { column: 14, startRow: 32, endRow: 37 },
];
const PARK_ZONES = [
    { firstRow: 10, lastRow: 11, firstColumn: 19, lastColumn: 24 },
    { firstRow: 24, lastRow: 27, firstColumn: 12, lastColumn: 17 },
    { firstRow: 32, lastRow: 34, firstColumn: 20, lastColumn: 24 },
];
const BUILDING_GLYPHS = ['🏢', '🏬', '🏠', '🏭'];

export const isRoadPosition = ({ row, column }) => {
    return (
        ARTERIAL_ROWS.has(row) ||
        ARTERIAL_COLUMNS.has(column) ||
        LOCAL_ROAD_SEGMENTS.some((segment) =>
            row === segment.row &&
            column >= segment.startColumn &&
            column <= segment.endColumn
        ) ||
        LOCAL_ROAD_COLUMNS.some((segment) =>
            column === segment.column &&
            row >= segment.startRow &&
            row <= segment.endRow
        )
    );
};

export const isParkPosition = ({ row, column }) => {
    return PARK_ZONES.some((zone) =>
        row >= zone.firstRow &&
        row <= zone.lastRow &&
        column >= zone.firstColumn &&
        column <= zone.lastColumn
    );
};

export const getBuildingGlyph = ({ row, column }) => {
    return BUILDING_GLYPHS[(row * 17 + column * 31) % BUILDING_GLYPHS.length];
};

const positionKey = ({ row, column }) => `${row},${column}`;
const parsePosition = (key) => {
    const [row, column] = key.split(',').map(Number);
    return { row, column };
};

const expandFrontier = async (
    frontier,
    ownDistances,
    otherDistances,
    ownParents,
    side,
    onVisit,
    delay,
    signal
) => {
    const nextFrontier = [];
    let shortestPath = Infinity;
    let matchedKey = null;

    for (const current of frontier) {
        const nextDistance = ownDistances.get(positionKey(current)) + 1;
        const neighbors = [
            { row: current.row - 1, column: current.column },
            { row: current.row + 1, column: current.column },
            { row: current.row, column: current.column - 1 },
            { row: current.row, column: current.column + 1 },
        ];

        for (const neighbor of neighbors) {
            if (
                neighbor.row < 0 ||
                neighbor.row >= MAP_ROWS ||
                neighbor.column < 0 ||
                neighbor.column >= MAP_COLUMNS ||
                !isRoadPosition(neighbor)
            ) {
                continue;
            }

            const key = positionKey(neighbor);
            if (ownDistances.has(key)) continue;
            ownDistances.set(key, nextDistance);
            ownParents.set(key, positionKey(current));
            nextFrontier.push(neighbor);
            onVisit(neighbor, side);
            await waitFor(delay, signal);

            const otherDistance = otherDistances.get(key);
            if (otherDistance !== undefined && nextDistance + otherDistance < shortestPath) {
                shortestPath = Math.min(shortestPath, nextDistance + otherDistance);
                matchedKey = key;
            }
        }
    }

    return {
        frontier: nextFrontier,
        shortestPath: Number.isFinite(shortestPath) ? shortestPath : null,
        matchedKey,
    };
};

const buildMatchedPath = (meetingKey, storeParents, destinationParents) => {
    const pathFromStore = [];
    let key = meetingKey;

    while (key !== null && key !== undefined) {
        pathFromStore.push(parsePosition(key));
        key = storeParents.get(key);
    }

    pathFromStore.reverse();
    key = destinationParents.get(meetingKey);
    while (key !== null && key !== undefined) {
        pathFromStore.push(parsePosition(key));
        key = destinationParents.get(key);
    }

    return pathFromStore;
};

const waitFor = (delay, signal) => {
    if (signal?.aborted) {
        const error = new Error('Route search cancelled.');
        error.name = 'AbortError';
        return Promise.reject(error);
    }
    if (delay <= 0) return Promise.resolve();

    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
            signal?.removeEventListener('abort', handleAbort);
            resolve();
        }, delay);
        const handleAbort = () => {
            clearTimeout(timer);
            reject(Object.assign(new Error('Route search cancelled.'), { name: 'AbortError' }));
        };
        signal?.addEventListener('abort', handleAbort, { once: true });
    });
};

export const findShortestDeliveryPath = async (destination, onVisit = () => {}, delay = 0, signal) => {
    if (
        !destination ||
        !Number.isInteger(destination.row) ||
        !Number.isInteger(destination.column) ||
        destination.row < 0 ||
        destination.row >= MAP_ROWS ||
        destination.column < 0 ||
        destination.column >= MAP_COLUMNS ||
        !isRoadPosition(destination)
    ) {
        return null;
    }

    const storeDistances = new Map();
    const destinationDistances = new Map([[positionKey(destination), 0]]);
    const storeParents = new Map();
    const destinationParents = new Map([[positionKey(destination), null]]);
    let storeFrontier = [];
    let destinationFrontier = [destination];

    STORES.forEach((store) => {
        const key = positionKey(store);
        storeDistances.set(key, 0);
        storeParents.set(key, null);
        storeFrontier.push(store);
        onVisit(store, 'store');
    });
    onVisit(destination, 'destination');

    for (const [key, distance] of storeDistances) {
        const destinationDistance = destinationDistances.get(key);
        if (destinationDistance !== undefined) {
            return { ticks: distance + destinationDistance, path: [parsePosition(key)] };
        }
    }

    while (storeFrontier.length > 0 && destinationFrontier.length > 0) {
        const storeExpansion = await expandFrontier(
            storeFrontier,
            storeDistances,
            destinationDistances,
            storeParents,
            'store',
            onVisit,
            delay,
            signal
        );
        if (storeExpansion.shortestPath !== null) {
            return {
                ticks: storeExpansion.shortestPath,
                path: buildMatchedPath(storeExpansion.matchedKey, storeParents, destinationParents),
            };
        }
        storeFrontier = storeExpansion.frontier;

        const destinationExpansion = await expandFrontier(
            destinationFrontier,
            destinationDistances,
            storeDistances,
            destinationParents,
            'destination',
            onVisit,
            delay,
            signal
        );
        if (destinationExpansion.shortestPath !== null) {
            return {
                ticks: destinationExpansion.shortestPath,
                path: buildMatchedPath(destinationExpansion.matchedKey, storeParents, destinationParents),
            };
        }
        destinationFrontier = destinationExpansion.frontier;
    }

    return null;
};
