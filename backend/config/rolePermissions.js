
// =====================================
// TENANTOS RBAC PERMISSIONS
// =====================================

const permissions = {
    // Employee permissions
    VIEW_EMPLOYEES: "view_employees",
    ADD_EMPLOYEES: "add_employees",
    EDIT_EMPLOYEES: "edit_employees",
    DELETE_EMPLOYEES: "delete_employees",

    // Task permissions
    VIEW_TASKS: "view_tasks",
    MANAGE_TASKS: "manage_tasks",

    // Leave permissions
    VIEW_LEAVE_REQUESTS: "view_leave_requests",
    MANAGE_LEAVE_REQUESTS: "manage_leave_requests",

    // Reports permissions
    VIEW_REPORTS: "view_reports",

    // Department permissions
    VIEW_DEPARTMENTS: "view_departments",
    MANAGE_DEPARTMENTS: "manage_departments",

    // Project permissions
    VIEW_PROJECTS: "view_projects",

    // Attendance permissions
    VIEW_ATTENDANCE: "view_attendance"
};

// =====================================
// DEFAULT ROLES
// ONLY ADMIN, MANAGER, VIEWER
// =====================================
// =====================================
// DEFAULT ROLES
// ADMIN, MANAGER, VIEWER, WORKER
// =====================================

const defaultRoles = [
    {
        roleName: "Admin",
        description: "Company administrator with full access",
        permissions: Object.values(permissions),
        isDefault: true,
        isSystemRole: true
    },
    {
        roleName: "Manager",
        description: "Employee with team management access",
        permissions: [
            permissions.VIEW_EMPLOYEES,
            permissions.EDIT_EMPLOYEES,
            permissions.VIEW_TASKS,
            permissions.MANAGE_TASKS,
            permissions.VIEW_LEAVE_REQUESTS,
            permissions.MANAGE_LEAVE_REQUESTS,
            permissions.VIEW_REPORTS,
            permissions.VIEW_DEPARTMENTS,
            permissions.VIEW_PROJECTS,
            permissions.VIEW_ATTENDANCE
        ],
        isDefault: true,
        isSystemRole: true
    },
    {
        roleName: "Viewer",
        description: "Read-only access",
        permissions: [
            permissions.VIEW_EMPLOYEES,
            permissions.VIEW_TASKS
        ],
        isDefault: true,
        isSystemRole: true
    },
    {
        roleName: "Worker",
        description: "Default employee with basic access",
        permissions: [
            permissions.VIEW_TASKS
        ],
        isDefault: true,
        isSystemRole: true
    }
];

module.exports = {
    permissions,
    defaultRoles
};
