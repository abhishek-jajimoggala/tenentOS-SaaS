
import React from 'react';
import '../../css/AdminDashboard.css';

const AdminProfile = ({
  logo,
  logoPreview,
  dashboardData,
  API_ORIGIN,
  selectedLogoFile,
  setSelectedLogoFile,
  setLogoPreview,
  setLogoUploadMessage,
  handleLogoUpload,
  uploadingLogo,
  logoUploadMessage
}) => {

  // Handle Logo Selection
  const handleLogoChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    const allowedTypes = [
      'image/png',
      'image/jpeg',
      'image/webp'
    ];

    if (!allowedTypes.includes(file.type)) {
      setLogoUploadMessage(
        'Please select PNG, JPG or WEBP image.'
      );
      e.target.value = '';
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setLogoUploadMessage(
        'Logo size must be below 2 MB.'
      );
      e.target.value = '';
      return;
    }

    setSelectedLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
    setLogoUploadMessage('');
  };

  // Company Logo URL
  const companyLogo =
    logo ||
    dashboardData?.logoUrl ||
    '';

  const logoSrc = companyLogo
    ? companyLogo.startsWith('http')
      ? companyLogo
      : `${API_ORIGIN}${companyLogo}`
    : '';

  return (
    <section className="admin-profile-panel">

      {/* Profile Header */}
      <div className="admin-profile-header">

        <div className="admin-profile-avatar">
          <span>AP</span>
        </div>

        <div>
          <h2>Admin Profile</h2>
          <p>
            Manage your company branding and profile settings.
          </p>
        </div>

      </div>

      {/* Company Information */}
      <div className="profile-section-heading">
        <div>
          <h3>Company Branding</h3>
          <p>
            Update the logo displayed across your company workspace.
          </p>
        </div>
      </div>

      {/* Logo Upload Card */}
      <div className="logo-upload-section">

        <div className="logo-upload-content">

          <div className="logo-preview">
            {logoPreview ? (
              <img
                src={logoPreview}
                alt="New Company Logo Preview"
              />
            ) : logoSrc ? (
              <img
                src={logoSrc}
                alt="Company Logo"
              />
            ) : (
              <span className="company-logo-placeholder">
                No Logo
              </span>
            )}
          </div>

          <div className="logo-information">

            <h3>Company Logo</h3>

            <p>
              Upload your official company logo.
              This logo will appear in your company dashboard.
            </p>

            <div className="logo-upload-requirements">
              <span>PNG</span>
              <span>JPG</span>
              <span>WEBP</span>
              <span>Maximum 2 MB</span>
            </div>

          </div>

        </div>

        <div className="logo-upload-controls">

          <input
            type="file"
            id="companyLogoInput"
            accept="image/png,image/jpeg,image/webp"
            onChange={handleLogoChange}
          />

          <button
            type="button"
            className="admin-primary-btn"
            onClick={handleLogoUpload}
            disabled={!selectedLogoFile || uploadingLogo}
          >
            {uploadingLogo
              ? 'Uploading...'
              : 'Upload Company Logo'}
          </button>

        </div>

        {selectedLogoFile && (
          <p className="selected-logo-name">
            Selected: {selectedLogoFile.name}
          </p>
        )}

        {logoUploadMessage && (
          <div
            className={
              logoUploadMessage.toLowerCase().includes('success')
                ? 'admin-success'
                : 'admin-error'
            }
          >
            {logoUploadMessage}
          </div>
        )}

      </div>

    </section>
  );
};

export default AdminProfile;
