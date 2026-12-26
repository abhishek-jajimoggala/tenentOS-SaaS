
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import "../../css/EmployeeSettings.css";

const DEFAULT_PREFERENCES = {
    taskUpdates: true,
    leaveUpdates: true,
    announcements: true,
    emailNotifications: false
};

const EmployeeSettings = ({
    employee,
    tenant,
    employeeTheme = "light",
    setEmployeeTheme
}) => {
    const [activeTab, setActiveTab] = useState("Account");

    // Employee Profile
    const [profile, setProfile] = useState(employee || {});
    const [profileLoading, setProfileLoading] = useState(true);
    const [profileError, setProfileError] = useState("");

    // Notification Preferences
    const [preferences, setPreferences] = useState(DEFAULT_PREFERENCES);
    const [preferencesLoading, setPreferencesLoading] = useState(false);
    const [savingPreference, setSavingPreference] = useState("");
    const [preferenceError, setPreferenceError] = useState("");
    const [preferenceSuccess, setPreferenceSuccess] = useState("");

    const getAuthConfig = () => {
        const token = localStorage.getItem("employeeToken");

        if (!token) {
            throw new Error("Employee login token not found.");
        }

        if (!tenant?.subdomain) {
            throw new Error("Company information not found.");
        }

        return {
            headers: {
                Authorization: `Bearer ${token}`,
                "x-tenant-subdomain": tenant.subdomain
            }
        };
    };

    // =====================================
    // FETCH COMPLETE EMPLOYEE PROFILE
    // =====================================

    useEffect(() => {
        let isMounted = true;

        const fetchEmployeeProfile = async () => {
            try {
                setProfileLoading(true);
                setProfileError("");

                const response = await api.get(
                    "/employees/my-profile",
                    getAuthConfig()
                );

                const data = response.data;

                const employeeProfile =
                    data?.employee ||
                    data?.profile ||
                    data?.data ||
                    data;

                if (!employeeProfile || typeof employeeProfile !== "object") {
                    throw new Error("Employee profile information not found.");
                }

                if (isMounted) {
                    setProfile(employeeProfile);
                }

            } catch (error) {
                console.error("Employee Settings Profile Error:", error);

                if (isMounted) {
                    setProfileError(
                        error.response?.data?.message ||
                        error.message ||
                        "Unable to load employee profile."
                    );
                }
            } finally {
                if (isMounted) {
                    setProfileLoading(false);
                }
            }
        };

        fetchEmployeeProfile();

        return () => {
            isMounted = false;
        };
    }, [tenant?.subdomain]);

    // =====================================
    // FETCH NOTIFICATION PREFERENCES
    // =====================================

    useEffect(() => {
        let isMounted = true;

        const fetchNotificationPreferences = async () => {
            try {
                setPreferencesLoading(true);
                setPreferenceError("");

                const response = await api.get(
                    "/employees/notification-preferences",
                    getAuthConfig()
                );

                const data = response.data;

                const savedPreferences =
                    data?.preferences ||
                    data?.data?.preferences ||
                    data?.data ||
                    {};

                if (isMounted) {
                    setPreferences({
                        ...DEFAULT_PREFERENCES,
                        ...savedPreferences
                    });
                }

            } catch (error) {
                console.error(
                    "Notification Preferences Fetch Error:",
                    error
                );

                if (isMounted) {
                    setPreferenceError(
                        error.response?.data?.message ||
                        error.message ||
                        "Unable to load notification preferences."
                    );
                }
            } finally {
                if (isMounted) {
                    setPreferencesLoading(false);
                }
            }
        };

        fetchNotificationPreferences();

        return () => {
            isMounted = false;
        };
    }, [tenant?.subdomain]);

    // =====================================
    // UPDATE NOTIFICATION PREFERENCES
    // =====================================

    const handlePreferenceChange = async (key) => {
        if (savingPreference || preferencesLoading) return;

        const updatedPreferences = {
            ...preferences,
            [key]: !preferences[key]
        };

        try {
            setSavingPreference(key);
            setPreferenceError("");
            setPreferenceSuccess("");

            const response = await api.put(
                "/employees/notification-preferences",
                {
                    preferences: updatedPreferences
                },
                getAuthConfig()
            );

            const data = response.data;

            const savedPreferences =
                data?.preferences ||
                data?.data?.preferences ||
                updatedPreferences;

            setPreferences({
                ...DEFAULT_PREFERENCES,
                ...savedPreferences
            });

            setPreferenceSuccess(
                "Notification preference saved successfully."
            );

        } catch (error) {
            console.error(
                "Notification Preferences Update Error:",
                error
            );

            setPreferenceError(
                error.response?.data?.message ||
                error.message ||
                "Unable to save notification preference."
            );

        } finally {
            setSavingPreference("");
        }
    };

    // =====================================
    // SAFE DISPLAY VALUE
    // =====================================

    const getValue = (value, fallback = "Not provided") => {
        if (
            value === undefined ||
            value === null ||
            String(value).trim() === ""
        ) {
            return fallback;
        }

        return value;
    };

    const formatDate = (date) => {
        if (!date) return "Not provided";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Not provided";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const employeeName =
        profile?.fullName ||
        profile?.name ||
        employee?.fullName ||
        employee?.name ||
        "Employee";

    const employeeId =
        profile?.employeeId ||
        employee?.employeeId ||
        "Not Available";

    const settingsTabs = [
        { name: "Account", icon: "♙" },
        { name: "Notifications", icon: "♧" },
        { name: "Appearance", icon: "◐" },
        { name: "Help & Support", icon: "?" }
    ];

    const notificationItems = [
        {
            key: "taskUpdates",
            title: "Task Updates",
            description: "Notifications about assigned tasks and task reviews."
        },
        {
            key: "leaveUpdates",
            title: "Leave Updates",
            description: "Updates about your leave requests and approvals."
        },
        {
            key: "announcements",
            title: "Company Announcements",
            description: "Important announcements from your administrator."
        },
        {
            key: "emailNotifications",
            title: "Email Notifications",
            description: "Receive supported notifications through email."
        }
    ];

    // =====================================
    // CHANGE EMPLOYEE THEME
    // =====================================

    const handleThemeChange = (selectedTheme) => {
        if (!setEmployeeTheme) return;

        setEmployeeTheme(selectedTheme);
    };

    return (
        <div className="employee-settings-page">

            {/* PAGE HEADER */}

            <section className="employee-settings-header">
                <div>
                    <span className="employee-settings-eyebrow">
                        EMPLOYEE WORKSPACE
                    </span>

                    <h1>Settings</h1>

                    <p>
                        Manage your account preferences and workspace settings.
                    </p>
                </div>

                <div className="employee-settings-header-icon">
                    ⚙
                </div>
            </section>

            {/* SETTINGS LAYOUT */}

            <div className="employee-settings-layout">

                {/* SETTINGS SIDEBAR */}

                <aside className="employee-settings-navigation">

                    <h3>GENERAL SETTINGS</h3>

                    {settingsTabs.map(tab => (
                        <button
                            key={tab.name}
                            type="button"
                            className={`employee-settings-tab ${
                                activeTab === tab.name ? "active" : ""
                            }`}
                            onClick={() => setActiveTab(tab.name)}
                        >
                            <span>{tab.icon}</span>
                            {tab.name}

                            {activeTab === tab.name && (
                                <span className="settings-tab-arrow">›</span>
                            )}
                        </button>
                    ))}

                </aside>

                {/* SETTINGS CONTENT */}

                <main className="employee-settings-content">

                    {/* ACCOUNT SETTINGS */}

                    {activeTab === "Account" && (
                        <section className="employee-settings-panel">

                            <div className="employee-settings-panel-heading">
                                <div>
                                    <h2>Account Information</h2>
                                    <p>
                                        Your registered employee account details.
                                    </p>
                                </div>

                                <span className="settings-panel-icon">♙</span>
                            </div>

                            {profileLoading ? (
                                <div className="settings-account-note">
                                    Loading employee profile...
                                </div>
                            ) : (
                                <>
                                    {profileError && (
                                        <p className="settings-account-note">
                                            Profile could not be refreshed: {profileError}
                                        </p>
                                    )}

                                    <div className="employee-settings-account-card">

                                        <div className="settings-account-avatar">
                                            {employeeName.charAt(0).toUpperCase()}
                                        </div>

                                        <div>
                                            <h3>{employeeName}</h3>
                                            <p>
                                                {getValue(
                                                    profile?.designation ||
                                                    profile?.role,
                                                    "Employee"
                                                )}
                                            </p>
                                        </div>

                                        <span className="settings-account-status">
                                            ● {getValue(profile?.status, "Active")}
                                        </span>

                                    </div>

                                    <div className="employee-settings-details-grid">

                                        <div className="settings-detail-item">
                                            <label>EMPLOYEE ID</label>
                                            <strong>{employeeId}</strong>
                                        </div>

                                        <div className="settings-detail-item">
                                            <label>FULL NAME</label>
                                            <strong>{getValue(profile?.fullName || profile?.name)}</strong>
                                        </div>

                                        <div className="settings-detail-item">
                                            <label>USERNAME</label>
                                            <strong>{getValue(profile?.username)}</strong>
                                        </div>

                                        <div className="settings-detail-item">
                                            <label>EMAIL ADDRESS</label>
                                            <strong>{getValue(profile?.email)}</strong>
                                        </div>

                                        <div className="settings-detail-item">
                                            <label>MOBILE NUMBER</label>
                                            <strong>{getValue(profile?.phoneNumber)}</strong>
                                        </div>

                                        <div className="settings-detail-item">
                                            <label>DEPARTMENT</label>
                                            <strong>{getValue(profile?.department, "Not assigned")}</strong>
                                        </div>

                                        <div className="settings-detail-item">
                                            <label>DESIGNATION</label>
                                            <strong>{getValue(profile?.designation, "Not assigned")}</strong>
                                        </div>

                                        <div className="settings-detail-item">
                                            <label>ROLE</label>
                                            <strong>{getValue(profile?.role, "Employee")}</strong>
                                        </div>

                                        <div className="settings-detail-item">
                                            <label>JOINING DATE</label>
                                            <strong>{formatDate(profile?.joiningDate)}</strong>
                                        </div>

                                        <div className="settings-detail-item">
                                            <label>DATE OF BIRTH</label>
                                            <strong>{formatDate(profile?.dateOfBirth)}</strong>
                                        </div>

                                        <div className="settings-detail-item">
                                            <label>GENDER</label>
                                            <strong>{getValue(profile?.gender)}</strong>
                                        </div>

                                        <div className="settings-detail-item">
                                            <label>COMPANY</label>
                                            <strong>
                                                {getValue(
                                                    tenant?.companyName || tenant?.name,
                                                    "Not available"
                                                )}
                                            </strong>
                                        </div>

                                        <div className="settings-detail-item">
                                            <label>ADDRESS</label>
                                            <strong>{getValue(profile?.address)}</strong>
                                        </div>

                                    </div>

                                    <p className="settings-account-note">
                                        <span>ⓘ</span>
                                        To update your personal information, visit My Profile.
                                    </p>
                                </>
                            )}

                        </section>
                    )}

                    {/* NOTIFICATION SETTINGS */}

                    {activeTab === "Notifications" && (
                        <section className="employee-settings-panel">

                            <div className="employee-settings-panel-heading">
                                <div>
                                    <h2>Notification Preferences</h2>
                                    <p>
                                        Choose which updates you want to receive.
                                    </p>
                                </div>

                                <span className="settings-panel-icon">♧</span>
                            </div>

                            {preferencesLoading ? (
                                <div className="settings-account-note">
                                    Loading notification preferences...
                                </div>
                            ) : (
                                <>
                                    {notificationItems.map(item => (
                                        <div
                                            className="settings-preference-row"
                                            key={item.key}
                                        >
                                            <div>
                                                <h3>{item.title}</h3>
                                                <p>{item.description}</p>
                                            </div>

                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={Boolean(preferences[item.key])}
                                                disabled={Boolean(savingPreference)}
                                                className={`settings-toggle ${
                                                    preferences[item.key] ? "enabled" : ""
                                                }`}
                                                onClick={() =>
                                                    handlePreferenceChange(item.key)
                                                }
                                            >
                                                <span />
                                            </button>
                                        </div>
                                    ))}

                                    {savingPreference && (
                                        <p className="settings-account-note">
                                            Saving preference...
                                        </p>
                                    )}

                                    {preferenceError && (
                                        <p className="settings-account-note">
                                            ⚠ {preferenceError}
                                        </p>
                                    )}

                                    {preferenceSuccess && (
                                        <p className="settings-account-note">
                                            ✓ {preferenceSuccess}
                                        </p>
                                    )}

                                    <p className="settings-account-note">
                                        Your notification preferences are saved to your company account.
                                    </p>
                                </>
                            )}

                        </section>
                    )}

                    {/* APPEARANCE SETTINGS */}

                    {activeTab === "Appearance" && (
                        <section className="employee-settings-panel">

                            <div className="employee-settings-panel-heading">
                                <div>
                                    <h2>Appearance</h2>
                                    <p>
                                        Choose your preferred workspace appearance.
                                    </p>
                                </div>

                                <span className="settings-panel-icon">◐</span>
                            </div>

                            <div className="settings-preference-row">
                                <div>
                                    <h3>Light Mode</h3>
                                    <p>
                                        Use a bright and clean workspace appearance.
                                    </p>
                                </div>

                                <input
                                    type="radio"
                                    name="theme"
                                    value="light"
                                    checked={employeeTheme === "light"}
                                    onChange={() => handleThemeChange("light")}
                                />
                            </div>

                            <div className="settings-preference-row">
                                <div>
                                    <h3>Dark Mode</h3>
                                    <p>
                                        Use a darker workspace appearance.
                                    </p>
                                </div>

                                <input
                                    type="radio"
                                    name="theme"
                                    value="dark"
                                    checked={employeeTheme === "dark"}
                                    onChange={() => handleThemeChange("dark")}
                                />
                            </div>

                            <p className="settings-account-note">
                                Your selected appearance will apply to the employee dashboard and remain selected after refreshing the page.
                            </p>

                        </section>
                    )}

                    {/* HELP AND SUPPORT */}

                    {activeTab === "Help & Support" && (
                        <section className="employee-settings-panel">

                            <div className="employee-settings-panel-heading">
                                <div>
                                    <h2>Help & Support</h2>
                                    <p>
                                        Get assistance with your employee workspace.
                                    </p>
                                </div>

                                <span className="settings-panel-icon">?</span>
                            </div>

                            <div className="settings-help-card">
                                <div className="settings-help-icon">?</div>

                                <div>
                                    <h3>Contact Administrator</h3>
                                    <p>
                                        Contact your company administrator for account,
                                        task or workspace-related assistance.
                                    </p>

                                    <strong>
                                        {tenant?.companyName || "Your Company"}
                                    </strong>
                                </div>
                            </div>

                            <div className="settings-help-card">
                                <div className="settings-help-icon">ⓘ</div>

                                <div>
                                    <h3>About TenantOS</h3>
                                    <p>
                                        TenantOS is your company employee workspace
                                        for managing tasks, attendance and leave requests.
                                    </p>

                                    <strong>Employee Workspace</strong>
                                </div>
                            </div>

                        </section>
                    )}

                </main>

            </div>

        </div>
    );
};

export default EmployeeSettings;
