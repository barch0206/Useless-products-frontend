import React, { useEffect, useState } from 'react';
import './Disclaimer.css';

function Disclaimer({ theme }) {
    const KEY = 'useless_disclaimer_dismissed_v1';
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        try {
            const dismissed = window.sessionStorage.getItem(KEY);
            if (!dismissed) setVisible(true);
        } catch {
            setVisible(true);
        }
    }, []);

    const dismiss = () => {
        try {
            window.sessionStorage.setItem(KEY, '1');
        } catch { }
        setVisible(false);
    };

    if (!visible) return null;

    return (
        <div className={`tos-modal-overlay ${theme}`} onClick={dismiss}>
            <div className="tos-modal" onClick={(e) => e.stopPropagation()}>
                <div className="tos-modal-header">
                    <h2>Welcome — Important Disclaimer</h2>
                </div>
                <div className="tos-modal-content">
                    <p>
                        This website is a parody. The products listed are fictional or intentionally useless. No real orders
                        will be fulfilled and no shipments will be sent. Enjoy the absurdity, but do not rely on this site for
                        actual purchases.
                    </p>
                    <p style={{ marginTop: 16, fontSize: '0.95rem', opacity: 0.85 }}>
                        <strong>Note:</strong> The backend runs on a free tier server. On your first visit, it may take up to a minute to fully initialize. Once connected, all features like search and product browsing will be available. TILL THEN, CHECK OUT THE OTHER PAGES(via Menu) AND HAVE FUN! (Or, you know, refresh the page after a bit.)
                    </p>
                    <div style={{ marginTop: 20, textAlign: 'right' }}>
                        <button className="refresh-btn" onClick={dismiss}>I Understand</button>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Disclaimer;
