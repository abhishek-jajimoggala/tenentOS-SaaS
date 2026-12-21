
import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import api from "../services/api";
import Navbar from "./Navbar";

const API_BASE_URL = "http://localhost:5000";
const API_URL = "http://localhost:5000/api";

const themeColors = {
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
    green: {
        primary: "#059669",
        sidebar: "#064e3b",
        background: "#ecfdf5"
    },
    purple: {
        primary: "#7c3aed",
        sidebar: "#3b0764",
        background: "#f5f3ff"
    },
    orange: {
        primary: "#ea580c",
        sidebar: "#7c2d12",
        background: "#fff7ed"
    }
};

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
        linkedinUrl: ""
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
            .map((word) => word[0]?.toUpperCase())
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

            const response = await fetch(`${API_URL}/employees/my-profile`, {
                method: "GET",
                headers: {
                    "Content-Type": "application/json",
                    ...authHeaders
                }
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Unable to load profile");
            }

            const employee = data.employee || data.profile || data.data || data;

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
                linkedinUrl: employee.linkedinUrl || ""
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

        setIsEditing(false);
        setError("");
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setEditProfile((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            setError("");
            setSuccess("");

            const response = await fetch(`${API_URL}/employees/update-profile`, {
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
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Profile update failed");
            }

            setProfile((prev) => ({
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
                throw new Error("Upload succeeded but image path was not returned");
            }

            setProfile((prev) => ({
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
        navigate("/employee-login");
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
        <div style={{ marginBottom: "22px" }}>
            <label style={labelStyle}>{label}</label>
            <div style={{ fontSize: "15px", color: "#1e293b", fontWeight: "500" }}>
                {value || "Not provided"}
            </div>
        </div>
    );

    const editItem = (label, name, type = "text") => (
        <div style={{ marginBottom: "20px" }}>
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
            <div style={{
                minHeight: "100vh",
                background: "#f4f7fb",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#64748b",
                fontSize: "16px"
            }}>
                Loading employee profile...
            </div>
        );
    }

    return (
        <div style={{
            minHeight: "100vh",
            background: "#f4f7fb",
            fontFamily: "Inter, Arial, sans-serif",
            color: "#1e293b"
        }}>
            <Navbar />

            <div style={{
                maxWidth: "1180px",
                margin: "0 auto",
                padding: "35px 22px 55px"
            }}>
                <div style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "20px",
                    flexWrap: "wrap",
                    marginBottom: "30px"
                }}>
                    <div>
                        <h1 style={{
                            fontSize: "30px",
                            margin: "0 0 8px",
                            fontWeight: "800",
                            color: "#0f172a"
                        }}>
                            My Profile
                        </h1>

                        <p style={{
                            margin: 0,
                            color: "#64748b",
                            fontSize: "14px"
                        }}>
                            Manage your personal information and employee details
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        style={{
                            border: "1px solid #fecaca",
                            background: "#fff",
                            color: "#dc2626",
                            padding: "11px 20px",
                            borderRadius: "10px",
                            fontWeight: "700",
                            cursor: "pointer"
                        }}
                    >
                        Logout
                    </button>
                </div>

                {error && (
                    <div style={{
                        background: "#fef2f2",
                        color: "#b91c1c",
                        padding: "14px 18px",
                        borderRadius: "12px",
                        marginBottom: "20px",
                        border: "1px solid #fecaca"
                    }}>
                        {error}
                    </div>
                )}

                {success && (
                    <div style={{
                        background: "#ecfdf5",
                        color: "#047857",
                        padding: "14px 18px",
                        borderRadius: "12px",
                        marginBottom: "20px",
                        border: "1px solid #a7f3d0"
                    }}>
                        {success}
                    </div>
                )}

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "300px minmax(0, 1fr)",
                    gap: "25px",
                    alignItems: "start"
                }}>
                    {/* LEFT PROFILE CARD */}
                    <div style={{
                        background: "#fff",
                        borderRadius: "20px",
                        padding: "30px 25px",
                        boxShadow: "0 8px 30px rgba(15,23,42,0.05)",
                        border: "1px solid #e8edf5",
                        textAlign: "center"
                    }}>
                        <div style={{
                            width: "120px",
                            height: "120px",
                            margin: "0 auto 18px",
                            borderRadius: "50%",
                            overflow: "hidden",
                            border: `5px solid ${colors.background}`,
                            background: colors.primary,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            color: "#fff",
                            fontSize: "38px",
                            fontWeight: "800"
                        }}>
                            {profile.profileImage ? (
                                <img
                                    src={getImageUrl(profile.profileImage)}
                                    alt="Employee profile"
                                    style={{
                                        width: "100%",
                                        height: "100%",
                                        objectFit: "cover"
                                    }}
                                />
                            ) : (
                                getInitials(profile.fullName)
                            )}
                        </div>

                        <h2 style={{
                            margin: "0 0 7px",
                            fontSize: "22px",
                            fontWeight: "800",
                            color: "#0f172a"
                        }}>
                            {profile.fullName || "Employee"}
                        </h2>

                        <p style={{
                            margin: "0 0 15px",
                            fontSize: "14px",
                            color: "#64748b"
                        }}>
                            {profile.designation || profile.role || "Employee"}
                        </p>

                        <span style={{
                            display: "inline-block",
                            background: colors.background,
                            color: colors.primary,
                            padding: "7px 14px",
                            borderRadius: "20px",
                            fontSize: "12px",
                            fontWeight: "800"
                        }}>
                            {profile.status || "Active Employee"}
                        </span>

                        <div style={{
                            borderTop: "1px solid #edf1f7",
                            marginTop: "25px",
                            paddingTop: "20px",
                            textAlign: "left"
                        }}>
                            <div style={{ marginBottom: "17px" }}>
                                <div style={labelStyle}>Employee ID</div>
                                <div style={{ fontSize: "14px", fontWeight: "700" }}>
                                    {profile.employeeId || "Not assigned"}
                                </div>
                            </div>

                            <div style={{ marginBottom: "17px" }}>
                                <div style={labelStyle}>Department</div>
                                <div style={{ fontSize: "14px", fontWeight: "700" }}>
                                    {profile.department || "Not assigned"}
                                </div>
                            </div>

                            <div>
                                <div style={labelStyle}>Joining Date</div>
                                <div style={{ fontSize: "14px", fontWeight: "700" }}>
                                    {formatDate(profile.joiningDate)}
                                </div>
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
                            onClick={() => fileInputRef.current?.click()}
                            disabled={uploading}
                            style={{
                                width: "100%",
                                marginTop: "25px",
                                padding: "12px",
                                borderRadius: "10px",
                                border: `1px solid ${colors.primary}`,
                                background: uploading ? "#94a3b8" : colors.primary,
                                color: "#fff",
                                fontSize: "14px",
                                fontWeight: "700",
                                cursor: uploading ? "not-allowed" : "pointer"
                            }}
                        >
                            {uploading ? "Uploading image..." : "Change Profile Photo"}
                        </button>

                        <p style={{
                            fontSize: "11px",
                            color: "#94a3b8",
                            margin: "10px 0 0"
                        }}>
                            JPG, PNG or WEBP · Maximum 2 MB
                        </p>
                    </div>

                    {/* RIGHT PROFILE DETAILS */}
                    <div style={{ display: "flex", flexDirection: "column", gap: "22px" }}>
                        <div style={{
                            background: "#fff",
                            borderRadius: "20px",
                            padding: "28px",
                            boxShadow: "0 8px 30px rgba(15,23,42,0.05)",
                            border: "1px solid #e8edf5"
                        }}>
                            <div style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                gap: "15px",
                                flexWrap: "wrap",
                                marginBottom: "25px"
                            }}>
                                <div>
                                    <h3 style={{
                                        margin: "0 0 6px",
                                        fontSize: "20px",
                                        fontWeight: "800"
                                    }}>
                                        Personal Information
                                    </h3>

                                    <p style={{
                                        margin: 0,
                                        color: "#94a3b8",
                                        fontSize: "13px"
                                    }}>
                                        Your personal contact and profile details
                                    </p>
                                </div>

                                {!isEditing && (
                                    <button
                                        onClick={handleEdit}
                                        style={{
                                            padding: "10px 18px",
                                            background: colors.primary,
                                            color: "#fff",
                                            border: "none",
                                            borderRadius: "10px",
                                            cursor: "pointer",
                                            fontWeight: "700"
                                        }}
                                    >
                                        Edit Profile
                                    </button>
                                )}
                            </div>

                            {isEditing ? (
                                <>
                                    <div style={{
                                        display: "grid",
                                        gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                                        gap: "0 22px"
                                    }}>
                                        {editItem("Full Name", "fullName")}
                                        {editItem("Phone Number", "phoneNumber")}
                                        {editItem("Date of Birth", "dateOfBirth", "date")}

                                        <div style={{ marginBottom: "20px" }}>
                                            <label style={labelStyle}>Gender</label>
                                            <select
                                                name="gender"
                                                value={editProfile.gender || ""}
                                                onChange={handleChange}
                                                style={inputStyle}
                                            >
                                                <option value="">Select Gender</option>
                                                <option value="Male">Male</option>
                                                <option value="Female">Female</option>
                                                <option value="Other">Other</option>
                                            </select>
                                        </div>

                                        {editItem("GitHub URL", "githubUrl")}
                                        {editItem("LinkedIn URL", "linkedinUrl")}
                                    </div>

                                    <div style={{ marginBottom: "20px" }}>
                                        <label style={labelStyle}>Address</label>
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

                                    <div style={{
                                        display: "flex",
                                        justifyContent: "flex-end",
                                        gap: "12px",
                                        flexWrap: "wrap"
                                    }}>
                                        <button
                                            onClick={handleCancel}
                                            disabled={saving}
                                            style={{
                                                padding: "12px 22px",
                                                border: "1px solid #cbd5e1",
                                                borderRadius: "10px",
                                                background: "#fff",
                                                color: "#475569",
                                                cursor: "pointer",
                                                fontWeight: "700"
                                            }}
                                        >
                                            Cancel
                                        </button>

                                        <button
                                            onClick={handleSave}
                                            disabled={saving}
                                            style={{
                                                padding: "12px 22px",
                                                border: "none",
                                                borderRadius: "10px",
                                                background: colors.primary,
                                                color: "#fff",
                                                cursor: "pointer",
                                                fontWeight: "700"
                                            }}
                                        >
                                            {saving ? "Saving..." : "Save Changes"}
                                        </button>
                                    </div>
                                </>
                            ) : (
                                <div style={{
                                    display: "grid",
                                    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                                    gap: "5px 25px"
                                }}>
                                    {detailItem("Full Name", profile.fullName)}
                                    {detailItem("Email Address", profile.email)}
                                    {detailItem("Phone Number", profile.phoneNumber)}
                                    {detailItem("Username", profile.username)}
                                    {detailItem("Date of Birth", formatDate(profile.dateOfBirth))}
                                    {detailItem("Gender", profile.gender)}
                                    {detailItem("GitHub", profile.githubUrl)}
                                    {detailItem("LinkedIn", profile.linkedinUrl)}
                                    <div style={{ gridColumn: "1 / -1" }}>
                                        {detailItem("Address", profile.address)}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div style={{
                            background: "#fff",
                            borderRadius: "20px",
                            padding: "28px",
                            boxShadow: "0 8px 30px rgba(15,23,42,0.05)",
                            border: "1px solid #e8edf5"
                        }}>
                            <h3 style={{
                                margin: "0 0 25px",
                                fontSize: "20px",
                                fontWeight: "800"
                            }}>
                                Company Information
                            </h3>

                            <div style={{
                                display: "grid",
                                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                                gap: "5px 25px"
                            }}>
                                {detailItem("Company", tenant?.companyName || tenant?.name)}
                                {detailItem("Employee Role", profile.role)}
                                {detailItem("Department", profile.department)}
                                {detailItem("Designation", profile.designation)}
                                {detailItem("Employee ID", profile.employeeId)}
                                {detailItem("Joining Date", formatDate(profile.joiningDate))}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <style>{`
                @media (max-width: 760px) {
                    div[style*="grid-template-columns: 300px"] {
                        grid-template-columns: minmax(0, 1fr) !important;
                    }

                    div[style*="repeat(2, minmax(0, 1fr))"] {
                        grid-template-columns: minmax(0, 1fr) !important;
                    }
                }

                input:focus, textarea:focus, select:focus {
                    border-color: ${colors.primary} !important;
                    box-shadow: 0 0 0 3px ${colors.background};
                }

                button {
                    transition: opacity 0.2s ease, transform 0.2s ease;
                }

                button:hover:not(:disabled) {
                    opacity: 0.9;
                }
            `}</style>
        </div>
    );
};

export default EmployeeProfile;
