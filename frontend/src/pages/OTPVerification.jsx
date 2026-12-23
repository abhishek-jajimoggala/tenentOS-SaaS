import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MailCheck, Layers } from 'lucide-react';

const OTPVerification = () => {
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const navigate = useNavigate();

  const handleChange = (value, index) => {
    const newOtp = [...otp];
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);
  };

  return (
    <div style={{ maxWidth: '550px', margin: '20px auto', border: '1px solid #1F2937', borderRadius: '16px', overflow: 'hidden', background: '#05070A' }}>
      <div style={{ background: '#172B56', padding: '28px 20px', textAlign: 'center' }}>
        <Layers size={28} color="#93C5FD" style={{ margin: '0 auto 8px' }} />
        <h2 style={{ fontSize: '22px', fontWeight: '700' }}>TenantOS</h2>
        <p style={{ fontSize: '11px', letterSpacing: '1px', color: '#CBD5E1', marginTop: '4px' }}>SECURE EMAIL VERIFICATION</p>
      </div>

      <div style={{ padding: '28px 24px', textAlign: 'center' }}>
        <MailCheck size={28} color="#10B981" style={{ margin: '0 auto 10px' }} />
        <h3 style={{ fontSize: '20px', fontWeight: '700' }}>Enter Verification OTP</h3>
        <p style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '6px' }}>
          We sent a 6-digit code to <strong style={{ color: '#fff' }}>abhi***@gmail.com</strong>
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', margin: '24px 0' }}>
          {otp.map((digit, idx) => (
            <input
              key={idx}
              type="text"
              maxLength="1"
              value={digit}
              onChange={(e) => handleChange(e.target.value, idx)}
              style={{
                width: '44px',
                height: '44px',
                borderRadius: '50%',
                background: '#0D1117',
                border: '1px solid #3B82F6',
                color: '#fff',
                textAlign: 'center',
                fontSize: '18px',
                fontWeight: '700',
                outline: 'none'
              }}
            />
          ))}
        </div>

        <p style={{ fontSize: '12px', color: '#F59E0B', marginBottom: '12px' }}>Code expires in 04:59</p>
        <button className="dark-btn" onClick={() => navigate('/admin-login')}>Verify & Proceed</button>
      </div>
    </div>
  );
};

export default OTPVerification;