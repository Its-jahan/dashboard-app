import React, { useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import hatLogo from './assets/hat.png';

// Initialize a Supabase client using environment variables.
// The VITE_* prefix exposes these values at build time when using Vite.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Login component replicates the design found in the provided Figma mockup.
 * It uses Inter as the base font and introduces a handful of CSS classes
 * defined in `index.css` to achieve a near pixel‑perfect layout.
 */
function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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
      } else {
        // TODO: Navigate to dashboard or another page on success.
        console.log('Successfully signed in');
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
        <img src={hatLogo} alt="Brand logo" className="logo" />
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
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                >
                  {/* Eye off icon */}
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3.98 8.72a.75.75 0 0 1 1.06-.02l13.24 13.24a.75.75 0 1 1-1.06 1.06L3.98 9.78a.75.75 0 0 1 .02-1.06z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17.94 12.94A3 3 0 1 1 12 15c0-.69.202-1.329.55-1.87"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M9.34 9.34A3 3 0 0 1 12 9c.69 0 1.329.202 1.87.55"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.25 12s3.566-7.5 9.75-7.5c2.507 0 4.61.93 6.307 2.361M21.75 12s-3.566 7.5-9.75 7.5c-2.507 0-4.61-.93-6.307-2.361"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth="1.5"
                  stroke="currentColor"
                >
                  {/* Eye icon */}
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.25 12s3.566-7.5 9.75-7.5 9.75 7.5 9.75 7.5-3.566 7.5-9.75 7.5-9.75-7.5-9.75-7.5z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"
                  />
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