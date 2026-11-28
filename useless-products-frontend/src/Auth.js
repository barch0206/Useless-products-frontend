import React, { useState } from 'react';
import './Auth.css';
import { API_BASE_URL } from './productApi';

function Auth({ theme, session, isServerReady, onAuthenticated, onLogout, onBackClick }) {
    const [mode, setMode] = useState('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        try {
            const savedCart = JSON.parse(window.localStorage.getItem('uselessProductsCart') || '{}');
            if (Object.keys(savedCart).length > 0 && !window.confirm('Signing in will remove the cart saved on this device. Continue?')) {
                return;
            }
        } catch { }
        setIsSubmitting(true);

        try {
            const response = await fetch(`${API_BASE_URL}/${mode === 'register' ? 'register' : 'login'}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    email: email.trim(),
                    password,
                    ...(mode === 'register' && displayName.trim() ? { displayName: displayName.trim() } : {}),
                }),
            });
            const data = response.status === 204 ? null : await response.json().catch(() => null);
            if (!response.ok) {
                throw new Error(data?.message || data?.error || `Unable to ${mode === 'register' ? 'register' : 'sign in'} (${response.status}).`);
            }

            onAuthenticated(data, mode === 'register');
        } catch (requestError) {
            setError(requestError.message || 'The account service could not be reached.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className={`app ${theme}`}>
            <main className="auth-page">
                <section className="auth-panel">
                    <div className="auth-heading">
                        <p className="auth-kicker">Customer identity infrastructure</p>
                        <h1>{session ? 'Your account' : mode === 'login' ? 'Sign in' : 'Create account'}</h1>
                        <p>{session ? 'Your account is active. Your cart is synced to your account.' : 'Access the account system we absolutely did not need.'}</p>
                    </div>

                    {session ? (
                        <div className="auth-account">
                            <dl>
                                <div><dt>Name</dt><dd>{session.user?.displayName || 'Unnamed account'}</dd></div>
                                <div><dt>Email</dt><dd>{session.user?.email}</dd></div>
                                <div><dt>Verification</dt><dd>{session.user?.emailVerifiedAt ? 'Verified' : 'Not verified'}</dd></div>
                            </dl>
                            <button className="auth-submit" type="button" onClick={onLogout}>Sign out</button>
                        </div>
                    ) : (
                        <>
                            <div className="auth-mode-switch" role="tablist" aria-label="Account action">
                                <button type="button" role="tab" aria-selected={mode === 'login'} onClick={() => { setMode('login'); setError(''); }}>Sign in</button>
                                <button type="button" role="tab" aria-selected={mode === 'register'} onClick={() => { setMode('register'); setError(''); }}>Register</button>
                            </div>
                            <form className="auth-form" onSubmit={handleSubmit}>
                                {mode === 'register' && (
                                    <label>
                                        Display name <span>Optional</span>
                                        <input autoComplete="name" value={displayName} onChange={(event) => setDisplayName(event.target.value)} />
                                    </label>
                                )}
                                <label>
                                    Email
                                    <input type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} />
                                </label>
                                <label>
                                    Password
                                    <input type="password" autoComplete={mode === 'register' ? 'new-password' : 'current-password'} minLength="8" maxLength="128" required value={password} onChange={(event) => setPassword(event.target.value)} />
                                </label>
                                {error && <p className="auth-error" role="alert">{error}</p>}
                                <button className="auth-submit" type="submit" disabled={isSubmitting || !isServerReady}>
                                    {isSubmitting ? 'Contacting account service…' : mode === 'register' ? 'Create account' : 'Sign in'}
                                </button>
                                {!isServerReady && <p className="auth-status">Waiting for the backend connection.</p>}
                            </form>
                        </>
                    )}

                    <button type="button" className="auth-back" onClick={onBackClick}>Back to home</button>
                </section>
            </main>
        </div>
    );
}

export default Auth;