import React from 'react';
import './StupidSystemDesigns.css';

function StupidAlgorithms({ theme, onBackClick, onOpenAlgorithm }) {
    return (
        <div className={`app ${theme}`}>
            <main>
                <section className="system-designs-header-section">
                    <div className="system-designs-header">
                        <div>
                            <h1>Stupid Algorithms</h1>
                            <p className="system-designs-subtitle">
                                Algorithms, complexity estimates, and other ways to make Big O feel personal.
                            </p>
                        </div>
                        <button className="back-btn" onClick={onBackClick}>Back to Home</button>
                    </div>
                </section>

                <section className="system-designs-content">
                    <div className="system-designs-grid">
                        <article className="system-design-card">
                            <button
                                type="button"
                                className="system-design-link"
                                onClick={onOpenAlgorithm}
                            >
                                Time &amp; Space Complexity
                            </button>
                            <p className="system-design-description">
                                A quick cheat sheet for matching input sizes and common algorithm patterns to their
                                time and space costs. Your constraints may vary; your panic is constant.
                            </p>
                        </article>
                    </div>

                    <div className="system-designs-footer-note">
                        One algorithm page so far. The rest are still calculating their runtime.
                    </div>

                    <button className="back-btn" onClick={onBackClick}>Back to Home</button>
                </section>
            </main>

            <footer className="footer">
                <p>© 2026 StupidDesigns.com. All rights reserved. Not that anyone actually wants them.</p>
            </footer>
        </div>
    );
}

export default StupidAlgorithms;
