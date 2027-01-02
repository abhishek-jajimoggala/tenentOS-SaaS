
    import React, { useEffect, useState } from "react";
    import { useNavigate } from "react-router-dom";
    import api from "../services/api";
    import "../css/AdminDashboard.css";
    import "../css/AuthBackground.css";

    import { useTheme } from "../context/ThemeContext";

    import AdminProfile from "./admin/AdminProfile";
    import AdminSidebar from "./admin/AdminSidebar";
    import EmployeeManagement from "./admin/EmployeeManagement";
    import Reports from "./admin/Reports";
    import TaskManagement from "./admin/TaskManagement";
    import AdminLeaveManagement from "./admin/AdminLeaveManagement";
    import RoleManagement from "./admin/RoleManagement";
    import Departments from "./admin/Departments";

    // =====================================
    // API CONFIGURATION
    // =====================================

    const API_ORIGIN = (
        import.meta.env.VITE_API_BASE_URL ||
        "http://localhost:5000/api"
    ).replace(/\/api\/?$/, "");

    // =====================================
    // COMPANY THEMES
    // =====================================

    const themes = {
        blue: {
            name: "Blue",
            primary: "#2563eb",
            sidebar: "#172554",
            background: "#eff6ff",
        },
        red: {
            name: "Red",
            primary: "#dc2626",
            sidebar: "#7f1d1d",
            background: "#fef2f2",
        },
        purple: {
            name: "Purple",
            primary: "#9333ea",
            sidebar: "#581c87",
            background: "#faf5ff",
        },
        green: {
            name: "Green",
            primary: "#16a34a",
            sidebar: "#14532d",
            background: "#f0fdf4",
        },
        orange: {
            name: "Orange",
            primary: "#ea580c",
            sidebar: "#7c2d12",
            background: "#fff7ed",
        },
        teal: {
            name: "Teal",
            primary: "#0d9488",
            sidebar: "#134e4a",
            background: "#f0fdfa",
        },
        dark: {
            name: "Dark",
            primary: "#475569",
            sidebar: "#0f172a",
            background: "#e2e8f0",
        },
    };

    // =====================================
    // EMPTY FORMS
    // =====================================

    const emptyEmployeeForm = {
        fullName: "",
        email: "",
        password: "",
        role: "Worker",
        department: "",
        designation: "",
        joiningDate: "",
        phoneNumber: "",
    };

    const emptyTaskForm = {
        title: "",
        description: "",
        employeeId: "",
        deadline: "",
    };

    // =====================================
    // ADMIN DASHBOARD
    // =====================================

    const AdminDashboard = () => {
        const navigate = useNavigate();

        const {
            logo,
            companyName,
            refreshTheme,
        } = useTheme();

        // =====================================
        // DASHBOARD STATES
        // =====================================

        const [loading, setLoading] = useState(true);
        const [error, setError] = useState("");
        const [activePage, setActivePage] = useState("Dashboard");

        const [dashboardData, setDashboardData] = useState({
            companyName: "",
            tenantId: "",
            subdomain: "",
            admin: {},
            totalEmployees: 0,
            activeEmployees: 0,
            recentEmployees: [],
            theme: "blue",
            logoUrl: "",
        });

        // =====================================
        // THEME STATES
        // =====================================

        const [selectedTheme, setSelectedTheme] = useState("blue");
        const [savingTheme, setSavingTheme] = useState(false);
        const [themeMessage, setThemeMessage] = useState("");

        // =====================================
        // EMPLOYEE STATES
        // =====================================

        const [employees, setEmployees] = useState([]);
        const [employeeLoading, setEmployeeLoading] = useState(false);
        const [employeeError, setEmployeeError] = useState("");
        const [employeeSearch, setEmployeeSearch] = useState("");
        const [employeeStatusFilter, setEmployeeStatusFilter] = useState("all");

        const [selectedEmployee, setSelectedEmployee] = useState(null);
        const [detailsLoading, setDetailsLoading] = useState(false);
        const [detailsError, setDetailsError] = useState("");

        const [showEmployeeForm, setShowEmployeeForm] = useState(false);
        const [editingEmployee, setEditingEmployee] = useState(null);
        const [employeeForm, setEmployeeForm] = useState(emptyEmployeeForm);
        const [savingEmployee, setSavingEmployee] = useState(false);
        const [employeeFormError, setEmployeeFormError] = useState("");
        const [employeeActionMessage, setEmployeeActionMessage] = useState("");
        const [updatingStatusId, setUpdatingStatusId] = useState(null);

        // =====================================
        // TASK STATES
        // =====================================

        const [tasks, setTasks] = useState([]);
        const [taskForm, setTaskForm] = useState(emptyTaskForm);

        const [taskLoading, setTaskLoading] = useState(false);
        const [taskSaving, setTaskSaving] = useState(false);
        const [taskError, setTaskError] = useState("");
        const [taskMessage, setTaskMessage] = useState("");

        const [updatingTaskId, setUpdatingTaskId] = useState(null);
        const [taskReviewComment, setTaskReviewComment] = useState("");
        const [downloadingTaskId, setDownloadingTaskId] = useState(null);

        // =====================================
        // REPORT STATES
        // =====================================

        const [reportsLoading, setReportsLoading] = useState(false);
        const [reportsError, setReportsError] = useState("");
        const [reportTasks, setReportTasks] = useState([]);

        // =====================================
        // PROFILE STATES
        // =====================================

        const [profileData, setProfileData] = useState({
            fullName: "",
            companyName: "",
            email: "",
            mobileNumber: "",
            tenantId: "",
            role: "",
        });

        const [profileLoading, setProfileLoading] = useState(false);
        const [profileSaving, setProfileSaving] = useState(false);
        const [profileEditing, setProfileEditing] = useState(false);
        const [profileError, setProfileError] = useState("");
        const [profileMessage, setProfileMessage] = useState("");

        // =====================================
        // COMPANY LOGO STATES
        // =====================================

        const [companyLogoUrl, setCompanyLogoUrl] = useState("");
        const [selectedLogoFile, setSelectedLogoFile] = useState(null);
        const [logoPreview, setLogoPreview] = useState("");
        const [uploadingLogo, setUploadingLogo] = useState(false);
        const [logoUploadMessage, setLogoUploadMessage] = useState("");

        // =====================================
        // FETCH DASHBOARD DATA
        // =====================================

        useEffect(() => {
            const fetchDashboard = async () => {
                try {
                    setLoading(true);
                    setError("");

                    const response = await api.get("/admin/dashboard");

                    if (response.data) {
                        setDashboardData((prev) => ({
                            ...prev,
                            ...response.data,
                        }));

                        setSelectedTheme(response.data.theme || "blue");

                        if (response.data.logoUrl) {
                            setCompanyLogoUrl(response.data.logoUrl);
                        }
                    }
                } catch (err) {
                    setError(
                        err.response?.data?.message ||
                        err.message ||
                        "Unable to load dashboard data."
                    );
                } finally {
                    setLoading(false);
                }
            };

            fetchDashboard();
        }, []);

        // =====================================
        // FETCH ADMIN PROFILE
        // =====================================

        const fetchAdminProfile = async () => {
            try {
                setProfileLoading(true);
                setProfileError("");
                setProfileMessage("");

                const response = await api.get("/admin/profile");

                if (response.data.success) {
                    setProfileData(response.data.admin);
                    setProfileEditing(false);
                }
            } catch (err) {
                setProfileError(
                    err.response?.data?.message ||
                    "Unable to load admin profile."
                );
            } finally {
                setProfileLoading(false);
            }
        };

        // =====================================
        // PROFILE INPUT HANDLER
        // =====================================

        const handleProfileChange = (e) => {
            const { name, value } = e.target;

            setProfileData((prev) => ({
                ...prev,
                [name]: value,
            }));
        };

        // =====================================
        // UPDATE ADMIN PROFILE
        // =====================================

        const handleProfileSave = async (e) => {
            e.preventDefault();

            try {
                setProfileSaving(true);
                setProfileError("");
                setProfileMessage("");

                const payload = {
                    fullName: profileData.fullName.trim(),
                    mobileNumber: profileData.mobileNumber.trim(),
                };

                const response = await api.put("/admin/profile", payload);

                if (response.data.success) {
                    const updatedAdmin = response.data.admin;

                    setProfileData(updatedAdmin);

                    setDashboardData((prev) => ({
                        ...prev,
                        admin: {
                            ...prev.admin,
                            ...updatedAdmin,
                        },
                    }));

                    setProfileEditing(false);
                    setProfileMessage("Profile updated successfully!");
                }
            } catch (err) {
                setProfileError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to update profile."
                );
            } finally {
                setProfileSaving(false);
            }
        };

        // =====================================
        // CANCEL PROFILE EDITING
        // =====================================

        const handleProfileCancel = () => {
            setProfileEditing(false);
            setProfileError("");
            setProfileMessage("");

            fetchAdminProfile();
        };

        // =====================================
        // UPLOAD COMPANY LOGO
        // =====================================

        const handleLogoUpload = async () => {
            if (!selectedLogoFile) {
                setLogoUploadMessage("Please select a logo first.");
                return;
            }

            try {
                setUploadingLogo(true);
                setLogoUploadMessage("");

                const formData = new FormData();
                formData.append("companyLogo", selectedLogoFile);

                const response = await api.put(
                    "/admin/profile/company-logo",
                    formData
                );

                if (response.data.success) {
                    const uploadedLogoUrl = response.data.logoUrl;

                    setCompanyLogoUrl(uploadedLogoUrl);

                    setDashboardData((prev) => ({
                        ...prev,
                        logoUrl: uploadedLogoUrl,
                    }));

                    setSelectedLogoFile(null);
                    setLogoPreview("");

                    await refreshTheme();

                    setLogoUploadMessage(
                        "Company logo uploaded successfully!"
                    );
                }
            } catch (err) {
                setLogoUploadMessage(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to upload company logo."
                );
            } finally {
                setUploadingLogo(false);
            }
        };

        // =====================================
        // FETCH COMPANY EMPLOYEES
        // =====================================

        const fetchEmployees = async () => {
            try {
                setEmployeeLoading(true);
                setEmployeeError("");
                setDetailsError("");
                setSelectedEmployee(null);

                const response = await api.get(
                    "/employees/admin/employees"
                );

                if (response.data.success) {
                    const employeeList = response.data.employees || [];

                    setEmployees(employeeList);

                    setDashboardData((prev) => ({
                        ...prev,
                        totalEmployees:
                            response.data.totalEmployees ?? employeeList.length,
                        activeEmployees:
                            response.data.activeEmployees ?? 0,
                    }));
                }
            } catch (err) {
                setEmployeeError(
                    err.response?.data?.message ||
                    "Unable to fetch company employees."
                );
            } finally {
                setEmployeeLoading(false);
            }
        };

        // =====================================
        // FETCH EMPLOYEE DETAILS
        // =====================================

        const fetchEmployeeDetails = async (employeeId) => {
            try {
                setDetailsLoading(true);
                setDetailsError("");
                setSelectedEmployee(null);

                const response = await api.get(
                    `/employees/admin/employees/${employeeId}`
                );

                if (response.data.success) {
                    setSelectedEmployee(response.data.employee);
                }
            } catch (err) {
                setDetailsError(
                    err.response?.data?.message ||
                    "Unable to fetch employee details."
                );
            } finally {
                setDetailsLoading(false);
            }
        };

        // =====================================
        // FETCH ALL COMPANY TASKS
        // =====================================

        const fetchTasks = async () => {
            try {
                setTaskLoading(true);
                setTaskError("");

                const response = await api.get("/tasks/all");

                if (response.data.success) {
                    setTasks(response.data.tasks || []);
                }
            } catch (err) {
                setTaskError(
                    err.response?.data?.message ||
                    "Unable to fetch company tasks."
                );
            } finally {
                setTaskLoading(false);
            }
        };

        // =====================================
        // FETCH TASK REPORTS
        // =====================================

        const fetchReportTasks = async () => {
            try {
                setReportsLoading(true);
                setReportsError("");

                const response = await api.get("/tasks/report");

                if (response.data.success) {
                    setReportTasks(response.data.tasks || []);
                }
            } catch (err) {
                setReportsError(
                    err.response?.data?.message ||
                    "Failed to load task reports."
                );
            } finally {
                setReportsLoading(false);
            }
        };

        // =====================================
        // PAGE DATA LOADING
        // =====================================

        useEffect(() => {
            if (activePage === "Employees") {
                fetchEmployees();
            }
        }, [activePage]);

        useEffect(() => {
            if (activePage === "Tasks") {
                fetchEmployees();
                fetchTasks();
            }
        }, [activePage]);

        useEffect(() => {
            if (activePage === "Reports") {
                fetchEmployees();
                fetchReportTasks();
            }
        }, [activePage]);

        useEffect(() => {
            if (activePage === "Profile") {
                fetchAdminProfile();
            }
        }, [activePage]);

        // =====================================
        // CURRENT THEME
        // =====================================

        const currentTheme = themes[selectedTheme] || themes.blue;

        // =====================================
        // FILTER EMPLOYEES
        // =====================================

        const filteredEmployees = employees.filter((emp) => {
            const search = employeeSearch.trim().toLowerCase();

            const matchesSearch =
                (emp.fullName || "").toLowerCase().includes(search) ||
                (emp.email || "").toLowerCase().includes(search) ||
                (emp.employeeId || "").toLowerCase().includes(search) ||
                (emp.department || "").toLowerCase().includes(search) ||
                (emp.designation || "").toLowerCase().includes(search);

            const status = (emp.status || "").toLowerCase();

            const matchesStatus =
                employeeStatusFilter === "all" ||
                status === employeeStatusFilter;

            return matchesSearch && matchesStatus;
        });

        // =====================================
        // ADD EMPLOYEE
        // =====================================

        const handleAddEmployee = () => {
            setEditingEmployee(null);
            setEmployeeForm({ ...emptyEmployeeForm });
            setEmployeeFormError("");
            setEmployeeActionMessage("");
            setShowEmployeeForm(true);
        };

        // =====================================
        // EDIT EMPLOYEE
        // =====================================

        const handleEditEmployee = (emp) => {
            setEditingEmployee(emp);

            setEmployeeForm({
                fullName: emp.fullName || "",
                email: emp.email || "",
                password: "",
                role: emp.role || "Worker",
                department: emp.department || "",
                designation: emp.designation || "",
                joiningDate: emp.joiningDate
                    ? new Date(emp.joiningDate).toISOString().split("T")[0]
                    : "",
                phoneNumber: emp.phoneNumber || "",
            });

            setEmployeeFormError("");
            setEmployeeActionMessage("");
            setShowEmployeeForm(true);
        };

        // =====================================
        // EMPLOYEE FORM INPUT
        // =====================================

        const handleEmployeeFormChange = (e) => {
    const { name, value } = e.target;

    setEmployeeForm((prev) => ({
        ...prev,
        [name]: value,

        // Reset designation when department changes
        ...(name === "department" ? { designation: "" } : {}),
    }));
};
        // =====================================
        // ADD / UPDATE EMPLOYEE
        // =====================================

        const handleEmployeeFormSubmit = async (e) => {
            e.preventDefault();

            try {
                setSavingEmployee(true);
                setEmployeeFormError("");
                setEmployeeActionMessage("");

                const payload = {
                    fullName: employeeForm.fullName.trim(),
                    email: employeeForm.email.trim(),
                    role: employeeForm.role,
                    department: employeeForm.department.trim(),
                    designation: employeeForm.designation.trim(),
                    joiningDate: employeeForm.joiningDate,
                    phoneNumber: employeeForm.phoneNumber.trim(),
                };

                if (editingEmployee) {
                    const response = await api.put(
                        `/employees/admin/employees/${editingEmployee._id}`,
                        payload
                    );

                    if (response.data.success) {
                        setShowEmployeeForm(false);
                        setEditingEmployee(null);
                        setEmployeeActionMessage(
                            "Employee updated successfully!"
                        );

                        await fetchEmployees();
                    }
                } else {
                    payload.password = employeeForm.password;

                    const response = await api.post(
                        "/employees/admin/employees",
                        payload
                    );

                    if (response.data.success) {
                        setShowEmployeeForm(false);
                        setEmployeeForm({ ...emptyEmployeeForm });
                        setEmployeeActionMessage(
                            "Employee created successfully!"
                        );

                        await fetchEmployees();
                    }
                }
            } catch (err) {
                setEmployeeFormError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to save employee details."
                );
            } finally {
                setSavingEmployee(false);
            }
        };

        // =====================================
        // ACTIVATE / DEACTIVATE EMPLOYEE
        // =====================================

        const handleToggleEmployeeStatus = async (emp) => {
            const newStatus =
                emp.status === "active" ? "inactive" : "active";

            const confirmMessage =
                `Are you sure you want to ${
                    newStatus === "active" ? "activate" : "deactivate"
                } ${emp.fullName || "this employee"}?`;

            if (!window.confirm(confirmMessage)) {
                return;
            }

            try {
                setUpdatingStatusId(emp._id);
                setEmployeeError("");
                setEmployeeActionMessage("");

                const response = await api.patch(
                    `/employees/admin/employees/${emp._id}/status`,
                    { status: newStatus }
                );

                if (response.data.success) {
                    setEmployeeActionMessage(
                        `Employee ${
                            newStatus === "active" ? "activated" : "deactivated"
                        } successfully!`
                    );

                    await fetchEmployees();
                }
            } catch (err) {
                setEmployeeError(
                    err.response?.data?.message ||
                    "Unable to update employee status."
                );
            } finally {
                setUpdatingStatusId(null);
            }
        };

        // =====================================
        // ASSIGN TASK TO EMPLOYEE
        // =====================================

        const handleAssignTask = async (e) => {
            e.preventDefault();

            try {
                setTaskSaving(true);
                setTaskError("");
                setTaskMessage("");

                if (
                    !taskForm.title.trim() ||
                    !taskForm.description.trim() ||
                    !taskForm.employeeId ||
                    !taskForm.deadline
                ) {
                    setTaskError("Please fill all required fields.");
                    return;
                }

                const selectedDeadline = new Date(taskForm.deadline);

                if (
                    Number.isNaN(selectedDeadline.getTime()) ||
                    selectedDeadline <= new Date()
                ) {
                    setTaskError(
                        "Please select a valid future deadline."
                    );
                    return;
                }

                const payload = {
                    title: taskForm.title.trim(),
                    description: taskForm.description.trim(),
                    employeeId: taskForm.employeeId,
                    deadline: selectedDeadline.toISOString(),
                };

                const response = await api.post(
                    "/tasks/assign",
                    payload
                );

                if (response.data.success) {
                    setTaskForm({ ...emptyTaskForm });
                    setTaskMessage("Task assigned successfully!");

                    await fetchTasks();
                }
            } catch (err) {
                setTaskError(
                    err.response?.data?.message ||
                    err.message ||
                    "Unable to assign task."
                );
            } finally {
                setTaskSaving(false);
            }
        };

        // =====================================
        // ADMIN TASK REVIEW
        // APPROVE / REJECT / RESUBMIT
        // =====================================

        const handleTaskReview = async (
            taskId,
            decision,
            reviewData = {}
        ) => {
            try {
                setUpdatingTaskId(taskId);
                setTaskError("");
                setTaskMessage("");

                const payload = {
                    decision,
                    reviewComment: taskReviewComment.trim(),
                    ...reviewData,
                };

                if (decision === "Resubmit") {
                    if (!payload.newDeadline) {
                        setTaskError(
                            "Please select a new resubmission deadline."
                        );
                        return;
                    }

                    const newDeadline = new Date(payload.newDeadline);

                    if (
                        Number.isNaN(newDeadline.getTime()) ||
                        newDeadline <= new Date()
                    ) {
                        setTaskError(
                            "New deadline must be a valid future date and time."
                        );
                        return;
                    }

                    payload.newDeadline = newDeadline.toISOString();
                }

                const response = await api.patch(
                    `/tasks/${taskId}/review`,
                    payload
                );

                if (response.data.success) {
                    const messages = {
                        Approved: "Task approved successfully!",
                        Rejected: "Task rejected successfully!",
                        Resubmit:
                            "Resubmission permission granted successfully!",
                    };

                    setTaskMessage(
                        messages[decision] || "Task updated successfully."
                    );

                    setTaskReviewComment("");

                    await Promise.all([
                        fetchTasks(),
                        fetchReportTasks(),
                    ]);
                }
            } catch (err) {
                setTaskError(
                    err.response?.data?.message ||
                    "Failed to update task."
                );
            } finally {
                setUpdatingTaskId(null);
            }
        };

        // =====================================
        // DOWNLOAD TASK SUBMISSION
        // =====================================

        const handleDownloadTaskFile = async (task) => {
            try {
                setDownloadingTaskId(task._id);
                setTaskError("");

                const token = localStorage.getItem("adminToken");

                const tenant = JSON.parse(
                    localStorage.getItem("tenant") || "null"
                );

                const response = await fetch(
                    `${API_ORIGIN}/api/tasks/${task._id}/download`,
                    {
                        method: "GET",
                        headers: {
                            ...(token && {
                                Authorization: `Bearer ${token}`,
                            }),
                            ...(tenant?.subdomain && {
                                "x-tenant-subdomain": tenant.subdomain,
                            }),
                        },
                    }
                );

                if (!response.ok) {
                    let errorMessage = "Unable to download document.";

                    try {
                        const data = await response.json();
                        errorMessage = data.message || errorMessage;
                    } catch {
                        // Non-JSON response.
                    }

                    throw new Error(errorMessage);
                }

                const blob = await response.blob();
                const fileUrl = window.URL.createObjectURL(blob);
                const link = document.createElement("a");

                link.href = fileUrl;
                link.download =
                    task.submissionFileName ||
                    task.fileName ||
                    "employee-submission";

                document.body.appendChild(link);
                link.click();
                link.remove();

                setTimeout(() => {
                    window.URL.revokeObjectURL(fileUrl);
                }, 1000);
            } catch (err) {
                setTaskError(
                    err.message ||
                    "Unable to download employee document."
                );
            } finally {
                setDownloadingTaskId(null);
            }
        };

        // =====================================
        // SAVE COMPANY THEME
        // =====================================

        const handleSaveTheme = async () => {
            try {
                setSavingTheme(true);
                setThemeMessage("");

                const response = await api.put(
                    "/tenants/theme",
                    { theme: selectedTheme }
                );

                if (response.data.success) {
                    setDashboardData((prev) => ({
                        ...prev,
                        theme: selectedTheme,
                    }));

                    setThemeMessage(
                        "Company theme updated successfully!"
                    );

                    if (refreshTheme) {
                        await refreshTheme();
                    }
                }
            } catch (err) {
                setThemeMessage(
                    err.response?.data?.message ||
                    "Unable to update company theme."
                );
            } finally {
                setSavingTheme(false);
            }
        };

        // =====================================
        // LOGOUT
        // =====================================

        const handleLogout = () => {
            localStorage.removeItem("adminToken");
            localStorage.removeItem("admin");

            navigate("/admin-login");
        };

        // =====================================
        // THEME SETTINGS PAGE
        // =====================================

        const renderThemeSettings = () => (
            <section className="admin-panel">
                <h2>Company Theme Settings</h2>

                <p>Select a theme for your company's dashboard.</p>

                <div className="admin-theme-grid">
                    {Object.keys(themes).map((themeKey) => (
                        <button
                            key={themeKey}
                            type="button"
                            className={`admin-theme-option ${
                                selectedTheme === themeKey ? "selected" : ""
                            }`}
                            onClick={() => {
                                setSelectedTheme(themeKey);
                                setThemeMessage("");
                            }}
                        >
                            <span
                                className="admin-theme-circle"
                                style={{
                                    background: themes[themeKey].primary,
                                }}
                            />

                            {themes[themeKey].name}
                        </button>
                    ))}
                </div>

                <button
                    className="admin-primary-btn"
                    onClick={handleSaveTheme}
                    disabled={savingTheme}
                >
                    {savingTheme ? "Saving..." : "Save Theme"}
                </button>

                {themeMessage && (
                    <p
                        className={
                            themeMessage.includes("successfully")
                                ? "admin-success"
                                : "admin-error"
                        }
                    >
                        {themeMessage}
                    </p>
                )}
            </section>
        );

        // =====================================
        // DASHBOARD HOME PAGE
        // =====================================

        const renderDashboard = () => (
            <>
                <section className="admin-company-card">
                    <h2>
                        {dashboardData.companyName || "Company Details"}
                    </h2>

                    <p>
                        Tenant ID:{" "}
                        <strong>{dashboardData.tenantId || "N/A"}</strong>
                    </p>

                    <p>
                        Subdomain:{" "}
                        <strong>{dashboardData.subdomain || "N/A"}</strong>
                    </p>
                </section>

                <div className="admin-brand">
                    <div className="admin-brand-icon">
                        {(companyLogoUrl || dashboardData.logoUrl || logo) ? (
                            <img
                                src={
                                    (companyLogoUrl ||
                                        dashboardData.logoUrl ||
                                        logo).startsWith("http")
                                        ? companyLogoUrl ||
                                        dashboardData.logoUrl ||
                                        logo
                                        : `${API_ORIGIN}${
                                            companyLogoUrl ||
                                            dashboardData.logoUrl ||
                                            logo
                                        }`
                                }
                                alt="Company Logo"
                                className="admin-company-logo"
                            />
                        ) : (
                            "T"
                        )}
                    </div>

                    <div className="admin-brand-details">
                        <h2>
                            {companyName ||
                                dashboardData.companyName ||
                                "TenantOS"}
                        </h2>
                        <span>Company Workspace</span>
                    </div>
                </div>

                <div className="admin-stats-grid">
                    <div className="admin-stat-card">
                        <span>Total Employees</span>
                        <h2>{dashboardData.totalEmployees}</h2>
                    </div>

                    <div className="admin-stat-card">
                        <span>Active Employees</span>
                        <h2 className="green-text">
                            {dashboardData.activeEmployees}
                        </h2>
                    </div>

                    <div className="admin-stat-card">
                        <span>Inactive / Pending</span>
                        <h2 className="orange-text">
                            {Math.max(
                                0,
                                dashboardData.totalEmployees -
                                    dashboardData.activeEmployees
                            )}
                        </h2>
                    </div>
                </div>

                <section className="admin-panel">
                    <div className="admin-panel-header">
                        <div>
                            <h2>Recent Employees</h2>
                            <p>
                                Latest employees registered in your company.
                            </p>
                        </div>

                        <button
                            className="admin-outline-btn"
                            onClick={() => setActivePage("Employees")}
                        >
                            View Employees
                        </button>
                    </div>

                    {dashboardData.recentEmployees.length === 0 ? (
                        <p>No employees registered yet.</p>
                    ) : (
                        <div className="admin-table-wrapper">
                            <table className="admin-table">
                                <thead>
                                    <tr>
                                        <th>Employee ID</th>
                                        <th>Name</th>
                                        <th>Role</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {dashboardData.recentEmployees.map(
                                        (emp, index) => (
                                            <tr
                                                key={
                                                    emp.employeeId || index
                                                }
                                            >
                                                <td>
                                                    {emp.employeeId ||
                                                        "Not Generated"}
                                                </td>
                                                <td>
                                                    {emp.name ||
                                                        emp.fullName ||
                                                        "N/A"}
                                                </td>
                                                <td>{emp.role || "Worker"}</td>
                                                <td>
                                                    <span className="admin-status">
                                                        {emp.status || "N/A"}
                                                    </span>
                                                </td>
                                            </tr>
                                        )
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </>
        );

        // =====================================
        // EMPLOYEES PAGE
        // =====================================

        const renderEmployees = () => (
            <>
                <EmployeeManagement
                    employees={employees}
                    employeeLoading={employeeLoading}
                    employeeError={employeeError}
                    employeeSearch={employeeSearch}
                    setEmployeeSearch={setEmployeeSearch}
                    employeeStatusFilter={employeeStatusFilter}
                    setEmployeeStatusFilter={setEmployeeStatusFilter}
                    filteredEmployees={filteredEmployees}
                    selectedEmployee={selectedEmployee}
                    detailsLoading={detailsLoading}
                    detailsError={detailsError}
                    showEmployeeForm={showEmployeeForm}
                    setShowEmployeeForm={setShowEmployeeForm}
                    editingEmployee={editingEmployee}
                    employeeForm={employeeForm}
                    setEmployeeForm={setEmployeeForm}
                    employeeFormError={employeeFormError}
                    employeeActionMessage={employeeActionMessage}
                    savingEmployee={savingEmployee}
                    updatingStatusId={updatingStatusId}
                    handleAddEmployee={handleAddEmployee}
                    handleEditEmployee={handleEditEmployee}
                    handleEmployeeFormChange={handleEmployeeFormChange}
                    handleEmployeeFormSubmit={handleEmployeeFormSubmit}
                    handleToggleEmployeeStatus={handleToggleEmployeeStatus}
                    fetchEmployees={fetchEmployees}
                    fetchEmployeeDetails={fetchEmployeeDetails}
                    setSelectedEmployee={setSelectedEmployee}
                    setDetailsError={setDetailsError}
                />
            </>
        );

        // =====================================
        // TASK MANAGEMENT PAGE
        // =====================================


    const renderTasks = () => (
        <TaskManagement
            taskForm={taskForm}
            setTaskForm={setTaskForm}
            emptyTaskForm={emptyTaskForm}

            employees={employees}
            employeeLoading={employeeLoading}
            employeeError={employeeError}

            taskLoading={taskLoading}
            taskSaving={taskSaving}
            taskMessage={taskMessage}
            taskError={taskError}
            tasks={tasks}

            taskReviewComment={taskReviewComment}
            setTaskReviewComment={setTaskReviewComment}

            downloadingTaskId={downloadingTaskId}
            updatingTaskId={updatingTaskId}

            fetchEmployees={fetchEmployees}
            fetchTasks={fetchTasks}

            handleAssignTask={handleAssignTask}
            handleTaskReview={handleTaskReview}
            handleDownloadTaskFile={handleDownloadTaskFile}
        />
    );

        // =====================================
        // ADMIN PROFILE PAGE
        // =====================================

        const renderAdminProfile = () => (
            <>
                <AdminProfile
                    logo={logo || companyLogoUrl}
                    logoPreview={logoPreview}
                    dashboardData={dashboardData}
                    API_ORIGIN={API_ORIGIN}
                    selectedLogoFile={selectedLogoFile}
                    setSelectedLogoFile={setSelectedLogoFile}
                    setLogoPreview={setLogoPreview}
                    setLogoUploadMessage={setLogoUploadMessage}
                    handleLogoUpload={handleLogoUpload}
                    uploadingLogo={uploadingLogo}
                    logoUploadMessage={logoUploadMessage}
                />

                <section className="admin-panel admin-profile-panel">
                    <div className="admin-panel-header">
                        <div>
                            <h2>My Profile</h2>
                            <p>
                                View and manage your administrator information.
                            </p>
                        </div>

                        {!profileEditing && !profileLoading && (
                            <button
                                type="button"
                                className="admin-primary-btn"
                                onClick={() => {
                                    setProfileEditing(true);
                                    setProfileMessage("");
                                    setProfileError("");
                                }}
                            >
                                Edit Profile
                            </button>
                        )}
                    </div>

                    {profileLoading && (
                        <p className="admin-loading">
                            Loading profile details...
                        </p>
                    )}

                    {profileError && (
                        <div className="admin-error-box">
                            {profileError}
                        </div>
                    )}

                    {profileMessage && (
                        <div className="admin-success-box">
                            {profileMessage}
                        </div>
                    )}

                    {!profileLoading && profileData.email && (
                        <form
                            className="admin-profile-form"
                            onSubmit={handleProfileSave}
                        >
                            <div className="admin-profile-header">
                                <div className="admin-profile-avatar">
                                    {(profileData.fullName || "A")
                                        .charAt(0)
                                        .toUpperCase()}
                                </div>

                                <div>
                                    <h3>{profileData.fullName}</h3>
                                    <p>
                                        {profileData.role || "Administrator"}
                                    </p>
                                </div>
                            </div>

                            <div className="admin-profile-grid">
                                <div className="admin-form-group">
                                    <label>Full Name</label>
                                    <input
                                        type="text"
                                        name="fullName"
                                        value={profileData.fullName || ""}
                                        onChange={handleProfileChange}
                                        disabled={
                                            !profileEditing || profileSaving
                                        }
                                        required
                                        minLength={3}
                                    />
                                </div>

                                <div className="admin-form-group">
                                    <label>Email Address</label>
                                    <input
                                        type="email"
                                        value={profileData.email || ""}
                                        disabled
                                    />
                                    <small>
                                        Email address cannot be changed.
                                    </small>
                                </div>

                                <div className="admin-form-group">
                                    <label>Mobile Number</label>
                                    <input
                                        type="tel"
                                        name="mobileNumber"
                                        value={profileData.mobileNumber || ""}
                                        onChange={handleProfileChange}
                                        disabled={
                                            !profileEditing || profileSaving
                                        }
                                        required
                                        maxLength={10}
                                        pattern="[0-9]{10}"
                                    />
                                </div>

                                <div className="admin-form-group">
                                    <label>Company Name</label>
                                    <input
                                        type="text"
                                        value={profileData.companyName || ""}
                                        disabled
                                    />
                                </div>

                                <div className="admin-form-group">
                                    <label>Tenant ID</label>
                                    <input
                                        type="text"
                                        value={profileData.tenantId || ""}
                                        disabled
                                    />
                                </div>

                                <div className="admin-form-group">
                                    <label>Administrator Role</label>
                                    <input
                                        type="text"
                                        value={profileData.role || "Admin"}
                                        disabled
                                    />
                                </div>
                            </div>

                            {profileEditing && (
                                <div className="admin-form-actions">
                                    <button
                                        type="submit"
                                        className="admin-primary-btn"
                                        disabled={profileSaving}
                                    >
                                        {profileSaving
                                            ? "Saving..."
                                            : "Save Changes"}
                                    </button>

                                    <button
                                        type="button"
                                        className="admin-outline-btn"
                                        onClick={handleProfileCancel}
                                        disabled={profileSaving}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            )}
                        </form>
                    )}

                    {!profileLoading &&
                        !profileError &&
                        !profileData.email && (
                            <div className="admin-empty-state">
                                <h3>Profile Not Available</h3>
                                <p>
                                    Unable to find administrator profile details.
                                </p>
                            </div>
                        )}
                </section>
            </>
        );

        // =====================================
        // REPORTS PAGE
        // =====================================

        const renderReports = () => (
            <>
                <section className="admin-panel">
                    <div className="admin-panel-header">
                        <div>
                            <h2>Reports Actions</h2>
                            <p>
                                Refresh employee and all-task report data.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="admin-primary-btn"
                            disabled={reportsLoading}
                            onClick={async () => {
                                setReportsLoading(true);
                                setReportsError("");

                                try {
                                    await Promise.all([
                                        fetchEmployees(),
                                        fetchReportTasks(),
                                    ]);
                                } finally {
                                    setReportsLoading(false);
                                }
                            }}
                        >
                            {reportsLoading
                                ? "Refreshing..."
                                : "↻ Refresh Reports"}
                        </button>
                    </div>
                </section>

                <Reports
                    reportsLoading={reportsLoading}
                    reportsError={reportsError}
                    employees={employees}
                    tasks={reportTasks}
                    onDownloadTaskFile={handleDownloadTaskFile}
                    downloadingTaskId={downloadingTaskId}
                    onTaskReview={handleTaskReview}
                    updatingTaskId={updatingTaskId}
                    onRefresh={async () => {
                        await Promise.all([
                            fetchEmployees(),
                            fetchReportTasks(),
                        ]);
                    }}
                />
            </>
        );

        // =====================================
        // PLACEHOLDER MODULES
        // =====================================

        const renderPlaceholder = () => (
            <section className="admin-panel admin-placeholder">
                <div className="admin-placeholder-icon">▤</div>

                <h2>{activePage}</h2>

                <p>
                    This module is ready for UI integration.
                    Backend functionality and API connection
                    will be added next.
                </p>
            </section>
        );

        // =====================================
        // MAIN DASHBOARD LAYOUT
        // =====================================

        return (
            <div
                className="admin-layout"
                style={{
                    "--admin-primary": currentTheme.primary,
                    "--admin-sidebar": currentTheme.sidebar,
                    "--admin-background": currentTheme.background,
                }}
            >
                {/* SIDEBAR */}

                <AdminSidebar
                    activePage={activePage}
                    setActivePage={setActivePage}
                    logo={logo}
                    logoUrl={companyLogoUrl || dashboardData.logoUrl}
                    companyName={
                        companyName || dashboardData.companyName
                    }
                    adminName={
                        profileData.fullName ||
                        dashboardData.admin?.fullName
                    }
                    handleLogout={handleLogout}
                    API_ORIGIN={API_ORIGIN}
                />

                {/* MAIN CONTENT */}

                <main className="admin-main">
                    <header className="admin-topbar">
                        <div>
                            <h1>{activePage}</h1>

                            <p>
                                {dashboardData.companyName ||
                                    "Manage your company workspace"}
                            </p>
                        </div>

                        <div className="admin-topbar-profile">
                            <div className="admin-avatar">
                                {(dashboardData.admin?.fullName || "A")
                                    .charAt(0)
                                    .toUpperCase()}
                            </div>

                            <div>
                                <strong>
                                    {dashboardData.admin?.fullName ||
                                        "Company Admin"}
                                </strong>

                                <span>Company Administrator</span>
                            </div>
                        </div>
                    </header>

                    {loading && (
                        <p className="admin-loading">
                            Loading dashboard data...
                        </p>
                    )}

                    {error && (
                        <div className="admin-error-box">
                            {error}
                        </div>
                    )}

                    {!loading && !error && (
                        <div className="admin-content">
                            {activePage === "Dashboard" &&
                                renderDashboard()}

                            {activePage === "Employees" &&
                                renderEmployees()}

                            {activePage === "Tasks" &&
                                renderTasks()}
                    {activePage === "Leave Requests" && (
                                <AdminLeaveManagement />
                                                        )}
                            {activePage === "Roles & Permissions" && (
        <RoleManagement />
    )}
    {activePage === "Departments" && (
    <Departments />
)}
                            {activePage === "Reports" &&
                                renderReports()}

                            {activePage === "Profile" &&
                                renderAdminProfile()}

                            {activePage === "Settings" &&
                                renderThemeSettings()}

                            {![
        "Dashboard",
        "Employees",
        "Tasks",
        "Leave Requests",
        "Roles & Permissions",
        "Departments",
        "Reports",
        "Profile",
        "Settings",
    ].includes(activePage) &&
        renderPlaceholder()}
                        </div>
                    )}
                </main>
            </div>
        );
    };

    export default AdminDashboard;
