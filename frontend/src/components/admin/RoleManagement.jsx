
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import "../../css/RoleManagement.css";

// =====================================
// PERMISSION GROUPS
// =====================================

const permissionGroups = [
    {
        title: "Employee Management",
        permissions: [
            { value: "view_employees", label: "View Employees" },
            { value: "add_employees", label: "Add Employees" },
            { value: "edit_employees", label: "Edit Employees" },
            { value: "delete_employees", label: "Delete Employees" },
        ],
    },
    {
        title: "Task Management",
        permissions: [
            { value: "view_tasks", label: "View Tasks" },
            { value: "manage_tasks", label: "Manage Tasks" },
        ],
    },
    {
        title: "Leave Management",
        permissions: [
            { value: "view_leave_requests", label: "View Leave Requests" },
            { value: "manage_leave_requests", label: "Manage Leave Requests" },
        ],
    },
    {
        title: "Reports",
        permissions: [
            { value: "view_reports", label: "View Reports" },
        ],
    },
    {
        title: "Departments",
        permissions: [
            { value: "view_departments", label: "View Departments" },
            { value: "manage_departments", label: "Manage Departments" },
        ],
    },
];

// =====================================
// EMPTY FORM
// =====================================

const emptyForm = {
    roleName: "",
    description: "",
    permissions: [],
};

// =====================================
// ROLE MANAGEMENT COMPONENT
// =====================================

