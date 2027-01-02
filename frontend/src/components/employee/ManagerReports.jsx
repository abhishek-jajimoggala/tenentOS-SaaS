
import React, { useCallback, useEffect, useState } from "react";
import api from "../../services/api";
import * as XLSX from "xlsx";
import "../../css/EmployeeReports.css";

const ManagerReports = () => {
    const [reports, setReports] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [employeeId, setEmployeeId] = useState("");

    // =====================================
    // FETCH MANAGER REPORTS
    // API CALL ONLY WHEN FETCH IS CALLED
    // =====================================

    const fetchReports = useCallback(async (filters = {}) => {
        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams();

            const searchEmployeeId = (filters.employeeId || "")
                .trim()
                .toUpperCase();

            if (searchEmployeeId) {
                params.append("employeeId", searchEmployeeId);
            }

            if (filters.startDate) {
                params.append("startDate", filters.startDate);
            }

            if (filters.endDate) {
                params.append("endDate", filters.endDate);
            }

            const query = params.toString();

            const endpoint = `/reports/manager${query ? `?${query}` : ""}`;

            const employeeToken = localStorage.getItem("employeeToken");

            if (!employeeToken) {
                throw new Error(
                    "Manager login session not found. Please login again."
                );
            }

            const response = await api.get(endpoint, {
                headers: {
                    Authorization: `Bearer ${employeeToken}`
                }
            });

            if (response.data.success) {
                setReports(response.data);
            } else {
                setError(
                    response.data.message || "Unable to load team reports"
                );
            }

        } catch (err) {
            console.error("Manager Reports Error:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load manager reports"
            );
        } finally {
            setLoading(false);
        }
    }, []);

    // =====================================
    // INITIAL REPORT LOAD
    // =====================================

    useEffect(() => {
        fetchReports();
    }, [fetchReports]);

    // =====================================
    // DATE FORMAT
    // =====================================

    const formatDate = (date) => {
        if (!date) return "-";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "-";
        }

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // =====================================
    // MONTH FORMAT
    // =====================================

    const formatMonth = (month) => {
        if (!month || typeof month !== "string") {
            return "-";
        }

        const [year, monthNumber] = month.split("-");

        if (!year || !monthNumber) {
            return month;
        }

        const parsedYear = Number(year);
        const parsedMonth = Number(monthNumber);

        if (
            Number.isNaN(parsedYear) ||
            Number.isNaN(parsedMonth) ||
            parsedMonth < 1 ||
            parsedMonth > 12
        ) {
            return "-";
        }

        return new Date(
            parsedYear,
            parsedMonth - 1
        ).toLocaleDateString("en-IN", {
            month: "long",
            year: "numeric"
        });
    };

    // =====================================
    // TASK STATUS CSS
    // =====================================

    const getStatusClass = (status) => {
        const classes = {
            "Assigned": "assigned",
            "In Progress": "in-progress",
            "Submitted": "submitted",
            "Approved": "approved",
            "Rejected": "rejected",
            "Expired": "expired",
            "Pending": "pending"
        };

        return classes[status] || "";
    };

    // =====================================
    // APPLY FILTER
    // =====================================

    const handleApplyFilter = () => {
        fetchReports({
            employeeId,
            startDate,
            endDate
        });
    };

    // =====================================
    // CLEAR FILTER
    // =====================================

    const handleClearFilter = () => {
        setEmployeeId("");
        setStartDate("");
        setEndDate("");

        fetchReports({});
    };

    // =====================================
    // EXPORT EXCEL
    // =====================================

    const exportReports = () => {
        if (!reports) return;

        const overview = reports.overview || {};
        const taskReports = reports.taskReports || {};
        const leaveReports = reports.leaveReports || {};

        const employeeData = (
            reports.employeeDetails || []
        ).map(employee => ({
            "Employee ID": employee.employeeId,
            "Name": employee.fullName,
            "Email": employee.email,
            "Department": employee.department,
            "Status": employee.status
        }));

        const taskData = (
            taskReports.taskDetails || []
        ).map(task => ({
            "Task Title": task.title,
            "Employee ID": task.employeeId,
            "Status": task.status,
            "Assigned Date": formatDate(task.createdAt),
            "Deadline": formatDate(task.deadline),
            "Submitted Date": formatDate(task.submittedAt),
            "Review Comment": task.reviewComment || "-"
        }));

        const performanceData = (
            taskReports.employeePerformance || []
        ).map(item => ({
            "Employee": item.employeeName || item.fullName || "-",
            "Employee ID": item.employeeId || "-",
            "Total Tasks": item.totalTasks || 0,
            "Approved": item.approved || 0,
            "Rejected": item.rejected || 0,
            "Pending": item.pending || 0
        }));

        const leaveData = (
            leaveReports.leaveDetails || []
        ).map(leave => ({
            "Employee ID": leave.employeeId,
            "Leave Type": leave.leaveType,
            "From": formatDate(leave.fromDate),
            "To": formatDate(leave.toDate),
            "Days": leave.totalDays,
            "Status": leave.status
        }));

        const workbook = XLSX.utils.book_new();

        const addSheet = (data, name) => {
            const sheet = XLSX.utils.json_to_sheet(data);

            XLSX.utils.book_append_sheet(
                workbook,
                sheet,
                name
            );
        };

        // Overview sheet

        addSheet([
            {
                Metric: "Total Employees",
                Value: overview.totalEmployees || 0
            },
            {
                Metric: "Total Tasks",
                Value: overview.totalTasks || 0
            },
            {
                Metric: "Total Leaves",
                Value: overview.totalLeaves || 0
            },
            {
                Metric: "Approved Tasks",
                Value: overview.approvedTasks || 0
            },
            {
                Metric: "Rejected Tasks",
                Value: overview.rejectedTasks || 0
            }
        ], "Overview");

        // Other sheets

        addSheet(employeeData, "Employees");
        addSheet(performanceData, "Performance");
        addSheet(taskData, "Task Details");
        addSheet(leaveData, "Leave Details");

        XLSX.writeFile(
            workbook,
            "Manager_Team_Reports.xlsx"
        );
    };

    // =====================================
    // LOADING
    // =====================================

    if (loading) {
        return (
            <div className="employee-reports-loading">
                <div className="employee-reports-spinner"></div>
                <p>Loading team reports...</p>
            </div>
        );
    }

    // =====================================
    // ERROR
    // =====================================

    if (error) {
        return (
            <div className="employee-reports-error">
                <h3>Unable to Load Team Reports</h3>

                <p>{error}</p>

                <button onClick={() => fetchReports()}>
                    Try Again
                </button>
            </div>
        );
    }

    if (!reports) {
        return null;
    }

    // =====================================
    // REPORT DATA
    // =====================================

    const overview = reports.overview || {};
    const taskReports = reports.taskReports || {};
    const leaveReports = reports.leaveReports || {};

    const statusSummary = taskReports.statusSummary || {};
    const monthlySummary = taskReports.monthlySummary || [];
    const taskDetails = taskReports.taskDetails || [];

    const employeePerformance =
        taskReports.employeePerformance || [];

    const leaveStatus = leaveReports.statusSummary || {};

    // =====================================
    // TEAM OVERVIEW CARDS
    // =====================================

    const cards = [
        {
            title: "Team Employees",
            value: overview.totalEmployees || 0,
            className: "total"
        },
        {
            title: "Total Tasks",
            value: overview.totalTasks || 0,
            className: "submitted"
        },
        {
            title: "Approved Tasks",
            value: overview.approvedTasks || 0,
            className: "completed"
        },
        {
            title: "Rejected Tasks",
            value: overview.rejectedTasks || 0,
            className: "rejected"
        },
        {
            title: "Total Leaves",
            value: overview.totalLeaves || 0,
            className: "pending"
        }
    ];

    // =====================================
    // UI
    // =====================================

    return (
        <div className="employee-reports-page">

            {/* HEADER */}

            <div className="employee-reports-header">

                <div>
                    <h2>Manager Team Reports</h2>

                    <p>
                        Monitor your department employees,
                        tasks and leave activity.
                    </p>

                    <span>
                        Departments:{" "}
                        {(reports.departments || []).join(", ") ||
                            "No departments"}
                    </span>
                </div>

                <button
                    className="employee-export-btn"
                    onClick={exportReports}
                >
                    Export Excel
                </button>

            </div>

            {/* FILTER SECTION */}

            <div className="employee-report-filter">

                <div>
                    <label>Employee ID</label>

                    <input
                        type="text"
                        placeholder="Enter employee ID"
                        value={employeeId}
                        onChange={(e) =>
                            setEmployeeId(e.target.value)
                        }
                    />
                </div>

                <div>
                    <label>Start Date</label>

                    <input
                        type="date"
                        value={startDate}
                        max={endDate || undefined}
                        onChange={(e) =>
                            setStartDate(e.target.value)
                        }
                    />
                </div>

                <div>
                    <label>End Date</label>

                    <input
                        type="date"
                        value={endDate}
                        min={startDate || undefined}
                        onChange={(e) =>
                            setEndDate(e.target.value)
                        }
                    />
                </div>

                <button onClick={handleApplyFilter}>
                    Apply Filter
                </button>

                <button
                    className="employee-clear-filter"
                    onClick={handleClearFilter}
                >
                    Clear
                </button>

            </div>

            {/* TEAM OVERVIEW */}

            <section className="employee-report-section">

                <div className="employee-report-section-header">
                    <div>
                        <h3>Team Overview</h3>

                        <p>
                            Summary of your department activity
                        </p>
                    </div>
                </div>

                <div className="employee-report-cards">

                    {cards.map(card => (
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

            {/* DEPARTMENT EMPLOYEES */}

            <section className="employee-report-section">

                <div className="employee-report-section-header">
                    <div>
                        <h3>Department Employees</h3>

                        <p>
                            Employees assigned to your departments
                        </p>
                    </div>
                </div>

                <div className="employee-report-table-wrapper">

                    <table className="employee-report-table">

                        <thead>
                            <tr>
                                <th>Employee ID</th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Department</th>
                                <th>Status</th>
                            </tr>
                        </thead>

                        <tbody>

                            {(reports.employeeDetails || []).length > 0 ? (

                                reports.employeeDetails.map((employee, index) => (
                                    <tr
                                        key={employee._id || employee.employeeId || index}
                                    >
                                        <td>{employee.employeeId}</td>

                                        <td>{employee.fullName}</td>

                                        <td>{employee.email}</td>

                                        <td>
                                            {employee.department || "-"}
                                        </td>

                                        <td>
                                            {employee.status || "-"}
                                        </td>
                                    </tr>
                                ))

                            ) : (

                                <tr>
                                    <td colSpan="5">
                                        No employees found
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </section>

            {/* EMPLOYEE PERFORMANCE */}

            <section className="employee-report-section">

                <div className="employee-report-section-header">
                    <div>
                        <h3>Employee Performance</h3>

                        <p>
                            Task performance for each team member
                        </p>
                    </div>
                </div>

                <div className="employee-report-table-wrapper">

                    <table className="employee-report-table">

                        <thead>
                            <tr>
                                <th>Employee</th>
                                <th>Employee ID</th>
                                <th>Total Tasks</th>
                                <th>Approved</th>
                                <th>Rejected</th>
                                <th>Pending</th>
                            </tr>
                        </thead>

                        <tbody>

                            {employeePerformance.length > 0 ? (

                                employeePerformance.map((item, index) => (
                                    <tr
                                        key={item.employeeId || index}
                                    >
                                        <td>
                                            {item.employeeName ||
                                                item.fullName ||
                                                "-"}
                                        </td>

                                        <td>
                                            {item.employeeId || "-"}
                                        </td>

                                        <td>
                                            {item.totalTasks || 0}
                                        </td>

                                        <td>
                                            {item.approved || 0}
                                        </td>

                                        <td>
                                            {item.rejected || 0}
                                        </td>

                                        <td>
                                            {item.pending || 0}
                                        </td>
                                    </tr>
                                ))

                            ) : (

                                <tr>
                                    <td colSpan="6">
                                        No performance data available
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </section>

            {/* TASK STATUS BREAKDOWN */}

            <section className="employee-report-section">

                <div className="employee-report-section-header">
                    <div>
                        <h3>Task Status Breakdown</h3>

                        <p>
                            Current status of team tasks
                        </p>
                    </div>
                </div>

                <div className="employee-status-list">

                    {Object.entries(statusSummary).map(
                        ([status, count]) => {

                            const percentage = overview.totalTasks
                                ? Math.round(
                                    (count / overview.totalTasks) * 100
                                )
                                : 0;

                            return (
                                <div
                                    className="employee-status-item"
                                    key={status}
                                >

                                    <div className="employee-status-info">
                                        <span>{status}</span>

                                        <strong>{count}</strong>
                                    </div>

                                    <div className="employee-status-track">

                                        <div
                                            className={`employee-status-fill ${getStatusClass(status)}`}
                                            style={{
                                                width: `${percentage}%`
                                            }}
                                        />

                                    </div>

                                </div>
                            );
                        }
                    )}

                </div>

            </section>

            {/* MONTHLY TASK SUMMARY */}

            <section className="employee-report-section">

                <div className="employee-report-section-header">
                    <div>
                        <h3>Monthly Task Summary</h3>

                        <p>
                            Monthly task status statistics
                        </p>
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

                                monthlySummary.map((month, index) => (
                                    <tr
                                        key={`${month.month || "unknown"}-${index}`}
                                    >
                                        <td>
                                            {formatMonth(month.month)}
                                        </td>

                                        <td>
                                            {month.totalTasks || 0}
                                        </td>

                                        <td>
                                            {month.assigned || 0}
                                        </td>

                                        <td>
                                            {month.inProgress || 0}
                                        </td>

                                        <td>
                                            {month.submitted || 0}
                                        </td>

                                        <td>
                                            {month.approved || 0}
                                        </td>

                                        <td>
                                            {month.rejected || 0}
                                        </td>

                                        <td>
                                            {month.expired || 0}
                                        </td>
                                    </tr>
                                ))

                            ) : (

                                <tr>
                                    <td colSpan="8">
                                        No monthly data available
                                    </td>
                                </tr>

                            )}

                        </tbody>

                    </table>

                </div>

            </section>

            {/* LEAVE SUMMARY */}

            <section className="employee-report-section">

                <div className="employee-report-section-header">
                    <div>
                        <h3>Leave Summary</h3>

                        <p>
                            Leave activity in your departments
                        </p>
                    </div>
                </div>

                {/* LEAVE CARDS */}

                <div className="employee-report-cards">

                    <div className="employee-report-card pending">
                        <span>Pending Leaves</span>

                        <h2>
                            {leaveReports.pendingLeaveDays || 0} days
                        </h2>
                    </div>

                    <div className="employee-report-card completed">
                        <span>Approved Leave Days</span>

                        <h2>
                            {leaveReports.approvedLeaveDays || 0} days
                        </h2>
                    </div>

                    <div className="employee-report-card rejected">
                        <span>Rejected Leave Days</span>

                        <h2>
                            {leaveReports.rejectedLeaveDays || 0} days
                        </h2>
                    </div>

                </div>

                {/* LEAVE STATUS */}

                <div className="employee-status-list">

                    {Object.entries(leaveStatus).map(
                        ([status, count]) => (
                            <div
                                className="employee-status-item"
                                key={status}
                            >
                                <div className="employee-status-info">

                                    <span>
                                        {status} Leaves
                                    </span>

                                    <strong>{count}</strong>

                                </div>
                            </div>
                        )
                    )}

                </div>

            </section>

        </div>
    );
};

export default ManagerReports;
