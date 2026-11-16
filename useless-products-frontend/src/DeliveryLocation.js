import React, { useEffect, useRef, useState } from 'react';
import './DeliveryLocation.css';
import {
    getBuildingGlyph,
    isRoadPosition,
    isParkPosition,
    MAP_COLUMNS,
    MAP_ROWS,
    findShortestDeliveryPath,
    STORES,
} from './deliveryMap';

const ROUTE_VISIT_DELAY = 10;
const COST_TICK_DELAY = 140;

const getStoreAt = (row, column) => {
    return STORES.find((store) => store.row === row && store.column === column);
};

function DeliveryLocation({ theme, onBackClick, onProceed }) {
    const [selectedLocation, setSelectedLocation] = useState(null);
    const [routeError, setRouteError] = useState('');
    const [visitedCells, setVisitedCells] = useState({});
    const [matchedPath, setMatchedPath] = useState(new Set());
    const [isRunning, setIsRunning] = useState(false);
    const [isAddingCost, setIsAddingCost] = useState(false);
    const [routeTicks, setRouteTicks] = useState(null);
    const [animatedCost, setAnimatedCost] = useState(0);
    const searchControllerRef = useRef(null);

    useEffect(() => {
        return () => searchControllerRef.current?.abort();
    }, []);

    const handleBack = () => {
        searchControllerRef.current?.abort();
        onBackClick();
    };

    const handleProceed = async () => {
        if (!selectedLocation) {
            setRouteError('Choose a road location before proceeding.');
            return;
        }

        const controller = new AbortController();
        searchControllerRef.current = controller;
        setRouteError('');
        setVisitedCells({});
        setMatchedPath(new Set());
        setRouteTicks(null);
        setAnimatedCost(0);
        setIsAddingCost(false);
        setIsRunning(true);

        try {
            const route = await findShortestDeliveryPath(
                selectedLocation,
                (position, side) => {
                    const key = `${position.row},${position.column}`;
                    setVisitedCells((visited) => ({ ...visited, [key]: side }));
                },
                ROUTE_VISIT_DELAY,
                controller.signal
            );

            if (controller.signal.aborted) return;
            if (route === null) {
                setRouteError('No store can reach that location. Please choose another road.');
                return;
            }

            const { ticks, path } = route;
            setMatchedPath(new Set(path.map((position) => `${position.row},${position.column}`)));
            setRouteTicks(ticks);
            setIsAddingCost(true);
            for (let cost = 1; cost <= ticks; cost += 1) {
                await new Promise((resolve) => window.setTimeout(resolve, COST_TICK_DELAY));
                if (controller.signal.aborted) return;
                setAnimatedCost(cost);
            }

            await new Promise((resolve) => window.setTimeout(resolve, 250));
            if (controller.signal.aborted) return;
            if (!controller.signal.aborted) onProceed(selectedLocation, ticks);
        } catch (error) {
            if (error.name !== 'AbortError') {
                setRouteError(error instanceof Error ? error.message : 'Route calculation failed. Please try again.');
            }
        } finally {
            if (!controller.signal.aborted) {
                setIsRunning(false);
                setIsAddingCost(false);
            }
        }
    };

    const visitedCount = Object.keys(visitedCells).length;

    return (
        <div className={`app ${theme}`}>
            <main>
                <section className="delivery-map-header-section">
                    <div className="delivery-map-header">
                        <div>
                            <h1>Choose a Drop-off Location</h1>
                            <p className="delivery-map-subtitle">
                                Select any road on the map. Buildings are blocked; the three stores are marked.
                                Each road step is one delivery tick ($1).
                            </p>
                        </div>
                        <button className="back-btn" onClick={handleBack}>
                            Back to Cart
                        </button>
                    </div>
                </section>

                <section className="delivery-map-content">
                    <div className="delivery-map-card">
                        <div className="delivery-map-legend" aria-label="Map legend">
                            <span><i className="legend-road" /> Road</span>
                            <span><i className="legend-building">🏢</i> Building</span>
                            <span><i className="legend-park">🌳</i> Park</span>
                            <span><i className="legend-store">🏬</i> Store</span>
                            <span><i className="legend-dropoff">📍</i> Drop-off</span>
                            <span><i className="legend-store-search" /> Store search</span>
                            <span><i className="legend-dropoff-search" /> Drop-off search</span>
                            <span><i className="legend-matched-path" /> Matched path</span>
                        </div>

                        <div className="delivery-map-scroll">
                            <div
                                className="delivery-map-grid"
                                role="group"
                                aria-label="Drop-off map"
                                style={{ '--map-columns': MAP_COLUMNS }}
                            >
                                {Array.from({ length: MAP_ROWS }, (_, row) =>
                                    Array.from({ length: MAP_COLUMNS }, (_, column) => {
                                        const position = { row, column };
                                        const store = getStoreAt(row, column);
                                        const visitedSide = visitedCells[`${row},${column}`];
                                        const isSelected =
                                            selectedLocation?.row === row &&
                                            selectedLocation?.column === column;

                                        if (!isRoadPosition(position)) {
                                            const isPark = isParkPosition(position);
                                            return (
                                                <div
                                                    key={`${row}-${column}`}
                                                    className={`delivery-map-building${isPark ? ' delivery-map-park' : ''}`}
                                                    aria-label={`${isPark ? 'Park' : 'Building'} at row ${row + 1}, column ${column + 1}`}
                                                >
                                                    {isPark ? '🌳' : getBuildingGlyph(position)}
                                                </div>
                                            );
                                        }

                                        const isOnMatchedPath = matchedPath.has(`${row},${column}`);
                                        return (
                                            <button
                                                key={`${row}-${column}`}
                                                type="button"
                                                className={`delivery-map-road${store ? ' has-store' : ''}${visitedSide ? ` visited-${visitedSide}` : ''}${isOnMatchedPath ? ' matched-path' : ''}${isSelected ? ' selected' : ''}`}
                                                aria-label={`${store ? `${store.name}, ` : ''}Road at row ${row + 1}, column ${column + 1}`}
                                                aria-pressed={isSelected}
                                                disabled={isRunning}
                                                onClick={() => {
                                                    setSelectedLocation(position);
                                                    setRouteError('');
                                                    setVisitedCells({});
                                                    setMatchedPath(new Set());
                                                    setRouteTicks(null);
                                                    setAnimatedCost(0);
                                                }}
                                            >
                                                {isSelected ? '📍' : store ? '🏬' : ''}
                                            </button>
                                        );
                                    })
                                )}
                            </div>
                        </div>

                        <div className="delivery-map-selection" aria-live="polite">
                            {selectedLocation ? (
                                <>
                                    <strong>Selected:</strong> Row {selectedLocation.row + 1}, column {selectedLocation.column + 1}
                                </>
                            ) : (
                                'Select a road tile to set your drop-off location.'
                            )}
                        </div>

                        <div className="delivery-map-progress" aria-live="polite">
                            {isAddingCost
                                ? `Route found in ${routeTicks} ticks. Adding delivery cost: $${animatedCost}`
                                : isRunning
                                    ? `Finding shortest path from stores and drop-off — ${visitedCount} cells visited · delivery cost $0`
                                    : routeTicks !== null
                                        ? `Route cost: $${routeTicks} (${routeTicks} ticks)`
                                        : 'Choose a location to calculate its delivery route.'}
                        </div>

                        {routeError && <p className="delivery-map-error" role="alert">{routeError}</p>}

                        <div className="delivery-map-actions">
                            <button className="refresh-btn" onClick={handleProceed} disabled={!selectedLocation || isRunning}>
                                {isAddingCost ? `Adding $${animatedCost}...` : isRunning ? `Finding shortest path · ${visitedCount} visited` : 'Proceed to Checkout'}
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

export default DeliveryLocation;