const RoleManagement = () => {
    const [roles, setRoles] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);

    const [showForm, setShowForm] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Check whether the currently edited role is a system role
    const editingRole = roles.find(
        (role) => role._id === editingId
    );

    const isEditingSystemRole = Boolean(
        editingRole?.isSystemRole
    );

    // =====================================
    // FETCH ROLES
    // =====================================

    const fetchRoles = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/admin/roles");

            setRoles(response.data.roles || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load roles."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRoles();
    }, []);

    // =====================================
    // HANDLE PERMISSION CHECKBOX
    // =====================================

    const handlePermissionChange = (permission) => {
        setForm((previous) => ({
            ...previous,

            permissions: previous.permissions.includes(permission)
                ? previous.permissions.filter(
                    (item) => item !== permission
                )
                : [...previous.permissions, permission],
        }));
    };

    // =====================================
    // OPEN CREATE FORM
    // =====================================

    const openCreateForm = () => {
        setEditingId(null);
        setForm({ ...emptyForm });

        setError("");
        setMessage("");

        setShowForm(true);
    };

    // =====================================
    // OPEN EDIT FORM
    // =====================================

    const openEditForm = (role) => {
        setEditingId(role._id);

        setForm({
            roleName: role.roleName || "",
            description: role.description || "",
            permissions: role.permissions || [],
        });

        setError("");
        setMessage("");

        setShowForm(true);
    };

    // =====================================
    // CLOSE FORM
    // =====================================

    const closeForm = () => {
        setShowForm(false);
        setEditingId(null);
        setForm({ ...emptyForm });
        setError("");
    };

    // =====================================
    // CREATE / UPDATE ROLE
    // =====================================

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!form.roleName.trim()) {
            setError("Please enter a role name.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setMessage("");

            if (editingId) {
                // System role name cannot be changed.
                // Backend accepts only description and permissions.

                const payload = {
                    description: form.description.trim(),
                    permissions: form.permissions,
                };

                await api.put(
                    `/admin/roles/${editingId}`,
                    payload
                );

                setMessage("Role updated successfully.");

            } else {
                const payload = {
                    roleName: form.roleName.trim(),
                    description: form.description.trim(),
                    permissions: form.permissions,
                };

                await api.post(
                    "/admin/roles",
                    payload
                );

                setMessage("Custom role created successfully.");
            }

            setShowForm(false);
            setForm({ ...emptyForm });
            setEditingId(null);

            await fetchRoles();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save role."
            );
        } finally {
            setSaving(false);
        }
    };

    // =====================================
    // DELETE CUSTOM ROLE
    // =====================================

    const handleDelete = async (role) => {
        // System roles cannot be deleted
        if (role.isSystemRole) return;

        const confirmed = window.confirm(
            `Are you sure you want to delete ${role.roleName}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            await api.delete(
                `/admin/roles/${role._id}`
            );

            setMessage("Role deleted successfully.");

            await fetchRoles();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete role."
            );
        }
    };

    // =====================================
    // LOADING STATE
    // =====================================

    if (loading) {
        return (
            <section className="admin-panel role-management">
                <div className="role-loading">
                    <div className="role-spinner"></div>
                    <p>Loading roles...</p>
                </div>
            </section>
        );
    }

    // =====================================
    // MAIN UI
    // =====================================

    return (
        <section className="admin-panel role-management">

            {/* HEADER */}

            <div className="admin-panel-header">
                <div>
                    <h2>Roles & Permissions</h2>

                    <p>
                        Manage company roles and control module access.
                    </p>
                </div>

                <button
                    type="button"
                    className="role-create-btn"
                    onClick={openCreateForm}
                >
                    + Create Custom Role
                </button>
            </div>

            {/* ALERT MESSAGES */}

            {error && (
                <div className="admin-error-box">
                    {error}
                </div>
            )}

            {message && (
                <div className="admin-success-message">
                    {message}
                </div>
            )}

            {/* CREATE / EDIT FORM */}

            {showForm && (
                <form
                    className="role-form"
                    onSubmit={handleSubmit}
                >
                    <div className="role-form-header">
                        <div>
                            <h3>
                                {editingId
                                    ? isEditingSystemRole
                                        ? "Edit System Role"
                                        : "Edit Custom Role"
                                    : "Create Custom Role"}
                            </h3>

                            <p>
                                Configure role details and assign permissions.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="role-close-btn"
                            onClick={closeForm}
                            aria-label="Close form"
                        >
                            ×
                        </button>
                    </div>

                    {/* ROLE NAME */}

                    <div className="role-input-group">
                        <label htmlFor="roleName">
                            Role Name
                        </label>

                        <input
                            id="roleName"
                            type="text"
                            value={form.roleName}
                            disabled={Boolean(editingId)}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    roleName: event.target.value,
                                })
                            }
                            placeholder="Example: HR Executive"
                            required
                        />

                        {isEditingSystemRole && (
                            <small>
                                System role name cannot be changed.
                            </small>
                        )}
                    </div>

                    {/* DESCRIPTION */}

                    <div className="role-input-group">
                        <label htmlFor="roleDescription">
                            Description
                        </label>

                        <textarea
                            id="roleDescription"
                            value={form.description}
                            onChange={(event) =>
                                setForm({
                                    ...form,
                                    description: event.target.value,
                                })
                            }
                            placeholder="Describe the responsibilities of this role"
                            rows="3"
                        />
                    </div>

                    {/* PERMISSIONS */}

                    <div className="role-permission-section">
                        <div className="role-section-heading">
                            <h3>Assign Permissions</h3>

                            <span>
                                {form.permissions.length} selected
                            </span>
                        </div>

                        <div className="role-permission-grid">

                            {permissionGroups.map((group) => (
                                <div
                                    className="role-permission-group"
                                    key={group.title}
                                >
                                    <h4>{group.title}</h4>

                                    <div className="role-permission-options">

                                        {group.permissions.map((permission) => (
                                            <label
                                                key={permission.value}
                                                className="role-permission-option"
                                            >
                                                <input
                                                    type="checkbox"
                                                    checked={form.permissions.includes(
                                                        permission.value
                                                    )}
                                                    onChange={() =>
                                                        handlePermissionChange(
                                                            permission.value
                                                        )
                                                    }
                                                />

                                                <span>
                                                    {permission.label}
                                                </span>
                                            </label>
                                        ))}

                                    </div>
                                </div>
                            ))}

                        </div>
                    </div>

                    {/* FORM ACTIONS */}

                    <div className="role-form-actions">

                        <button
                            type="submit"
                            className="role-save-btn"
                            disabled={saving}
                        >
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Update Role"
                                    : "Create Role"}
                        </button>

                        <button
                            type="button"
                            className="role-cancel-btn"
                            onClick={closeForm}
                            disabled={saving}
                        >
                            Cancel
                        </button>

                    </div>
                </form>
            )}

            {/* ROLE TABLE */}

            <div className="role-table-heading">
                <div>
                    <h3>Company Roles</h3>
                    <p>
                        {roles.length} roles configured for this company
                    </p>
                </div>
            </div>

            <div className="admin-table-wrapper">

                <table className="admin-table role-table">

                    <thead>
                        <tr>
                            <th>Role Name</th>
                            <th>Description</th>
                            <th>Permissions</th>
                            <th>Type</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>

                        {roles.map((role) => (
                            <tr key={role._id}>

                                {/* ROLE NAME */}

                                <td>
                                    <span className="role-name">
                                        {role.roleName}
                                    </span>
                                </td>

                                {/* DESCRIPTION */}

                                <td>
                                    {role.description || "-"}
                                </td>

                                {/* PERMISSION COUNT */}

                                <td>
                                    <span className="role-permission-count">
                                        {role.permissions?.length || 0}
                                    </span>
                                </td>

                                {/* ROLE TYPE */}

                                <td>
                                    <span
                                        className={`role-type-badge ${
                                            role.isSystemRole
                                                ? "system-role-badge"
                                                : "custom-role-badge"
                                        }`}
                                    >
                                        {role.isSystemRole
                                            ? "System Role"
                                            : "Custom Role"}
                                    </span>
                                </td>

                                {/* ACTIONS */}

                                <td>
                                    <div className="role-actions">

                                        <button
                                            type="button"
                                            className="role-action-btn role-edit-btn"
                                            onClick={() =>
                                                openEditForm(role)
                                            }
                                        >
                                            Edit
                                        </button>

                                        {role.isSystemRole ? (
                                            <span className="role-protected">
                                                Protected
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                className="role-action-btn role-delete-btn"
                                                onClick={() =>
                                                    handleDelete(role)
                                                }
                                            >
                                                Delete
                                            </button>
                                        )}

                                    </div>
                                </td>

                            </tr>
                        ))}

                        {/* EMPTY STATE */}

                        {roles.length === 0 && (
                            <tr>
                                <td
                                    colSpan="5"
                                    className="role-empty-state"
                                >
                                    No roles found. Create your first custom role.
                                </td>
                            </tr>
                        )}

                    </tbody>

                </table>

            </div>

        </section>
    );
};

export default RoleManagement;
