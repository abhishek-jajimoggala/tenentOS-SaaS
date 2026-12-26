
import React, { useMemo } from "react";

const getTaskStatus = (task, deadlineExpired) => {
  if (
    deadlineExpired &&
    ["Assigned", "In Progress"].includes(task.status)
  ) {
    return "Deadline Passed";
  }

  return task.status || "Assigned";
};

const getStatusClass = (status) => {
  const classes = {
    Assigned: "assigned",
    "In Progress": "in-progress",
    Submitted: "submitted",
    Approved: "approved",
    Rejected: "rejected",
    Expired: "expired",
    "Deadline Passed": "expired",
  };

  return classes[status] || "assigned";
};

const EmployeeTasks = ({
  fetchMyTasks,
  tasksLoading,
  tasksError,
  taskMessage,
  myTasks,
  currentTime,
  submissionTexts,
  setSubmissionTexts,
  submissionFiles,
  setSubmissionFiles,
  fileInputReset,
  submittingTask,
  handleSubmitTask,
}) => {

  // =====================================
  // TASK SERIAL NUMBERS
  // Oldest task = 1
  // Latest task = highest number
  // =====================================

  const taskNumberMap = useMemo(() => {
    const sortedTasks = [...(myTasks || [])].sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();

      const dateDifference = dateA - dateB;

      if (dateDifference !== 0) {
        return dateDifference;
      }

      return String(a._id).localeCompare(String(b._id));
    });

    const numberMap = {};

    sortedTasks.forEach((task, index) => {
      numberMap[task._id] = index + 1;
    });

    return numberMap;
  }, [myTasks]);

  return (
    <div className="employee-page-body employee-tasks-page">

      {/* PAGE HEADER */}

      <section className="employee-section-heading employee-inner-page-heading">
        <div>
          <span className="employee-eyebrow">
            WORKSPACE / TASK MANAGEMENT
          </span>

          <h1>My Tasks</h1>

          <p>
            Manage your assigned work, submit deliverables
            and track review progress.
          </p>
        </div>

        <button
          type="button"
          className="employee-primary-button"
          onClick={fetchMyTasks}
          disabled={tasksLoading}
        >
          {tasksLoading ? "Loading..." : "↻ Refresh"}
        </button>
      </section>

      {/* SUCCESS MESSAGE */}

      {taskMessage && (
        <div className="employee-task-alert success">
          <span>✓</span>
          {taskMessage}
        </div>
      )}

      {/* ERROR MESSAGE */}

      {tasksError && (
        <div className="employee-task-alert error">
          <strong>Task Error</strong>
          <p>{tasksError}</p>
        </div>
      )}

      {/* LOADING */}

      {tasksLoading && (
        <section className="employee-task-empty">
          <div className="employee-task-empty-icon">◷</div>
          <h2>Loading Tasks</h2>
          <p>Please wait while we retrieve your assignments.</p>
        </section>
      )}

      {/* EMPTY STATE */}

      {!tasksLoading &&
        !tasksError &&
        myTasks.length === 0 && (
          <section className="employee-task-empty">
            <div className="employee-task-empty-icon">✓</div>

            <h2>No Tasks Assigned</h2>

            <p>
              There are currently no tasks assigned to you.
              New assignments will appear here.
            </p>

            <button
              type="button"
              className="employee-primary-button"
              onClick={fetchMyTasks}
            >
              Check Again →
            </button>
          </section>
        )}

      {/* TASK LIST */}

      {!tasksLoading && myTasks.length > 0 && (
        <>
          <div className="employee-task-list-heading">
            <div>
              <h2>Assigned Work</h2>

              <p>
                {myTasks.length} task
                {myTasks.length !== 1 ? "s" : ""} in your workspace
              </p>
            </div>
          </div>

          <div className="employee-task-grid">

            {myTasks.map((task) => {

              const deadlineTime = task.deadline
                ? new Date(task.deadline).getTime()
                : 0;

              const deadlineExpired =
                !deadlineTime || deadlineTime <= currentTime;

              const canSubmit =
                ["Assigned", "In Progress", "Rejected"].includes(
                  task.status
                ) && !deadlineExpired;

              const displayStatus = getTaskStatus(
                task,
                deadlineExpired
              );

              const statusClass = getStatusClass(displayStatus);

              return (
                <article
                  className="employee-professional-task-card"
                  key={task._id}
                >

                  {/* CARD HEADER */}

                  <div className="employee-task-card-header">

                    <div className="employee-task-reference">

                      <span className="employee-task-number">
                        TASK {String(
                          taskNumberMap[task._id] || "-"
                        ).padStart(3, "0")}
                      </span>

                      <span className="employee-task-category">
                        Assigned Work
                      </span>

                    </div>

                    <span
                      className={`employee-task-status ${statusClass}`}
                    >
                      <span className="status-dot"></span>
                      {displayStatus}
                    </span>

                  </div>

                  {/* TASK DETAILS */}

                  <div className="employee-task-main">

                    <h3>{task.title}</h3>

                    <p className="employee-task-description">
                      {task.description ||
                        "No additional description provided."}
                    </p>

                  </div>

                  {/* TASK INFORMATION */}

                  <div className="employee-task-meta">

                    <div className="employee-task-meta-item">

                      <span className="meta-label">
                        <span>◷</span> Deadline
                      </span>

                      <strong>
                        {task.deadline
                          ? new Date(task.deadline).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "Not specified"}
                      </strong>

                    </div>

                    <div className="employee-task-meta-item">

                      <span className="meta-label">
                        <span>▣</span> Assigned On
                      </span>

                      <strong>
                        {task.createdAt
                          ? new Date(task.createdAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              }
                            )
                          : "Not available"}
                      </strong>

                    </div>

                  </div>

                  {/* SUBMISSION FORM */}

                  {canSubmit && (
                    <div className="employee-task-submission-panel">

                      <div className="employee-task-panel-heading">

                        <div>

                          <h4>
                            {task.status === "Rejected"
                              ? "Resubmit Your Work"
                              : "Submit Your Work"}
                          </h4>

                          <p>
                            Provide your work details and attach
                            your completed document.
                          </p>

                        </div>

                        <span className="submission-icon">↑</span>

                      </div>

                      <label className="employee-task-field-label">
                        Work Description
                        <span>*</span>
                      </label>

                      <textarea
                        rows={4}
                        placeholder="Describe the work you have completed..."
                        value={submissionTexts[task._id] || ""}
                        onChange={(e) =>
                          setSubmissionTexts((prev) => ({
                            ...prev,
                            [task._id]: e.target.value,
                          }))
                        }
                        className="employee-task-textarea"
                      />

                      <label className="employee-task-field-label">
                        Attach Document
                        <span>*</span>
                      </label>

                      <label className="employee-task-file-upload">

                        <input
                          key={`${task._id}-${fileInputReset}`}
                          type="file"
                          accept=".pdf,.doc,.docx"
                          onChange={(e) =>
                            setSubmissionFiles((prev) => ({
                              ...prev,
                              [task._id]: e.target.files?.[0] || null,
                            }))
                          }
                        />

                        <span className="employee-file-upload-icon">
                          ↑
                        </span>

                        <span>
                          <strong>Choose a file</strong>

                          <small>
                            PDF, DOC or DOCX · Maximum 5 MB
                          </small>
                        </span>

                      </label>

                      {submissionFiles[task._id] && (
                        <div className="employee-selected-file">

                          <span>▤</span>

                          <div>
                            <strong>
                              {submissionFiles[task._id].name}
                            </strong>

                            <small>
                              Selected for submission
                            </small>
                          </div>

                        </div>
                      )}

                      <button
                        type="button"
                        className="employee-task-submit-button"
                        onClick={() => handleSubmitTask(task._id)}
                        disabled={submittingTask === task._id}
                      >
                        {submittingTask === task._id
                          ? "Submitting..."
                          : task.status === "Rejected"
                          ? "Resubmit Task →"
                          : "Submit Completed Work →"}
                      </button>

                    </div>
                  )}

                  {/* REVIEW FEEDBACK */}

                  {task.reviewComment && (
                    <div
                      className={`employee-task-review ${
                        task.status === "Rejected"
                          ? "rejected"
                          : "approved"
                      }`}
                    >

                      <div className="employee-task-review-heading">

                        <strong>Administrator Feedback</strong>

                        <span>
                          {task.status === "Rejected"
                            ? "✕"
                            : "✓"}
                        </span>

                      </div>

                      <p>{task.reviewComment}</p>

                    </div>
                  )}

                  {/* SUBMITTED STATE */}

                  {task.status === "Submitted" && (
                    <div className="employee-task-result submitted">

                      <span>◷</span>

                      <div>
                        <strong>Submission Received</strong>

                        <p>
                          Your work has been submitted successfully
                          and is awaiting administrator review.
                        </p>
                      </div>

                    </div>
                  )}

                  {/* APPROVED STATE */}

                  {task.status === "Approved" && (
                    <div className="employee-task-result approved">

                      <span>✓</span>

                      <div>
                        <strong>Task Successfully Approved</strong>

                        <p>
                          Your submitted work has been reviewed
                          and approved.
                        </p>
                      </div>

                    </div>
                  )}

                  {/* REJECTED STATE */}

                  {task.status === "Rejected" && (
                    <div className="employee-task-result rejected">

                      <span>!</span>

                      <div>
                        <strong>Revision Required</strong>

                        <p>
                          Review the administrator feedback
                          and submit your updated work.
                        </p>
                      </div>

                    </div>
                  )}

                  {/* EXPIRED STATE */}

                  {!canSubmit &&
                    ["Assigned", "In Progress"].includes(task.status) && (
                      <div className="employee-task-result expired">

                        <span>!</span>

                        <div>
                          <strong>Submission Deadline Passed</strong>

                          <p>
                            The submission period for this task
                            has ended. Contact your administrator
                            for assistance.
                          </p>
                        </div>

                      </div>
                    )}

                  {task.status === "Expired" && (
                    <div className="employee-task-result expired">

                      <span>!</span>

                      <div>
                        <strong>Task Expired</strong>

                        <p>
                          This task is no longer accepting submissions.
                        </p>
                      </div>

                    </div>
                  )}

                </article>
              );
            })}

          </div>
        </>
      )}

    </div>
  );
};

export default EmployeeTasks;
