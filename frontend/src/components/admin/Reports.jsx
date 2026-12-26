
import React, { useCallback, useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import * as XLSX from "xlsx";
import "../../css/Reports.css";

const TASK_STATUSES = [
  "Assigned",
  "In Progress",
  "Submitted",
  "Approved",
  "Rejected",
  "Expired",
];

const Reports = ({
  reportsLoading = false,
  reportsError = "",
  employees = [],
  tasks = [],
  onRefresh,
  onDownloadTaskFile,
  downloadingTaskId = null,
  onTaskReview,
  updatingTaskId = null,
}) => {
  const [reportData, setReportData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [employeeIdInput, setEmployeeIdInput] = useState("");
  const [searchEmployeeId, setSearchEmployeeId] = useState("");

  // =====================================
  // FETCH REPORTS
  // =====================================

  const fetchReports = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const queryParams = new URLSearchParams();

      if (startDate) {
        queryParams.append("startDate", startDate);
      }

      if (endDate) {
        queryParams.append("endDate", endDate);
      }

      if (searchEmployeeId) {
        queryParams.append("employeeId", searchEmployeeId);
      }

      const queryString = queryParams.toString();

      const response = await api.get(
        `/reports/admin${queryString ? `?${queryString}` : ""}`
      );

      if (response.data?.success) {
        setReportData(response.data);
      } else {
        throw new Error(
          response.data?.message || "Unable to fetch reports."
        );
      }
    } catch (err) {
      console.error("Reports API Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Failed to load reports."
      );
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate, searchEmployeeId]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  // =====================================
  // REFRESH
  // =====================================

  const handleRefresh = async () => {
    if (onRefresh) {
      await onRefresh();
    }

    await fetchReports();
  };

  // =====================================
  // DATE FILTERS
  // =====================================

  const handleApplyFilter = () => {
    fetchReports();
  };

  const handleClearFilters = () => {
    setStartDate("");
    setEndDate("");
  };

  // =====================================
  // EMPLOYEE SEARCH
  // =====================================

  const handleEmployeeSearch = (e) => {
    e.preventDefault();

    const cleanedId = employeeIdInput.trim().toUpperCase();

    if (!cleanedId) {
      setSearchEmployeeId("");
      return;
    }

    setSearchEmployeeId(cleanedId);
  };

  const handleClearEmployeeSearch = () => {
    setEmployeeIdInput("");
    setSearchEmployeeId("");
    setError("");
  };

  // =====================================
  // TASK STATUS COUNTS
  // =====================================

  const statusCounts = useMemo(() => {
    const counts = {};

    TASK_STATUSES.forEach((status) => {
      counts[status] = 0;
    });

    const backendStatus = reportData?.taskReports?.statusSummary;

    if (backendStatus) {
      TASK_STATUSES.forEach((status) => {
        counts[status] = backendStatus[status] || 0;
      });
    }

    return counts;
  }, [reportData]);

  // =====================================
  // OVERVIEW DATA
  // =====================================

  const overview = reportData?.overview || {};

  const totalEmployees =
    overview.totalEmployees ?? employees.length;

  const activeEmployees = searchEmployeeId
    ? (
        reportData?.employeeDetails?.status?.toLowerCase() === "active"
          ? 1
          : 0
      )
    : employees.filter(
        (employee) =>
          employee.status?.toLowerCase() === "active"
      ).length;

  const totalTasks = overview.totalTasks ?? tasks.length;

  const completedTasks =
    overview.approvedTasks ?? statusCounts.Approved;

  const totalLeaves = overview.totalLeaves ?? 0;

  const overallCompletion =
    overview.completionPercentage ??
    (totalTasks
      ? Math.round((completedTasks / totalTasks) * 100)
      : 0);

  // =====================================
  // EMPLOYEE PERFORMANCE
  // =====================================

  const employeeReports =
    reportData?.taskReports?.employeePerformance || [];

  // =====================================
  // LEAVE REPORT DATA
  // =====================================

  const leaveStatus =
    reportData?.leaveReports?.statusSummary || {
      Pending: 0,
      Approved: 0,
      Rejected: 0,
    };

  const leaveTypes =
    reportData?.leaveReports?.typeSummary || {
      "Casual Leave": 0,
      "Sick Leave": 0,
      "Personal Leave": 0,
      Other: 0,
    };

  const employeeLeaveReports =
    reportData?.leaveReports?.employeePerformance || [];

  // =====================================
  // MONTHLY REPORT DATA
  // =====================================

  const monthlyTasks =
    reportData?.taskReports?.monthlySummary || [];

  const monthlyLeaves =
    reportData?.leaveReports?.monthlySummary || [];

  // =====================================
  // EMPLOYEE DETAILS
  // =====================================

  const employeeDetails =
    reportData?.employeeDetails || {};

  // =====================================
  // EXCEL EXPORT
  // =====================================

  const handleDownloadExcel = () => {
    try {
      if (!reportData) {
        alert("No report data available to download.");
        return;
      }

      const workbook = XLSX.utils.book_new();

      // Sheet 1: Employee Overview

      const overviewSheet = [
        ["Employee / Company Report"],
        ["Generated Date", new Date().toLocaleString()],
        ["Employee ID", employeeDetails.employeeId || "All Employees"],
        ["Employee Name", employeeDetails.fullName || "Company Report"],
        ["Company Employees", totalEmployees],
        ["Active Employees", activeEmployees],
        ["Total Tasks", totalTasks],
        ["Approved Tasks", completedTasks],
        ["Completion Percentage", `${overallCompletion}%`],
        ["Total Leave Requests", totalLeaves],
        [
          "Average Review Time (Hours)",
          overview.averageCompletionTimeHours ?? 0,
        ],
      ];

      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.aoa_to_sheet(overviewSheet),
        "Employee Overview"
      );

      // Sheet 2: Task Details

      const taskDetails =
        reportData?.taskReports?.taskDetails || [];

      const taskRows = taskDetails.map((task) => ({
        "Task ID": task._id || "",
        "Task Title": task.title || "",
        Description: task.description || "",
        "Employee ID": task.employeeId || "",
        "Employee Name":
          task.employeeName ||
          task.assignedTo?.fullName ||
          "",
        Status: task.status || "",
        Deadline: task.deadline
          ? new Date(task.deadline).toLocaleDateString()
          : "",
        "Submission Text": task.submissionText || "",
        "Submission File": task.submissionFileName || "",
        "Created Date": task.createdAt
          ? new Date(task.createdAt).toLocaleDateString()
          : "",
      }));

      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet(
          taskRows.length
            ? taskRows
            : [{ Message: "No task records" }]
        ),
        "Task Details"
      );

      // Sheet 3: Monthly Task Report

      const monthlyTaskRows = monthlyTasks.map((month) => ({
        Month: month._id || "",
        "Total Tasks": month.totalTasks || 0,
        Approved: month.approved || 0,
        Rejected: month.rejected || 0,
        Submitted: month.submitted || 0,
      }));

      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet(
          monthlyTaskRows.length
            ? monthlyTaskRows
            : [{ Message: "No monthly task records" }]
        ),
        "Monthly Task Report"
      );

      // Sheet 4: Leave Details

      const leaveDetails =
        reportData?.leaveReports?.leaveDetails || [];

      const leaveRows = leaveDetails.map((leave) => ({
        "Leave ID": leave._id || "",
        "Employee ID": leave.employeeId || "",
        "Employee Name": leave.employeeName || "",
        "Leave Type": leave.leaveType || leave.type || "",
        Reason: leave.reason || "",
        "Start Date": leave.startDate
          ? new Date(leave.startDate).toLocaleDateString()
          : "",
        "End Date": leave.endDate
          ? new Date(leave.endDate).toLocaleDateString()
          : "",
        "Total Days": leave.totalDays || leave.days || 0,
        Status: leave.status || "",
        "Admin Comment": leave.adminComment || "",
        "Applied Date": leave.createdAt
          ? new Date(leave.createdAt).toLocaleDateString()
          : "",
      }));

      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet(
          leaveRows.length
            ? leaveRows
            : [{ Message: "No leave records" }]
        ),
        "Leave Details"
      );

      // Sheet 5: Monthly Leave Report

      const monthlyLeaveRows = monthlyLeaves.map((month) => ({
        Month: month._id || "",
        "Total Leaves": month.totalLeaves || 0,
        Approved: month.approved || 0,
        Rejected: month.rejected || 0,
        Pending: month.pending || 0,
      }));

      XLSX.utils.book_append_sheet(
        workbook,
        XLSX.utils.json_to_sheet(
          monthlyLeaveRows.length
            ? monthlyLeaveRows
            : [{ Message: "No monthly leave records" }]
        ),
        "Monthly Leave Report"
      );

      const fileName = searchEmployeeId
        ? `Employee_Report_${searchEmployeeId}.xlsx`
        : "Company_Reports.xlsx";

      XLSX.writeFile(workbook, fileName);
    } catch (err) {
      console.error("Excel Export Error:", err);
      alert("Unable to download Excel report.");
    }
  };

  // =====================================
  // STATUS CLASS
  // =====================================

  const getStatusClass = (status) => {
    const classes = {
      Assigned: "assigned",
      "In Progress": "in-progress",
      Submitted: "submitted",
      Approved: "approved",
      Rejected: "rejected",
      Expired: "expired",
      Pending: "pending",
    };

    return classes[status] || "";
  };

  // =====================================
  // LOADING
  // =====================================

  if (loading || reportsLoading) {
    return (
      <div className="admin-reports-page">
        <section className="admin-panel">
          <h2>Company Reports</h2>
          <p>Loading company reports...</p>
        </section>
      </div>
    );
  }

  // =====================================
  // ERROR
  // =====================================

  if (error || reportsError) {
    return (
      <div className="admin-reports-page">
        <section className="admin-panel">
          <div className="admin-section-header">
            <div>
              <h2>Company Reports</h2>
              <p>Company performance and analytics.</p>
            </div>

            <button
              type="button"
              onClick={handleRefresh}
              className="task-download-btn"
            >
              ↻ Retry
            </button>
          </div>

          <p className="admin-error">
            {error || reportsError}
          </p>

          {searchEmployeeId && (
            <button
              type="button"
              className="task-reject-btn"
              onClick={handleClearEmployeeSearch}
            >
              Clear Employee Search
            </button>
          )}
        </section>
      </div>
    );
  }

  // =====================================
  // MAIN REPORTS PAGE
  // =====================================

  return (
    <div className="admin-reports-page">

      {/* HEADER AND FILTERS */}

      <section className="admin-panel reports-filter-panel">

        <div className="admin-section-header">
          <div>
            <h2>Company Reports</h2>
            <p>
              Overview of company employees, tasks and leave performance.
            </p>
          </div>
        </div>

        {/* EMPLOYEE SEARCH */}

        <form
          className="reports-search-row"
          onSubmit={handleEmployeeSearch}
        >
          <div className="reports-search-input">
            <label>Search Employee ID</label>

            <input
              type="text"
              placeholder="Example: EMP-0001"
              value={employeeIdInput}
              onChange={(e) =>
                setEmployeeIdInput(e.target.value.toUpperCase())
              }
            />
          </div>

          <button
            type="submit"
            className="reports-search-btn"
          >
            Search Employee
          </button>

          <button
            type="button"
            className="reports-clear-btn"
            onClick={handleClearEmployeeSearch}
          >
            Clear Search
          </button>

          <button
            type="button"
            className="reports-excel-btn"
            onClick={handleDownloadExcel}
          >
            ↓ Download Excel
          </button>
        </form>

        {searchEmployeeId && (
          <p className="reports-search-result">
            Showing reports for Employee ID:{" "}
            <strong>{searchEmployeeId}</strong>
          </p>
        )}

        {/* DATE FILTERS */}

        <div className="reports-date-row">

          <div>
            <label>From Date</label>

            <input
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>

          <div>
            <label>To Date</label>

            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <button
            type="button"
            className="reports-apply-btn"
            onClick={handleApplyFilter}
          >
            Apply Filter
          </button>

          <button
            type="button"
            className="reports-clear-btn"
            onClick={handleClearFilters}
          >
            Clear Filter
          </button>

        </div>
      </section>

      {/* OVERVIEW CARDS */}

      <section className="admin-report-grid">

        <div className="admin-report-card">
          <div className="admin-report-card-icon">👥</div>
          <div>
            <h3>Total Employees</h3>
            <p>{totalEmployees}</p>
            <span>Registered employees</span>
          </div>
        </div>

        <div className="admin-report-card">
          <div className="admin-report-card-icon">🟢</div>
          <div>
            <h3>Active Employees</h3>
            <p>{activeEmployees}</p>
            <span>Currently active</span>
          </div>
        </div>

        <div className="admin-report-card">
          <div className="admin-report-card-icon">📋</div>
          <div>
            <h3>Total Tasks</h3>
            <p>{totalTasks}</p>
            <span>All assigned tasks</span>
          </div>
        </div>

        <div className="admin-report-card">
          <div className="admin-report-card-icon">✅</div>
          <div>
            <h3>Completed Tasks</h3>
            <p>{completedTasks}</p>
            <span>{overallCompletion}% completion rate</span>
          </div>
        </div>

        <div className="admin-report-card">
          <div className="admin-report-card-icon">🏖️</div>
          <div>
            <h3>Total Leave Requests</h3>
            <p>{totalLeaves}</p>
            <span>All leave applications</span>
          </div>
        </div>

        <div className="admin-report-card">
          <div className="admin-report-card-icon">⏱️</div>
          <div>
            <h3>Average Review Time</h3>
            <p>{overview.averageCompletionTimeHours ?? 0} hrs</p>
            <span>Approved task review time</span>
          </div>
        </div>

      </section>

      {/* TASK STATUS BREAKDOWN */}

      <section className="admin-panel">
        <div className="admin-section-header">
          <div>
            <h2>Task Status Breakdown</h2>
            <p>Overview of all task statuses.</p>
          </div>
        </div>

        <div className="admin-report-status-list">
          {TASK_STATUSES.map((status) => {
            const count = statusCounts[status];

            const percentage = totalTasks
              ? Math.round((count / totalTasks) * 100)
              : 0;

            return (
              <div
                className="admin-report-status-row"
                key={status}
              >
                <div className="admin-report-status-info">
                  <div className="admin-report-status-heading">
                    <span
                      className={`admin-task-status-dot ${getStatusClass(status)}`}
                    />
                    <span>{status}</span>
                  </div>

                  <div className="admin-report-progress-track">
                    <div
                      className={`admin-report-progress-fill ${getStatusClass(status)}`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>

                <div className="admin-report-status-count">
                  <strong>{count}</strong>
                  <span>{percentage}%</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* EMPLOYEE SUBMITTED DOCUMENTS */}

      <section className="admin-panel task-submissions-card">

        <div className="task-heading">
          <div className="task-submissions-icon">📁</div>

          <div>
            <h2>Employee Submitted Documents</h2>
            <p>
              View employee task submissions and download uploaded files
              for verification.
            </p>
          </div>

          <span className="task-count-badge">
            {tasks.length} Tasks
          </span>
        </div>

        {tasks.length === 0 ? (
          <div className="admin-empty-state">
            <h3>No Employee Documents</h3>
            <p>Employee task records will appear here.</p>
          </div>
        ) : (
          <div className="admin-table-wrapper task-table-wrapper">
            <table className="admin-table task-table">
              <thead>
                <tr>
                  <th>Task Details</th>
                  <th>Employee</th>
                  <th>Submitted Text</th>
                  <th>Uploaded File</th>
                  <th>Status</th>
                  <th>Review</th>
                </tr>
              </thead>

              <tbody>
                {tasks.map((task) => {
                  const fileName =
                    task.submissionFileName ||
                    task.fileName ||
                    "";

                  return (
                    <tr key={task._id}>
                      <td>
                        <strong>
                          {task.title || "Untitled Task"}
                        </strong>

                        <p>
                          {task.description || "No description"}
                        </p>

                        <small>
                          Deadline:{" "}
                          {task.deadline
                            ? new Date(task.deadline).toLocaleDateString()
                            : "N/A"}
                        </small>
                      </td>

                      <td>
                        {task.assignedTo?.fullName ||
                          task.employeeName ||
                          task.employeeId ||
                          task.assignedTo?.employeeId ||
                          "Employee"}
                      </td>

                      <td>
                        {task.submissionText || "No submission text"}
                      </td>

                      <td>
                        {fileName ? (
                          <div className="task-submission-document">
                            <strong>📄 {fileName}</strong>

                            <button
                              type="button"
                              className="task-download-btn"
                              disabled={
                                downloadingTaskId === task._id ||
                                !onDownloadTaskFile
                              }
                              onClick={() =>
                                onDownloadTaskFile?.(task)
                              }
                            >
                              {downloadingTaskId === task._id
                                ? "Downloading..."
                                : "⬇ Download File"}
                            </button>
                          </div>
                        ) : (
                          <span>No file uploaded</span>
                        )}
                      </td>

                      <td>
                        <span
                          className={`admin-task-status ${getStatusClass(task.status)}`}
                        >
                          {task.status || "N/A"}
                        </span>
                      </td>

                      <td>
                        {task.status === "Submitted" ? (
                          <div className="task-review-actions">
                            <button
                              type="button"
                              className="task-approve-btn"
                              disabled={
                                updatingTaskId === task._id ||
                                !onTaskReview
                              }
                              onClick={() =>
                                onTaskReview?.(task._id, "Approved")
                              }
                            >
                              {updatingTaskId === task._id
                                ? "Reviewing..."
                                : "✓ Approve"}
                            </button>

                            <button
                              type="button"
                              className="task-reject-btn"
                              disabled={
                                updatingTaskId === task._id ||
                                !onTaskReview
                              }
                              onClick={() =>
                                onTaskReview?.(task._id, "Rejected")
                              }
                            >
                              ✕ Reject
                            </button>
                          </div>
                        ) : (
                          <span className="task-reviewed-label">
                            {task.status || "N/A"}
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* EMPLOYEE TASK PERFORMANCE */}

      <section className="admin-panel">
        <div className="admin-section-header">
          <div>
            <h2>Employee Performance Report</h2>
            <p>
              Employee-wise task assignment and completion details.
            </p>
          </div>
        </div>

        {employeeReports.length === 0 ? (
          <div className="admin-empty-state">
            <p>No employee task records available.</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Employee ID</th>
                  <th>Total Tasks</th>
                  <th>Assigned</th>
                  <th>In Progress</th>
                  <th>Submitted</th>
                  <th>Approved</th>
                  <th>Rejected</th>
                  <th>Expired</th>
                  <th>Completion</th>
                </tr>
              </thead>

              <tbody>
                {employeeReports.map((employee) => (
                  <tr key={employee.employeeId}>
                    <td>
                      <strong>
                        {employee.employeeName || "Unnamed Employee"}
                      </strong>
                    </td>

                    <td>{employee.employeeId || "—"}</td>
                    <td>{employee.totalTasks}</td>
                    <td>{employee.assigned}</td>
                    <td>{employee.inProgress}</td>
                    <td>{employee.submitted}</td>
                    <td>{employee.approved}</td>
                    <td>{employee.rejected}</td>
                    <td>{employee.expired}</td>

                    <td>
                      <div className="admin-report-completion">
                        <strong>
                          {employee.completionPercentage}%
                        </strong>

                        <div className="admin-report-progress-track">
                          <div
                            className="admin-report-progress-fill approved"
                            style={{
                              width: `${employee.completionPercentage}%`,
                            }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* LEAVE STATUS SUMMARY */}

      <section className="admin-panel">
        <div className="admin-section-header">
          <div>
            <h2>Leave Reports</h2>
            <p>Employee leave request status summary.</p>
          </div>
        </div>

        <div className="admin-report-grid">
          {["Pending", "Approved", "Rejected"].map((status) => (
            <div className="admin-report-card" key={status}>
              <div className="admin-report-card-icon">
                {status === "Pending"
                  ? "⏳"
                  : status === "Approved"
                  ? "✅"
                  : "❌"}
              </div>

              <div>
                <h3>{status} Leaves</h3>
                <p>{leaveStatus[status] || 0}</p>
                <span>{status} leave requests</span>
              </div>
            </div>
          ))}
        </div>

        <h3>Leave Type Summary</h3>

        <div className="admin-report-status-list">
          {Object.entries(leaveTypes).map(([type, count]) => {
            const percentage = totalLeaves
              ? Math.round((count / totalLeaves) * 100)
              : 0;

            return (
              <div className="admin-report-status-row" key={type}>
                <div className="admin-report-status-info">
                  <div className="admin-report-status-heading">
                    <span>{type}</span>
                  </div>

                  <div className="admin-report-progress-track">
                    <div
                      className="admin-report-progress-fill submitted"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>

                <div className="admin-report-status-count">
                  <strong>{count}</strong>
                  <span>{percentage}%</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="admin-report-leave-days">
          <p>
            Approved Leave Days:{" "}
            <strong>
              {reportData?.leaveReports?.approvedLeaveDays || 0}
            </strong>
          </p>

          <p>
            Pending Leave Days:{" "}
            <strong>
              {reportData?.leaveReports?.pendingLeaveDays || 0}
            </strong>
          </p>

          <p>
            Rejected Leave Days:{" "}
            <strong>
              {reportData?.leaveReports?.rejectedLeaveDays || 0}
            </strong>
          </p>
        </div>
      </section>

      {/* EMPLOYEE LEAVE HISTORY */}

      <section className="admin-panel">
        <div className="admin-section-header">
          <div>
            <h2>Employee Leave History</h2>
            <p>Employee-wise leave request details.</p>
          </div>
        </div>

        {employeeLeaveReports.length === 0 ? (
          <div className="admin-empty-state">
            <p>No leave records available.</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Employee ID</th>
                  <th>Total Requests</th>
                  <th>Approved</th>
                  <th>Rejected</th>
                  <th>Pending</th>
                  <th>Total Days</th>
                </tr>
              </thead>

              <tbody>
                {employeeLeaveReports.map((employee) => (
                  <tr key={employee.employeeId}>
                    <td>{employee.employeeName}</td>
                    <td>{employee.employeeId}</td>
                    <td>{employee.totalLeaves}</td>
                    <td>{employee.approved}</td>
                    <td>{employee.rejected}</td>
                    <td>{employee.pending}</td>
                    <td>{employee.totalDays}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* MONTHLY TASK REPORT */}

      <section className="admin-panel">
        <div className="admin-section-header">
          <div>
            <h2>Monthly Task Reports</h2>
            <p>Month-wise task performance summary.</p>
          </div>
        </div>

        {monthlyTasks.length === 0 ? (
          <div className="admin-empty-state">
            <p>No monthly task records available.</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Total Tasks</th>
                  <th>Approved</th>
                  <th>Rejected</th>
                  <th>Submitted</th>
                </tr>
              </thead>

              <tbody>
                {monthlyTasks.map((month) => (
                  <tr key={month._id}>
                    <td>{month._id}</td>
                    <td>{month.totalTasks}</td>
                    <td>{month.approved}</td>
                    <td>{month.rejected}</td>
                    <td>{month.submitted}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* MONTHLY LEAVE REPORT */}

      <section className="admin-panel">
        <div className="admin-section-header">
          <div>
            <h2>Monthly Leave Reports</h2>
            <p>Month-wise leave application summary.</p>
          </div>
        </div>

        {monthlyLeaves.length === 0 ? (
          <div className="admin-empty-state">
            <p>No monthly leave records available.</p>
          </div>
        ) : (
          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Total Leaves</th>
                  <th>Approved</th>
                  <th>Rejected</th>
                  <th>Pending</th>
                </tr>
              </thead>

              <tbody>
                {monthlyLeaves.map((month) => (
                  <tr key={month._id}>
                    <td>{month._id}</td>
                    <td>{month.totalLeaves}</td>
                    <td>{month.approved}</td>
                    <td>{month.rejected}</td>
                    <td>{month.pending}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

    </div>
  );
};

export default Reports;
