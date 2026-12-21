
const API_BASE_URL = "http://localhost:5000/api";

// Common API configuration
const api = {

  // GET Request
  get: async (endpoint, options = {}) => {
    const token = localStorage.getItem("adminToken");

    const tenant = JSON.parse(
      localStorage.getItem("tenant") || "null"
    );

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",

        ...(token && {
          Authorization: `Bearer ${token}`
        }),

        ...(tenant?.subdomain && {
          "x-tenant-subdomain": tenant.subdomain
        }),

        ...options.headers
      }
    });

    const data = await response.json();

    if (!response.ok) {
      throw {
        response: { data }
      };
    }

    return { data };
  },

  // PUT Request
  put: async (endpoint, body = {}, options = {}) => {
    const token = localStorage.getItem("adminToken");

    const tenant = JSON.parse(
      localStorage.getItem("tenant") || "null"
    );

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",

        ...(token && {
          Authorization: `Bearer ${token}`
        }),

        ...(tenant?.subdomain && {
          "x-tenant-subdomain": tenant.subdomain
        }),

        ...options.headers
      },
      body: JSON.stringify(body)
    });

    const data = await response.json();

    if (!response.ok) {
      throw {
        response: { data }
      };
    }

    return { data };
  }
};


// Get tenant details
export async function getTenantDetails(subdomain) {
  const response = await fetch(`${API_BASE_URL}/tenants/validate`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ subdomain })
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to fetch tenant details"
    );
  }

  return data;
}

export default api;
