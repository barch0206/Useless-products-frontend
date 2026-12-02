import React from 'react';
import './AboutUs.css';

function AboutUs({ theme, onBackClick }) {
    const contactEmail = 'sankalph1234@gmail.com';
    const contactLinkedIn = 'https://www.linkedin.com/in/sankalp-hegde-48895123a/';

    return (
        <div className={`app ${theme}`}>
            <main>
                <section className="about-header-section">
                    <div className="about-header">
                        <h1>About Us</h1>
                        <button className="back-btn" onClick={onBackClick}>
                            Return to Gallery
                        </button>
                    </div>
                </section>

                <section className="about-content">
                    <div className="mission-card">
                        <p>Its just a side project boys, there's no mission here.</p>
                    </div>

                    <div className="contact-card">
                        <h2>Get in Touch</h2>
                        <div className="contact-links">
                            <a href={`mailto:${contactEmail}`} className="contact-link">
                                <span className="contact-icon">✉</span>
                                {contactEmail}
                            </a>
                            <a href={contactLinkedIn} target="_blank" rel="noopener noreferrer" className="contact-link">
                                <span className="contact-icon">in</span>
                                {contactLinkedIn.split('https://www.linkedin.com/in/')[1]}
                            </a>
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

export default AboutUs;
