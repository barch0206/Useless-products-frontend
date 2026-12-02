import React from 'react';
import './StupidSystemDesigns.css';

function StupidAlgorithms({ theme, onBackClick, onOpenAlgorithm }) {
    const algorithms = [
        {
            id: 'complexity-cheat-sheet',
            title: 'Time & Space Complexity',
            description: 'A quick cheat sheet for matching input sizes and common algorithm patterns to their time and space costs. Your constraints may vary; your panic is constant.',
        },
        {
            id: 'kadane-algorithm',
            title: "Kadane's Algorithm",
            description: 'Find the maximum-sum contiguous subarray in one pass, then try the maximum-product variation without getting flipped by a negative number.',
        },
        {
            id: 'rabin-karp-algorithm',
            title: 'Rabin–Karp Algorithm',
            description: 'Search for a pattern using a rolling hash, checking characters only when the hash matches.',
        },
        {
            id: 'sliding-window-algorithm',
            title: 'Sliding Window',
            description: 'Track a moving range of items while expanding or shrinking it to maintain a condition.',
        },
    ];

    return (
        <div className={`app ${theme}`}>
            <main>
                <section className="system-designs-header-section">
                    <div className="system-designs-header">
                        <div>
                            <h1>Stupid Algorithms</h1>
                            <p className="system-designs-subtitle">
                                Algorithms & complexity estimates
                            </p>
                        </div>
                        <button className="back-btn" onClick={onBackClick}>Back to Home</button>
                    </div>
                </section>

                <div className="page-doodle-row">
                    <img className="page-doodle" src="/Algorithms.jpg" alt="Algorithms doodle" />
                </div>

                <section className="system-designs-content">
                    <div className="system-designs-grid">
                        {algorithms.map((algorithm) => (
                            <article key={algorithm.id} className="system-design-card">
                                <button
                                    type="button"
                                    className="system-design-link"
                                    onClick={() => onOpenAlgorithm(algorithm.id)}
                                >
                                    {algorithm.title}
                                </button>
                                <p className="system-design-description">{algorithm.description}</p>
                            </article>
                        ))}
                    </div>

                    <div className="system-designs-footer-note">
                        More algorithms are on the way. They are still calculating their runtime.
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
