
// =====================================
// EMPLOYEE TASK REPORTS
// GET /api/reports/employee
// =====================================

const getEmployeeReports = async (req, res) => {
    try {
        const Task = req.tenantModels.Task;

        if (!req.employee || !req.employee.employeeId) {
            return res.status(401).json({
                success: false,
                message: "Employee authentication information missing"
            });
        }

        const employeeId = req.employee.employeeId;

        const { startDate, endDate } = req.query;

        // Validate date filters
        let dateFilter = {};

        if (startDate || endDate) {
            dateFilter.createdAt = {};

            if (startDate) {
                const start = new Date(startDate);

                if (isNaN(start.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid start date"
                    });
                }

                start.setHours(0, 0, 0, 0);
                dateFilter.createdAt.$gte = start;
            }

            if (endDate) {
                const end = new Date(endDate);

                if (isNaN(end.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid end date"
                    });
                }

                end.setHours(23, 59, 59, 999);
                dateFilter.createdAt.$lte = end;
            }
        }

        // Automatically expire overdue unfinished tasks
        await Task.updateMany(
            {
                employeeId,
                tenantId: req.tenantId,
                deadline: { $lte: new Date() },
                $or: [
                    {
                        status: {
                            $in: ["Assigned", "In Progress"]
                        }
                    },
                    {
                        status: "Rejected",
                        resubmissionAllowed: true
                    }
                ]
            },
            {
                $set: {
                    status: "Expired",
                    resubmissionAllowed: false
                }
            }
        );

        // Fetch only logged-in employee tasks
        const tasks = await Task.find({
            employeeId,
            tenantId: req.tenantId,
            ...dateFilter
        }).sort({
            createdAt: -1
        });

        const statuses = [
            "Assigned",
            "In Progress",
            "Submitted",
            "Approved",
            "Rejected",
            "Expired"
        ];

        const statusSummary = {};

        statuses.forEach(status => {
            statusSummary[status] = 0;
        });

        tasks.forEach(task => {
            if (statusSummary[task.status] !== undefined) {
                statusSummary[task.status]++;
            }
        });

        const totalTasks = tasks.length;
        const completedTasks = statusSummary.Approved;

        const completionPercentage = totalTasks
            ? Math.round((completedTasks / totalTasks) * 100)
            : 0;

        // Monthly task summary
        const monthlyMap = {};

        tasks.forEach(task => {
            if (!task.createdAt) return;

            const date = new Date(task.createdAt);

            const monthKey =
                `${date.getFullYear()}-${String(
                    date.getMonth() + 1
                ).padStart(2, "0")}`;

            if (!monthlyMap[monthKey]) {
                monthlyMap[monthKey] = {
                    month: monthKey,
                    totalTasks: 0,
                    assigned: 0,
                    inProgress: 0,
                    submitted: 0,
                    approved: 0,
                    rejected: 0,
                    expired: 0
                };
            }

            const month = monthlyMap[monthKey];

            month.totalTasks++;

            const statusKey = {
                "Assigned": "assigned",
                "In Progress": "inProgress",
                "Submitted": "submitted",
                "Approved": "approved",
                "Rejected": "rejected",
                "Expired": "expired"
            }[task.status];

            if (statusKey) {
                month[statusKey]++;
            }
        });

        const monthlySummary = Object.values(monthlyMap)
            .sort((a, b) => a.month.localeCompare(b.month));

        // Submission history
        const submissionHistory = [];

        tasks.forEach(task => {
            (task.submissionHistory || []).forEach(submission => {
                submissionHistory.push({
                    taskId: task._id,
                    taskTitle: task.title,
                    submissionText: submission.submissionText,
                    submissionFileName: submission.submissionFileName,
                    submittedAt: submission.submittedAt,
                    attemptNumber: submission.attemptNumber,
                    currentStatus: task.status,
                    reviewComment: task.reviewComment || ""
                });
            });
        });

        submissionHistory.sort(
            (a, b) =>
                new Date(b.submittedAt) - new Date(a.submittedAt)
        );

        return res.status(200).json({
            success: true,
            employee: {
                employeeId,
                fullName: req.employee.fullName || ""
            },
            overview: {
                totalTasks,
                completedTasks,
                pendingTasks:
                    statusSummary.Assigned +
                    statusSummary["In Progress"],
                submittedTasks: statusSummary.Submitted,
                rejectedTasks: statusSummary.Rejected,
                expiredTasks: statusSummary.Expired,
                completionPercentage
            },
            taskReports: {
                statusSummary,
                monthlySummary,
                taskDetails: tasks.map(task => ({
                    _id: task._id,
                    title: task.title,
                    description: task.description,
                    status: task.status,
                    deadline: task.deadline,
                    createdAt: task.createdAt,
                    submittedAt: task.submittedAt,
                    reviewedAt: task.reviewedAt,
                    reviewComment: task.reviewComment || "",
                    submissionText: task.submissionText || "",
                    submissionFileName: task.submissionFileName || "",
                    submissionHistory: (task.submissionHistory || []).map(
                        item => ({
                            submissionText: item.submissionText,
                            submissionFileName: item.submissionFileName,
                            submittedAt: item.submittedAt,
                            attemptNumber: item.attemptNumber
                        })
                    )
                })),
                submissionHistory
            }
        });

    } catch (error) {
        console.error("Employee Reports Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch employee reports"
        });
    }
};

module.exports = {
    getEmployeeReports
};
