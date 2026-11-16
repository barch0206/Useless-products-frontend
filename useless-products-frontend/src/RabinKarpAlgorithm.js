import React from 'react';
import './StupidSystemDesigns.css';

const rabinKarpCode = String.raw`class Solution {
public:
    int rabinKarp(string s, string pattern) {
        int n = s.size();
        int m = pattern.size();

        if (m > n) return -1;

        const long long base = 31;
        const long long mod = 1000000007;

        long long patHash = 0;
        long long windowHash = 0;
        long long power = 1; // base^(m-1)

        for (int i = 0; i < m; i++) {
            patHash = (patHash * base + pattern[i]) % mod;
            windowHash = (windowHash * base + s[i]) % mod;

            if (i < m - 1)
                power = (power * base) % mod;
        }

        for (int i = 0; i <= n - m; i++) {
            // Hash matches -> verify characters
            if (patHash == windowHash) {
                if (s.substr(i, m) == pattern)
                    return i;
            }

            // Remove left character
            windowHash =
                (windowHash - s[i] * power % mod + mod) % mod;

            // Add next character
            if (i + m < n) {
                windowHash =
                    (windowHash * base + s[i + m]) % mod;
            }
        }

        return -1;
    }
};`;

function RabinKarpAlgorithm({ theme, onBackClick }) {
    return (
        <div className={`app ${theme}`}>
            <main className="system-design-page">
                <section className="system-designs-header-section">
                    <div className="system-designs-header">
                        <div className="system-designs-header-copy">
                            <h1>Rabin–Karp Algorithm</h1>
                            <p className="system-designs-subtitle">
                                Find a pattern by comparing rolling hashes across fixed-size windows.
                            </p>
                        </div>
                        <button className="back-btn" onClick={onBackClick}>Back to Algorithms</button>
                    </div>
                </section>

                <section className="system-designs-content">
                    <div className="system-design-article">
                        <div className="design-section">
                            <h2>Idea</h2>
                            <p className="system-design-description">
                                Use a rolling hash to compare the pattern with every substring of the same length.
                                Instead of comparing characters each time, compare their hash values first.
                            </p>
                            <p className="system-design-description">
                                When the window moves, remove its left character and add the next character
                                without recomputing the hash:
                            </p>
                            <pre className="design-code-block"><code>{'"abc" → "bcd"\nremove \'a\'\nadd  \'d\''}</code></pre>
                        </div>

                        <div className="design-section">
                            <h2>C++</h2>
                            <pre className="design-code-block"><code>{rabinKarpCode}</code></pre>
                        </div>

                        <div className="design-section">
                            <h2>Complexity</h2>
                            <p className="system-design-description">
                                <strong>Average:</strong> O(n + m) &nbsp; <strong>Worst:</strong> O(nm) due to hash
                                collisions &nbsp; <strong>Space:</strong> O(1)
                            </p>
                            <p className="system-design-description">
                                Equal hashes do not guarantee equal strings, so verify the characters whenever
                                the hashes match.
                            </p>
                        </div>
                    </div>

                    <div className="system-designs-footer-note">
                        Maintain a rolling hash as the window moves.
                    </div>

                    <button className="back-btn" onClick={onBackClick}>Back to Algorithms</button>
                </section>
            </main>

            <footer className="footer">
                <p>© 2026 StupidDesigns.com. All rights reserved. Not that anyone actually wants them.</p>
            </footer>
        </div>
    );
}

export default RabinKarpAlgorithm;
