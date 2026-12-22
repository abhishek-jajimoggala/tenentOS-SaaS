
import React from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import "./Navbar.css";

const Navbar = ({
    type = "dashboard",
    companyName,
    userName,
    role,
    onLogout
}) => {

    const navigate = useNavigate();

    const {
        logo,
        companyName: themeCompanyName
    } = useTheme();

    const displayCompanyName =
        companyName ||
        themeCompanyName ||
        "TenantOS Company";

    // =====================================
    // SCROLL TO HOME SECTION
    // =====================================

    const scrollToSection = (id) => {

        navigate("/");

        setTimeout(() => {

            document.getElementById(id)?.scrollIntoView({
                behavior: "smooth"
            });

        }, 100);
    };

    // =====================================
    // COMPANY LOGO
    // =====================================

    const CompanyLogo = ({ className }) => {

        if (logo) {
            return (
                <img
                    src={logo}
                    alt={`${displayCompanyName} Logo`}
                    className={className}
                    onError={(e) => {
                        e.currentTarget.style.display = "none";
                    }}
                />
            );
        }

        return (
            <div className="navbar-logo">
                ≋
            </div>
        );
    };

    // =====================================
    // AUTH NAVBAR
    // =====================================

    if (type === "auth") {

        return (
            <header className="navbar auth-navbar">

                <div
                    className="navbar-brand"
                    onClick={() => navigate("/")}
                >

                    <CompanyLogo className="navbar-company-logo" />

                    <span>
                        {displayCompanyName}
                    </span>

                </div>

                <nav className="navbar-links">

                    <a onClick={() => scrollToSection("home")}>
                        Home
                    </a>

                    <a onClick={() => scrollToSection("about")}>
                        About
                    </a>

                    <a onClick={() => scrollToSection("features")}>
                        Features
                    </a>

                    <a onClick={() => scrollToSection("solutions")}>
                        Solutions
                    </a>

                    <a onClick={() => scrollToSection("contact")}>
                        Contact
                    </a>

                </nav>

                <button
                    className="navbar-start-button"
                    onClick={() => scrollToSection("get-started")}
                >
                    Get Started
                </button>

            </header>
        );
    }

    // =====================================
    // DASHBOARD NAVBAR
    // =====================================

    return (
        <header className="navbar dashboard-navbar">

            <div className="dashboard-company-brand">

                {logo && (
                    <img
                        src={logo}
                        alt={`${displayCompanyName} Logo`}
                        className="dashboard-company-logo"
                        onError={(e) => {
                            e.currentTarget.style.display = "none";
                        }}
                    />
                )}

                <h2 className="dashboard-company-title">
                    {displayCompanyName}
                </h2>

            </div>

            <div className="dashboard-user-section">

                <span className="dashboard-user-info">
                    {userName || "User"} ({role || "Member"})
                </span>

                <button
                    onClick={onLogout}
                    className="dashboard-logout-btn"
                >
                    Logout
                </button>

            </div>

        </header>
    );
};

export default Navbar;
