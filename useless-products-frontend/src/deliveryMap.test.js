import {
    findShortestDeliveryPath,
    isRoadPosition,
    MAP_COLUMNS,
    MAP_ROWS,
    STORES,
} from './deliveryMap';

test('finds the shortest road route from any store to the selected location', async () => {
    await expect(findShortestDeliveryPath({ row: 3, column: 6 })).resolves.toEqual({
        ticks: 2,
        path: [
            { row: 3, column: 8 },
            { row: 3, column: 7 },
            { row: 3, column: 6 },
        ],
    });
    await expect(findShortestDeliveryPath(STORES[1])).resolves.toEqual({
        ticks: 0,
        path: [{ row: 16, column: 20 }],
    });
});

test('places stores on straight road segments rather than intersections', () => {
    STORES.forEach(({ row, column }) => {
        expect(isRoadPosition({ row, column })).toBe(true);
        expect(isRoadPosition({ row: row - 1, column })).toBe(false);
        expect(isRoadPosition({ row: row + 1, column })).toBe(false);
        expect(isRoadPosition({ row, column: column - 1 })).toBe(true);
        expect(isRoadPosition({ row, column: column + 1 })).toBe(true);
    });
});

test('rejects buildings and locations outside the map', async () => {
    expect(isRoadPosition({ row: 0, column: 0 })).toBe(false);
    expect(MAP_ROWS * MAP_COLUMNS).toBeGreaterThanOrEqual(750 * 2);
    await expect(findShortestDeliveryPath({ row: 0, column: 0 })).resolves.toBeNull();
    await expect(findShortestDeliveryPath({ row: MAP_ROWS, column: 3 })).resolves.toBeNull();
});

test('reports visited cells from both search frontiers', async () => {
    const visits = [];
    await findShortestDeliveryPath({ row: 3, column: 6 }, (position, side) => {
        visits.push({ position, side });
    });

    expect(visits.some(({ side }) => side === 'store')).toBe(true);
    expect(visits.some(({ side }) => side === 'destination')).toBe(true);
});
