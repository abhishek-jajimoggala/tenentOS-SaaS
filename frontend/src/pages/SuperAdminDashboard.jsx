import React from 'react';
import { Building2, CheckCircle2, Users, XCircle, Crown, Activity } from 'lucide-react';

const SuperAdminDashboard = () => {
  const kpis = [
    { label: 'Total Companies', value: '25', icon: Building2, color: '#3B82F6' },
    { label: 'Active Companies', value: '21', icon: CheckCircle2, color: '#10B981' },
    { label: 'Total Employees', value: '485', icon: Users, color: '#A855F7' },
    { label: 'Inactive Companies', value: '4', icon: XCircle, color: '#EF4444' },
  ];

  const chartData = [
    { month: 'Aug', count: 12, height: '45%' },
    { month: 'Sep', count: 16, height: '60%' },
    { month: 'Oct', count: 19, height: '72%' },
    { month: 'Nov', count: 22, height: '85%' },
    { month: 'Dec', count: 25, height: '100%' },
  ];

  const companies = [
    { id: 'TENT-0001', name: 'ABC Technologies', employees: 128, status: 'Active' },
    { id: 'TENT-0002', name: 'NexaCorp Solutions', employees: 94, status: 'Active' },
    { id: 'TENT-0003', name: 'CloudSync Systems', employees: 62, status: 'Inactive' },
    { id: 'TENT-0004', name: 'Vanguard Digital', employees: 110, status: 'Active' },
  ];

  return (
    <div style={{ maxWidth: '900px', margin: '0 auto', padding: '20px 16px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px', borderBottom: '1px solid #1F2937', paddingBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ background: '#7E22CE', padding: '8px', borderRadius: '8px' }}><Crown size={20} color="#fff" /></div>
          <div>
            <h2 style={{ fontSize: '18px', fontWeight: '700' }}>Super Admin Console</h2>
            <p style={{ fontSize: '12px', color: '#9CA3AF' }}>TenantOS Platform Monitoring</p>
          </div>
        </div>
        <span style={{ background: '#3B0764', color: '#D8B4FE', padding: '6px 14px', borderRadius: '999px', fontSize: '12px', fontWeight: '600' }}>
          Platform Admin
        </span>
      </div>

      {/* 4 Dark KPI Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '28px' }}>
        {kpis.map((item, idx) => {
          const Icon = item.icon;
          return (
            <div key={idx} style={{ background: '#0D1117', border: '1px solid #262C36', padding: '18px', borderRadius: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '13px', color: '#9CA3AF' }}>{item.label}</span>
                <Icon size={18} color={item.color} />
              </div>
              <h3 style={{ fontSize: '26px', fontWeight: '800' }}>{item.value}</h3>
            </div>
          );
        })}
      </div>

      {/* Monthly Growth Bar Chart (Aug - Dec) */}
      <div style={{ background: '#0D1117', border: '1px solid #262C36', padding: '20px', borderRadius: '14px', marginBottom: '24px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '18px' }}>Monthly Tenant Growth (Aug – Dec)</h3>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', height: '150px', paddingTop: '10px' }}>
          {chartData.map((bar, idx) => (
            <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: '45px', height: '100%', justifyContent: 'flex-end' }}>
              <span style={{ fontSize: '11px', color: '#9CA3AF', marginBottom: '6px' }}>{bar.count}</span>
              <div style={{ width: '100%', height: bar.height, background: 'linear-gradient(180deg, #3B82F6, #1D4ED8)', borderRadius: '8px 8px 0 0' }} />
              <span style={{ fontSize: '12px', marginTop: '8px', color: '#D1D5DB' }}>{bar.month}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Company Registrations Table */}
      <div style={{ background: '#0D1117', border: '1px solid #262C36', padding: '20px', borderRadius: '14px', marginBottom: '20px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: '600', marginBottom: '14px' }}>Recent Company Registrations</h3>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '13px' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #1F2937', color: '#9CA3AF' }}>
              <th style={{ padding: '10px 8px' }}>Tenant ID</th>
              <th style={{ padding: '10px 8px' }}>Company Name</th>
              <th style={{ padding: '10px 8px' }}>Employees</th>
              <th style={{ padding: '10px 8px' }}>Status</th>
            </tr>
          </thead>
          <tbody>
            {companies.map((c, idx) => (
              <tr key={idx} style={{ borderBottom: '1px solid #161B22' }}>
                <td style={{ padding: '12px 8px', color: '#60A5FA', fontWeight: '600' }}>{c.id}</td>
                <td style={{ padding: '12px 8px' }}>{c.name}</td>
                <td style={{ padding: '12px 8px' }}>{c.employees}</td>
                <td style={{ padding: '12px 8px' }}>
                  <span style={{
                    background: c.status === 'Active' ? '#064E3B' : '#7F1D1D',
                    color: c.status === 'Active' ? '#34D399' : '#FCA5A5',
                    padding: '3px 10px',
                    borderRadius: '999px',
                    fontSize: '11px'
                  }}>
                    {c.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Platform Monitoring */}
      <div style={{ background: '#0D1117', border: '1px solid #262C36', padding: '16px', borderRadius: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <Activity size={18} color="#10B981" />
          <span style={{ fontSize: '13px', fontWeight: '600' }}>Platform Monitoring: All Multi-Tenant Services Operational</span>
        </div>
        <span style={{ fontSize: '12px', color: '#34D399' }}>99.98% Uptime</span>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;