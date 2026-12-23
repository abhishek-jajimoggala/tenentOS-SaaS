import React from 'react';
import { Bell, CheckCircle, AlertTriangle, Mail, FileText, Layers } from 'lucide-react';

const EmployeeDashboard = () => {
  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px 16px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid #1F2937', paddingBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ background: '#2563EB', padding: '8px', borderRadius: '8px' }}><Layers size={20} color="#fff" /></div>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '700' }}>Employee Workspace</h2>
            <p style={{ fontSize: '12px', color: '#9CA3AF' }}>ABC Technologies · TENT-0001</p>
          </div>
        </div>
        <span style={{ background: '#064E3B', color: '#34D399', padding: '6px 14px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
          Active Employee
        </span>
      </div>

      {/* Notifications Section */}
      <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Bell size={18} color="#F59E0B" /> Notifications
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '28px' }}>
        <div style={{ background: '#0D1117', border: '1px solid #262C36', padding: '14px', borderRadius: '12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
            <span style={{ fontSize: '14px', fontWeight: '600' }}>New Task Assigned: API Documentation</span>
            <span style={{ background: '#7F1D1D', color: '#FCA5A5', padding: '2px 8px', borderRadius: '6px', fontSize: '11px' }}>High Priority</span>
          </div>
          <p style={{ fontSize: '12px', color: '#9CA3AF' }}>Admin assigned a new task due tomorrow at 5:00 PM.</p>
        </div>

        <div style={{ background: '#0D1117', border: '1px solid #262C36', padding: '14px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '10px' }}>
          <CheckCircle size={18} color="#10B981" />
          <div>
            <p style={{ fontSize: '13px', fontWeight: '600' }}>Submission Verified</p>
            <p style={{ fontSize: '12px', color: '#9CA3AF' }}>Your previous UI module was approved by Admin.</p>
          </div>
        </div>
      </div>

      {/* My Assigned Work */}
      <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <FileText size={18} color="#3B82F6" /> My Assigned Work
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px', marginBottom: '28px' }}>
        {/* Active Task */}
        <div style={{ background: '#0D1117', border: '1px solid #262C36', padding: '18px', borderRadius: '14px' }}>
          <span style={{ background: '#1E3A8A', color: '#93C5FD', padding: '3px 10px', borderRadius: '999px', fontSize: '11px' }}>In Progress</span>
          <h4 style={{ fontSize: '16px', fontWeight: '600', margin: '10px 0 4px' }}>API Documentation</h4>
          <p style={{ fontSize: '12px', color: '#9CA3AF', marginBottom: '14px' }}>Complete REST endpoint docs for tenant auth.</p>
          <button style={{ width: '100%', background: '#FFFFFF', color: '#000000', border: 'none', padding: '10px', borderRadius: '999px', fontWeight: '600', cursor: 'pointer' }}>
            View Task & Submit
          </button>
        </div>

        {/* Expired Task */}
        <div style={{ background: '#0D1117', border: '1px solid #262C36', padding: '18px', borderRadius: '14px', opacity: 0.85 }}>
          <span style={{ background: '#7F1D1D', color: '#FCA5A5', padding: '3px 10px', borderRadius: '999px', fontSize: '11px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
            <AlertTriangle size={12} /> Deadline Passed
          </span>
          <h4 style={{ fontSize: '16px', fontWeight: '600', margin: '10px 0 4px' }}>Database Design</h4>
          <p style={{ fontSize: '12px', color: '#9CA3AF', marginBottom: '14px' }}>Schema architecture for multi-tenant isolation.</p>
          <button disabled style={{ width: '100%', background: '#1F2937', color: '#6B7280', border: 'none', padding: '10px', borderRadius: '999px', fontWeight: '600', cursor: 'not-allowed' }}>
            Submission Closed
          </button>
        </div>
      </div>

      {/* TenantOS Mail Preview */}
      <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Mail size={18} color="#A855F7" /> TenantOS Mail
      </h3>
      <div style={{ background: '#0D1117', border: '1px solid #262C36', padding: '16px', borderRadius: '14px' }}>
        <p style={{ fontSize: '13px', fontWeight: '600' }}>HR Announcement · Welcome to Q4 Sprint</p>
        <p style={{ fontSize: '12px', color: '#9CA3AF', marginTop: '4px' }}>Please ensure all daily commits are pushed to your assigned feature branches before 6:00 PM.</p>
      </div>
    </div>
  );
};

export default EmployeeDashboard;