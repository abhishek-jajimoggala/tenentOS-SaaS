
import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import "../css/AdminLogin.css";
import "../css/AuthBackground.css";

const themes = {
    blue: {
        primary: "#2563eb",
        sidebar: "#172554",
        background: "#eff6ff"
    },
    red: {
        primary: "#dc2626",
        sidebar: "#7f1d1d",
        background: "#fef2f2"
    },
    purple: {
        primary: "#9333ea",
        sidebar: "#581c87",
        background: "#faf5ff"
    },
    green: {
        primary: "#16a34a",
        sidebar: "#14532d",
        background: "#f0fdf4"
    },
    orange: {
        primary: "#ea580c",
        sidebar: "#7c2d12",
        background: "#fff7ed"
    },
    teal: {
        primary: "#0d9488",
        sidebar: "#134e4a",
        background: "#f0fdfa"
    },
    dark: {
        primary: "#475569",
        sidebar: "#0f172a",
        background: "#e2e8f0"
    }
};

function getStoredTenant() {
    try {
        const storedTenant = JSON.parse(
            localStorage.getItem("tenant") || "null"
        );

        const hostname = window.location.hostname.toLowerCase();

        // Direct company subdomain
        let currentSubdomain = "";

        if (hostname.endsWith(".localhost")) {
            currentSubdomain = hostname.replace(".localhost", "");
        } else if (hostname.endsWith(".tenant.com")) {
            currentSubdomain = hostname.replace(".tenant.com", "");
        }

        // Main website
        if (!currentSubdomain) {
            return storedTenant;
        }

        // Prevent using another company's stored tenant
        if (storedTenant?.subdomain === currentSubdomain) {
            return storedTenant;
        }

        return null;

    } catch {
        return null;
    }
}

