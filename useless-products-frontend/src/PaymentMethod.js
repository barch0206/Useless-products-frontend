import React, { useEffect, useRef, useState } from 'react';
import './PaymentMethod.css';

const WHITEBOARD_WIDTH = 800;
const WHITEBOARD_HEIGHT = 300;

const configureCanvasContext = (canvas) => {
    const scale = window.devicePixelRatio || 1;
    canvas.width = WHITEBOARD_WIDTH * scale;
    canvas.height = WHITEBOARD_HEIGHT * scale;

    const context = canvas.getContext('2d');
    if (!context) return null;

    context.setTransform(
        canvas.width / WHITEBOARD_WIDTH,
        0,
        0,
        canvas.height / WHITEBOARD_HEIGHT,
        0,
        0
    );
    context.lineCap = 'round';
    context.lineJoin = 'round';
    context.lineWidth = 4;
    context.strokeStyle = '#17212b';
    return context;
};

function PaymentMethod({ theme, onBackClick, onConfirm, isSubmitting = false, checkoutError = '' }) {
    const canvasRef = useRef(null);
    const clownAudioRef = useRef(null);
    const isDrawingRef = useRef(false);
    const [selectedMethod, setSelectedMethod] = useState(null);
    const [hasDrawing, setHasDrawing] = useState(false);
    const [drawingError, setDrawingError] = useState('');
    const [clownBonkCount, setClownBonkCount] = useState(0);
    const [clownAudioError, setClownAudioError] = useState('');
    const supportsPointerEvents = typeof window !== 'undefined' && 'PointerEvent' in window;

    useEffect(() => {
        if (selectedMethod !== 'doodle') return;

        const canvas = canvasRef.current;
        if (!canvas) return;

        const context = configureCanvasContext(canvas);
        if (!context) {
            setDrawingError('This browser does not support the drawing board.');
            return;
        }

        setDrawingError('');
    }, [selectedMethod]);

    const getCanvasPoint = (event) => {
        const canvas = canvasRef.current;
        const bounds = canvas.getBoundingClientRect();
        const nativeEvent = event.nativeEvent || event;
        const touch = nativeEvent.changedTouches?.[0] || nativeEvent.touches?.[0];
        const clientX = touch ? touch.clientX : nativeEvent.clientX;
        const clientY = touch ? touch.clientY : nativeEvent.clientY;
        const width = bounds.width || WHITEBOARD_WIDTH;
        const height = bounds.height || WHITEBOARD_HEIGHT;
        return {
            x: Math.max(0, Math.min(
                WHITEBOARD_WIDTH,
                ((clientX - bounds.left) / width) * WHITEBOARD_WIDTH
            )),
            y: Math.max(0, Math.min(
                WHITEBOARD_HEIGHT,
                ((clientY - bounds.top) / height) * WHITEBOARD_HEIGHT
            )),
        };
    };

    const startDrawing = (event) => {
        if (selectedMethod !== 'doodle') return;
        const canvas = canvasRef.current;
        const context = canvas?.getContext('2d');
        if (!canvas || !context) {
            setDrawingError('The drawing board is unavailable. Try another browser.');
            return;
        }

        event.preventDefault();
        isDrawingRef.current = true;
        if (Number.isInteger(event.pointerId)) {
            canvas.setPointerCapture?.(event.pointerId);
        }
        const { x, y } = getCanvasPoint(event);
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(x + 0.1, y + 0.1);
        context.stroke();
        setHasDrawing(true);
        setDrawingError('');
    };

    const continueDrawing = (event) => {
        if (!isDrawingRef.current) return;
        const context = canvasRef.current?.getContext('2d');
        if (!context) return;
        event.preventDefault();
        const { x, y } = getCanvasPoint(event);
        context.lineTo(x, y);
        context.stroke();
        setHasDrawing(true);
    };

    const stopDrawing = (event) => {
        isDrawingRef.current = false;
        if (
            Number.isInteger(event.pointerId) &&
            canvasRef.current?.hasPointerCapture?.(event.pointerId)
        ) {
            canvasRef.current.releasePointerCapture(event.pointerId);
        }
    };

    const clearDrawing = () => {
        const canvas = canvasRef.current;
        isDrawingRef.current = false;
        if (canvas) {
            const currentWidth = canvas.width;
            canvas.width = currentWidth;
            const context = configureCanvasContext(canvas);
            if (!context) {
                setDrawingError('This browser does not support the drawing board.');
                setHasDrawing(false);
                return;
            }
            context.beginPath();
        }
        setHasDrawing(false);
        setDrawingError('');
    };

    const handleClownBonk = () => {
        const audio = clownAudioRef.current;
        if (!audio) {
            setClownAudioError('The clown horn audio is unavailable.');
            return;
        }

        audio.currentTime = 0;
        setClownAudioError('');
        setClownBonkCount((count) => count + 1);
        audio.play()
            .catch(() => setClownAudioError('The clown horn could not be played. Check your browser audio settings.'));
    };

    return (
        <div className={`app ${theme}`}>
            <main>
                <section className="payment-header-section">
                    <div className="payment-header">
                        <div>
                            <h1>Select payment method</h1>
                            <p className="payment-subtitle">Choose how you would like to pay for your questionable purchase.</p>
                        </div>
                        <button className="back-btn" onClick={onBackClick}>Back to Checkout</button>
                    </div>
                </section>

                <section className="payment-content">
                    {checkoutError && <p className="payment-error" role="alert">{checkoutError}</p>}
                    {isSubmitting && <p role="status">Completing your order…</p>}
                    <div className="payment-options">
                        <button
                            type="button"
                            className={`payment-option${selectedMethod === 'card' ? ' selected' : ''}`}
                            aria-pressed={selectedMethod === 'card'}
                            disabled={isSubmitting}
                            onClick={() => {
                                clearDrawing();
                                setSelectedMethod('card');
                            }}
                        >
                            <strong>💳 Credit Card</strong>
                            <span>Unfortunately, we don't accept those.</span>
                        </button>
                        <button
                            type="button"
                            className={`payment-option${selectedMethod === 'clown' ? ' selected' : ''}`}
                            aria-pressed={selectedMethod === 'clown'}
                            disabled={isSubmitting}
                            onClick={() => {
                                if (selectedMethod !== 'clown') {
                                    setClownBonkCount(0);
                                    setClownAudioError('');
                                }
                                setSelectedMethod('clown');
                            }}
                        >
                            <strong>🤡 Bonk the Clown</strong>
                            <span>Tap the red nose to pay in honks.</span>
                        </button>
                        <button
                            type="button"
                            className={`payment-option${selectedMethod === 'doodle' ? ' selected' : ''}`}
                            aria-pressed={selectedMethod === 'doodle'}
                            disabled={isSubmitting}
                            onClick={() => {
                                setSelectedMethod('doodle');
                                setDrawingError('');
                            }}
                        >
                            <strong>Doodle me anything</strong>
                            <span>Any doodle will do.</span>
                        </button>
                    </div>

                    {selectedMethod === 'card' && (
                        <div className="payment-notice" role="status">
                            Unfortunately, we don't accept those.
                        </div>
                    )}

                    {selectedMethod === 'doodle' && (
                        <div className="doodle-payment-card">
                            <div className="doodle-payment-heading">
                                <div>
                                    <h2>Doodle me anything</h2>
                                    <p>No subject, skill, or artistic merit required.</p>
                                </div>
                                <button
                                    type="button"
                                    className="back-btn clear-drawing-btn"
                                    disabled={!hasDrawing}
                                    onClick={clearDrawing}
                                >
                                    Clear drawing
                                </button>
                            </div>
                            <div className="doodle-canvas-frame">
                                <canvas
                                    ref={canvasRef}
                                    className="doodle-canvas"
                                    aria-label="Doodle payment canvas"
                                    onPointerDown={startDrawing}
                                    onPointerMove={continueDrawing}
                                    onPointerUp={stopDrawing}
                                    onPointerCancel={stopDrawing}
                                    onLostPointerCapture={stopDrawing}
                                    onTouchStart={!supportsPointerEvents ? startDrawing : undefined}
                                    onTouchMove={!supportsPointerEvents ? continueDrawing : undefined}
                                    onTouchEnd={!supportsPointerEvents ? stopDrawing : undefined}
                                    onTouchCancel={!supportsPointerEvents ? stopDrawing : undefined}
                                />
                            </div>
                            <p className="whiteboard-hint">Draw with your mouse, finger, or stylus.</p>
                            {drawingError && <p className="payment-error" role="alert">{drawingError}</p>}
                            <button
                                type="button"
                                className="refresh-btn confirm-doodle-payment"
                                disabled={!hasDrawing || Boolean(drawingError) || isSubmitting}
                                onClick={() => onConfirm('Doodle me anything', canvasRef.current?.toDataURL('image/png'))}
                            >
                                {isSubmitting ? 'Placing order…' : 'Submit doodle payment'}
                            </button>
                        </div>
                    )}

                    {selectedMethod === 'clown' && (
                        <div className="clown-payment-card">
                            <div>
                                <h2>Bonk the clown's nose!</h2>
                            </div>
                            <div className="clown-payment-art">
                                <img src="/clown.jpg" alt="Clown with a large red nose" />
                                <button
                                    type="button"
                                    className="clown-nose-button"
                                    aria-label="Bonk the clown nose to honk"
                                    onClick={handleClownBonk}
                                />
                            </div>
                            <p className="clown-bonk-count" role="status">
                                Bonks: {clownBonkCount}
                            </p>
                            {clownAudioError && <p className="payment-error" role="alert">{clownAudioError}</p>}
                            <audio
                                ref={clownAudioRef}
                                src="/dragon-studio-clown-car-horn-487659.mp3"
                                preload="auto"
                            />
                            <button
                                type="button"
                                className="refresh-btn confirm-clown-payment"
                                disabled={clownBonkCount === 0 || isSubmitting}
                                onClick={() => onConfirm('🤡 Bonk the Clown')}
                            >
                                {isSubmitting ? 'Placing order…' : 'Submit clown payment'}
                            </button>
                        </div>
                    )}
                </section>
            </main>

            <footer className="footer">
                <p>© 2026 StupidDesigns.com. All rights reserved. Not that anyone actually wants them.</p>
            </footer>
        </div>
    );
}

export default PaymentMethod;
