import { useEffect, useState } from 'react';
import { api } from '../services/api';

export default function TenantHeader() {
  const [name, setName] = useState('Loading...');

  useEffect(() => {
    api('/tenants/current')
      .then((t) => {
        setName(t.name);
        document.documentElement.style
          .setProperty('--primary', t.branding.primaryColor);
      })
      .catch((e) => setName(e.message));
  }, []);

  return <h1 style={{ color: 'var(--primary)' }}>{name}</h1>;
}