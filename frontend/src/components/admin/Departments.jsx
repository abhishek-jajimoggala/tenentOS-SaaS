
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import "../../css/Departments.css";

const Departments = () => {
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    const [departmentForm, setDepartmentForm] = useState({
        departmentName: "",
        description: "",
    });

    const [editingId, setEditingId] = useState(null);

    const fetchDepartments = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/departments");

            setDepartments(
                response.data.departments || response.data.data || []
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load departments."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDepartments();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setDepartmentForm((prev) => ({
            ...prev,
            [name]: value,
        }));
    };

    const resetForm = () => {
        setDepartmentForm({
            departmentName: "",
            description: "",
        });
        setEditingId(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!departmentForm.departmentName.trim()) {
            setError("Department name is required.");
            return;
        }

        try {
            setSaving(true);
            setError("");
            setMessage("");

            const payload = {
                departmentName: departmentForm.departmentName.trim(),
                description: departmentForm.description.trim(),
            };

            if (editingId) {
                await api.put(`/departments/${editingId}`, payload);
                setMessage("Department updated successfully!");
            } else {
                await api.post("/departments", payload);
                setMessage("Department created successfully!");
            }

            resetForm();
            await fetchDepartments();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to save department."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (department) => {
        setEditingId(department._id);

        setDepartmentForm({
            departmentName: department.departmentName || "",
            description: department.description || "",
        });

        setError("");
        setMessage("");
    };

    const handleToggleStatus = async (department) => {
        const newStatus =
            department.status === "Active" ? "Inactive" : "Active";

        try {
            setError("");
            setMessage("");

            await api.put(`/departments/${department._id}`, {
                status: newStatus,
            });

            setMessage("Department status updated successfully!");
            await fetchDepartments();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to update department status."
            );
        }
    };

    const handleDelete = async (department) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${department.departmentName}?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            await api.delete(`/departments/${department._id}`);

            setMessage("Department deleted successfully!");
            await fetchDepartments();

            if (editingId === department._id) {
                resetForm();
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to delete department."
            );
        }
    };

    return (
        <div className="department-page">
            <div className="department-header">
                <div>
                    <h2>Department Management</h2>
                    <p>Create and manage your company departments.</p>
                </div>

                <span>
                    Total Departments: {departments.length}
                </span>
            </div>

            {error && (
                <div className="department-error">
                    {error}
                </div>
            )}

            {message && (
                <div className="department-success">
                    {message}
                </div>
            )}

            <div className="department-form-card">
                <h3>
                    {editingId ? "Edit Department" : "Create Department"}
                </h3>

                <form onSubmit={handleSubmit}>
                    <div className="department-form-group">
                        <label>Department Name</label>

                        <input
                            type="text"
                            name="departmentName"
                            value={departmentForm.departmentName}
                            onChange={handleChange}
                            placeholder="Example: IT, Finance, Operations"
                            required
                        />
                    </div>

                    <div className="department-form-group">
                        <label>Description</label>

                        <textarea
                            name="description"
                            value={departmentForm.description}
                            onChange={handleChange}
                            placeholder="Enter department description"
                            rows="3"
                        />
                    </div>

                    <div className="department-form-actions">
                        <button type="submit" disabled={saving}>
                            {saving
                                ? "Saving..."
                                : editingId
                                    ? "Update Department"
                                    : "Create Department"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={resetForm}
                            >
                                Cancel
                            </button>
                        )}
                    </div>
                </form>
            </div>

            <div className="department-list-card">
                <h3>Company Departments</h3>

                {loading ? (
                    <p>Loading departments...</p>
                ) : departments.length === 0 ? (
                    <p>No departments created yet.</p>
                ) : (
                    <div className="department-table-wrapper">
                        <table className="department-table">
                            <thead>
                                <tr>
                                    <th>Department</th>
                                    <th>Description</th>
                                    <th>Department Head</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {departments.map((department) => (
                                    <tr key={department._id}>
                                        <td>
                                            {department.departmentName}
                                        </td>

                                        <td>
                                            {department.description || "-"}
                                        </td>

                                        <td>
                                            {department.departmentHead?.fullName || "-"}
                                        </td>

                                        <td>
                                            {department.status}
                                        </td>

                                        <td>
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(department)}
                                            >
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleToggleStatus(department)}
                                            >
                                                {department.status === "Active"
                                                    ? "Deactivate"
                                                    : "Activate"}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDelete(department)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Departments;
