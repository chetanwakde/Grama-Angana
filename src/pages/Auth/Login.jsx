import React, { useState } from 'react';
import { useAuthStore } from '../../store/authStore';
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();
  const { login, register } = useAuthStore();
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ email: '', password: '', name: '', phone: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (isSignUp) {
        await register(formData);
      } else {
        await login(formData.email, formData.password);
      }
      navigate('/');
    } catch (err) {
      const msg = err?.error || err?.message || (typeof err === 'string' ? err : 'Server error. Please try again.');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#f8fafc', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px', fontFamily: 'sans-serif' }}>
      <div style={{ width: '100%', maxWidth: '400px', backgroundColor: 'white', padding: '30px', borderRadius: '24px', boxShadow: '0 10px 25px rgba(0,0,0,0.05)' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '900', color: '#0f172a', margin: 0 }}>Grama-Angana</h1>
          <p style={{ color: '#64748b', fontSize: '14px' }}>Community Manager</p>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginBottom: '25px', backgroundColor: '#f1f5f9', padding: '5px', borderRadius: '16px' }}>
          <button onClick={() => setIsSignUp(false)} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold', backgroundColor: !isSignUp ? 'white' : 'transparent', color: !isSignUp ? '#059669' : '#64748b' }}>Sign In</button>
          <button onClick={() => setIsSignUp(true)} style={{ flex: 1, padding: '10px', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold', backgroundColor: isSignUp ? 'white' : 'transparent', color: isSignUp ? '#059669' : '#64748b' }}>Sign Up</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
          {isSignUp && (
            <>
              <input type="text" placeholder="Full Name" style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none' }} value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} required />
              <input type="tel" placeholder="Phone Number" style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none' }} value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} />
            </>
          )}
          <input type="email" placeholder="Email Address" style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none' }} value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
          <input type="password" placeholder="Password" style={{ width: '100%', padding: '15px', borderRadius: '12px', border: '1px solid #e2e8f0', outline: 'none' }} value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required />
          
          {error && <p style={{ color: '#ef4444', fontSize: '12px', fontWeight: 'bold', textAlign: 'center' }}>{error}</p>}
          
          <button disabled={loading} style={{ width: '100%', padding: '15px', borderRadius: '12px', border: 'none', backgroundColor: '#059669', color: 'white', fontWeight: 'bold', cursor: 'pointer', marginTop: '10px' }}>
            {loading ? 'Please wait...' : (isSignUp ? 'Create Account' : 'Sign In')}
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;
