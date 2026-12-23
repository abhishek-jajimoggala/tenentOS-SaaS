import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound, Layers } from 'lucide-react';

const ForgotPassword = () => {
  const [companyName, setCompanyName] = useState('ABC Technologies');
  const [tenantId, setTenantId] = useState('TENT-0001');
  const [email, setEmail] = useState('abhi***@gmail.com');
  const navigate = useNavigate();

  const handleSendOtp = (e) => {
    e.preventDefault();
    navigate('/verify-otp');
  };

  return (
    <div style={{ maxWidth: '550px', margin: '20px auto', border: '1px solid #1F2937', borderRadius: '16px', overflow: 'hidden', background: '#05070A' }}>
      <div style={{ background: '#172B56', padding: '28px 20px', textAlign: 'center' }}>
        <Layers size={28} color="#93C5FD" style={{ margin: '0 auto 8px' }} />
        <h2 style={{ fontSize: '22px', fontWeight: '700' }}>TenantOS</h2>
        <p style={{ fontSize: '11px', letterSpacing: '1px', color: '#CBD5E1', marginTop: '4px' }}>ACCOUNT RECOVERY</p>
      </div>

      <form onSubmit={handleSendOtp} style={{ padding: '24px' }}>
        <div style={{ textAlign: 'center', marginBottom: '24px' }}>
          <KeyRound size={24} color="#3B82F6" style={{ margin: '0 auto 8px' }} />
          <h3 style={{ fontSize: '20px', fontWeight: '700' }}>Forgot Password</h3>
          <p style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '4px' }}>Enter your details to receive a 6-digit verification OTP.</p>
        </div>

        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600' }}>Company Name</label>
          <input className="dark-input" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
        </div>

        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600' }}>Tenant ID</label>
          <input className="dark-input" value={tenantId} onChange={(e) => setTenantId(e.target.value)} />
        </div>

        <div style={{ marginBottom: '14px' }}>
          <label style={{ fontSize: '13px', fontWeight: '600' }}>Registered Email</label>
          <input type="email" className="dark-input" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>

        <button type="submit" className="dark-btn">Send OTP</button>
      </form>
    </div>
  );
};

export default ForgotPassword;