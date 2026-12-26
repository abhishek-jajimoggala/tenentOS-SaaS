
import { useEffect, useState } from "react";
import api from "../../services/api";
import "../../css/EmployeeLeaveRequest.css";

function EmployeeLeaveRequest({ tenant }) {
  const [form, setForm] = useState({
    leaveType: "Casual Leave",
    fromDate: "",
    toDate: "",
    reason: "",
  });

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const getHeaders = () => {
    const token = localStorage.getItem("employeeToken");

    return {
      Authorization: `Bearer ${token}`,
      "x-tenant-subdomain": tenant?.subdomain || "",
    };
  };

  // FETCH EMPLOYEE LEAVE REQUESTS
  const fetchMyLeaves = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("employeeToken");

      if (!token || !tenant?.subdomain) {
        throw new Error("Employee login or company information missing.");
      }

      const response = await api.get("/leaves/my-leaves", {
        headers: getHeaders(),
      });

      setLeaves(
        Array.isArray(response.data?.leaves)
          ? response.data.leaves
          : []
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load leave requests."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyLeaves();
  }, []);

  // FORM INPUT HANDLER
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // APPLY LEAVE
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!form.leaveType || !form.fromDate || !form.toDate || !form.reason.trim()) {
      setError("Please fill all leave details.");
      return;
    }

    if (form.fromDate > form.toDate) {
      setError("To date cannot be before from date.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await api.post(
        "/leaves/apply",
        {
          leaveType: form.leaveType,
          fromDate: form.fromDate,
          toDate: form.toDate,
          reason: form.reason.trim(),
        },
        {
          headers: getHeaders(),
        }
      );

      if (response.data?.success) {
        setMessage("Leave request submitted successfully!");

        setForm({
          leaveType: "Casual Leave",
          fromDate: "",
          toDate: "",
          reason: "",
        });

        await fetchMyLeaves();
      } else {
        setError(response.data?.message || "Leave request failed.");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to submit leave request."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "-";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="employee-page-body leave-request-page">

      {/* PAGE HEADING */}
      <section className="employee-section-heading employee-inner-page-heading">
        <div>
          <span className="employee-eyebrow">
            EMPLOYEE WORKSPACE
          </span>

          <h1>Leave Request</h1>

          <p>Apply for leave and track your request status.</p>
        </div>
      </section>

      {/* APPLY LEAVE FORM */}
      <section className="leave-apply-card">
        <div className="leave-card-heading">
          <div>
            <h2>Apply for Leave</h2>
            <p>Enter your leave details below.</p>
          </div>
        </div>

        {error && (
          <div className="leave-alert leave-alert-error">
            {error}
          </div>
        )}

        {message && (
          <div className="leave-alert leave-alert-success">
            {message}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="leave-form-grid">

            <div className="leave-form-group">
              <label>Leave Type</label>

              <select
                name="leaveType"
                value={form.leaveType}
                onChange={handleChange}
              >
                <option value="Casual Leave">Casual Leave</option>
                <option value="Sick Leave">Sick Leave</option>
                <option value="Personal Leave">Personal Leave</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div className="leave-form-group">
              <label>From Date</label>

              <input
                type="date"
                name="fromDate"
                value={form.fromDate}
                min={new Date().toLocaleDateString("en-CA")}
                onChange={handleChange}
              />
            </div>

            <div className="leave-form-group">
              <label>To Date</label>

              <input
                type="date"
                name="toDate"
                value={form.toDate}
                min={form.fromDate || new Date().toLocaleDateString("en-CA")}
                onChange={handleChange}
              />
            </div>

            <div className="leave-form-group leave-reason-group">
              <label>Reason for Leave</label>

              <textarea
                name="reason"
                value={form.reason}
                onChange={handleChange}
                placeholder="Enter your reason for leave..."
                rows="4"
                maxLength="500"
              />
            </div>

          </div>

          <button
            type="submit"
            className="leave-submit-button"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Leave Request"}
          </button>
        </form>
      </section>

      {/* MY LEAVE HISTORY */}
      <section className="leave-history-section">
        <div className="leave-card-heading">
          <div>
            <h2>My Leave Requests</h2>
            <p>View your previous leave applications.</p>
          </div>

          <button
            type="button"
            className="leave-refresh-button"
            onClick={fetchMyLeaves}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {loading ? (
          <div className="leave-empty-state">
            Loading leave requests...
          </div>
        ) : leaves.length === 0 ? (
          <div className="leave-empty-state">
            <div className="leave-empty-icon">▤</div>
            <h3>No Leave Requests Yet</h3>
            <p>Your submitted leave requests will appear here.</p>
          </div>
        ) : (
          <div className="leave-table-wrapper">
            <table className="leave-table">
              <thead>
                <tr>
                  <th>Leave Type</th>
                  <th>From Date</th>
                  <th>To Date</th>
                  <th>Days</th>
                  <th>Reason</th>
                  <th>Status</th>
                  <th>Admin Comment</th>
                </tr>
              </thead>

              <tbody>
                {leaves.map((leave) => (
                  <tr key={leave._id}>
                    <td>{leave.leaveType}</td>
                    <td>{formatDate(leave.fromDate)}</td>
                    <td>{formatDate(leave.toDate)}</td>
                    <td>{leave.totalDays}</td>
                    <td>{leave.reason}</td>

                    <td>
                      <span
                        className={`leave-status leave-status-${(
                          leave.status || "Pending"
                        ).toLowerCase()}`}
                      >
                        {leave.status}
                      </span>
                    </td>

                    <td>{leave.adminComment || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default EmployeeLeaveRequest;
