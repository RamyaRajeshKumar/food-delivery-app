import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import './Login.css';
import { useGoogleLogin } from '@react-oauth/google';
import FacebookLogin from '@greatsumini/react-facebook-login'; // Changed import name for clarity
import { useAuth } from '../AuthContext';

function Login() {
  const navigate = useNavigate();
  const { login, loginWithGoogle, loginWithFacebook } = useAuth(); 
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  // --- Google Login Handler ---
  const googleLogin = useGoogleLogin({
    flow: 'auth-code',
    onSuccess: async (codeResponse) => {
      try {
        await loginWithGoogle(codeResponse.code);
        navigate('/');
      } catch (err) {
        setError(err.response?.data?.message || 'Google login failed');
      }
    },
    onError: () => setError('Google login failed'),
  });

  // --- Manual Login Handler ---
  function handleSubmit(e) {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please enter both email and password');
      return;
    }

    login({ email, password })
      .then(() => navigate('/'))
      .catch((err) => setError(err.response?.data?.message || 'Login failed'));
  }

  return (
    <div className="container login-page my-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow-sm">
            <div className="card-body">
              <h3 className="card-title mb-3">Login</h3>
              {error && <div className="alert alert-danger">{error}</div>}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Email address</label>
                  <input
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Password"
                  />
                </div>

                <div className="d-grid">
                  <button type="submit" className="btn btn-primary">Sign in</button>
                </div>
              </form>

              <hr />
              <div className="d-grid gap-2">
                <button className="btn btn-outline-danger" onClick={() => googleLogin()}>
                  <i className="bi bi-google me-2"></i> Sign in with Google
                </button>

                {/* --- FIXED FACEBOOK LOGIN BUTTON --- */}
                <FacebookLogin
                  appId="1559863368378876"  // <--- REPLACE THIS WITH YOUR ACTUAL APP ID NUMBER
                  fields="name,email,picture"
                  onSuccess={async (response) => {
                    try {
                      console.log('Facebook Login Success:', response);
                      await loginWithFacebook(response.accessToken, response.userID);
                      navigate('/');
                    } catch (err) {
                      console.error("Backend Facebook Error:", err);
                      setError('Facebook login connection failed');
                    }
                  }}
                  onFail={(error) => {
                    console.log('Facebook Login Failed:', error);
                    setError('Facebook login was cancelled or failed');
                  }}
                  render={({ onClick }) => (
                    <button 
                      onClick={onClick} 
                      className="btn btn-outline-primary w-100"
                      style={{
                        backgroundColor: '#1877F2', 
                        color: '#fff', 
                        border: 'none',
                        fontWeight: '500'
                      }}
                    >
                      <i className="bi bi-facebook me-2"></i> Sign in with Facebook
                    </button>
                  )}
                />
              </div>              
              <div className="mt-3 text-center">
                <Link to="/" className="text-muted small">
                    &#x2190; Back to Home
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;