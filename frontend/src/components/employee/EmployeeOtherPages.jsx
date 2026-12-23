
function EmployeeOtherPages({ activePage, handleProfile }) {
  const pageIcons = {
    "My Projects": "▣",
    Attendance: "◷",
    "Leave Request": "▤",
    "My Tasks": "✓",
    Profile: "♙",
    Reports: "▥",
    Settings: "⚙",
  }

  return (
    <div className="employee-page-body">

      <section className="employee-section-heading employee-inner-page-heading">
        <div>
          <span className="employee-eyebrow">
            EMPLOYEE WORKSPACE
          </span>

          <h1>{activePage}</h1>

          <p>
            Manage and view your{" "}
            {activePage.toLowerCase()} information.
          </p>
        </div>
      </section>

      <section className="employee-coming-soon-panel">

        <div className="employee-coming-soon-icon">
          {pageIcons[activePage] || "▦"}
        </div>

        <h2>{activePage}</h2>

        <p>
          This section is ready for UI integration.
          Its data and actions can be connected to
          your existing TenantOS APIs.
        </p>

        {activePage === "Profile" && (
          <button
            className="employee-primary-button"
            onClick={handleProfile}
          >
            Open Employee Profile →
          </button>
        )}

      </section>

    </div>
  )
}

export default EmployeeOtherPages
