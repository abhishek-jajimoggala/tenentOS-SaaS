
const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000/api";

// Get subdomain from current browser hostname
const getCurrentSubdomain = () => {
    const hostname = window.location.hostname.toLowerCase();

    if (hostname.endsWith(".localhost")) {
        return hostname.replace(".localhost", "");
    }

    if (hostname.endsWith(".tenant.com")) {
        return hostname.replace(".tenant.com", "");
    }

    return null;
};

// Get current tenant
const getCurrentTenant = () => {
    try {
        const storedTenant = JSON.parse(
            localStorage.getItem("tenant") || "null"
        );

        const currentSubdomain = getCurrentSubdomain();

        // Direct company URL
        if (currentSubdomain) {
            if (storedTenant?.subdomain === currentSubdomain) {
                return storedTenant;
            }

            // Use hostname tenant, not stale localStorage tenant
            return {
                subdomain: currentSubdomain
            };
        }

        // Main platform Home flow
        return storedTenant;
    } catch (error) {
        return null;
    }
};

// Common API headers
const getHeaders = (options = {}, isFormData = false) => {
    const token =
        localStorage.getItem("adminToken") ||
        localStorage.getItem("employeeToken");

    const tenant = getCurrentTenant();

    const headers = {
        ...(token && {
            Authorization: `Bearer ${token}`
        }),

        ...(tenant?.subdomain && {
            "x-tenant-subdomain": tenant.subdomain
        }),

        ...options.headers
    };

    if (isFormData) {
        delete headers["Content-Type"];
        delete headers["content-type"];
    } else {
        headers["Content-Type"] =
            headers["Content-Type"] || "application/json";
    }

    return headers;
};

// Common response handler
const handleResponse = async (response) => {
    const data = await response.json();

    if (!response.ok) {
        throw {
            response: {
                data,
                status: response.status
            }
        };
    }

    return { data };
};

// API methods
const api = {
    get: async (endpoint, options = {}) => {
        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                method: "GET",
                headers: getHeaders(options)
            }
        );

        return handleResponse(response);
    },

    post: async (endpoint, body = {}, options = {}) => {
        const isFormData = body instanceof FormData;

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                method: "POST",
                headers: getHeaders(options, isFormData),
                body: isFormData
                    ? body
                    : JSON.stringify(body)
            }
        );

        return handleResponse(response);
    },

    put: async (endpoint, body = {}, options = {}) => {
        const isFormData = body instanceof FormData;

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                method: "PUT",
                headers: getHeaders(options, isFormData),
                body: isFormData
                    ? body
                    : JSON.stringify(body)
            }
        );

        return handleResponse(response);
    },

    patch: async (endpoint, body = {}, options = {}) => {
        const isFormData = body instanceof FormData;

        const response = await fetch(
            `${API_BASE_URL}${endpoint}`,
            {
                method: "PATCH",
                headers: getHeaders(options, isFormData),
                body: isFormData
                    ? body
                    : JSON.stringify(body)
            }
        );

        return handleResponse(response);
    }
};

// Get tenant details
export async function getTenantDetails(subdomain) {
    const response = await fetch(
        `${API_BASE_URL}/tenants/validate`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ subdomain })
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message || "Unable to fetch tenant details"
        );
    }

    return data;
}

export default api;
