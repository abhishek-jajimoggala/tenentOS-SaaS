
const mongoose = require("mongoose");
const {
    createNotification
} = require("./notificationController");

// =====================================
// CREATE LEAVE REQUEST - EMPLOYEE
// =====================================

const createLeaveRequest = async (req, res) => {
    try {
        const { Leave } = req.tenantModels;
        const { leaveType, fromDate, toDate, reason } = req.body;

        if (!leaveType || !fromDate || !toDate || !reason) {
            return res.status(400).json({
                success: false,
                message: "All leave details are required"
            });
        }

        const allowedLeaveTypes = [
            "Casual Leave",
            "Sick Leave",
            "Personal Leave",
            "Other"
        ];

        if (!allowedLeaveTypes.includes(leaveType)) {
            return res.status(400).json({
                success: false,
                message: "Invalid leave type"
            });
        }

        if (!req.employeeRecord) {
            return res.status(401).json({
                success: false,
                message: "Authenticated employee not found"
            });
        }

        const employee = req.employeeRecord;
        const startDate = new Date(fromDate);
        const endDate = new Date(toDate);

        if (
            isNaN(startDate.getTime()) ||
            isNaN(endDate.getTime())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid leave dates"
            });
        }

        startDate.setHours(0, 0, 0, 0);
        endDate.setHours(0, 0, 0, 0);

        if (startDate > endDate) {
            return res.status(400).json({
                success: false,
                message: "To date cannot be before from date"
            });
        }

        if (!reason.trim()) {
            return res.status(400).json({
                success: false,
                message: "Leave reason is required"
            });
        }

        const totalDays =
            Math.floor(
                (endDate - startDate) / (1000 * 60 * 60 * 24)
            ) + 1;

        const overlappingLeave = await Leave.findOne({
            tenantId: req.tenantId,
            employeeId: employee.employeeId,
            status: { $in: ["Pending", "Approved"] },
            fromDate: { $lte: endDate },
            toDate: { $gte: startDate }
        });

        if (overlappingLeave) {
            return res.status(409).json({
                success: false,
                message: "You already have a leave request for these dates"
            });
        }

        const leave = await Leave.create({
            tenantId: req.tenantId,
            employeeId: employee.employeeId,
            employeeName: employee.fullName,
            leaveType,
            fromDate: startDate,
            toDate: endDate,
            totalDays,
            reason: reason.trim(),
            status: "Pending"
        });

        return res.status(201).json({
            success: true,
            message: "Leave request submitted successfully",
            leave
        });

    } catch (error) {
        console.error("Create Leave Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to submit leave request"
        });
    }
};


// =====================================
// GET MY LEAVES - EMPLOYEE
// =====================================

const getMyLeaves = async (req, res) => {
    try {
        const { Leave } = req.tenantModels;

        const leaves = await Leave.find({
            tenantId: req.tenantId,
            employeeId: req.employeeRecord.employeeId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            leaves
        });

    } catch (error) {
        console.error("Get My Leaves Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch your leave requests"
        });
    }
};


// =====================================
// GET ALL LEAVES - ADMIN
// =====================================

const getAllLeaves = async (req, res) => {
    try {
        const { Leave } = req.tenantModels;

        const leaves = await Leave.find({
            tenantId: req.tenantId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            totalLeaves: leaves.length,
            leaves
        });

    } catch (error) {
        console.error("Get All Leaves Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch leave requests"
        });
    }
};


// =====================================
// REVIEW LEAVE - ADMIN
// =====================================

const reviewLeaveRequest = async (req, res) => {
    try {
        const { Leave, Employee } = req.tenantModels;
        const { leaveId } = req.params;

        const {
            decision,
            adminComment = ""
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(leaveId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid leave request ID"
            });
        }

        if (!["Approved", "Rejected"].includes(decision)) {
            return res.status(400).json({
                success: false,
                message: "Decision must be Approved or Rejected"
            });
        }

        if (typeof adminComment !== "string") {
            return res.status(400).json({
                success: false,
                message: "Invalid admin comment"
            });
        }

        const leave = await Leave.findOne({
            _id: leaveId,
            tenantId: req.tenantId
        });

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: "Leave request not found"
            });
        }

        if (leave.status !== "Pending") {
            return res.status(400).json({
                success: false,
                message: "This leave request has already been reviewed"
            });
        }

        // Update leave status
        leave.status = decision;
        leave.adminComment = adminComment.trim();
        leave.reviewedAt = new Date();

        await leave.save();

        // =====================================
        // FIND EMPLOYEE MONGODB DOCUMENT
        // =====================================

        let notificationCreated = false;

        try {
            const employee = await Employee.findOne({
                employeeId: leave.employeeId,
                tenantId: req.tenantId
            });

            if (!employee) {
                throw new Error(
                    "Employee record not found for notification"
                );
            }

            // =====================================
            // CREATE EMPLOYEE NOTIFICATION
            // =====================================

            const title =
                decision === "Approved"
                    ? "Leave Request Approved"
                    : "Leave Request Rejected";

            const message =
                decision === "Approved"
                    ? `Your ${leave.leaveType} request (${leave.totalDays} day(s)) has been approved.${adminComment.trim()
                        ? ` Admin Comment: ${adminComment.trim()}`
                        : ""}`
                    : `Your ${leave.leaveType} request (${leave.totalDays} day(s)) has been rejected.${adminComment.trim()
                        ? ` Admin Comment: ${adminComment.trim()}`
                        : ""}`;
                        console.log("Leave Notification Debug:", {
    employeeMongoId: employee._id,
    employeeId: employee.employeeId,
    tenantId: req.tenantId,
    decision
});
            await createNotification({
                tenantModels: req.tenantModels,
                tenantId: req.tenantId,
                recipientId: employee._id,
                recipientRole: "Employee",
                title,
                message,
                type:
                    decision === "Approved"
                        ? "LEAVE_APPROVED"
                        : "LEAVE_REJECTED",
                relatedId: leave._id,
                relatedModel: "Leave"
            });
            console.log("Leave Notification Created Successfully");
            notificationCreated = true;

        } catch (notificationError) {
            console.error(
                "Leave Notification Error:",
                notificationError
            );
        }

        return res.status(200).json({
            success: true,
            message: `Leave request ${decision.toLowerCase()} successfully`,
            notificationCreated,
            leave
        });

    } catch (error) {
        console.error("Review Leave Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to review leave request"
        });
    }
};


// =====================================
// EXPORT CONTROLLERS
// =====================================

module.exports = {
    createLeaveRequest,
    getMyLeaves,
    getAllLeaves,
    reviewLeaveRequest
};
