
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Navbar from "./Navbar";

const API_URL = "http://localhost:5000/api";
const API_BASE_URL = "http://localhost:5000";

const themeColors = {
    blue: { primary: "#2563eb", sidebar: "#172554", background: "#eff6ff" },
    red: { primary: "#dc2626", sidebar: "#7f1d1d", background: "#fef2f2" },
    green: { primary: "#059669", sidebar: "#064e3b", background: "#ecfdf5" },
    purple: { primary: "#7c3aed", sidebar: "#3b0764", background: "#f5f3ff" },
    orange: { primary: "#ea580c", sidebar: "#7c2d12", background: "#fff7ed" },
    teal: { primary: "#0d9488", sidebar: "#134e4a", background: "#f0fdfa" },
    dark: { primary: "#475569", sidebar: "#0f172a", background: "#f1f5f9" }
};

const menuItems = [
    { name: "Dashboard", icon: "▦" },
    { name: "My Projects", icon: "▣" },
    { name: "Attendance", icon: "◷" },
    { name: "Leave Request", icon: "▤" },
    { name: "My Tasks", icon: "✓" },
    { name: "Profile", icon: "♙" },
    { name: "Reports", icon: "▥" },
    { name: "Settings", icon: "⚙" }
];

const EmployeeProfile = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const fileInputRef = useRef(null);

    const tenant =
        location.state?.tenant ||
        JSON.parse(localStorage.getItem("tenant") || "null");

    const [profile, setProfile] = useState({
        employeeId: "",
        fullName: "",
        username: "",
        email: "",
        phoneNumber: "",
        role: "",
        department: "",
        designation: "",
        joiningDate: "",
        profileImage: "",
        dateOfBirth: "",
        gender: "",
        address: "",
        githubUrl: "",
        linkedinUrl: "",
        status: "Active"
    });

    const [editProfile, setEditProfile] = useState({
        fullName: "",
        phoneNumber: "",
        dateOfBirth: "",
        gender: "",
        address: "",
        githubUrl: "",
        linkedinUrl: ""
    });

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [companyTheme, setCompanyTheme] = useState("blue");
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const colors = themeColors[companyTheme] || themeColors.blue;

    const token = localStorage.getItem("employeeToken");

    const authHeaders = {
        Authorization: `Bearer ${token}`,
        ...(tenant?.subdomain && {
            "x-tenant-subdomain": tenant.subdomain
        })
    };

    const getImageUrl = (imagePath) => {
        if (!imagePath) return "";

        if (imagePath.startsWith("http")) {
            return imagePath;
        }

        return `${API_BASE_URL}${imagePath.startsWith("/") ? "" : "/"}${imagePath}`;
    };

    const getInitials = (name) => {
        if (!name) return "E";

        return name
            .trim()
            .split(/\s+/)
            .slice(0, 2)
            .map(word => word[0]?.toUpperCase())
            .join("");
    };

    const formatDate = (date) => {
        if (!date) return "Not provided";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return date;
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    useEffect(() => {
        if (!token) {
            navigate("/employee-login");
            return;
        }

        fetchProfile();
        fetchCompanyTheme();
    }, []);

    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/employees/my-profile`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        ...authHeaders
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load profile");
            }

            const employee =
                data.employee || data.profile || data.data || data;

            const profileData = {
                employeeId: employee.employeeId || "",
                fullName: employee.fullName || "",
                username: employee.username || "",
                email: employee.email || "",
                phoneNumber: employee.phoneNumber || "",
                role: employee.role || "Employee",
                department: employee.department || "",
                designation: employee.designation || "",
                joiningDate: employee.joiningDate || "",
                profileImage: employee.profileImage || "",
                dateOfBirth: employee.dateOfBirth || "",
                gender: employee.gender || "",
                address: employee.address || "",
                githubUrl: employee.githubUrl || "",
                linkedinUrl: employee.linkedinUrl || "",
                status: employee.status || "Active"
            };

            setProfile(profileData);

            setEditProfile({
                fullName: profileData.fullName,
                phoneNumber: profileData.phoneNumber,
                dateOfBirth: profileData.dateOfBirth
                    ? profileData.dateOfBirth.substring(0, 10)
                    : "",
                gender: profileData.gender,
                address: profileData.address,
                githubUrl: profileData.githubUrl,
                linkedinUrl: profileData.linkedinUrl
            });
        } catch (err) {
            setError(err.message || "Failed to load employee profile");
        } finally {
            setLoading(false);
        }
    };

    const fetchCompanyTheme = async () => {
        try {
            if (!tenant?.subdomain) return;

            const response = await fetch(
                `${API_URL}/tenants/theme/${tenant.subdomain}`,
                {
                    method: "GET",
                    headers: {
                        "Content-Type": "application/json",
                        ...authHeaders
                    }
                }
            );

            const data = await response.json();

            if (response.ok) {
                const theme =
                    data.theme ||
                    data.companyTheme ||
                    data.data?.theme ||
                    "blue";

                if (themeColors[theme]) {
                    setCompanyTheme(theme);
                }
            }
        } catch (err) {
            console.error("Company theme load failed:", err.message);
        }
    };

    const handleMenuClick = (item) => {
        setSidebarOpen(false);

        if (item.name === "Profile") {
            return;
        }

        navigate("/employee-dashboard", {
            state: {
                tenant,
                activePage: item.name
            }
        });
    };

    const handleEdit = () => {
        setEditProfile({
            fullName: profile.fullName,
            phoneNumber: profile.phoneNumber,
            dateOfBirth: profile.dateOfBirth
                ? profile.dateOfBirth.substring(0, 10)
                : "",
            gender: profile.gender,
            address: profile.address,
            githubUrl: profile.githubUrl,
            linkedinUrl: profile.linkedinUrl
        });

        setIsEditing(true);
        setError("");
        setSuccess("");
    };

    const handleCancel = () => {
        setIsEditing(false);
        setError("");

        setEditProfile({
            fullName: profile.fullName,
            phoneNumber: profile.phoneNumber,
            dateOfBirth: profile.dateOfBirth
                ? profile.dateOfBirth.substring(0, 10)
                : "",
            gender: profile.gender,
            address: profile.address,
            githubUrl: profile.githubUrl,
            linkedinUrl: profile.linkedinUrl
        });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setEditProfile(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const response = await fetch(
                `${API_URL}/employees/update-profile`,
                {
                    method: "PUT",
                    headers: {
                        "Content-Type": "application/json",
                        ...authHeaders
                    },
                    body: JSON.stringify({
                        fullName: editProfile.fullName,
                        phoneNumber: editProfile.phoneNumber,
                        dateOfBirth: editProfile.dateOfBirth,
                        gender: editProfile.gender,
                        address: editProfile.address,
                        githubUrl: editProfile.githubUrl,
                        linkedinUrl: editProfile.linkedinUrl
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Profile update failed");
            }

            setProfile(prev => ({
                ...prev,
                ...editProfile
            }));

            setIsEditing(false);
            setSuccess("Profile updated successfully!");
        } catch (err) {
            setError(err.message || "Unable to update profile");
        } finally {
            setSaving(false);
        }
    };

    const handleImageUpload = async (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp"
        ];

        if (!allowedTypes.includes(file.type)) {
            setError("Only JPG, PNG and WEBP images are allowed");
            e.target.value = "";
            return;
        }

        if (file.size > 2 * 1024 * 1024) {
            setError("Image size must be less than 2 MB");
            e.target.value = "";
            return;
        }

        try {
            setUploading(true);
            setError("");
            setSuccess("");

            const formData = new FormData();
            formData.append("profileImage", file);

            const response = await fetch(
                `${API_URL}/employees/upload-profile-image`,
                {
                    method: "POST",
                    headers: authHeaders,
                    body: formData
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Image upload failed");
            }

            const imagePath =
                data.profileImage ||
                data.employee?.profileImage ||
                data.data?.profileImage;

            if (!imagePath) {
                throw new Error(
                    "Upload succeeded but image path was not returned"
                );
            }

            setProfile(prev => ({
                ...prev,
                profileImage: imagePath
            }));

            setSuccess("Profile image updated successfully!");
        } catch (err) {
            setError(err.message || "Failed to upload profile image");
        } finally {
            setUploading(false);

            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("employeeToken");
        localStorage.removeItem("employee");

        navigate("/employee-login", {
            state: { tenant },
            replace: true
        });
    };

    const inputStyle = {
        width: "100%",
        padding: "12px 14px",
        border: "1px solid #dbe3ef",
        borderRadius: "10px",
        outline: "none",
        fontSize: "14px",
        background: "#fff",
        color: "#1e293b",
        boxSizing: "border-box"
    };

    const labelStyle = {
        display: "block",
        fontSize: "12px",
        fontWeight: "700",
        color: "#64748b",
        marginBottom: "8px",
        textTransform: "uppercase",
        letterSpacing: "0.5px"
    };

    const detailItem = (label, value) => (
        <div className="profile-detail-item">
            <label style={labelStyle}>{label}</label>
            <div style={{
                fontSize: "15px",
                color: "#1e293b",
                fontWeight: "500",
                overflowWrap: "anywhere"
            }}>
                {value || "Not provided"}
            </div>
        </div>
    );

    const editItem = (label, name, type = "text") => (
        <div className="profile-edit-item">
            <label style={labelStyle}>{label}</label>
            <input
                type={type}
                name={name}
                value={editProfile[name] || ""}
                onChange={handleChange}
                style={inputStyle}
            />
        </div>
    );

    if (loading) {
        return (
            <div className="employee-dashboard-loading">
                <div className="employee-loader"></div>
                <h2>Loading Employee Profile...</h2>
            </div>
        );
    }

    return (
        <div
            className="employee-dashboard-page profile-dashboard-layout"
            style={{
                "--company-primary": colors.primary,
                "--company-sidebar": colors.sidebar,
                "--company-background": colors.background
            }}
        >
            <Navbar
                type="dashboard"
                companyName={tenant?.companyName || "TenantOS"}
                userName={profile.fullName || "Employee"}
                role="Employee"
                onLogout={handleLogout}
            />

            <div className="employee-app-layout">

                {sidebarOpen && (
                    <div
                        className="employee-sidebar-overlay"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* LEFT SIDEBAR */}

                <aside className={`employee-sidebar ${
                    sidebarOpen ? "sidebar-open" : ""
                }`}>

                    <div className="employee-sidebar-brand">
                        <div className="employee-brand-logo">T</div>

                        <div>
                            <h2>TenantOS</h2>
                            <p>Employee Workspace</p>
                        </div>
                    </div>

                    <div className="employee-sidebar-label">
                        WORKSPACE
                    </div>

                    <nav className="employee-sidebar-menu">
                        {menuItems.map(item => (
                            <button
                                key={item.name}
                                className={`employee-menu-item ${
                                    item.name === "Profile" ? "active" : ""
                                }`}
                                onClick={() => handleMenuClick(item)}
                            >
                                <span className="employee-menu-icon">
                                    {item.icon}
                                </span>

                                <span>{item.name}</span>

                                {item.name === "Profile" && (
                                    <span className="employee-menu-active-dot" />
                                )}
                            </button>
                        ))}
                    </nav>

                    <div className="employee-sidebar-bottom">

                        <div className="employee-sidebar-help">
                            <div className="employee-help-icon">?</div>

                            <div>
                                <strong>Need help?</strong>
                                <p>Contact your administrator</p>
                            </div>
                        </div>

                        <button
                            className="employee-logout-button"
                            onClick={handleLogout}
                        >
                            <span>⇥</span> Logout
                        </button>
                    </div>
                </aside>

                {/* RIGHT MAIN CONTENT */}

                <main className="employee-main-content">

                    <div className="employee-topbar">

                        <button
                            className="employee-mobile-menu"
                            onClick={() => setSidebarOpen(!sidebarOpen)}
                        >
                            ☰
                        </button>

                        <div className="employee-breadcrumb">
                            Workspace <span>/</span>
                            <strong>Profile</strong>
                        </div>

                        <div className="employee-topbar-right">
                            <div className="employee-company-chip">
                                <span className="employee-company-dot" />
                                {tenant?.companyName || "My Company"}
                            </div>

                            <div className="employee-topbar-avatar">
                                {getInitials(profile.fullName)}
                            </div>
                        </div>
                    </div>

                    <div className="employee-page-body">

                        {/* PROFILE PAGE HEADER */}

                        <section className="profile-page-heading">
                            <div>
                                <span className="employee-eyebrow">
                                    EMPLOYEE WORKSPACE
                                </span>

                                <h1>My Profile</h1>

                                <p>
                                    Manage your personal information
                                    and employee details.
                                </p>
                            </div>

                            <div className="profile-heading-badge">
                                <span className="employee-status-dot" />
                                {profile.status || "Active Employee"}
                            </div>
                        </section>

                        {error && (
                            <div className="profile-alert profile-alert-error">
                                {error}
                            </div>
                        )}

                        {success && (
                            <div className="profile-alert profile-alert-success">
                                {success}
                            </div>
                        )}

                        <div className="profile-content-grid">

                            {/* LEFT PROFILE CARD */}

                            <div className="profile-left-card">

                                <div className="profile-avatar">
                                    {profile.profileImage ? (
                                        <img
                                            src={getImageUrl(profile.profileImage)}
                                            alt="Employee profile"
                                        />
                                    ) : (
                                        getInitials(profile.fullName)
                                    )}
                                </div>

                                <h2>
                                    {profile.fullName || "Employee"}
                                </h2>

                                <p className="profile-designation">
                                    {profile.designation ||
                                        profile.role ||
                                        "Employee"}
                                </p>

                                <span className="profile-status-badge">
                                    {profile.status || "Active Employee"}
                                </span>

                                <div className="profile-left-details">
                                    <div>
                                        <label style={labelStyle}>
                                            Employee ID
                                        </label>
                                        <strong>
                                            {profile.employeeId || "Not assigned"}
                                        </strong>
                                    </div>

                                    <div>
                                        <label style={labelStyle}>
                                            Department
                                        </label>
                                        <strong>
                                            {profile.department || "Not assigned"}
                                        </strong>
                                    </div>

                                    <div>
                                        <label style={labelStyle}>
                                            Joining Date
                                        </label>
                                        <strong>
                                            {formatDate(profile.joiningDate)}
                                        </strong>
                                    </div>
                                </div>

                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    accept="image/jpeg,image/png,image/webp"
                                    onChange={handleImageUpload}
                                    style={{ display: "none" }}
                                />

                                <button
                                    className="profile-photo-button"
                                    onClick={() => fileInputRef.current?.click()}
                                    disabled={uploading}
                                >
                                    {uploading
                                        ? "Uploading image..."
                                        : "📷 Change Profile Photo"}
                                </button>

                                <p className="profile-photo-hint">
                                    JPG, PNG or WEBP · Maximum 2 MB
                                </p>
                            </div>

                            {/* RIGHT DETAILS */}

                            <div className="profile-right-content">

                                {/* PERSONAL INFORMATION */}

                                <section className="profile-info-panel">

                                    <div className="profile-panel-heading">
                                        <div>
                                            <h2>Personal Information</h2>
                                            <p>
                                                Your personal contact
                                                and profile details
                                            </p>
                                        </div>

                                        {!isEditing && (
                                            <button
                                                className="profile-edit-button"
                                                onClick={handleEdit}
                                            >
                                                ✎ Edit Profile
                                            </button>
                                        )}
                                    </div>

                                    {isEditing ? (
                                        <>
                                            <div className="profile-details-grid">

                                                {editItem("Full Name", "fullName")}
                                                {editItem("Phone Number", "phoneNumber")}
                                                {editItem("Date of Birth", "dateOfBirth", "date")}

                                                <div className="profile-edit-item">
                                                    <label style={labelStyle}>
                                                        Gender
                                                    </label>

                                                    <select
                                                        name="gender"
                                                        value={editProfile.gender || ""}
                                                        onChange={handleChange}
                                                        style={inputStyle}
                                                    >
                                                        <option value="">
                                                            Select Gender
                                                        </option>
                                                        <option value="Male">
                                                            Male
                                                        </option>
                                                        <option value="Female">
                                                            Female
                                                        </option>
                                                        <option value="Other">
                                                            Other
                                                        </option>
                                                    </select>
                                                </div>

                                                {editItem("GitHub URL", "githubUrl")}
                                                {editItem("LinkedIn URL", "linkedinUrl")}

                                            </div>

                                            <div className="profile-address-edit">
                                                <label style={labelStyle}>
                                                    Address
                                                </label>

                                                <textarea
                                                    name="address"
                                                    value={editProfile.address || ""}
                                                    onChange={handleChange}
                                                    rows={3}
                                                    style={{
                                                        ...inputStyle,
                                                        resize: "vertical"
                                                    }}
                                                />
                                            </div>

                                            <div className="profile-action-buttons">

                                                <button
                                                    className="profile-cancel-button"
                                                    onClick={handleCancel}
                                                    disabled={saving}
                                                >
                                                    Cancel
                                                </button>

                                                <button
                                                    className="profile-save-button"
                                                    onClick={handleSave}
                                                    disabled={saving}
                                                >
                                                    {saving
                                                        ? "Saving..."
                                                        : "Save Changes"}
                                                </button>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="profile-details-grid">

                                                {detailItem("Full Name", profile.fullName)}
                                                {detailItem("Email Address", profile.email)}
                                                {detailItem("Phone Number", profile.phoneNumber)}
                                                {detailItem("Username", profile.username)}
                                                {detailItem("Date of Birth", formatDate(profile.dateOfBirth))}
                                                {detailItem("Gender", profile.gender)}
                                                {detailItem("GitHub", profile.githubUrl)}
                                                {detailItem("LinkedIn", profile.linkedinUrl)}

                                            </div>

                                            <div className="profile-address-display">
                                                {detailItem("Address", profile.address)}
                                            </div>
                                        </>
                                    )}
                                </section>

                                {/* COMPANY INFORMATION */}

                                <section className="profile-info-panel">

                                    <div className="profile-panel-heading">
                                        <div>
                                            <h2>Company Information</h2>
                                            <p>
                                                Your employment
                                                and company details
                                            </p>
                                        </div>

                                        <div className="profile-company-icon">
                                            ▤
                                        </div>
                                    </div>

                                    <div className="profile-details-grid">

                                        {detailItem(
                                            "Company",
                                            tenant?.companyName || tenant?.name
                                        )}

                                        {detailItem("Employee Role", profile.role)}

                                        {detailItem("Department", profile.department)}

                                        {detailItem("Designation", profile.designation)}

                                        {detailItem("Employee ID", profile.employeeId)}

                                        {detailItem(
                                            "Joining Date",
                                            formatDate(profile.joiningDate)
                                        )}

                                        {detailItem(
                                            "Workspace",
                                            tenant?.subdomain
                                        )}

                                    </div>
                                </section>

                            </div>
                        </div>
                    </div>
                </main>
            </div>

            {/* PROFILE PAGE CSS */}

            <style>{`

                .profile-dashboard-layout {
                    min-height: 100vh;
                    font-family: Inter, Arial, sans-serif;
                }

                .profile-dashboard-layout .employee-page-body {
                    padding: 30px;
                }

                .profile-page-heading {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 20px;
                    margin-bottom: 28px;
                }

                .profile-page-heading h1 {
                    font-size: 32px;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 10px 0;
                }

                .profile-page-heading p {
                    font-size: 14px;
                    color: #64748b;
                    margin: 0;
                }

                .profile-heading-badge {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    padding: 12px 18px;
                    border: 1px solid #e2e8f0;
                    background: #fff;
                    border-radius: 30px;
                    font-size: 13px;
                    font-weight: 700;
                    color: #334155;
                }

                .profile-heading-badge .employee-status-dot {
                    width: 9px;
                    height: 9px;
                    border-radius: 50%;
                    background: #22c55e;
                }

                .profile-alert {
                    padding: 15px 18px;
                    border-radius: 12px;
                    margin-bottom: 22px;
                    font-size: 14px;
                    font-weight: 600;
                }

                .profile-alert-error {
                    background: #fef2f2;
                    color: #b91c1c;
                    border: 1px solid #fecaca;
                }

                .profile-alert-success {
                    background: #ecfdf5;
                    color: #047857;
                    border: 1px solid #a7f3d0;
                }

                .profile-content-grid {
                    display: grid;
                    grid-template-columns: 300px minmax(0, 1fr);
                    gap: 25px;
                    align-items: start;
                }

                .profile-left-card,
                .profile-info-panel {
                    background: #fff;
                    border-radius: 20px;
                    padding: 28px;
                    border: 1px solid #e8edf5;
                    box-shadow: 0 8px 30px rgba(15,23,42,0.04);
                }

                .profile-left-card {
                    text-align: center;
                    position: sticky;
                    top: 25px;
                }

                .profile-avatar {
                    width: 120px;
                    height: 120px;
                    margin: 0 auto 18px;
                    border-radius: 50%;
                    overflow: hidden;
                    border: 5px solid var(--company-background);
                    background: var(--company-primary);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 38px;
                    font-weight: 800;
                }

                .profile-avatar img {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                }

                .profile-left-card h2 {
                    font-size: 22px;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 0 0 8px;
                    overflow-wrap: anywhere;
                }

                .profile-designation {
                    font-size: 14px;
                    color: #64748b;
                    margin-bottom: 15px;
                }

                .profile-status-badge {
                    display: inline-block;
                    background: var(--company-background);
                    color: var(--company-primary);
                    padding: 8px 16px;
                    border-radius: 25px;
                    font-size: 12px;
                    font-weight: 800;
                }

                .profile-left-details {
                    border-top: 1px solid #edf1f7;
                    margin-top: 25px;
                    padding-top: 22px;
                    text-align: left;
                }

                .profile-left-details > div {
                    margin-bottom: 20px;
                }

                .profile-left-details strong {
                    font-size: 14px;
                    color: #1e293b;
                }

                .profile-photo-button {
                    width: 100%;
                    padding: 13px;
                    margin-top: 20px;
                    border-radius: 10px;
                    border: none;
                    background: var(--company-primary);
                    color: white;
                    font-size: 14px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .profile-photo-button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .profile-photo-hint {
                    font-size: 11px;
                    color: #94a3b8;
                    margin-top: 10px;
                }

                .profile-right-content {
                    display: flex;
                    flex-direction: column;
                    gap: 22px;
                    min-width: 0;
                }

                .profile-panel-heading {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 15px;
                    margin-bottom: 28px;
                }

                .profile-panel-heading h2 {
                    font-size: 21px;
                    font-weight: 800;
                    color: #0f172a;
                    margin: 0 0 8px;
                }

                .profile-panel-heading p {
                    font-size: 13px;
                    color: #94a3b8;
                    margin: 0;
                }

                .profile-edit-button,
                .profile-save-button {
                    background: var(--company-primary);
                    color: white;
                    border: none;
                    padding: 12px 18px;
                    border-radius: 10px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .profile-company-icon {
                    background: var(--company-background);
                    color: var(--company-primary);
                    padding: 13px;
                    border-radius: 12px;
                    font-size: 20px;
                }

                .profile-details-grid {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 8px 25px;
                }

                .profile-detail-item {
                    margin-bottom: 22px;
                    min-width: 0;
                }

                .profile-address-display {
                    border-top: 1px solid #edf1f7;
                    padding-top: 20px;
                }

                .profile-address-display .profile-detail-item {
                    margin-bottom: 0;
                }

                .profile-edit-item {
                    margin-bottom: 20px;
                    min-width: 0;
                }

                .profile-address-edit {
                    margin-bottom: 20px;
                }

                .profile-action-buttons {
                    display: flex;
                    justify-content: flex-end;
                    flex-wrap: wrap;
                    gap: 12px;
                }

                .profile-cancel-button {
                    padding: 12px 22px;
                    border: 1px solid #cbd5e1;
                    border-radius: 10px;
                    background: #fff;
                    color: #475569;
                    cursor: pointer;
                    font-weight: 700;
                }

                .profile-save-button:disabled,
                .profile-cancel-button:disabled {
                    opacity: 0.6;
                    cursor: not-allowed;
                }

                .profile-dashboard-layout input:focus,
                .profile-dashboard-layout textarea:focus,
                .profile-dashboard-layout select:focus {
                    border-color: var(--company-primary) !important;
                    box-shadow: 0 0 0 3px var(--company-background);
                }

                .profile-dashboard-layout button {
                    transition: opacity 0.2s ease, transform 0.2s ease;
                }

                .profile-dashboard-layout button:hover:not(:disabled) {
                    opacity: 0.9;
                }

                @media (max-width: 1100px) {
                    .profile-content-grid {
                        grid-template-columns: 260px minmax(0, 1fr);
                        gap: 18px;
                    }

                    .profile-left-card,
                    .profile-info-panel {
                        padding: 22px;
                    }
                }

                @media (max-width: 760px) {
                    .profile-dashboard-layout .employee-page-body {
                        padding: 20px 15px;
                    }

                    .profile-content-grid {
                        grid-template-columns: minmax(0, 1fr);
                    }

                    .profile-left-card {
                        position: static;
                    }

                    .profile-details-grid {
                        grid-template-columns: minmax(0, 1fr);
                    }

                    .profile-page-heading h1 {
                        font-size: 26px;
                    }
                }

            `}</style>
        </div>
    );
};

export default EmployeeProfile;
