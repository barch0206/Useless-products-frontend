import React from 'react';
import './StupidSystemDesigns.css';

const designIdeas = [
    {
        id: 'elevator-design',
        title: 'Elevator Design',
    },
    {
        id: 'cache-design',
        title: 'Cache Design',
    },
    {
        id: 'atm-design',
        title: 'ATM Design',
    },
    {
        id: 'parking-garage',
        title: 'Parking Garage Design',
    },
    {
        id: 'wifi-router',
        title: 'Wi-Fi Router Architecture',
    },
];

function StupidSystemDesigns({ theme, onBackClick, onOpenDesign }) {
    return (
        <div className={`app ${theme}`}>
            <main>
                <section className="system-designs-header-section">
                    <div className="system-designs-header">
                        <div>
                            <h1>Stupid System Designs</h1>
                            <p className="system-designs-subtitle">
                                <i>For the software architects who want to see how NOT to design systems. </i><br></br>
                                (I was sweet enough to add some decently good logic before the crappy logic, so...you're welcome!)
                            </p>
                        </div>
                        <button className="back-btn" onClick={onBackClick}>
                            Back to Home
                        </button>
                    </div>
                </section>

                <section className="system-designs-content">
                    <div className="system-designs-grid">
                        {designIdeas.map((design) => (
                            <article key={design.id} className="system-design-card">
                                <button
                                    type="button"
                                    className="system-design-link"
                                    onClick={() => onOpenDesign?.(design.id)}
                                >
                                    {design.title}
                                </button>
                            </article>
                        ))}
                    </div>

                    <div className="system-designs-footer-note">
                        Each concept is a future system-design page waiting for its own extravagant failure mode.
                    </div>

                    <button className="back-btn" onClick={onBackClick}>
                        Back to Home
                    </button>
                </section>
            </main>

            <footer className="footer">
                <p>© 2026 StupidDesigns.com. All rights reserved. Not that anyone actually wants them.</p>
            </footer>
        </div>
    );
}

export default StupidSystemDesigns;
