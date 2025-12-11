import React, { useState } from 'react';
import axios from 'axios';

function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    axios.post('http://localhost:5000/api/reset-password/forgot-password', { email })
      .then(res => setMessage("Reset link sent to your email"))
      .catch(err => setMessage("Email not found"));
  }

  return (
    <div className="container my-5">
      <div className="col-md-5 mx-auto">
        <h3>Reset Password</h3>
        <form onSubmit={handleSubmit}>
          <input 
            type="email" 
            className="form-control my-3"
            placeholder="Enter your email"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
          />
          <button className="btn btn-primary w-100">Send Reset Link</button>
        </form>
        {message && <p className="mt-3 text-success">{message}</p>}
      </div>
    </div>
  );
}

export default ForgotPassword;