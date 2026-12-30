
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
    MANAGE_DEPARTMENTS: "manage_departments"
};

// =====================================
// DEFAULT EMPLOYEE ROLES
// =====================================

const defaultRoles = [
    {
        roleName: "Worker",
        description: "Normal employee with basic access",
        permissions: [
            permissions.VIEW_TASKS
        ],
        isDefault: true,
        isSystemRole: true
    },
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
            permissions.VIEW_TASKS,
            permissions.MANAGE_TASKS,
            permissions.VIEW_LEAVE_REQUESTS,
            permissions.MANAGE_LEAVE_REQUESTS,
            permissions.VIEW_REPORTS,
            permissions.VIEW_DEPARTMENTS
        ],
        isDefault: true,
        isSystemRole: true
    },

    {
        roleName: "Viewer",
        description: "Read-only access to permitted modules",
        permissions: [
            permissions.VIEW_EMPLOYEES,
            permissions.VIEW_TASKS,
            permissions.VIEW_LEAVE_REQUESTS,
            permissions.VIEW_REPORTS,
            permissions.VIEW_DEPARTMENTS
        ],
        isDefault: true,
        isSystemRole: true
    }
];

module.exports = {
    permissions,
    defaultRoles
};
