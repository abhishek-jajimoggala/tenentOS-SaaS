
import React from "react";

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
  return (
    <div className="employee-page-body">

      {/* PAGE HEADING */}
      <section className="employee-section-heading employee-inner-page-heading">
        <div>
          <span className="employee-eyebrow">
            EMPLOYEE WORKSPACE
          </span>

          <h1>My Tasks</h1>

          <p>
            View tasks assigned by your company administrator.
          </p>
        </div>

        <button
          type="button"
          className="employee-primary-button"
          onClick={fetchMyTasks}
          disabled={tasksLoading}
        >
          {tasksLoading ? "Loading..." : "↻ Refresh Tasks"}
        </button>
      </section>

      {/* TASK ERROR */}
      {tasksError && (
        <div
          style={{
            background: "#fee2e2",
            color: "#991b1b",
            padding: "15px 20px",
            borderRadius: "12px",
            marginBottom: "20px",
            border: "1px solid #fecaca",
          }}
        >
          <strong>Task Error</strong>

          <p style={{ marginBottom: 0 }}>
            {tasksError}
          </p>
        </div>
      )}

      {/* TASK SUCCESS MESSAGE */}
      {taskMessage && (
        <div
          style={{
            background: "#dcfce7",
            color: "#166534",
            padding: "15px 20px",
            borderRadius: "12px",
            marginBottom: "20px",
            border: "1px solid #bbf7d0",
          }}
        >
          ✓ {taskMessage}
        </div>
      )}

      {/* TASK LOADING */}
      {tasksLoading && (
        <section className="employee-coming-soon-panel">
          <div className="employee-coming-soon-icon">
            ◷
          </div>

          <h2>Loading Your Tasks</h2>

          <p>
            Please wait while we fetch your assigned tasks.
          </p>
        </section>
      )}

      {/* NO TASKS */}
      {!tasksLoading &&
        !tasksError &&
        myTasks.length === 0 && (
          <section className="employee-coming-soon-panel">
            <div className="employee-coming-soon-icon">
              ✓
            </div>

            <h2>No Tasks Assigned Yet</h2>

            <p>
              Your administrator has not assigned any
              tasks to you yet.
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
          <section className="employee-section-heading">
            <div>
              <h2>Assigned Tasks</h2>

              <p>
                You have {myTasks.length} task
                {myTasks.length !== 1 ? "s" : ""}
                {" "}in your workspace.
              </p>
            </div>
          </section>

          <div
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(290px, 1fr))",
              gap: "22px",
            }}
          >
            {myTasks.map((task) => {
              const deadlineTime = task.deadline
                ? new Date(task.deadline).getTime()
                : 0;

              const deadlineExpired =
                !deadlineTime ||
                deadlineTime <= currentTime;

              const canSubmit =
                ["Assigned", "In Progress"].includes(task.status) &&
                !deadlineExpired;

              return (
                <section
                  key={task._id}
                  className="employee-info-card"
                  style={{
                    display: "block",
                    padding: "25px",
                    borderRadius: "16px",
                    minWidth: 0,
                  }}
                >

                  {/* TASK TITLE AND STATUS */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: "12px",
                    }}
                  >
                    <h2
                      style={{
                        margin: 0,
                        fontSize: "20px",
                        color: "#1e293b",
                        overflowWrap: "anywhere",
                      }}
                    >
                      {task.title}
                    </h2>

                    <span
                      style={{
                        background:
                          task.status === "Approved"
                            ? "#dcfce7"
                            : task.status === "Rejected"
                            ? "#fee2e2"
                            : task.status === "Submitted"
                            ? "#dbeafe"
                            : task.status === "Expired"
                            ? "#f1f5f9"
                            : "#fef3c7",

                        color:
                          task.status === "Approved"
                            ? "#166534"
                            : task.status === "Rejected"
                            ? "#991b1b"
                            : task.status === "Submitted"
                            ? "#1d4ed8"
                            : task.status === "Expired"
                            ? "#475569"
                            : "#92400e",

                        padding: "6px 10px",
                        borderRadius: "20px",
                        fontSize: "12px",
                        fontWeight: "600",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {deadlineExpired &&
                      ["Assigned", "In Progress"].includes(task.status)
                        ? "Deadline Passed"
                        : task.status || "Assigned"}
                    </span>
                  </div>

                  {/* DESCRIPTION */}
                  <p
                    style={{
                      color: "#64748b",
                      lineHeight: "1.7",
                      marginTop: "15px",
                      overflowWrap: "anywhere",
                    }}
                  >
                    {task.description}
                  </p>

                  {/* DEADLINE */}
                  <div
                    style={{
                      background: "var(--company-background)",
                      padding: "14px",
                      borderRadius: "10px",
                      marginTop: "15px",
                    }}
                  >
                    <strong>◷ Deadline</strong>

                    <p style={{ margin: "5px 0 0" }}>
                      {task.deadline
                        ? new Date(task.deadline).toLocaleString("en-IN")
                        : "Not specified"}
                    </p>
                  </div>

                  {/* REVIEW COMMENTS */}
                  {task.reviewComment && (
                    <div
                      style={{
                        marginTop: "15px",
                        padding: "12px",
                        background: "#f1f5f9",
                        borderRadius: "10px",
                      }}
                    >
                      <strong>Admin Review</strong>

                      <p style={{ margin: "5px 0 0" }}>
                        {task.reviewComment}
                      </p>
                    </div>
                  )}

                  {/* SUBMISSION FORM */}
                  {canSubmit && (
                    <div style={{ marginTop: "20px" }}>

                      <label
                        style={{
                          display: "block",
                          fontWeight: "600",
                          marginBottom: "8px",
                          color: "#334155",
                        }}
                      >
                        Task Submission (Required)
                      </label>

                      <textarea
                        rows={4}
                        placeholder="Enter your completed task details..."
                        value={submissionTexts[task._id] || ""}
                        onChange={(e) =>
                          setSubmissionTexts((prev) => ({
                            ...prev,
                            [task._id]: e.target.value,
                          }))
                        }
                        style={{
                          width: "100%",
                          padding: "12px",
                          border: "1px solid #cbd5e1",
                          borderRadius: "10px",
                          boxSizing: "border-box",
                          resize: "vertical",
                          fontFamily: "inherit",
                          fontSize: "14px",
                        }}
                      />

                      <label
                        style={{
                          display: "block",
                          fontWeight: "600",
                          margin: "15px 0 8px",
                          color: "#334155",
                        }}
                      >
                        Attach Document (Required)
                      </label>

                      <input
                        key={`${task._id}-${fileInputReset}`}
                        type="file"
                        accept=".pdf,.doc,.docx"
                        required
                        onChange={(e) =>
                          setSubmissionFiles((prev) => ({
                            ...prev,
                            [task._id]: e.target.files?.[0] || null,
                          }))
                        }
                        style={{
                          width: "100%",
                          fontSize: "13px",
                        }}
                      />

                      <small
                        style={{
                          display: "block",
                          color: "#64748b",
                          marginTop: "8px",
                        }}
                      >
                        Allowed formats: PDF, DOC, DOCX.
                        Maximum size: 5 MB.
                      </small>

                      {submissionFiles[task._id] && (
                        <p
                          style={{
                            color: "#64748b",
                            fontSize: "12px",
                            marginTop: "8px",
                            overflowWrap: "anywhere",
                          }}
                        >
                          Selected: {submissionFiles[task._id].name}
                        </p>
                      )}

                      <button
                        type="button"
                        className="employee-primary-button"
                        onClick={() => handleSubmitTask(task._id)}
                        disabled={submittingTask === task._id}
                        style={{
                          width: "100%",
                          marginTop: "18px",
                          opacity:
                            submittingTask === task._id ? 0.6 : 1,
                        }}
                      >
                        {submittingTask === task._id
                          ? "Submitting Task..."
                          : "Submit Completed Task →"}
                      </button>
                    </div>
                  )}

                  {/* DEADLINE EXPIRED */}
                  {!canSubmit &&
                    ["Assigned", "In Progress"].includes(task.status) && (
                      <p
                        style={{
                          color: "#dc2626",
                          fontWeight: "600",
                          marginTop: "20px",
                        }}
                      >
                        Deadline expired. Task submission is closed.
                      </p>
                    )}

                  {/* SUBMITTED */}
                  {task.status === "Submitted" && (
                    <p
                      style={{
                        color: "#2563eb",
                        fontWeight: "600",
                        marginTop: "20px",
                      }}
                    >
                      ✓ Task submitted. Waiting for Admin review.
                    </p>
                  )}

                  {/* APPROVED */}
                  {task.status === "Approved" && (
                    <p
                      style={{
                        color: "#16a34a",
                        fontWeight: "600",
                        marginTop: "20px",
                      }}
                    >
                      ✓ Your task has been approved.
                    </p>
                  )}

                  {/* REJECTED */}
                  {task.status === "Rejected" && (
                    <p
                      style={{
                        color: "#dc2626",
                        fontWeight: "600",
                        marginTop: "20px",
                      }}
                    >
                      Task rejected. Check Admin review comments.
                    </p>
                  )}

                  {/* EXPIRED */}
                  {task.status === "Expired" && (
                    <p
                      style={{
                        color: "#64748b",
                        fontWeight: "600",
                        marginTop: "20px",
                      }}
                    >
                      This task deadline has expired.
                    </p>
                  )}

                </section>
              );
            })}
          </div>
        </>
      )}

    </div>
  );
};

export default EmployeeTasks;
