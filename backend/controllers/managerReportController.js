
// =====================================
// MANAGER REPORTS CONTROLLER
// =====================================

const getManagerReports = async (req, res) => {
    try {
        const tenantId = req.tenantId;
        const tenantModels = req.tenantModels;
        const manager = req.employeeRecord;

        // =====================================
        // VALIDATE TENANT CONTEXT
        // =====================================

        if (
            !tenantId ||
            !tenantModels ||
            !tenantModels.Department ||
            !tenantModels.Employee ||
            !tenantModels.Task ||
            !tenantModels.Leave ||
            !manager
        ) {
            return res.status(400).json({
                success: false,
                message: "Required tenant models are not available."
            });
        }

        // =====================================
        // VALIDATE MANAGER ROLE
        // =====================================

        if (
            String(manager.role || "").toLowerCase() !== "manager"
        ) {
            return res.status(403).json({
                success: false,
                message: "Only Managers can access team reports."
            });
        }

        const {
            Department,
            Employee,
            Task,
            Leave
        } = tenantModels;

        // =====================================
        // REQUEST FILTERS
        // =====================================

        const { startDate, endDate } = req.query;

        const employeeId = req.query.employeeId
            ? req.query.employeeId.trim().toUpperCase()
            : "";

        // =====================================
        // DATE VALIDATION
        // =====================================

        const dateFilter = {};

        if (startDate) {
            const start = new Date(startDate);

            if (Number.isNaN(start.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid start date."
                });
            }

            start.setHours(0, 0, 0, 0);
            dateFilter.$gte = start;
        }

        if (endDate) {
            const end = new Date(endDate);

            if (Number.isNaN(end.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid end date."
                });
            }

            end.setHours(23, 59, 59, 999);
            dateFilter.$lte = end;
        }

        if (
            dateFilter.$gte &&
            dateFilter.$lte &&
            dateFilter.$gte > dateFilter.$lte
        ) {
            return res.status(400).json({
                success: false,
                message: "Start date cannot be after end date."
            });
        }

        // =====================================
        // FIND MANAGER'S DEPARTMENTS
        // =====================================

        const departments = await Department.find({
            tenantId,
            departmentHead: manager._id,
            status: "Active"
        })
            .select("departmentName")
            .lean();

        const departmentNames = departments
            .map((department) => department.departmentName)
            .filter(Boolean);

        // =====================================
        // NO DEPARTMENTS ASSIGNED
        // =====================================

        if (departmentNames.length === 0) {
            return res.status(200).json({
                success: true,
                message: "No active departments are assigned to you.",
                filters: {
                    employeeId: employeeId || null,
                    startDate: startDate || null,
                    endDate: endDate || null
                },
                departments: [],
                employeeDetails: [],
                overview: {
                    totalEmployees: 0,
                    totalTasks: 0,
                    totalLeaves: 0,
                    approvedTasks: 0,
                    rejectedTasks: 0,
                    pendingTasks: 0,
                    completionPercentage: 0,
                    submissionPercentage: 0,
                    averageCompletionTimeHours: 0,
                    approvedLeaveDays: 0,
                    rejectedLeaveDays: 0,
                    pendingLeaveDays: 0
                },
                taskReports: {
                    statusSummary: {
                        Assigned: 0,
                        "In Progress": 0,
                        Submitted: 0,
                        Approved: 0,
                        Rejected: 0,
                        Expired: 0
                    },
                    employeePerformance: [],
                    monthlySummary: [],
                    taskDetails: []
                },
                leaveReports: {
                    statusSummary: {
                        Pending: 0,
                        Approved: 0,
                        Rejected: 0
                    },
                    typeSummary: {
                        "Casual Leave": 0,
                        "Sick Leave": 0,
                        "Personal Leave": 0,
                        Other: 0
                    },
                    approvedLeaveDays: 0,
                    rejectedLeaveDays: 0,
                    pendingLeaveDays: 0,
                    employeePerformance: [],
                    monthlySummary: [],
                    leaveDetails: []
                }
            });
        }

        // =====================================
        // FIND TEAM EMPLOYEES
        // =====================================

        const employeeQuery = {
            tenantId,
            department: { $in: departmentNames }
        };

        if (employeeId) {
            employeeQuery.employeeId = employeeId;
        }

        const employees = await Employee.find(employeeQuery)
            .select(
                "fullName employeeId email mobileNumber status department"
            )
            .lean();

        // =====================================
        // VALIDATE EMPLOYEE FILTER
        // =====================================

        if (employeeId && employees.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Employee not found in your assigned departments."
            });
        }

        const employeeMongoIds = employees.map(
            (employee) => employee._id
        );

        const employeeIds = employees.map(
            (employee) => employee.employeeId
        );

        // =====================================
        // BASE TASK AND LEAVE QUERIES
        // =====================================

        const taskQuery = {
            tenantId,
            assignedTo: { $in: employeeMongoIds },
            employeeId: { $in: employeeIds }
        };

        const leaveQuery = {
            tenantId,
            employeeId: { $in: employeeIds }
        };

        if (Object.keys(dateFilter).length > 0) {
            taskQuery.createdAt = dateFilter;
            leaveQuery.createdAt = dateFilter;
        }

        // =====================================
        // FETCH TASKS AND LEAVES
        // =====================================

        const [
            tasks,
            leaves
        ] = await Promise.all([
            Task.find(taskQuery)
                .sort({ createdAt: -1 })
                .lean(),

            Leave.find(leaveQuery)
                .sort({ createdAt: -1 })
                .lean()
        ]);

        const totalEmployees = employees.length;
        const totalTasks = tasks.length;
        const totalLeaves = leaves.length;

        // =====================================
        // EMPLOYEE DETAILS MAP
        // =====================================

        const employeeMap = {};

        employees.forEach((employee) => {
            employeeMap[employee.employeeId] = {
                employeeId: employee.employeeId,
                employeeName: employee.fullName || "Unknown",
                email: employee.email || "",
                mobileNumber: employee.mobileNumber || "",
                status: employee.status || "Unknown",
                department: employee.department || ""
            };
        });

        // =====================================
        // TASK STATUS SUMMARY
        // =====================================

        const taskStatus = {
            Assigned: 0,
            "In Progress": 0,
            Submitted: 0,
            Approved: 0,
            Rejected: 0,
            Expired: 0
        };

        tasks.forEach((task) => {
            if (
                Object.prototype.hasOwnProperty.call(
                    taskStatus,
                    task.status
                )
            ) {
                taskStatus[task.status]++;
            }
        });

        const approvedTasks = taskStatus.Approved;
        const rejectedTasks = taskStatus.Rejected;

        const pendingTasks =
            taskStatus.Assigned +
            taskStatus["In Progress"] +
            taskStatus.Submitted;

        const completionPercentage =
            totalTasks > 0
                ? Number(
                    ((approvedTasks / totalTasks) * 100).toFixed(2)
                )
                : 0;

        const submissionPercentage =
            totalTasks > 0
                ? Number(
                    (
                        (
                            approvedTasks +
                            rejectedTasks +
                            taskStatus.Submitted
                        ) / totalTasks * 100
                    ).toFixed(2)
                )
                : 0;

        // =====================================
        // LEAVE STATUS SUMMARY
        // =====================================

        const leaveStatus = {
            Pending: 0,
            Approved: 0,
            Rejected: 0
        };

        const leaveType = {
            "Casual Leave": 0,
            "Sick Leave": 0,
            "Personal Leave": 0,
            Other: 0
        };

        let approvedLeaveDays = 0;
        let rejectedLeaveDays = 0;
        let pendingLeaveDays = 0;

        leaves.forEach((leave) => {
            if (
                Object.prototype.hasOwnProperty.call(
                    leaveStatus,
                    leave.status
                )
            ) {
                leaveStatus[leave.status]++;
            }

            if (
                Object.prototype.hasOwnProperty.call(
                    leaveType,
                    leave.leaveType
                )
            ) {
                leaveType[leave.leaveType]++;
            }

            if (leave.status === "Approved") {
                approvedLeaveDays += leave.totalDays || 0;
            } else if (leave.status === "Rejected") {
                rejectedLeaveDays += leave.totalDays || 0;
            } else if (leave.status === "Pending") {
                pendingLeaveDays += leave.totalDays || 0;
            }
        });

        // =====================================
        // EMPLOYEE-WISE TASK PERFORMANCE
        // =====================================

        const employeeTaskMap = {};

        employees.forEach((employee) => {
            employeeTaskMap[employee.employeeId] = {
                employeeId: employee.employeeId,
                employeeName: employee.fullName || "Unknown",
                totalTasks: 0,
                assigned: 0,
                inProgress: 0,
                submitted: 0,
                approved: 0,
                rejected: 0,
                expired: 0,
                completionPercentage: 0
            };
        });

        tasks.forEach((task) => {
            const report = employeeTaskMap[task.employeeId];

            if (!report) return;

            report.totalTasks++;

            switch (task.status) {
                case "Assigned":
                    report.assigned++;
                    break;
                case "In Progress":
                    report.inProgress++;
                    break;
                case "Submitted":
                    report.submitted++;
                    break;
                case "Approved":
                    report.approved++;
                    break;
                case "Rejected":
                    report.rejected++;
                    break;
                case "Expired":
                    report.expired++;
                    break;
                default:
                    break;
            }
        });

        const employeePerformance = Object.values(employeeTaskMap)
            .map((employee) => ({
                ...employee,
                completionPercentage:
                    employee.totalTasks > 0
                        ? Number(
                            (
                                employee.approved /
                                employee.totalTasks * 100
                            ).toFixed(2)
                        )
                        : 0
            }))
            .filter((employee) => employee.totalTasks > 0)
            .sort(
                (a, b) =>
                    b.completionPercentage - a.completionPercentage
            );

        // =====================================
        // EMPLOYEE-WISE LEAVE PERFORMANCE
        // =====================================

        const employeeLeaveMap = {};

        leaves.forEach((leave) => {
            const id = leave.employeeId;

            if (!id || !employeeMap[id]) return;

            if (!employeeLeaveMap[id]) {
                employeeLeaveMap[id] = {
                    employeeId: id,
                    employeeName:
                        employeeMap[id].employeeName,
                    totalLeaves: 0,
                    approved: 0,
                    rejected: 0,
                    pending: 0,
                    totalDays: 0
                };
            }

            const report = employeeLeaveMap[id];

            report.totalLeaves++;
            report.totalDays += leave.totalDays || 0;

            if (leave.status === "Approved") {
                report.approved++;
            } else if (leave.status === "Rejected") {
                report.rejected++;
            } else if (leave.status === "Pending") {
                report.pending++;
            }
        });

        const employeeLeavePerformance =
            Object.values(employeeLeaveMap);

        // =====================================
        // MONTHLY TASK SUMMARY
        // =====================================

        const monthlyTaskSummary = await Task.aggregate([
            { $match: taskQuery },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m",
                            date: "$createdAt"
                        }
                    },
                    totalTasks: { $sum: 1 },
                    assigned: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Assigned"] },
                                1,
                                0
                            ]
                        }
                    },
                    inProgress: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "In Progress"] },
                                1,
                                0
                            ]
                        }
                    },
                    approved: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Approved"] },
                                1,
                                0
                            ]
                        }
                    },
                    rejected: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Rejected"] },
                                1,
                                0
                            ]
                        }
                    },
                    submitted: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Submitted"] },
                                1,
                                0
                            ]
                        }
                    },
                    expired: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Expired"] },
                                1,
                                0
                            ]
                        }
                    }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // =====================================
        // MONTHLY LEAVE SUMMARY
        // =====================================

        const monthlyLeaveSummary = await Leave.aggregate([
            { $match: leaveQuery },
            {
                $group: {
                    _id: {
                        $dateToString: {
                            format: "%Y-%m",
                            date: "$createdAt"
                        }
                    },
                    totalLeaves: { $sum: 1 },
                    approved: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Approved"] },
                                1,
                                0
                            ]
                        }
                    },
                    rejected: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Rejected"] },
                                1,
                                0
                            ]
                        }
                    },
                    pending: {
                        $sum: {
                            $cond: [
                                { $eq: ["$status", "Pending"] },
                                1,
                                0
                            ]
                        }
                    },
                    totalDays: { $sum: "$totalDays" }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // =====================================
        // AVERAGE TASK REVIEW TIME
        // =====================================

        const reviewedTasks = tasks.filter(
            (task) =>
                task.status === "Approved" &&
                task.createdAt &&
                task.reviewedAt
        );

        let averageCompletionTimeHours = 0;

        if (reviewedTasks.length > 0) {
            const totalHours = reviewedTasks.reduce(
                (sum, task) => {
                    const hours =
                        (
                            new Date(task.reviewedAt).getTime() -
                            new Date(task.createdAt).getTime()
                        ) / (1000 * 60 * 60);

                    return sum + Math.max(0, hours);
                },
                0
            );

            averageCompletionTimeHours = Number(
                (totalHours / reviewedTasks.length).toFixed(2)
            );
        }

        // =====================================
        // TASK DETAILS
        // =====================================

        const taskDetails = tasks.map((task) => ({
            ...task,
            employeeName:
                employeeMap[task.employeeId]?.employeeName ||
                "Unknown",
            employeeId: task.employeeId || ""
        }));

        // =====================================
        // LEAVE DETAILS
        // =====================================

        const leaveDetails = leaves.map((leave) => ({
            ...leave,
            employeeName:
                employeeMap[leave.employeeId]?.employeeName ||
                "Unknown"
        }));

        // =====================================
        // FINAL RESPONSE
        // =====================================

        return res.status(200).json({
            success: true,
            message: "Manager team reports fetched successfully.",
            filters: {
                employeeId: employeeId || null,
                startDate: startDate || null,
                endDate: endDate || null
            },
            departments: departmentNames,
            employeeDetails: employees,
            overview: {
                totalEmployees,
                totalTasks,
                totalLeaves,
                approvedTasks,
                rejectedTasks,
                pendingTasks,
                completionPercentage,
                submissionPercentage,
                averageCompletionTimeHours,
                approvedLeaveDays,
                rejectedLeaveDays,
                pendingLeaveDays
            },
            taskReports: {
                statusSummary: taskStatus,
                employeePerformance,
                monthlySummary: monthlyTaskSummary,
                taskDetails
            },
            leaveReports: {
                statusSummary: leaveStatus,
                typeSummary: leaveType,
                approvedLeaveDays,
                rejectedLeaveDays,
                pendingLeaveDays,
                employeePerformance: employeeLeavePerformance,
                monthlySummary: monthlyLeaveSummary,
                leaveDetails
            }
        });

    } catch (error) {
        console.error("Manager Reports Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch manager reports.",
            error: error.message
        });
    }
};

// =====================================
// EXPORT
// =====================================

module.exports = {
    getManagerReports
};
