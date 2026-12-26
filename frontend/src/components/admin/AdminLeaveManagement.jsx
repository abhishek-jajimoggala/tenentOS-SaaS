
import React, { useEffect, useState } from "react";
import api from "../../services/api";
import "../../css/AdminLeaveManagement.css";

const AdminLeaveManagement = () => {
    const [leaves, setLeaves] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [comments, setComments] = useState({});
    const [updatingId, setUpdatingId] = useState(null);

    // FETCH ALL LEAVE REQUESTS
    const fetchLeaves = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/leaves/all");

            if (response.data.success) {
                setLeaves(response.data.leaves || []);
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to fetch leave requests."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLeaves();
    }, []);

    // REVIEW LEAVE REQUEST
    const handleReview = async (leaveId, decision) => {
        const leave = leaves.find((item) => item._id === leaveId);

        if (!leave) return;

        if (leave.status !== "Pending") {
            setError("This leave request has already been reviewed.");
            return;
        }

        if (
            !window.confirm(
                `Are you sure you want to ${decision.toLowerCase()} this leave request?`
            )
        ) {
            return;
        }

        try {
            setUpdatingId(leaveId);
            setError("");
            setMessage("");

            const response = await api.patch(
                `/leaves/${leaveId}/review`,
                {
                    decision,
                    adminComment: comments[leaveId] || "",
                }
            );

            if (response.data.success) {
                setMessage(
                    `Leave request ${decision.toLowerCase()} successfully!`
                );

                await fetchLeaves();
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to review leave request."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    // DATE FORMAT
    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    // FILTER LEAVES
    const filteredLeaves =
        statusFilter === "All"
            ? leaves
            : leaves.filter(
                  (leave) => leave.status === statusFilter
              );

    const pendingCount = leaves.filter(
        (leave) => leave.status === "Pending"
    ).length;

    const approvedCount = leaves.filter(
        (leave) => leave.status === "Approved"
    ).length;

    const rejectedCount = leaves.filter(
        (leave) => leave.status === "Rejected"
    ).length;

    return (
        <div className="admin-leave-page">

            <div className="admin-leave-heading">
                <div>
                    <h2>Employee Leave Requests</h2>
                    <p>
                        View and manage leave applications submitted
                        by your employees.
                    </p>
                </div>

                <button
                    type="button"
                    className="admin-leave-refresh"
                    onClick={fetchLeaves}
                    disabled={loading}
                >
                    {loading ? "Loading..." : "Refresh"}
                </button>
            </div>

            {/* SUMMARY CARDS */}
            <div className="admin-leave-stats">
                <div className="admin-leave-stat">
                    <span>Total Requests</span>
                    <h3>{leaves.length}</h3>
                </div>

                <div className="admin-leave-stat">
                    <span>Pending</span>
                    <h3>{pendingCount}</h3>
                </div>

                <div className="admin-leave-stat">
                    <span>Approved</span>
                    <h3>{approvedCount}</h3>
                </div>

                <div className="admin-leave-stat">
                    <span>Rejected</span>
                    <h3>{rejectedCount}</h3>
                </div>
            </div>

            {/* MESSAGES */}
            {error && (
                <div className="admin-leave-alert error">
                    {error}
                </div>
            )}

            {message && (
                <div className="admin-leave-alert success">
                    {message}
                </div>
            )}

            {/* FILTER */}
            <div className="admin-leave-filter">
                <label>Filter Requests:</label>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="All">All Requests</option>
                    <option value="Pending">Pending</option>
                    <option value="Approved">Approved</option>
                    <option value="Rejected">Rejected</option>
                </select>
            </div>

            {/* LEAVE REQUESTS */}
            {loading ? (
                <div className="admin-leave-empty">
                    Loading leave requests...
                </div>
            ) : filteredLeaves.length === 0 ? (
                <div className="admin-leave-empty">
                    <h3>No Leave Requests Found</h3>
                    <p>
                        Employee leave applications will appear here.
                    </p>
                </div>
            ) : (
                <div className="admin-leave-table-wrapper">
                    <table className="admin-leave-table">
                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Leave Type</th>
                                <th>From</th>
                                <th>To</th>
                                <th>Days</th>
                                <th>Reason</th>
                                <th>Status</th>
                                <th>Admin Comment</th>
                                <th>Action</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredLeaves.map((leave) => (
                                <tr key={leave._id}>
                                    <td>
                                        <strong>
                                            {leave.employeeName || "N/A"}
                                        </strong>
                                        <small>
                                            {leave.employeeId || ""}
                                        </small>
                                    </td>

                                    <td>{leave.leaveType}</td>

                                    <td>{formatDate(leave.fromDate)}</td>

                                    <td>{formatDate(leave.toDate)}</td>

                                    <td>{leave.totalDays}</td>

                                    <td className="admin-leave-reason">
                                        {leave.reason}
                                    </td>

                                    <td>
                                        <span
                                            className={`admin-leave-status ${
                                                (leave.status || "Pending").toLowerCase()
                                            }`}
                                        >
                                            {leave.status}
                                        </span>
                                    </td>

                                    <td>
                                        {leave.status === "Pending" ? (
                                            <textarea
                                                rows="2"
                                                placeholder="Optional comment"
                                                value={comments[leave._id] || ""}
                                                onChange={(e) =>
                                                    setComments((prev) => ({
                                                        ...prev,
                                                        [leave._id]: e.target.value,
                                                    }))
                                                }
                                            />
                                        ) : (
                                            leave.adminComment || "-"
                                        )}
                                    </td>

                                    <td>
                                        {leave.status === "Pending" ? (
                                            <div className="admin-leave-actions">
                                                <button
                                                    type="button"
                                                    className="approve"
                                                    disabled={updatingId === leave._id}
                                                    onClick={() =>
                                                        handleReview(
                                                            leave._id,
                                                            "Approved"
                                                        )
                                                    }
                                                >
                                                    {updatingId === leave._id
                                                        ? "Please wait..."
                                                        : "Approve"}
                                                </button>

                                                <button
                                                    type="button"
                                                    className="reject"
                                                    disabled={updatingId === leave._id}
                                                    onClick={() =>
                                                        handleReview(
                                                            leave._id,
                                                            "Rejected"
                                                        )
                                                    }
                                                >
                                                    Reject
                                                </button>
                                            </div>
                                        ) : (
                                            <span>Reviewed</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

export default AdminLeaveManagement;
