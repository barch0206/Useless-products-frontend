import React from 'react';
import './StupidSystemDesigns.css';

const maxSubarraySumCode = String.raw`class Solution {
  public:
    int maxSubarraySum(vector<int> &arr) {
        int maxEle=INT_MIN;
        int maxSum=0, sum=0;
        for(auto &num : arr){
            sum+=num;
            if(sum<0)sum=0;
            maxSum=max(maxSum, sum);
            maxEle=max(maxEle, num);
        }
        if(maxEle<0)return maxEle;
        return maxSum;
    }
};`;

const maxSubarrayProductCode = String.raw`class Solution {
  public:
    int maxProduct(vector<int>& arr) {
        int maxProduct = arr[0];
        int maxEndingHere = arr[0];
        int minEndingHere = arr[0];

        for (int i = 1; i < arr.size(); ++i) {
            int num = arr[i];
            if (num < 0) {
                swap(maxEndingHere, minEndingHere);
            }

            maxEndingHere = max(num, maxEndingHere * num);
            minEndingHere = min(num, minEndingHere * num);
            maxProduct = max(maxProduct, maxEndingHere);
        }

        return maxProduct;
    }
};`;

function KadaneAlgorithm({ theme, onBackClick }) {
    return (
        <div className={`app ${theme}`}>
            <main className="system-design-page">
                <section className="system-designs-header-section">
                    <div className="system-designs-header">
                        <div className="system-designs-header-copy">
                            <h1>Kadane&apos;s Algorithm</h1>
                            <p className="system-designs-subtitle">
                                A linear-time way to find the best contiguous subarray, without checking every possible slice.
                            </p>
                        </div>
                        <button className="back-btn" onClick={onBackClick}>Back to Algorithms</button>
                    </div>
                </section>

                <section className="system-designs-content">
                    <div className="system-design-article">
                        <div className="design-section">
                            <h2>Maximum Subarray Sum</h2>
                            <p className="system-design-description">
                                Keep a running sum for the current subarray. If it drops below zero, discard it:
                                extending a future subarray with a negative prefix can only make that sum worse.
                                Track the best sum seen. The all-negative check ensures the answer is the largest
                                element instead of zero when every value is negative.
                            </p>
                            <pre className="design-code-block"><code>{maxSubarraySumCode}</code></pre>
                            <p className="system-design-description">
                                <strong>Time:</strong> O(n) &nbsp; <strong>Extra space:</strong> O(1)
                            </p>
                        </div>

                        <div className="design-section">
                            <h2>Maximum Subarray Product</h2>
                            <p className="system-design-description">
                                Multiplication needs a twist: a negative number can turn the smallest product into
                                the largest. Track both the maximum and minimum product ending at each position,
                                swapping their roles when the next value is negative. A zero naturally resets both
                                running products.
                            </p>
                            <pre className="design-code-block"><code>{maxSubarrayProductCode}</code></pre>
                            <p className="system-design-description">
                                <strong>Time:</strong> O(n) &nbsp; <strong>Extra space:</strong> O(1)
                            </p>
                        </div>
                    </div>

                    <div className="system-designs-footer-note">
                        Linear time, constant space, and one negative number away from a plot twist.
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

export default KadaneAlgorithm;
