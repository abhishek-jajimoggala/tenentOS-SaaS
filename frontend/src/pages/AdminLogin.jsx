import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Layers } from 'lucide-react';

const AdminLogin = () => {
  const [companyName, setCompanyName] = useState('ABC Technologies');
  const [tenantId, setTenantId] = useState('TENT-0001');
  const [email, setEmail] = useState('admin@abc.com');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    e.preventDefault();
    navigate('/admin-dashboard');
  };

  return (
    <div style={{ maxWidth: '550px', margin: '20px auto', border: '1px solid #1F2937', borderRadius: '16px', overflow: 'hidden', background: '#05070A' }}>
      {/* Navy Blue Header Banner */}
      <div style={{ background: '#172B56', padding: '28px 20px', textAlign: 'center' }}>
        <Layers size={28} color="#93C5FD" style={{ margin: '0 auto 8px' }} />
        <h2 style={{ fontSize: '22px', fontWeight: '700' }}>TenantOS</h2>
        <p style={{ fontSize: '11px', letterSpacing: '1px', color: '#CBD5E1', marginTop: '4px' }}>COMPANY ADMIN PORTAL</p>
      </div>

      {/* Form Body */}
      <form onSubmit={handleLogin} style={{ padding: '24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <div style={{ width: '36px', height: '36px', borderRadius: '50%', background: '#1E293B', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 10px' }}>
            <ShieldCheck size={20} color="#3B82F6" />
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: '700' }}>Admin Login</h3>
          <p style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '4px' }}>Welcome back! Sign in to your company account.</p>
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600' }}>Company Name</label>
          <input className="dark-input" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600' }}>Tenant ID</label>
          <input className="dark-input" value={tenantId} onChange={(e) => setTenantId(e.target.value)} />
        </div>

        <div style={{ marginBottom: '16px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600' }}>Admin Email</label>
          <input type="email" className="dark-input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>

        <div style={{ marginBottom: '10px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600' }}>Password</label>
          <input type="password" className="dark-input" placeholder="Enter password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>

        <div style={{ textAlign: 'right', marginBottom: '8px' }}>
          <span onClick={() => navigate('/forgot-password')} style={{ fontSize: '12px', color: '#3B82F6', cursor: 'pointer' }}>
            Forgot Password?
          </span>
        </div>

        <button type="submit" className="dark-btn">Login to Dashboard</button>
      </form>
    </div>
  );
};

export default AdminLogin;