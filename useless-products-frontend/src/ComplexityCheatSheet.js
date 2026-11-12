import React from 'react';
import './StupidSystemDesigns.css';
import './ComplexityCheatSheet.css';

const constraintGuidance = [
    ['n ≤ 10', 'O(n!), O(2^n)'],
    ['n ≤ 20', 'O(2^n)'],
    ['n ≤ 40', 'O(2^(n/2))'],
    ['n ≤ 100', 'O(n^3)'],
    ['n ≤ 300', 'O(n^3)'],
    ['n ≤ 500', 'O(n^2)'],
    ['n ≤ 2,000', 'O(n^2)'],
    ['n ≤ 10,000', 'O(n log n)'],
    ['n ≤ 100,000', 'O(n log n) / O(n)'],
    ['n ≤ 1,000,000', 'O(n)'],
    ['n ≥ 10^8', 'O(log n), O(sqrt n), math'],
];

const timeComplexities = [
    ['O(1)', 'Hash lookup, array access'],
    ['O(log n)', 'Binary search, heap, BST'],
    ['O(sqrt n)', 'Trial division, divisors'],
    ['O(n)', 'Two pointers, sliding window, BFS/DFS'],
    ['O(n log n)', 'Sorting, heap/BST over n items'],
    ['O(n sqrt n)', "Sqrt decomposition, Mo's"],
    ['O(n^2)', 'All pairs, 2D DP'],
    ['O(n^3)', 'Floyd-Warshall, all triples'],
    ['O(2^n)', 'Subsets, bitmask'],
    ['O(n 2^n)', 'Bitmask DP'],
    ['O(3^n)', 'Submask DP'],
    ['O(2^(n/2))', 'Meet-in-the-middle'],
    ['O(n!)', 'Permutations'],
];

const spaceComplexities = [
    ['1D array / DP', 'O(n)'],
    ['2D array / DP', 'O(n²)'],
    ['Graph adjacency', 'O(V + E)'],
    ['Recursion', 'O(depth)'],
    ['Bitmask states', 'O(2^n)'],
    ['Segment tree', 'O(n)'],
    ['Binary lifting', 'O(n log n)'],
];

function ComplexityTable({ headers, rows }) {
    return (
        <div className="complexity-table-wrap">
            <table className="complexity-table">
                <thead>
                    <tr>{headers.map((header) => <th key={header} scope="col">{header}</th>)}</tr>
                </thead>
                <tbody>
                    {rows.map(([first, second]) => (
                        <tr key={first}>
                            <td><code>{first}</code></td>
                            <td>{second}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

function ComplexityCheatSheet({ theme, onBackClick }) {
    return (
        <div className={`app ${theme}`}>
            <main className="system-design-page">
                <section className="system-designs-header-section">
                    <div className="system-designs-header">
                        <div className="system-designs-header-copy">
                            <h1>Time &amp; Space Complexity Cheat Sheet</h1>
                            <p className="system-designs-subtitle">
                                A quick way to estimate what might fit before your solution turns into a very educational timeout.
                            </p>
                        </div>
                        <button className="back-btn" onClick={onBackClick}>Back to Algorithms</button>
                    </div>
                </section>

                <section className="system-designs-content">
                    <div className="system-design-article">
                        <div className="design-section">
                            <h2>Input Size → Target Time Complexity</h2>
                            <ComplexityTable headers={['Constraint', 'Aim for']} rows={constraintGuidance} />
                        </div>

                        <div className="design-section">
                            <h2>Time Complexity → Think Of</h2>
                            <ComplexityTable headers={['Complexity', 'Think of']} rows={timeComplexities} />
                        </div>

                        <div className="design-section">
                            <h2>Space Complexity</h2>
                            <ComplexityTable headers={['Structure / technique', 'Space']} rows={spaceComplexities} />
                        </div>
                    </div>

                    <div className="system-designs-footer-note">
                        These are rules of thumb, not a binding contract with your judge. Hidden constants still exist.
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

export default ComplexityCheatSheet;
