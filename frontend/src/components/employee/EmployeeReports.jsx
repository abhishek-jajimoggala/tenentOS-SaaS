
import React, { useCallback, useEffect, useState } from "react";
import api from "../../services/api";
import * as XLSX from "xlsx";
import "../../css/EmployeeReports.css";


const EmployeeReports = () => {
    const [reports, setReports] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");

    const fetchReports = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams();

            if (startDate) params.append("startDate", startDate);
            if (endDate) params.append("endDate", endDate);

            const query = params.toString();
            const endpoint = `/reports/employee${query ? `?${query}` : ""}`;

            const employeeToken = localStorage.getItem("employeeToken");

            if (!employeeToken) {
                throw new Error("Employee login session not found. Please login again.");
            }

            const response = await api.get(endpoint, {
                headers: {
                    Authorization: `Bearer ${employeeToken}`
                }
            });

            if (response.data.success) {
                setReports(response.data);
            } else {
                setError(response.data.message || "Unable to load reports");
            }
        } catch (err) {
            console.error("Employee Reports Error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load employee reports"
            );
        } finally {
            setLoading(false);
        }
    }, [startDate, endDate]);

    useEffect(() => {
        fetchReports();
    }, [fetchReports]);

    const formatDate = (date) => {
        if (!date) return "-";

        return new Date(date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    const formatMonth = (month) => {
        if (!month) return "-";

        const [year, monthNumber] = month.split("-");

        return new Date(
            Number(year),
            Number(monthNumber) - 1
        ).toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });
    };

    const getStatusClass = (status) => {
        const classes = {
            "Assigned": "assigned",
            "In Progress": "in-progress",
            "Submitted": "submitted",
            "Approved": "approved",
            "Rejected": "rejected",
            "Expired": "expired"
        };

        return classes[status] || "";
    };

    const exportReports = () => {
        if (!reports) return;

        const taskData = reports.taskReports.taskDetails.map(task => ({
            "Task Title": task.title,
            "Description": task.description,
            "Status": task.status,
            "Assigned Date": formatDate(task.createdAt),
            "Deadline": formatDate(task.deadline),
            "Submitted Date": formatDate(task.submittedAt),
            "Reviewed Date": formatDate(task.reviewedAt),
            "Review Comment": task.reviewComment
        }));

        const submissionData = reports.taskReports.submissionHistory.map(item => ({
            "Task": item.taskTitle,
            "Attempt": item.attemptNumber,
            "Submitted Date": formatDate(item.submittedAt),
            "File Name": item.submissionFileName,
            "Current Task Status": item.currentStatus,
            "Review Comment": item.reviewComment
        }));

        const workbook = XLSX.utils.book_new();

        const taskSheet = XLSX.utils.json_to_sheet(taskData);
        const submissionSheet = XLSX.utils.json_to_sheet(submissionData);

        XLSX.utils.book_append_sheet(workbook, taskSheet, "My Tasks");
        XLSX.utils.book_append_sheet(workbook, submissionSheet, "Submission History");

        XLSX.writeFile(workbook, "Employee_Reports.xlsx");
    };

    if (loading) {
        return (
            <div className="employee-reports-loading">
                <div className="employee-reports-spinner"></div>
                <p>Loading your reports...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="employee-reports-error">
                <h3>Unable to Load Reports</h3>
                <p>{error}</p>
                <button onClick={fetchReports}>Try Again</button>
            </div>
        );
    }

    if (!reports) return null;

    const { overview, taskReports, employee } = reports;
    const { statusSummary, monthlySummary, taskDetails, submissionHistory } = taskReports;

    const cards = [
        { title: "Total Tasks", value: overview.totalTasks, className: "total" },
        { title: "Completed", value: overview.completedTasks, className: "completed" },
        { title: "Pending", value: overview.pendingTasks, className: "pending" },
        { title: "Submitted", value: overview.submittedTasks, className: "submitted" },
        { title: "Rejected", value: overview.rejectedTasks, className: "rejected" },
        { title: "Expired", value: overview.expiredTasks, className: "expired" }
    ];

    return (
        <div className="employee-reports-page">

            {/* HEADER */}
            <div className="employee-reports-header">
                <div>
                    <h2>My Reports</h2>
                    <p>
                        Track your task progress and performance.
                    </p>
                    <span>
                        {employee.fullName || "Employee"} · {employee.employeeId}
                    </span>
                </div>

                <button
                    className="employee-export-btn"
                    onClick={exportReports}
                >
                    Export Excel
                </button>
            </div>

            {/* DATE FILTER */}
            <div className="employee-report-filter">
                <div>
                    <label>Start Date</label>
                    <input
                        type="date"
                        value={startDate}
                        max={endDate || undefined}
                        onChange={(e) => setStartDate(e.target.value)}
                    />
                </div>

                <div>
                    <label>End Date</label>
                    <input
                        type="date"
                        value={endDate}
                        min={startDate || undefined}
                        onChange={(e) => setEndDate(e.target.value)}
                    />
                </div>

                <button onClick={fetchReports}>
                    Apply Filter
                </button>

                <button
                    className="employee-clear-filter"
                    onClick={() => {
                        setStartDate("");
                        setEndDate("");
                    }}
                >
                    Clear
                </button>
            </div>

            {/* OVERVIEW CARDS */}
            <section className="employee-report-section">
                <div className="employee-report-section-header">
                    <div>
                        <h3>My Task Overview</h3>
                        <p>Your overall task statistics</p>
                    </div>
                </div>

                <div className="employee-report-cards">
                    {cards.map((card) => (
                        <div
                            className={`employee-report-card ${card.className}`}
                            key={card.title}
                        >
                            <span>{card.title}</span>
                            <h2>{card.value}</h2>
                        </div>
                    ))}
                </div>
            </section>

            {/* COMPLETION PROGRESS */}
            <section className="employee-report-section">
                <div className="employee-report-section-header">
                    <div>
                        <h3>Task Completion</h3>
                        <p>Your approved tasks compared to all assigned tasks</p>
                    </div>

                    <strong>
                        {overview.completionPercentage}%
                    </strong>
                </div>

                <div className="employee-completion-track">
                    <div
                        className="employee-completion-fill"
                        style={{
                            width: `${overview.completionPercentage}%`
                        }}
                    ></div>
                </div>

                <p className="employee-completion-text">
                    {overview.completedTasks} out of {overview.totalTasks} tasks approved
                </p>
            </section>

            {/* STATUS BREAKDOWN */}
            <section className="employee-report-section">
                <div className="employee-report-section-header">
                    <div>
                        <h3>Task Status Breakdown</h3>
                        <p>Current status of your assigned tasks</p>
                    </div>
                </div>

                <div className="employee-status-list">
                    {Object.entries(statusSummary).map(([status, count]) => {
                        const percentage = overview.totalTasks
                            ? Math.round((count / overview.totalTasks) * 100)
                            : 0;

                        return (
                            <div className="employee-status-item" key={status}>
                                <div className="employee-status-info">
                                    <span>{status}</span>
                                    <strong>{count}</strong>
                                </div>

                                <div className="employee-status-track">
                                    <div
                                        className={`employee-status-fill ${getStatusClass(status)}`}
                                        style={{ width: `${percentage}%` }}
                                    ></div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* MONTHLY PERFORMANCE */}
            <section className="employee-report-section">
                <div className="employee-report-section-header">
                    <div>
                        <h3>Monthly Task Performance</h3>
                        <p>Tasks assigned month by month</p>
                    </div>
                </div>

                <div className="employee-report-table-wrapper">
                    <table className="employee-report-table">
                        <thead>
                            <tr>
                                <th>Month</th>
                                <th>Total</th>
                                <th>Assigned</th>
                                <th>In Progress</th>
                                <th>Submitted</th>
                                <th>Approved</th>
                                <th>Rejected</th>
                                <th>Expired</th>
                            </tr>
                        </thead>

                        <tbody>
                            {monthlySummary.length > 0 ? (
                                monthlySummary.map((month) => (
                                    <tr key={month.month}>
                                        <td>{formatMonth(month.month)}</td>
                                        <td>{month.totalTasks}</td>
                                        <td>{month.assigned}</td>
                                        <td>{month.inProgress}</td>
                                        <td>{month.submitted}</td>
                                        <td>{month.approved}</td>
                                        <td>{month.rejected}</td>
                                        <td>{month.expired}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="8">No monthly data available</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* TASK DETAILS */}
            <section className="employee-report-section">
                <div className="employee-report-section-header">
                    <div>
                        <h3>My Task Details</h3>
                        <p>Overview of your assigned tasks</p>
                    </div>
                </div>

                <div className="employee-report-table-wrapper">
                    <table className="employee-report-table">
                        <thead>
                            <tr>
                                <th>Task</th>
                                <th>Assigned Date</th>
                                <th>Deadline</th>
                                <th>Status</th>
                                <th>Submitted</th>
                                <th>Review Comment</th>
                            </tr>
                        </thead>

                        <tbody>
                            {taskDetails.length > 0 ? (
                                taskDetails.map((task) => (
                                    <tr key={task._id}>
                                        <td>{task.title}</td>
                                        <td>{formatDate(task.createdAt)}</td>
                                        <td>{formatDate(task.deadline)}</td>
                                        <td>
                                            <span className={`employee-status-badge ${getStatusClass(task.status)}`}>
                                                {task.status}
                                            </span>
                                        </td>
                                        <td>{formatDate(task.submittedAt)}</td>
                                        <td>{task.reviewComment || "-"}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6">No tasks found</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* SUBMISSION HISTORY */}
            <section className="employee-report-section">
                <div className="employee-report-section-header">
                    <div>
                        <h3>My Submission History</h3>
                        <p>Your task submission attempts and review details</p>
                    </div>
                </div>

                <div className="employee-report-table-wrapper">
                    <table className="employee-report-table">
                        <thead>
                            <tr>
                                <th>Task</th>
                                <th>Attempt</th>
                                <th>Submitted Date</th>
                                <th>File</th>
                                <th>Current Task Status</th>
                                <th>Review Comment</th>
                            </tr>
                        </thead>

                        <tbody>
                            {submissionHistory.length > 0 ? (
                                submissionHistory.map((item, index) => (
                                    <tr key={`${item.taskId}-${item.attemptNumber}-${index}`}>
                                        <td>{item.taskTitle}</td>
                                        <td>{item.attemptNumber || "-"}</td>
                                        <td>{formatDate(item.submittedAt)}</td>
                                        <td>{item.submissionFileName || "-"}</td>
                                        <td>
                                            <span className={`employee-status-badge ${getStatusClass(item.currentStatus)}`}>
                                                {item.currentStatus}
                                            </span>
                                        </td>
                                        <td>{item.reviewComment || "-"}</td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan="6">No submission history available</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

        </div>
    );
};

export default EmployeeReports;
