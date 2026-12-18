import React from 'react';
import { Users, UserCheck, Clock, FileCheck, Shield, Calendar, CheckSquare, Folder, BarChart2, Settings, Layers } from 'lucide-react';

const AdminDashboard = () => {
  const stats = [
    { label: 'Total Employees', value: '128', bg: '#DBEAFE', text: '#1E3A8A', icon: Users },
    { label: 'Present Today', value: '96', bg: '#DCFCE7', text: '#14532D', icon: UserCheck },
    { label: 'Pending Tasks', value: '18', bg: '#FEF3C7', text: '#78350F', icon: Clock },
    { label: 'Documents to Verify', value: '12', bg: '#FCE7F3', text: '#831843', icon: FileCheck },
  ];

  const modules = [
    { title: 'Employee Management', desc: 'Add, edit, or manage employee records', icon: Users, color: '#3B82F6' },
    { title: 'Role & Access Control', desc: 'Assign roles and manage permissions', icon: Shield, color: '#8B5CF6' },
    { title: 'Attendance Monitoring', desc: 'Track daily check-ins and attendance logs', icon: Calendar, color: '#10B981' },
    { title: 'Task Assignment', desc: 'Assign and monitor team tasks', icon: CheckSquare, color: '#F59E0B' },
    { title: 'Document Verification', desc: 'Review and approve submitted documents', icon: Folder, color: '#EC4899' },
    { title: 'Reports & Analytics', desc: 'View company performance and insights', icon: BarChart2, color: '#06B6D4' },
    { title: 'Company Settings', desc: 'Configure tenant settings and branding', icon: Settings, color: '#6366F1' },
  ];

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px 16px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid #1F2937', paddingBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ background: '#2563EB', padding: '8px', borderRadius: '8px' }}><Layers size={20} color="#fff" /></div>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '700' }}>ABC Technologies</h2>
            <p style={{ fontSize: '12px', color: '#9CA3AF' }}>Tenant ID: TENT-0001</p>
          </div>
        </div>
        <span style={{ background: '#1E293B', color: '#60A5FA', padding: '6px 14px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
          Company Admin
        </span>
      </div>

      {/* 4 Pastel Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '28px' }}>
        {stats.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} style={{ background: item.bg, color: item.text, padding: '18px', borderRadius: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '13px', fontWeight: '600' }}>{item.label}</span>
                <Icon size={18} />
              </div>
              <h3 style={{ fontSize: '26px', fontWeight: '800' }}>{item.value}</h3>
            </div>
          );
        })}
      </div>

      {/* Management Modules */}
      <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '14px' }}>Management Modules</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
        {modules.map((mod, idx) => {
          const Icon = mod.icon;
          return (
            <div key={idx} style={{ background: '#0D1117', border: '1px solid #262C36', padding: '18px', borderRadius: '14px', cursor: 'pointer' }}>
              <Icon size={22} color={mod.color} style={{ marginBottom: '10px' }} />
              <h4 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '4px' }}>{mod.title}</h4>
              <p style={{ fontSize: '12px', color: '#9CA3AF' }}>{mod.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdminDashboard;