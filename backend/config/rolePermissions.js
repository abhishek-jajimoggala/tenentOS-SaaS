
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
// DEFAULT EMPLOYEE ROLES
// =====================================

const defaultRoles = [

    // =================================
    // WORKER
    // =================================

    {
        roleName: "Worker",
        description: "Normal employee with basic access",

        permissions: [
            permissions.VIEW_TASKS
        ],

        isDefault: true,
        isSystemRole: true
    },

    // =================================
    // ADMIN
    // =================================

    {
        roleName: "Admin",
        description: "Company administrator with full access",

        permissions: Object.values(permissions),

        isDefault: true,
        isSystemRole: true
    },

    // =================================
    // MANAGER
    // =================================

    {
        roleName: "Manager",
        description: "Employee with team management access",

        permissions: [
            // Employee Management
            permissions.VIEW_EMPLOYEES,
            permissions.EDIT_EMPLOYEES,

            // Task Management
            permissions.VIEW_TASKS,
            permissions.MANAGE_TASKS,

            // Leave Management
            permissions.VIEW_LEAVE_REQUESTS,
            permissions.MANAGE_LEAVE_REQUESTS,

            // Reports
            permissions.VIEW_REPORTS,

            // Departments
            permissions.VIEW_DEPARTMENTS,

            // Projects and Attendance
            permissions.VIEW_PROJECTS,
            permissions.VIEW_ATTENDANCE
        ],

        isDefault: true,
        isSystemRole: true
    },

    // =================================
    // VIEWER
    // =================================

    {
        roleName: "Viewer",
        description: "Read-only access to employee details",

        permissions: [
            permissions.VIEW_EMPLOYEES
        ],

        isDefault: true,
        isSystemRole: true
    }
];

module.exports = {
    permissions,
    defaultRoles
};
