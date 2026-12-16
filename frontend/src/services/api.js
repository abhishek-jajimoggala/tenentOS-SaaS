
const API_BASE_URL = "http://localhost:5000/api";

export async function getTenantDetails(subdomain) {
  const response = await fetch(
    `${API_BASE_URL}/tenants/${subdomain}`
  );

  if (!response.ok) {
    throw new Error("Unable to fetch tenant details");
  }

  return response.json();
}
