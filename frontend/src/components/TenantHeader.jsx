
function TenantHeader({ companyName, tenantId }) {
  return (
    <div className="tenant-header">
      <h2>{companyName || "TenantOS"}</h2>
      <p>Tenant ID: {tenantId || "Loading..."}</p>
    </div>
  );
}

export default TenantHeader;
