import React from 'react';
import './StupidSystemDesigns.css';

const slidingWindowCode = String.raw`int left = 0;

for (int right = 0; right < n; right++) {
    // Add s[right] to window

    while (window is invalid) {
        // Remove s[left]
        left++;
    }

    // Current window is valid
}`;

const longestSubstringCode = String.raw`class Solution {
public:
    int lengthOfLongestSubstring(string s) {
        unordered_set<char> st;

        int left = 0;
        int ans = 0;

        for (int right = 0; right < s.size(); right++) {
            while (st.count(s[right])) {
                st.erase(s[left]);
                left++;
            }

            st.insert(s[right]);

            ans = max(ans, right - left + 1);
        }

        return ans;
    }
};`;

function SlidingWindowAlgorithm({ theme, onBackClick }) {
    return (
        <div className={`app ${theme}`}>
            <main className="system-design-page">
                <section className="system-designs-header-section">
                    <div className="system-designs-header">
                        <div className="system-designs-header-copy">
                            <h1>Sliding Window</h1>
                            <p className="system-designs-subtitle">
                                Maintain a range of elements and update it as its boundaries move.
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
                                Maintain a window <code>[left, right]</code>. Expand it as you process new items,
                                then shrink it while its condition is invalid.
                            </p>
                            <pre className="design-code-block"><code>{slidingWindowCode}</code></pre>
                        </div>

                        <div className="design-section">
                            <h2>Example: Longest Substring Without Repeating Characters</h2>
                            <pre className="design-code-block"><code>{longestSubstringCode}</code></pre>
                        </div>

                        <div className="design-section">
                            <h2>Complexity</h2>
                            <p className="system-design-description">
                                <strong>Time:</strong> O(n) &nbsp; <strong>Space:</strong> O(k), where k is the
                                number of distinct characters being tracked.
                            </p>
                        </div>

                        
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

export default SlidingWindowAlgorithm;
