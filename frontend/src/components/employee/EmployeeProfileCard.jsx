
import React, { useState } from "react";
import api from "../../services/api";

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

const EmployeeProfileCard = ({
  employeeName,
  profileComplete,
  tenant,
  employee,
  navigate,
  handleProfile,
  onProfileUpdate,
  isViewer = false,
}) => {
  const [showEditModal, setShowEditModal] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({});

  const displayName = employee?.fullName || employeeName || "Employee";

  const getValue = (value) => value || "Not Available";

  const formatDate = (date) => {
    if (!date) return "Not Available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not Available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getImageUrl = (path) => {
    if (!path) return "";

    if (path.startsWith("http://") || path.startsWith("https://")) {
      return path;
    }

    return `${API_ORIGIN}${path.startsWith("/") ? "" : "/"}${path}`;
  };

  const openEditModal = () => {
    setFormData({
      fullName: employee?.fullName || "",
      phoneNumber: employee?.phoneNumber || "",
      dateOfBirth: employee?.dateOfBirth
        ? new Date(employee.dateOfBirth).toISOString().slice(0, 10)
        : "",
      gender: employee?.gender || "",
      address: employee?.address || "",
      githubUrl: employee?.githubUrl || "",
      linkedinUrl: employee?.linkedinUrl || "",
    });

    setError("");
    setSuccess("");
    setShowEditModal(true);
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSaveProfile = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.fullName.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (
      formData.phoneNumber &&
      !/^[0-9+\-\s()]{7,20}$/.test(formData.phoneNumber.trim())
    ) {
      setError("Please enter a valid mobile number.");
      return;
    }

    setSaving(true);

    try {
      const payload = {
        fullName: formData.fullName.trim(),
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        address: formData.address,
        githubUrl: formData.githubUrl.trim(),
        linkedinUrl: formData.linkedinUrl.trim(),
      };

      // Empty phone number is omitted because the backend
      // currently requires a valid number when supplied.
      if (formData.phoneNumber.trim()) {
        payload.phoneNumber = formData.phoneNumber.trim();
      }

      const response = await api.put(
        "/employees/update-profile",
        payload
      );

      const updatedEmployee = response.data.employee;

      onProfileUpdate?.(updatedEmployee);

      setSuccess("Profile updated successfully!");
      setShowEditModal(false);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to update profile."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      event.target.value = "";
      return;
    }

    setError("");
    setSuccess("");
    setUploading(true);

    try {
      const imageData = new FormData();
      imageData.append("profileImage", file);

      const response = await api.post(
        "/employees/upload-profile-image",
        imageData
      );

      onProfileUpdate?.({
        ...employee,
        profileImage: response.data.profileImage,
      });

      setSuccess("Profile image updated successfully!");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to upload profile image."
      );
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const personalDetails = [
    { label: "Full Name", value: displayName },
    { label: "Date of Birth", value: formatDate(employee?.dateOfBirth) },
    { label: "Gender", value: getValue(employee?.gender) },
    { label: "Employee ID", value: getValue(employee?.employeeId) },
  ];

  const workDetails = [
    { label: "Department", value: getValue(employee?.department) },
    { label: "Designation", value: getValue(employee?.designation) },
    { label: "Employee Role", value: getValue(employee?.role) },
    { label: "Joining Date", value: formatDate(employee?.joiningDate) },
    { label: "Employment Status", value: getValue(employee?.status) },
  ];

  const contactDetails = [
    {
      label: "Official Email",
      value: getValue(employee?.email || employee?.username),
    },
    { label: "Phone Number", value: getValue(employee?.phoneNumber) },
    { label: "Address", value: getValue(employee?.address) },
    { label: "GitHub", value: getValue(employee?.githubUrl) },
    { label: "LinkedIn", value: getValue(employee?.linkedinUrl) },
  ];

  const renderDetails = (items) => (
    <div className="profile-detail-grid">
      {items.map((item) => (
        <div className="profile-detail-item" key={item.label}>
          <span>{item.label}</span>
          <strong>{item.value}</strong>
        </div>
      ))}
    </div>
  );

  return (
    <div className="modern-employee-profile">
      <section className="modern-profile-header">
        <div className="modern-profile-avatar">
          {employee?.profileImage ? (
            <img
              src={getImageUrl(employee.profileImage)}
              alt={displayName}
            />
          ) : (
            displayName.charAt(0).toUpperCase()
          )}
        </div>

        <div className="modern-profile-heading">
          <span className="profile-overline">EMPLOYEE PROFILE</span>
          <h2>{displayName}</h2>

          <p>
            {employee?.designation || "Employee"}
            {employee?.department
              ? ` • ${employee.department}`
              : ""}
          </p>

          <div className="modern-profile-badges">
            <span className="profile-status-badge">
              <span></span>
              {employee?.status || "Active"}
            </span>

            <span className="profile-role-badge">
              {employee?.role || "Employee"}
            </span>
          </div>
        </div>

        <div className="modern-profile-company">
          <span>COMPANY</span>
          <strong>{tenant?.companyName || "TenantOS"}</strong>
          <small>Employee Workspace</small>
        </div>
      </section>

      <section className="modern-profile-completion">
        <div>
          <span>Profile Completion</span>
          <strong>{profileComplete ? "100%" : "Incomplete"}</strong>
        </div>

        <div className="modern-profile-progress-track">
          <div
            style={{
              width: profileComplete ? "100%" : "35%",
            }}
          />
        </div>
      </section>

      {error && (
        <div className="profile-edit-message profile-edit-error">
          {error}
        </div>
      )}

      {success && (
        <div className="profile-edit-message profile-edit-success">
          {success}
        </div>
      )}

      <section className="modern-profile-card">
        <div className="modern-profile-card-heading">
          <div className="profile-section-icon">♙</div>
          <div>
            <h3>Personal Information</h3>
            <p>Your basic employee information</p>
          </div>
        </div>

        {renderDetails(personalDetails)}
      </section>

      <section className="modern-profile-card">
        <div className="modern-profile-card-heading">
          <div className="profile-section-icon">▣</div>
          <div>
            <h3>Work Information</h3>
            <p>Your company and employment details</p>
          </div>
        </div>

        {renderDetails(workDetails)}
      </section>

      <section className="modern-profile-card">
        <div className="modern-profile-card-heading">
          <div className="profile-section-icon">✉</div>
          <div>
            <h3>Contact Information</h3>
            <p>Your registered contact details</p>
          </div>
        </div>

        {renderDetails(contactDetails)}
      </section>

      <div className="employee-profile-actions">
        <button
          type="button"
          className="employee-primary-button"
          onClick={openEditModal}
        >
          Edit My Profile
        </button>

        <label className="employee-primary-button profile-image-upload">
          {uploading ? "Uploading..." : "Change Profile Image"}
          <input
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            disabled={uploading}
            hidden
          />
        </label>

        {!isViewer && !profileComplete && (
          <button
            type="button"
            className="employee-primary-button"
            onClick={() =>
              navigate("/employee-complete-profile", {
                state: { tenant, employee },
              })
            }
          >
            Complete Profile →
          </button>
        )}
      </div>

      {showEditModal && (
        <div
          className="profile-edit-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget && !saving) {
              setShowEditModal(false);
            }
          }}
        >
          <div
            className="profile-edit-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-edit-title"
          >
            <div className="profile-edit-modal-header">
              <div>
                <h2 id="profile-edit-title">Edit My Profile</h2>
                <p>Update your personal and contact information.</p>
              </div>

              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                disabled={saving}
                aria-label="Close"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveProfile}>
              <div className="profile-edit-form-grid">
                <label>
                  Full Name *
                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </label>

                <label>
                  Phone Number
                  <input
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    maxLength={20}
                  />
                </label>

                <label>
                  Date of Birth
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    max={new Date().toISOString().slice(0, 10)}
                  />
                </label>

                <label>
                  Gender
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                  >
                    <option value="">Select Gender</option>
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </label>

                <label className="profile-edit-full-width">
                  Address
                  <textarea
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    rows="3"
                  />
                </label>

                <label className="profile-edit-full-width">
                  GitHub Profile URL
                  <input
                    type="url"
                    name="githubUrl"
                    value={formData.githubUrl}
                    onChange={handleChange}
                    placeholder="https://github.com/username"
                  />
                </label>

                <label className="profile-edit-full-width">
                  LinkedIn Profile URL
                  <input
                    type="url"
                    name="linkedinUrl"
                    value={formData.linkedinUrl}
                    onChange={handleChange}
                    placeholder="https://www.linkedin.com/in/username"
                  />
                </label>
              </div>

              <div className="profile-edit-readonly-note">
                Employee ID, Role, Department, Designation, Joining Date
                and Employment Status are managed by your company.
              </div>

              {error && (
                <div className="profile-edit-message profile-edit-error">
                  {error}
                </div>
              )}

              <div className="profile-edit-modal-actions">
                <button
                  type="button"
                  className="profile-edit-cancel"
                  onClick={() => setShowEditModal(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="employee-primary-button"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeeProfileCard;
