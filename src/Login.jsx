import React, { useState } from 'react';
import hatLogo from './assets/hat.png';
import { supabase } from './lib/supabaseClient.js';

/**
 * Login component replicates the design found in the provided Figma mockup.
 * It uses Inter as the base font and introduces a handful of CSS classes
 * defined in `index.css` to achieve a near pixel‑perfect layout.
 */
function Login() {
  const [email, setEmail] = useState('Apply.jahan@gmail.com');
  const [password, setPassword] = useState('123456789');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Attempts to sign in the user via Supabase.  If the credentials are
   * incorrect an error message will be displayed.  Otherwise the user
   * will be redirected (left as a TODO for integration with routing).
   */
  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        setError(error.message);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        {/* Logo at the top of the form */}
        <div className="logo-wrapper">
          <img src={hatLogo} alt="Brand logo" className="logo" />
        </div>
        <h1 className="title">Sign in</h1>
        <p className="subtitle">Please enter your account information</p>
        {/* Render an error message if authentication fails */}
        {error && <div className="error-message">{error}</div>}
        <form onSubmit={handleSubmit} className="login-form">
          {/* Email input */}
          <label className="label" htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            className="input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          {/* Password input with show/hide toggle */}
          <label className="label" htmlFor="password">Password</label>
          <div className="password-input-wrapper">
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              className="input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              type="button"
              className="password-toggle"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M3.98 8.72a.75.75 0 0 1 1.06-.02l15 15a.75.75 0 1 1-1.06 1.06l-2.58-2.58c-1.51.46-3.18.72-5.4.72-6.18 0-9.75-7.5-9.75-7.5a19.5 19.5 0 0 1 3.57-4.8l-1.78-1.78z" />
                  <path d="M9.343 9.343A3 3 0 0 1 12 9c1.657 0 3 1.343 3 3 0 .657-.212 1.266-.572 1.76" />
                  <path d="M13.95 16.182A3 3 0 0 1 9.82 12.05" />
                  <path d="M12 4.5c2.978 0 5.4 1.22 7.23 2.79 1.806 1.55 3.024 3.41 3.52 4.71 0 0-1.052 2.302-3.001 4.15" />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M2.25 12s3.566-7.5 9.75-7.5 9.75 7.5 9.75 7.5-3.566 7.5-9.75 7.5-9.75-7.5-9.75-7.5z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          {/* Sign in button */}
          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? 'Loading…' : 'Sign in'}
          </button>
        </form>
        <div className="footer-text">
          <span>Forgot your password?</span>
          <a href="#">Recover it</a>
        </div>
      </div>
    </div>
  );
}

export default Login;
