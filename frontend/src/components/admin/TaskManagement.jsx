
import React, { useMemo, useState } from "react";
import "../../css/TaskManagement.css";

const TaskManagement = ({
  taskForm,
  setTaskForm,
  emptyTaskForm,
  employees,
  employeeLoading,
  employeeError,
  taskLoading,
  taskSaving,
  taskMessage,
  taskError,
  tasks,
  taskReviewComment,
  setTaskReviewComment,
  downloadingTaskId,
  updatingTaskId,
  fetchEmployees,
  fetchTasks,
  handleAssignTask,
  handleTaskReview,
  handleDownloadTaskFile,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [resubmissionDate, setResubmissionDate] = useState("");
  const [resubmissionTime, setResubmissionTime] = useState("");
  const [expandedHistory, setExpandedHistory] = useState({});

  // =====================================
  // ACTIVE WORKER EMPLOYEES ONLY
  // =====================================

  const activeEmployees = (employees || []).filter(
    (emp) =>
      String(emp.status || "").trim().toLowerCase() === "active" &&
      String(emp.role || "").trim().toLowerCase() === "worker"
  );

  // IMPORTANT: ALL TASKS
  const allTasks = tasks || [];

  // =====================================
  // TASK SERIAL NUMBERS
  // Oldest task = 1
  // Latest task = highest number
  // =====================================

  const taskNumberMap = useMemo(() => {
    const sortedTasks = [...allTasks].sort(
      (a, b) =>
        new Date(a.createdAt).getTime() -
        new Date(b.createdAt).getTime()
    );

    const numberMap = {};

    sortedTasks.forEach((task, index) => {
      numberMap[task._id] = index + 1;
    });

    return numberMap;
  }, [allTasks]);

  // =====================================
  // DATE HELPERS
  // =====================================

  const getTodayDate = () => {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;

    return new Date(now.getTime() - offset)
      .toISOString()
      .slice(0, 10);
  };

  const isDeadlineExpired = (deadline) => {
    if (!deadline) return false;

    const date = new Date(deadline);

    return (
      !Number.isNaN(date.getTime()) &&
      date.getTime() <= Date.now()
    );
  };

  const formatDeadline = (deadline) => {
    if (!deadline) return "Not specified";

    const date = new Date(deadline);

    if (Number.isNaN(date.getTime())) {
      return "Invalid deadline";
    }

    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  // =====================================
  // ASSIGN TASK DATE / TIME
  // =====================================

  const handleDeadlineDateChange = (date) => {
    const currentTime =
      taskForm.deadlineTime ||
      taskForm.deadline?.slice(11, 16) ||
      "";

    setTaskForm((prev) => ({
      ...prev,
      deadline:
        date && currentTime
          ? `${date}T${currentTime}`
          : "",
      deadlineDate: date,
      deadlineTime: currentTime,
    }));
  };

  const handleDeadlineTimeChange = (time) => {
    const currentDate =
      taskForm.deadlineDate ||
      taskForm.deadline?.slice(0, 10) ||
      "";

    setTaskForm((prev) => ({
      ...prev,
      deadline:
        currentDate && time
          ? `${currentDate}T${time}`
          : "",
      deadlineDate: currentDate,
      deadlineTime: time,
    }));
  };

  const deadlineDate =
    taskForm.deadlineDate ||
    taskForm.deadline?.slice(0, 10) ||
    "";

  const deadlineTime =
    taskForm.deadlineTime ||
    taskForm.deadline?.slice(11, 16) ||
    "";

  const handleResetForm = () => {
    setTaskForm({ ...emptyTaskForm });
  };

  // =====================================
  // TASK STATUS
  // =====================================

  const getTaskStatus = (task) => {
    const resubmissionExpired =
      task.status === "Rejected" &&
      task.resubmissionAllowed === true &&
      isDeadlineExpired(task.deadline);

    if (
      isDeadlineExpired(task.deadline) &&
      (
        ["Assigned", "In Progress"].includes(task.status) ||
        resubmissionExpired
      )
    ) {
      return "Expired";
    }

    return task.status || "Unknown";
  };

  // =====================================
  // STATISTICS
  // =====================================

  const taskStats = useMemo(
    () => ({
      total: allTasks.length,

      submitted: allTasks.filter(
        (task) => task.status === "Submitted"
      ).length,

      approved: allTasks.filter(
        (task) => task.status === "Approved"
      ).length,

      rejected: allTasks.filter(
        (task) => task.status === "Rejected"
      ).length,

      expired: allTasks.filter(
        (task) => getTaskStatus(task) === "Expired"
      ).length,

      resubmission: allTasks.filter(
        (task) =>
          task.status === "Rejected" &&
          task.resubmissionAllowed === true &&
          !isDeadlineExpired(task.deadline)
      ).length,
    }),
    [allTasks]
  );

  // =====================================
  // SEARCH AND FILTER
  // =====================================

  const filteredTasks = useMemo(() => {
    return allTasks.filter((task) => {
      const status = getTaskStatus(task);

      const matchesStatus =
        statusFilter === "All" ||
        status === statusFilter;

      const search = searchTerm.trim().toLowerCase();

      const matchesSearch =
        (task.title || "").toLowerCase().includes(search) ||
        (task.employeeId || "").toLowerCase().includes(search) ||
        (task.description || "").toLowerCase().includes(search) ||
        (task.submissionFileName || "").toLowerCase().includes(search) ||
        (task.assignedTo?.fullName || "").toLowerCase().includes(search);

      return matchesStatus && matchesSearch;
    });
  }, [allTasks, searchTerm, statusFilter]);

  // =====================================
  // REVIEW ACTIONS
  // =====================================

  const handleReviewAction = (taskId, decision) => {
    if (decision === "Resubmit") {
      if (!resubmissionDate || !resubmissionTime) {
        alert("Please select a new resubmission date and time.");
        return;
      }

      const localDeadline = new Date(
        `${resubmissionDate}T${resubmissionTime}`
      );

      if (
        Number.isNaN(localDeadline.getTime()) ||
        localDeadline <= new Date()
      ) {
        alert("Please select a valid future deadline.");
        return;
      }

      handleTaskReview(taskId, "Resubmit", {
        newDeadline: localDeadline.toISOString(),
      });

      setResubmissionDate("");
      setResubmissionTime("");

      return;
    }

    handleTaskReview(taskId, decision);
  };

  // =====================================
  // SUBMISSION HISTORY
  // =====================================

  const toggleHistory = (taskId) => {
    setExpandedHistory((prev) => ({
      ...prev,
      [taskId]: !prev[taskId],
    }));
  };

  const getHistory = (task) => {
    return Array.isArray(task.submissionHistory)
      ? task.submissionHistory
      : [];
  };

  // =====================================
  // RENDER
  // =====================================

  return (
    <div className="task-page task-modern-page">

      {/* PAGE HEADER */}

      <div className="task-page-header">
        <div>
          <span className="task-page-eyebrow">
            WORKSPACE MANAGEMENT
          </span>

          <h1>Task Management</h1>

          <p>
            Assign work, monitor employee submissions and review completed tasks.
          </p>
        </div>

        <button
          type="button"
          className="task-refresh-btn"
          onClick={() => {
            fetchEmployees();
            fetchTasks();
          }}
          disabled={taskLoading || employeeLoading}
        >
          <span>↻</span>
          {taskLoading || employeeLoading
            ? "Refreshing..."
            : "Refresh Data"}
        </button>
      </div>

      {/* NOTIFICATIONS */}

      {taskMessage && (
        <div className="task-notice task-notice-success">
          <span>✓</span>
          {taskMessage}
        </div>
      )}

      {taskError && (
        <div className="task-notice task-notice-error">
          <span>!</span>
          {taskError}
        </div>
      )}

      {employeeError && (
        <div className="task-notice task-notice-error">
          <span>!</span>
          {employeeError}
        </div>
      )}

      {/* STATISTICS */}

      <div className="task-stats-grid">

        <div className="task-stat-card">
          <div className="task-stat-top">
            <span>Total Tasks</span>
            <span className="task-stat-icon task-stat-purple">▤</span>
          </div>
          <h2>{taskStats.total}</h2>
          <p>Tasks available in this list</p>
        </div>

        <div className="task-stat-card">
          <div className="task-stat-top">
            <span>Submitted</span>
            <span className="task-stat-icon task-stat-blue">↗</span>
          </div>
          <h2>{taskStats.submitted}</h2>
          <p>Waiting for admin review</p>
        </div>

        <div className="task-stat-card">
          <div className="task-stat-top">
            <span>Approved</span>
            <span className="task-stat-icon task-stat-green">✓</span>
          </div>
          <h2>{taskStats.approved}</h2>
          <p>Successfully completed</p>
        </div>

        <div className="task-stat-card">
          <div className="task-stat-top">
            <span>Rejected</span>
            <span className="task-stat-icon task-stat-red">×</span>
          </div>
          <h2>{taskStats.rejected}</h2>
          <p>Rejected submissions</p>
        </div>

        <div className="task-stat-card">
          <div className="task-stat-top">
            <span>Expired</span>
            <span className="task-stat-icon task-stat-orange">◷</span>
          </div>
          <h2>{taskStats.expired}</h2>
          <p>Submission deadline passed</p>
        </div>

        <div className="task-stat-card">
          <div className="task-stat-top">
            <span>Resubmission Allowed</span>
            <span className="task-stat-icon task-stat-blue">↻</span>
          </div>
          <h2>{taskStats.resubmission}</h2>
          <p>Waiting for employee resubmission</p>
        </div>

      </div>

      {/* ASSIGN TASK */}

      <section className="task-modern-panel">

        <div className="task-panel-heading">
          <div className="task-panel-title">
            <span className="task-panel-icon">＋</span>

            <div>
              <h2>Assign New Task</h2>
              <p>Create and assign a new task to a Worker.</p>
            </div>
          </div>

          <span className="task-required-label">
            * Required fields
          </span>
        </div>

        <form
          onSubmit={handleAssignTask}
          className="task-modern-form"
        >

          <div className="task-modern-form-grid">

            <div className="task-modern-field">
              <label>Task Title <span>*</span></label>

              <input
                type="text"
                value={taskForm.title}
                onChange={(e) =>
                  setTaskForm((prev) => ({
                    ...prev,
                    title: e.target.value,
                  }))
                }
                placeholder="Example: Prepare monthly sales report"
                maxLength={150}
                required
              />
            </div>

            <div className="task-modern-field">
              <label>Assign Worker <span>*</span></label>

              <select
                value={taskForm.employeeId}
                onChange={(e) =>
                  setTaskForm((prev) => ({
                    ...prev,
                    employeeId: e.target.value,
                  }))
                }
                required
              >
                <option value="">Select a Worker</option>

                {activeEmployees.map((emp) => (
                  <option key={emp._id} value={emp.employeeId}>
                    {emp.fullName} ({emp.employeeId || emp.email})
                  </option>
                ))}
              </select>

              {employeeLoading && (
                <small>Loading employees...</small>
              )}
            </div>

            <div className="task-modern-field">
              <label>Deadline Date <span>*</span></label>

              <input
                type="date"
                value={deadlineDate}
                min={getTodayDate()}
                onChange={(e) =>
                  handleDeadlineDateChange(e.target.value)
                }
                required
              />
            </div>

            <div className="task-modern-field">
              <label>Deadline Time <span>*</span></label>

              <input
                type="time"
                value={deadlineTime}
                onChange={(e) =>
                  handleDeadlineTimeChange(e.target.value)
                }
                required
              />

              <small>
                Employee must submit before this date and time.
              </small>
            </div>

            <div className="task-modern-field task-modern-description">
              <label>Task Description <span>*</span></label>

              <textarea
                value={taskForm.description}
                onChange={(e) =>
                  setTaskForm((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                rows={4}
                maxLength={3000}
                placeholder="Describe the task requirements and expected deliverables..."
                required
              />
            </div>

          </div>

          {activeEmployees.length === 0 && !employeeLoading && (
            <div className="task-inline-warning">
              No active Workers available. Add or activate a Worker first.
            </div>
          )}

          <div className="task-modern-form-footer">

            <button
              type="button"
              className="task-secondary-btn"
              onClick={handleResetForm}
              disabled={taskSaving}
            >
              Reset
            </button>

            <button
              type="submit"
              className="task-primary-btn"
              disabled={taskSaving || activeEmployees.length === 0}
            >
              {taskSaving ? "Assigning..." : "＋ Assign Task"}
            </button>

          </div>

        </form>
      </section>

      {/* REVIEW FEEDBACK */}

      <section className="task-modern-panel task-feedback-panel">

        <div className="task-panel-heading">
          <div className="task-panel-title">
            <span className="task-panel-icon task-feedback-icon">
              ✎
            </span>

            <div>
              <h2>Review Feedback</h2>
              <p>
                Add feedback before approving, rejecting or allowing resubmission.
              </p>
            </div>
          </div>
        </div>

        <div className="task-modern-field">
          <label>Feedback Comment</label>

          <textarea
            value={taskReviewComment}
            onChange={(e) => setTaskReviewComment(e.target.value)}
            rows={3}
            maxLength={2000}
            placeholder="Write constructive feedback for the employee..."
          />
        </div>

        <div className="task-modern-form-grid">

          <div className="task-modern-field">
            <label>Resubmission Deadline Date</label>

            <input
              type="date"
              value={resubmissionDate}
              min={getTodayDate()}
              onChange={(e) => setResubmissionDate(e.target.value)}
            />
          </div>

          <div className="task-modern-field">
            <label>Resubmission Deadline Time</label>

            <input
              type="time"
              value={resubmissionTime}
              onChange={(e) => setResubmissionTime(e.target.value)}
            />
          </div>

        </div>

        <small>
          Select a new date and time before clicking Allow Resubmission.
          This deadline replaces the previous deadline.
        </small>

      </section>

      {/* TASK SUBMISSIONS */}

      <section className="task-modern-panel task-submissions-panel">

        <div className="task-panel-heading task-submissions-heading">
          <div className="task-panel-title">
            <span className="task-panel-icon task-submission-icon">
              ▤
            </span>

            <div>
              <h2>Task Submissions</h2>
              <p>
                View employee work, download documents and review submissions.
              </p>
            </div>
          </div>

          <span className="task-total-count">
            {filteredTasks.length} Records
          </span>
        </div>

        {/* SEARCH AND FILTER */}

        <div className="task-table-toolbar">

          <div className="task-search-box">
            <span>⌕</span>

            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search task, employee or document..."
            />
          </div>

          <select
            className="task-status-filter"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="All">All Statuses</option>
            <option value="Submitted">Submitted</option>
            <option value="Approved">Approved</option>
            <option value="Rejected">Rejected</option>
            <option value="Expired">Expired</option>
            <option value="Assigned">Assigned</option>
            <option value="In Progress">In Progress</option>
          </select>

        </div>

        {/* TASK TABLE */}

        {taskLoading ? (
          <div className="task-modern-loading">
            <div className="task-loading-spinner"></div>
            <p>Loading tasks...</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="task-modern-empty">
            <div className="task-empty-symbol">▤</div>

            <h3>
              {allTasks.length === 0
                ? "No Tasks Available"
                : "No Matching Tasks Found"}
            </h3>

            <p>
              {allTasks.length === 0
                ? "Tasks will appear here after assignment or employee submission."
                : "Try changing your search or status filter."}
            </p>
          </div>
        ) : (

          <div className="task-modern-table-wrapper">
            <table className="task-modern-table">

              <thead>
                <tr>
                  <th>Task No.</th>
                  <th>Task Information</th>
                  <th>Employee</th>
                  <th>Deadline</th>
                  <th>Status</th>
                  <th>Review</th>
                </tr>
              </thead>

              <tbody>
                {filteredTasks.map((task) => {
                  const status = getTaskStatus(task);
                  const isSubmitted = task.status === "Submitted";

                  const canResubmit =
                    task.status === "Rejected" &&
                    task.resubmissionAllowed === true &&
                    !isDeadlineExpired(task.deadline);

                  const history = getHistory(task);
                  const historyOpen = expandedHistory[task._id] === true;

                  return (
                    <tr key={task._id}>

                      {/* TASK NUMBER */}

                      <td>
                        <strong>
                          #{taskNumberMap[task._id] ?? "-"}
                        </strong>
                      </td>

                      {/* TASK INFORMATION */}

                      <td className="task-info-column">

                        <div className="task-info-title">
                          {task.title}
                        </div>

                        <p className="task-info-description">
                          {task.description}
                        </p>

                        {task.submissionText && (
                          <div className="task-submission-preview">
                            <strong>Latest Employee Submission</strong>
                            <p>{task.submissionText}</p>
                          </div>
                        )}

                        {task.submissionFileName && (
                          <div className="task-file-card">
                            <div className="task-file-icon">FILE</div>

                            <div className="task-file-info">
                              <strong>{task.submissionFileName}</strong>
                              <small>Latest submitted document</small>
                            </div>

                            <button
                              type="button"
                              className="task-file-download"
                              disabled={downloadingTaskId === task._id}
                              onClick={() => handleDownloadTaskFile(task)}
                              title="Download latest employee submission"
                            >
                              {downloadingTaskId === task._id
                                ? "..."
                                : "↓ Download"}
                            </button>
                          </div>
                        )}

                        {task.reviewComment && (
                          <div className="task-feedback-preview">
                            <strong>Admin Feedback</strong>
                            <p>{task.reviewComment}</p>
                          </div>
                        )}

                        {canResubmit && (
                          <div className="task-inline-warning">
                            Admin has allowed resubmission.
                          </div>
                        )}

                        {task.resubmissionCount > 0 && (
                          <small>
                            Resubmissions: {task.resubmissionCount}
                          </small>
                        )}

                        {/* SUBMISSION HISTORY */}

                        {history.length > 0 && (
                          <div style={{ marginTop: 12 }}>
                            <button
                              type="button"
                              className="task-secondary-btn"
                              onClick={() => toggleHistory(task._id)}
                            >
                              {historyOpen
                                ? "Hide Submission History"
                                : `View Submission History (${history.length})`}
                            </button>

                            {historyOpen && (
                              <div style={{ marginTop: 12 }}>
                                {history.map((item, index) => (
                                  <div
                                    key={`${task._id}-history-${index}`}
                                    className="task-feedback-preview"
                                    style={{ marginBottom: 10 }}
                                  >
                                    <strong>
                                      Attempt {item.attemptNumber || index + 1}
                                    </strong>

                                    <p>
                                      Submitted: {formatDeadline(item.submittedAt)}
                                    </p>

                                    {item.submissionText && (
                                      <p>{item.submissionText}</p>
                                    )}

                                    {item.submissionFileName && (
                                      <p>
                                        File: {item.submissionFileName}
                                      </p>
                                    )}
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                      </td>

                      {/* EMPLOYEE */}

                      <td>
                        <div className="task-employee-cell">

                          <div className="task-employee-avatar">
                            {(task.assignedTo?.fullName ||
                              task.employeeId ||
                              "E").charAt(0).toUpperCase()}
                          </div>

                          <div>
                            <strong>
                              {task.assignedTo?.fullName ||
                                task.employeeId ||
                                "Employee"}
                            </strong>

                            <small>
                              {task.employeeId ||
                                task.assignedTo?.employeeId ||
                                ""}
                            </small>
                          </div>

                        </div>
                      </td>

                      {/* DEADLINE */}

                      <td>
                        <div className="task-deadline-cell">
                          <strong>
                            {formatDeadline(task.deadline)}
                          </strong>

                          <small>
                            {status === "Expired"
                              ? "Deadline passed"
                              : canResubmit
                                ? "Resubmission deadline"
                                : "Submission deadline"}
                          </small>
                        </div>
                      </td>

                      {/* STATUS */}

                      <td>
                        <span
                          className={`task-modern-status ${status
                            .toLowerCase()
                            .replace(/\s+/g, "-")}`}
                        >
                          <span className="task-status-dot"></span>
                          {status}
                        </span>

                        {canResubmit && (
                          <small style={{ display: "block", marginTop: 6 }}>
                            Resubmission allowed
                          </small>
                        )}
                      </td>

                      {/* REVIEW ACTION */}

                      <td>
                        {isSubmitted ? (

                          <div className="task-modern-actions">

                            <button
                              type="button"
                              className="task-modern-approve"
                              disabled={updatingTaskId === task._id}
                              onClick={() =>
                                handleReviewAction(task._id, "Approved")
                              }
                            >
                              {updatingTaskId === task._id
                                ? "Saving..."
                                : "✓ Approve"}
                            </button>

                            <button
                              type="button"
                              className="task-modern-reject"
                              disabled={updatingTaskId === task._id}
                              onClick={() =>
                                handleReviewAction(task._id, "Rejected")
                              }
                            >
                              {updatingTaskId === task._id
                                ? "Saving..."
                                : "✕ Reject"}
                            </button>

                            <button
                              type="button"
                              className="task-modern-approve"
                              disabled={
                                updatingTaskId === task._id ||
                                !resubmissionDate ||
                                !resubmissionTime
                              }
                              onClick={() =>
                                handleReviewAction(task._id, "Resubmit")
                              }
                            >
                              {updatingTaskId === task._id
                                ? "Saving..."
                                : "↻ Allow Resubmission"}
                            </button>

                          </div>

                        ) : (

                          <span className="task-review-completed">
                            {status === "Approved"
                              ? "✓ Approved"
                              : canResubmit
                                ? "↻ Resubmission Allowed"
                                : status === "Rejected"
                                  ? "✕ Rejected"
                                  : status === "Expired"
                                    ? "Deadline passed"
                                    : "Awaiting submission"}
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

    </div>
  );
};

export default TaskManagement;