function AdminLogin() {
    const location = useLocation();
    const navigate = useNavigate();

    const tenant = location.state?.tenant || getStoredTenant();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const [companyTheme, setCompanyTheme] = useState("blue");

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Admin Registration Status
    const [registrationAllowed, setRegistrationAllowed] = useState(false);
    const [checkingStatus, setCheckingStatus] = useState(true);

    // Save tenant information
    useEffect(() => {
        if (location.state?.tenant) {
            localStorage.setItem(
                "tenant",
                JSON.stringify(location.state.tenant)
            );
        }
    }, [location.state?.tenant]);

    // Fetch company theme
    useEffect(() => {
        const fetchCompanyTheme = async () => {
            if (!tenant?.subdomain) {
                setCompanyTheme("blue");
                return;
            }

            try {
                const response = await fetch(
                    `http://localhost:5000/api/tenants/theme/${tenant.subdomain}`
                );

                const data = await response.json();

                if (response.ok && data.success && themes[data.theme]) {
                    setCompanyTheme(data.theme);
                } else {
                    setCompanyTheme("blue");
                }

            } catch (error) {
                console.error("Theme fetch error:", error);
                setCompanyTheme("blue");
            }
        };

        fetchCompanyTheme();

    }, [tenant?.subdomain]);

    // Check Admin Registration Status
    useEffect(() => {
        const checkRegistrationStatus = async () => {

            if (!tenant?.subdomain) {
                setRegistrationAllowed(false);
                setCheckingStatus(false);
                return;
            }

            setCheckingStatus(true);

            try {
                const response = await fetch(
                    "http://localhost:5000/api/admin/registration-status",
                    {
                        method: "GET",
                        headers: {
                            "x-tenant-subdomain": tenant.subdomain
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || "Unable to check registration status"
                    );
                }

                // Backend response:
                // isRegistered = true  -> Hide Register
                // isRegistered = false -> Show Register

                setRegistrationAllowed(data.isRegistered === false);

            } catch (error) {
                console.error(
                    "Registration status error:",
                    error
                );

                setRegistrationAllowed(false);

            } finally {
                setCheckingStatus(false);
            }
        };

        checkRegistrationStatus();

    }, [tenant?.subdomain]);

    // Admin Login
    const handleLogin = async (e) => {
        e.preventDefault();

        setError("");

        if (!tenant?.subdomain) {
            setError(
                "Company details not found. Please select your company again."
            );
            return;
        }

        if (!email.trim() || !password) {
            setError("Please enter email and password.");
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                "http://localhost:5000/api/admin/login",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "x-tenant-subdomain": tenant.subdomain
                    },
                    body: JSON.stringify({
                        email: email.trim().toLowerCase(),
                        password
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                setError(data.message || "Admin login failed.");
                return;
            }

            // Save Admin Login Details
            localStorage.setItem("adminToken", data.token);

            localStorage.setItem(
                "admin",
                JSON.stringify(data.admin)
            );

            localStorage.setItem(
                "tenant",
                JSON.stringify(tenant)
            );

            navigate("/admin-dashboard", {
                state: {
                    tenant,
                    admin: data.admin
                }
            });

        } catch (error) {
            console.error("Admin login error:", error);

            setError(
                "Server connection failed. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    const currentTheme = themes[companyTheme] || themes.blue;

    return (
        <div
            className="admin-login-container auth-background"
            style={{
                "--company-primary": currentTheme.primary,
                "--company-sidebar": currentTheme.sidebar,
                "--company-background": currentTheme.background
            }}
        >
            <div className="admin-login-wrapper">

                {/* LEFT IMAGE PANEL */}
                <div className="admin-login-left">

                    <div className="admin-login-left-content">

                        <h1 className="admin-login-brand">
                            TenantOS
                        </h1>

                        <h2>
                            Welcome Back!
                        </h2>

                        <p>
                            Manage your company, employees and business
                            operations securely with TenantOS.
                        </p>

                        <div className="admin-login-caption">
                            Smart Business Management
                        </div>

                    </div>
                </div>

                {/* RIGHT LOGIN FORM */}
                <div className="admin-login-right">

                    <form
                        className="admin-login-form"
                        onSubmit={handleLogin}
                    >

                        <h2>
                            Admin Login
                        </h2>

                        <p className="admin-login-subtitle">
                            Login to your company administration account
                        </p>

                        {/* COMPANY DETAILS */}
                        {tenant && (
                            <div className="admin-login-company-details">

                                <p className="admin-login-company">
                                    {tenant.companyName}
                                </p>

                                <p className="admin-login-tenant-id">
                                    Tenant ID: {tenant.tenantId}
                                </p>

                            </div>
                        )}

                        {/* ERROR MESSAGE */}
                        {error && (
                            <p className="admin-login-error">
                                {error}
                            </p>
                        )}

                        {/* EMAIL */}
                        <div className="admin-login-form-group">

                            <label>
                                Email Address
                            </label>

                            <input
                                type="email"
                                placeholder="Enter admin email"
                                value={email}
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
                                required
                            />

                        </div>

                        {/* PASSWORD */}
                        <div className="admin-login-form-group">

                            <label>
                                Password
                            </label>

                            <input
                                type="password"
                                placeholder="Enter password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(e.target.value)
                                }
                                required
                            />

                        </div>

                        {/* LOGIN BUTTON */}
                        <button
                            type="submit"
                            className="admin-login-btn"
                            disabled={loading}
                        >
                            {loading ? "Logging in..." : "Login"}
                        </button>

                        {/* REGISTER OPTION */}
                        {!checkingStatus && registrationAllowed && (
                            <p className="admin-login-links">

                                Don't have an Admin account?{" "}

                                <span
                                    onClick={() =>
                                        navigate("/admin-register", {
                                            state: { tenant }
                                        })
                                    }
                                >
                                    Register
                                </span>

                            </p>
                        )}

                        {/* FORGOT PASSWORD */}
                        <p className="admin-login-links">

                            <span
                                onClick={() =>
                                    navigate(
                                        "/admin-forgot-password",
                                        {
                                            state: { tenant }
                                        }
                                    )
                                }
                            >
                                Forgot Password?
                            </span>

                        </p>

                        {/* BACK TO HOME */}
                        <button
                            type="button"
                            className="admin-login-back"
                            onClick={() => {

                                const hostname =
                                    window.location.hostname.toLowerCase();

                                const protocol =
                                    window.location.protocol;

                                const port =
                                    window.location.port;

                                let mainDomain = "";

                                if (hostname.endsWith(".localhost")) {
                                    mainDomain = "localhost";

                                } else if (
                                    hostname.endsWith(".tenant.com")
                                ) {
                                    mainDomain = "tenant.com";

                                } else {
                                    navigate("/");
                                    return;
                                }

                                window.location.href =
                                    `${protocol}//${mainDomain}${port ? `:${port}` : ""}/`;

                            }}
                        >
                            Back to Home
                        </button>

                    </form>

                </div>

            </div>
        </div>
    );
}

export default AdminLogin;
