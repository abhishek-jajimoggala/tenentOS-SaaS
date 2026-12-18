import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Users, Crown, Layers, ArrowDown } from 'lucide-react';

const LandingPage = () => {
  const [companyUrl, setCompanyUrl] = useState('');
  const [role, setRole] = useState('employee');
  const navigate = useNavigate();

  const handleContinue = () => {
    if (role === 'admin') {
      navigate('/admin-login');
    } else {
      navigate('/employee-dashboard');
    }
  };

  return (
    <div style={{ maxWidth: '650px', margin: '0 auto', padding: '24px 16px' }}>
      {/* Top Navbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ background: '#2563EB', padding: '8px', borderRadius: '8px' }}>
            <Layers size={20} color="#fff" />
          </div>
          <span style={{ fontSize: '20px', fontWeight: '700', color: '#3B82F6' }}>TenantOS</span>
        </div>
        <span style={{ background: '#064E3B', color: '#34D399', padding: '4px 12px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
          Multi-Tenant Platform
        </span>
      </div>

      {/* Hero Title */}
      <div style={{ textAlign: 'center', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: '700', marginBottom: '8px' }}>Welcome to TenantOS</h1>
        <p style={{ color: '#9CA3AF', fontSize: '14px' }}>One platform. Multiple companies. Smarter workforce management.</p>
      </div>

      {/* Company URL Input */}
      <div style={{ marginBottom: '24px' }}>
        <label style={{ fontSize: '14px', fontWeight: '600' }}>Enter Your Company URL</label>
        <input
          type="text"
          className="dark-input"
          placeholder="Enter company URL"
          value={companyUrl}
          onChange={(e) => setCompanyUrl(e.target.value)}
        />
      </div>

      {/* Role Selection */}
      <label style={{ fontSize: '14px', fontWeight: '600' }}>Choose your access type</label>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginTop: '10px' }}>
        {/* Company Admin Card */}
        <div
          onClick={() => setRole('admin')}
          style={{
            background: '#0D1117',
            border: role === 'admin' ? '1.5px solid #10B981' : '1px solid #262C36',
            borderRadius: '14px',
            padding: '20px 14px',
            textAlign: 'center',
            cursor: 'pointer'
          }}
        >
          <ShieldCheck size={24} color="#3B82F6" style={{ margin: '0 auto 10px' }} />
          <h3 style={{ fontSize: '16px', marginBottom: '4px' }}>Company Admin</h3>
          <p style={{ fontSize: '12px', color: '#9CA3AF' }}>Manage company and employees</p>
          {role === 'admin' && (
            <span style={{ display: 'inline-block', marginTop: '10px', background: '#064E3B', color: '#34D399', padding: '2px 10px', borderRadius: '6px', fontSize: '11px' }}>
              Selected
            </span>
          )}
        </div>

        {/* Employee Card */}
        <div
          onClick={() => setRole('employee')}
          style={{
            background: '#0D1117',
            border: role === 'employee' ? '1.5px solid #10B981' : '1px solid #262C36',
            borderRadius: '14px',
            padding: '20px 14px',
            textAlign: 'center',
            cursor: 'pointer'
          }}
        >
          <Users size={24} color="#10B981" style={{ margin: '0 auto 10px' }} />
          <h3 style={{ fontSize: '16px', marginBottom: '4px' }}>Employee</h3>
          <p style={{ fontSize: '12px', color: '#9CA3AF' }}>Access employee workspace</p>
          {role === 'employee' && (
            <span style={{ display: 'inline-block', marginTop: '10px', background: '#064E3B', color: '#34D399', padding: '2px 10px', borderRadius: '6px', fontSize: '11px' }}>
              Selected
            </span>
          )}
        </div>
      </div>

      <button className="dark-btn" onClick={handleContinue}>Continue</button>

      {/* Super Admin Section */}
      <div style={{ textAlign: 'center', marginTop: '36px' }}>
        <Crown size={22} color="#A855F7" style={{ margin: '0 auto 6px' }} />
        <h4 style={{ fontSize: '14px', fontWeight: '600' }}>Platform Administrator?</h4>
        <p style={{ fontSize: '12px', color: '#9CA3AF', marginBottom: '12px' }}>
          For TenantOS platform monitoring and company management.
        </p>
        <button
          className="dark-btn"
          style={{ marginTop: '0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}
          onClick={() => navigate('/super-admin')}
        >
          <span>Super Admin Login</span>
          <ArrowDown size={14} color="#9CA3AF" />
        </button>
        <p style={{ fontSize: '11px', color: '#6B7280', marginTop: '16px' }}>
          © 2026 TenantOS · Secure Workforce Management
        </p>
      </div>
    </div>
  );
};

export default LandingPage;