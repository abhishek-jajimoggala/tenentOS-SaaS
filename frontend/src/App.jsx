
import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

import { useEffect, useState } from "react";

import Home from "./components/Home";

import "./App.css";
import "./css/AuthBackground.css";

import CompanyProfile from "./pages/CompanyProfile";

import EmployeeLogin from "./components/EmployeeLogin";
import EmployeeRegister from "./components/EmployeeRegister";
import EmployeeOTP from "./components/EmployeeOTP";
import EmployeeCompleteProfile from "./components/EmployeeCompleteProfile";
import EmployeeDashboard from "./components/EmployeeDashboard";
import EmployeeForgotPassword from "./components/EmployeeForgotPassword";
import EmployeeProfile from "./components/EmployeeProfile";

import AdminLogin from "./components/AdminLogin";
import AdminRegister from "./components/AdminRegister";
import AdminDashboard from "./components/AdminDashboard";
import AdminForgotPassword from "./components/AdminForgotPassword";

import SuperAdminLogin from "./components/SuperAdminLogin";
import SuperAdminDashboard from "./components/SuperAdminDashboard";

import { ThemeProvider } from "./context/ThemeContext";

// =====================================
// APP
// =====================================

function App() {

    const [tenant, setTenant] = useState(null);
    const [tenantLoading, setTenantLoading] = useState(true);
    const [tenantError, setTenantError] = useState("");

    // =====================================
    // TENANT VALIDATION
    // =====================================

    useEffect(() => {

        const hostname = window.location.hostname.toLowerCase();

        // Main website
        if (
            hostname === "localhost" ||
            hostname === "127.0.0.1" ||
            hostname === "tenant.com" ||
            hostname === "www.tenant.com"
        ) {
            setTenantLoading(false);
            return;
        }

        // Extract company subdomain
        let subdomain = "";

        if (hostname.endsWith(".localhost")) {
            subdomain = hostname.replace(".localhost", "");
        } else if (hostname.endsWith(".tenant.com")) {
            subdomain = hostname.replace(".tenant.com", "");
        }

        // Invalid tenant subdomain
        if (!subdomain || subdomain.includes(".")) {
            setTenantError("Invalid company URL");
            setTenantLoading(false);
            return;
        }

        // Validate tenant with backend
        const validateTenant = async () => {

            try {

                const response = await fetch(
                    "http://localhost:5000/api/tenants/validate",
                    {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json"
                        },
                        body: JSON.stringify({
                            subdomain
                        })
                    }
                );

                const data = await response.json();

                if (!response.ok || !data.success) {
                    throw new Error(
                        data.message || "Company not found"
                    );
                }

                setTenant(data.tenant);

                localStorage.setItem(
                    "tenant",
                    JSON.stringify(data.tenant)
                );

            } catch (error) {

                setTenantError(error.message);

            } finally {

                setTenantLoading(false);
            }
        };

        validateTenant();

    }, []);

    // =====================================
    // CHECK MAIN WEBSITE
    // =====================================

    const hostname = window.location.hostname.toLowerCase();

    const isMainWebsite =
        hostname === "localhost" ||
        hostname === "127.0.0.1" ||
        hostname === "tenant.com" ||
        hostname === "www.tenant.com";

    // =====================================
    // TENANT LOADING
    // =====================================

    if (!isMainWebsite && tenantLoading) {
        return <h2>Loading Company Workspace...</h2>;
    }

    // =====================================
    // TENANT ERROR
    // =====================================

    if (!isMainWebsite && tenantError) {
        return <h2>{tenantError}</h2>;
    }

    // =====================================
    // COMPANY SUBDOMAIN ROUTES
    // =====================================

    if (!isMainWebsite && tenant) {

        return (
            <ThemeProvider tenant={tenant}>

                <BrowserRouter>

                    <Routes>

                        {/* ADMIN ROUTES */}

                        <Route
                            path="/admin-login"
                            element={<AdminLogin />}
                        />

                        <Route
                            path="/admin-register"
                            element={<AdminRegister />}
                        />

                        <Route
                            path="/admin-dashboard"
                            element={<AdminDashboard />}
                        />

                        <Route
                            path="/admin-forgot-password"
                            element={<AdminForgotPassword />}
                        />

                        <Route
                            path="/company-profile"
                            element={<CompanyProfile />}
                        />

                        {/* EMPLOYEE ROUTES */}

                        <Route
                            path="/employee-login"
                            element={<EmployeeLogin />}
                        />

                        <Route
                            path="/employee-register"
                            element={<EmployeeRegister />}
                        />

                        <Route
                            path="/employee-otp"
                            element={<EmployeeOTP />}
                        />

                        <Route
                            path="/employee-complete-profile"
                            element={<EmployeeCompleteProfile />}
                        />

                        <Route
                            path="/employee-dashboard"
                            element={<EmployeeDashboard />}
                        />

                        <Route
                            path="/employee-profile"
                            element={<EmployeeProfile />}
                        />

                        <Route
                            path="/forgot-password"
                            element={<EmployeeForgotPassword />}
                        />

                        {/* INVALID COMPANY PAGE */}

                        <Route
                            path="*"
                            element={<h2>Company Page Not Found</h2>}
                        />

                    </Routes>

                </BrowserRouter>

            </ThemeProvider>
        );
    }

    // =====================================
    // MAIN TENANTOS WEBSITE ROUTES
    // =====================================

    return (

        <ThemeProvider tenant={tenant}>

            <BrowserRouter>

                <Routes>

                    {/* HOME */}

                    <Route
                        path="/"
                        element={<Home />}
                    />

                    {/* EMPLOYEE */}

                    <Route
                        path="/employee-login"
                        element={<EmployeeLogin />}
                    />

                    <Route
                        path="/employee-register"
                        element={<EmployeeRegister />}
                    />

                    <Route
                        path="/employee-otp"
                        element={<EmployeeOTP />}
                    />

                    <Route
                        path="/employee-complete-profile"
                        element={<EmployeeCompleteProfile />}
                    />

                    <Route
                        path="/employee-dashboard"
                        element={<EmployeeDashboard />}
                    />

                    <Route
                        path="/forgot-password"
                        element={<EmployeeForgotPassword />}
                    />

                    <Route
                        path="/employee-profile"
                        element={<EmployeeProfile />}
                    />

                    {/* ADMIN */}

                    <Route
                        path="/admin-forgot-password"
                        element={<AdminForgotPassword />}
                    />

                    <Route
                        path="/admin-login"
                        element={<AdminLogin />}
                    />

                    <Route
                        path="/admin-register"
                        element={<AdminRegister />}
                    />

                    <Route
                        path="/admin-dashboard"
                        element={<AdminDashboard />}
                    />

                    {/* SUPER ADMIN */}

                    <Route
                        path="/super-admin-login"
                        element={<SuperAdminLogin />}
                    />

                    <Route
                        path="/super-admin-dashboard"
                        element={<SuperAdminDashboard />}
                    />

                    {/* COMPANY PROFILE */}

                    <Route
                        path="/company-profile"
                        element={<CompanyProfile />}
                    />

                </Routes>

            </BrowserRouter>

        </ThemeProvider>
    );
}

export default App;
