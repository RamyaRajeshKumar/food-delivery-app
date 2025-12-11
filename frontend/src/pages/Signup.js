import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Signup.css';
import { useAuth } from '../AuthContext';

function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', phone: '' });
  const [error, setError] = useState('');

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (!form.name || !form.email || !form.password || !form.confirm) {
      setError('Please fill all required fields');
      return;
    }
    if (form.password !== form.confirm) {
      setError('Passwords do not match');
      return;
    }

    // Call backend signup
    signup({ name: form.name, email: form.email, password: form.password, phone: form.phone })
      .then(() => navigate('/'))
      .catch((err) => setError(err.response?.data?.message || 'Signup failed'));
  }

  return (
    <div className="container signup-page my-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow-sm">
            <div className="card-body">
              <h3 className="card-title mb-3">Create an account</h3>
              {error && <div className="alert alert-danger">{error}</div>}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Full name</label>
                  <input name="name" value={form.name} onChange={handleChange} className="form-control" placeholder="Your name" />
                </div>

                <div className="mb-3">
                  <label className="form-label">Email address</label>
                  <input name="email" value={form.email} onChange={handleChange} type="email" className="form-control" placeholder="you@example.com" />
                </div>

                <div className="mb-3">
                  <label className="form-label">Phone (optional)</label>
                  <input name="phone" value={form.phone} onChange={handleChange} className="form-control" placeholder="Phone number" />
                </div>

                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input name="password" value={form.password} onChange={handleChange} type="password" className="form-control" />
                </div>

                <div className="mb-3">
                  <label className="form-label">Confirm password</label>
                  <input name="confirm" value={form.confirm} onChange={handleChange} type="password" className="form-control" />
                </div>

                <button className="btn btn-primary w-100" type="submit">Sign up</button>
              </form>

              <hr />
              <div className="d-grid gap-2">
                <button className="btn btn-outline-danger" onClick={() => alert('Google sign-up placeholder')}>Sign up with Google</button>
                <button className="btn btn-outline-primary" onClick={() => alert('Facebook sign-up placeholder')}>Sign up with Facebook</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;
