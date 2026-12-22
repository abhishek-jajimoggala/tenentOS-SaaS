
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";
import "../css/CompanyProfile.css";

// =====================================
// BACKEND API URL
// =====================================

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL ||
    "http://localhost:5000";

// =====================================
// COMPANY PROFILE COMPONENT
// =====================================

const CompanyProfile = () => {

    const navigate = useNavigate();

    const {
        logo,
        companyName
    } = useTheme();

    // =====================================
    // STATES
    // =====================================

    const [selectedFile, setSelectedFile] = useState(null);

    const [preview, setPreview] = useState(logo || "");

    const [uploading, setUploading] = useState(false);

    const [message, setMessage] = useState("");

    const [error, setError] = useState("");

    // =====================================
    // GET TENANT DETAILS
    // =====================================

    const tenant = JSON.parse(
        localStorage.getItem("tenant") || "null"
    );

    const token = localStorage.getItem("adminToken");

    // =====================================
    // SELECT LOGO
    // =====================================

    const handleFileChange = (e) => {

        const file = e.target.files?.[0];

        setMessage("");
        setError("");

        if (!file) {
            return;
        }

        const allowedTypes = [
            "image/png",
            "image/jpeg",
            "image/jpg",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {

            setError(
                "Only PNG, JPG, JPEG and WEBP files are allowed."
            );

            e.target.value = "";
            setSelectedFile(null);

            return;
        }

        if (file.size > 2 * 1024 * 1024) {

            setError(
                "Logo size must be less than 2 MB."
            );

            e.target.value = "";
            setSelectedFile(null);

            return;
        }

        setSelectedFile(file);

        // Preview selected image
        const previewUrl = URL.createObjectURL(file);

        setPreview(previewUrl);
    };

    // =====================================
    // UPLOAD COMPANY LOGO
    // =====================================

    const handleUpload = async () => {

        if (!selectedFile) {

            setError("Please select a company logo first.");

            return;
        }

        if (!tenant?.subdomain) {

            setError("Tenant details not found. Please login again.");

            return;
        }

        if (!token) {

            setError("Admin token not found. Please login again.");

            return;
        }

        try {

            setUploading(true);

            setMessage("");
            setError("");

            const formData = new FormData();

            formData.append("logo", selectedFile);

            const response = await fetch(
                `${API_BASE_URL}/api/tenants/branding/logo`,
                {
                    method: "PUT",

                    headers: {
                        Authorization: `Bearer ${token}`,
                        "x-tenant-subdomain": tenant.subdomain
                    },

                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {

                throw new Error(
                    data.message ||
                    "Unable to upload company logo."
                );
            }

            // Backend returned logo URL
            const logoUrl = data.logoUrl
                ? data.logoUrl.startsWith("http")
                    ? data.logoUrl
                    : `${API_BASE_URL}${data.logoUrl}`
                : "";

            setPreview(logoUrl);

            setSelectedFile(null);

            setMessage(
                "Company logo uploaded successfully!"
            );

            // Refresh dashboard/theme to display updated logo
            setTimeout(() => {
                window.location.href = "/admin-dashboard";
            }, 1000);

        } catch (err) {

            setError(
                err.message ||
                "Something went wrong while uploading logo."
            );

        } finally {

            setUploading(false);
        }
    };

    // =====================================
    // BACK TO DASHBOARD
    // =====================================

    const handleBack = () => {

        navigate("/admin-dashboard");
    };

    // =====================================
    // UI
    // =====================================

    return (

        <div className="company-profile-container">

            <div className="company-profile-card">

                <h1>
                    Company Profile
                </h1>

                <hr />

                {/* COMPANY NAME */}

                <div className="company-profile-info">

                    <h2>
                        {companyName || tenant?.companyName || "Company"}
                    </h2>

                </div>

                {/* LOGO PREVIEW */}

                <div className="company-logo-preview">

                    {preview ? (

                        <img
                            src={preview}
                            alt="Company Logo"
                            className="company-logo-image"
                            onError={() => {
                                setPreview("");
                            }}
                        />

                    ) : (

                        <div className="company-logo-placeholder">

                            <span>
                                Company Logo
                            </span>

                        </div>

                    )}

                </div>

                {/* SELECT LOGO */}

                <div className="company-logo-upload-section">

                    <input
                        type="file"
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        onChange={handleFileChange}
                    />

                    <p className="company-logo-hint">
                        Allowed: PNG, JPG, JPEG, WEBP.
                        Maximum size: 2 MB.
                    </p>

                </div>

                {/* SUCCESS MESSAGE */}

                {message && (

                    <div className="company-profile-success">

                        {message}

                    </div>

                )}

                {/* ERROR MESSAGE */}

                {error && (

                    <div className="company-profile-error">

                        {error}

                    </div>

                )}

                {/* UPLOAD BUTTON */}

                <button
                    type="button"
                    className="company-logo-upload-btn"
                    onClick={handleUpload}
                    disabled={uploading || !selectedFile}
                >

                    {uploading
                        ? "Uploading Logo..."
                        : "Upload Company Logo"}

                </button>

                {/* BACK BUTTON */}

                <button
                    type="button"
                    className="company-profile-back-btn"
                    onClick={handleBack}
                >

                    Back to Dashboard

                </button>

            </div>

        </div>

    );
};

export default CompanyProfile;
