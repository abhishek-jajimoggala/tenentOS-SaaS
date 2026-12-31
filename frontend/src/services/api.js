
const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000/api";

// =====================================
// GET SUBDOMAIN FROM BROWSER HOSTNAME
// =====================================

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

// =====================================
// GET CURRENT TENANT
// =====================================

const getCurrentTenant = () => {
    try {
        const storedTenant = JSON.parse(
            localStorage.getItem("tenant") || "null"
        );

        const currentSubdomain = getCurrentSubdomain();

        // Use browser subdomain when available
        if (currentSubdomain) {
            if (
                storedTenant?.subdomain?.toLowerCase() ===
                currentSubdomain
            ) {
                return storedTenant;
            }

            return {
                ...(storedTenant || {}),
                subdomain: currentSubdomain,
            };
        }

        // Use saved tenant for localhost
        if (storedTenant?.subdomain) {
            return storedTenant;
        }

        return null;
    } catch (error) {
        console.error("Tenant Parse Error:", error);
        return null;
    }
};

// =====================================
// CHECK ADMIN API
// =====================================

const isAdminAPI = (endpoint) => {
    const path = endpoint.toLowerCase();

    // Admin employee management
    if (path.includes("/employees/admin/")) {
        return true;
    }

    // Admin task management
    if (
        path.includes("/tasks/all") ||
        path.includes("/tasks/assign") ||
        path.includes("/tasks/report") ||
        /\/tasks\/[^/]+\/review/.test(path) ||
        /\/tasks\/[^/]+\/download/.test(path)
    ) {
        return true;
    }

    // Admin leave management
    if (
        path.includes("/leave-requests/admin") ||
        path.includes("/leave-requests/all")
    ) {
        return true;
    }

    // Other admin modules
    if (
        path.includes("/admin/") ||
        path.includes("/departments/") ||
        path.includes("/roles/")
    ) {
        return true;
    }

    return false;
};

// =====================================
// CHECK EMPLOYEE API
// =====================================

const isEmployeeAPI = (endpoint) => {
    const path = endpoint.toLowerCase();

    // Employee task APIs
    if (
        path.includes("/tasks/my-tasks") ||
        path.includes("/tasks/submit")
    ) {
        return true;
    }

    // Employee leave APIs
    if (
        path.includes("/leave-requests/my") ||
        path.includes("/leave-requests/employee")
    ) {
        return true;
    }

    // Employee reports
    if (path.includes("/reports/employee")) {
        return true;
    }

    // Employee APIs excluding admin employee management
    if (
        path.includes("/employees/") &&
        !path.includes("/employees/admin/")
    ) {
        return true;
    }

    return false;
};

// =====================================
// GET TOKEN BASED ON REQUEST
// =====================================

const getAuthToken = (endpoint, options = {}) => {
    // Explicit Authorization header has priority
    const existingAuthorization =
        options.headers?.Authorization ||
        options.headers?.authorization;

    if (existingAuthorization) {
        return null;
    }

    // Admin API
    if (isAdminAPI(endpoint)) {
        return localStorage.getItem("adminToken");
    }

    // Employee API
    if (isEmployeeAPI(endpoint)) {
        return localStorage.getItem("employeeToken");
    }

    // Default fallback
    return (
        localStorage.getItem("adminToken") ||
        localStorage.getItem("employeeToken")
    );
};

// =====================================
// COMMON API HEADERS
// =====================================

const getHeaders = (
    endpoint,
    options = {},
    isFormData = false
) => {
    const token = getAuthToken(endpoint, options);
    const tenant = getCurrentTenant();

    const headers = {
        ...(token && {
            Authorization: `Bearer ${token}`,
        }),

        ...(tenant?.subdomain && {
            "x-tenant-subdomain": tenant.subdomain,
        }),

        ...options.headers,
    };

    if (isFormData) {
        delete headers["Content-Type"];
        delete headers["content-type"];
    } else {
        headers["Content-Type"] =
            headers["Content-Type"] ||
            headers["content-type"] ||
            "application/json";
    }

    return headers;
};

// =====================================
// COMMON RESPONSE HANDLER
// =====================================

const handleResponse = async (response) => {
    const contentType =
        response.headers.get("content-type") || "";

    let data;

    if (contentType.includes("application/json")) {
        data = await response.json();
    } else {
        data = await response.text();
    }

    if (!response.ok) {
        const errorMessage =
            typeof data === "object"
                ? data?.message || "API request failed"
                : data || "API request failed";

        const error = new Error(errorMessage);

        error.response = {
            data,
            status: response.status,
        };

        throw error;
    }

    return {
        data,
        status: response.status,
    };
};

// =====================================
// COMMON REQUEST FUNCTION
// =====================================

const request = async (
    method,
    endpoint,
    body,
    options = {}
) => {
    const isFormData = body instanceof FormData;

    const config = {
        method,
        headers: getHeaders(
            endpoint,
            options,
            isFormData
        ),
    };

    if (body !== undefined && method !== "GET") {
        config.body = isFormData
            ? body
            : JSON.stringify(body);
    }

    const response = await fetch(
        `${API_BASE_URL}${endpoint}`,
        config
    );

    return handleResponse(response);
};

// =====================================
// API METHODS
// =====================================

const api = {
    get: async (endpoint, options = {}) => {
        return request("GET", endpoint, undefined, options);
    },

    post: async (endpoint, body = {}, options = {}) => {
        return request("POST", endpoint, body, options);
    },

    put: async (endpoint, body = {}, options = {}) => {
        return request("PUT", endpoint, body, options);
    },

    patch: async (endpoint, body = {}, options = {}) => {
        return request("PATCH", endpoint, body, options);
    },

    delete: async (endpoint, options = {}) => {
        return request("DELETE", endpoint, undefined, options);
    },
};

// =====================================
// GET TENANT DETAILS
// =====================================

export async function getTenantDetails(subdomain) {
    if (!subdomain) {
        throw new Error("Tenant subdomain is required.");
    }

    const response = await fetch(
        `${API_BASE_URL}/tenants/validate`,
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                subdomain: subdomain.toLowerCase().trim(),
            }),
        }
    );

    const data = await response.json();

    if (!response.ok) {
        throw new Error(
            data.message ||
            "Unable to fetch tenant details"
        );
    }

    return data;
}

export default api;
