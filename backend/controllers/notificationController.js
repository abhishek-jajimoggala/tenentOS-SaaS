const mongoose = require("mongoose");

// =====================================
// GET AUTHENTICATED USER DETAILS
// =====================================

const getAuthDetails = (req) => {
    const authUser = req.employee || req.admin || {};

    const recipientId =
        authUser.employeeMongoId ||
        authUser.adminId;

    const tenantId = req.tenantId;

    const recipientRole = req.admin ? "Admin" : "Employee";

    return { recipientId, tenantId, recipientRole };
};

// =====================================
// CREATE NOTIFICATION
// =====================================

const createNotification = async ({
    tenantModels,
    tenantId,
    recipientId,
    recipientRole = "Employee",
    title,
    message,
    type = "GENERAL",
    relatedId = null,
    relatedModel = null,
}) => {
    try {
        if (!tenantModels?.Notification) {
            throw new Error("Tenant Notification model is missing");
        }

        if (!tenantId || !recipientId || !title || !message) {
            throw new Error("Required notification details are missing");
        }

        const Notification = tenantModels.Notification;

        return await Notification.create({
            tenantId,
            recipientId: String(recipientId),
            recipientRole,
            title,
            message,
            type,
            relatedId,
            relatedModel,
        });
    } catch (error) {
        console.error("Create Notification Error:", error.message);
        throw error;
    }
};

// =====================================
// GET MY NOTIFICATIONS
// =====================================

const getMyNotifications = async (req, res) => {
    try {
        const { recipientId, tenantId, recipientRole } =
            getAuthDetails(req);

        if (!recipientId || !tenantId) {
            return res.status(401).json({
                success: false,
                message: "User authentication details missing",
            });
        }

        const Notification = req.tenantModels.Notification;

        const page = Math.max(1, Number(req.query.page) || 1);
        const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

        const filter = {
            tenantId,
            recipientId: String(recipientId),
            recipientRole,
        };

        const [notifications, total] = await Promise.all([
            Notification.find(filter)
                .sort({ createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit)
                .lean(),

            Notification.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            notifications,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    } catch (error) {
        console.error("Get Notifications Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch notifications",
        });
    }
};

// =====================================
// GET UNREAD COUNT
// =====================================

const getUnreadCount = async (req, res) => {
    try {
        const { recipientId, tenantId, recipientRole } =
            getAuthDetails(req);

        if (!recipientId || !tenantId) {
            return res.status(401).json({
                success: false,
                message: "User authentication details missing",
            });
        }

        const Notification = req.tenantModels.Notification;

        const count = await Notification.countDocuments({
            tenantId,
            recipientId: String(recipientId),
            recipientRole,
            isRead: false,
        });

        return res.status(200).json({
            success: true,
            unreadCount: count,
        });
    } catch (error) {
        console.error("Unread Count Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch unread count",
        });
    }
};

// =====================================
// MARK SINGLE NOTIFICATION AS READ
// =====================================

const markAsRead = async (req, res) => {
    try {
        const { recipientId, tenantId, recipientRole } =
            getAuthDetails(req);

        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid notification ID",
            });
        }

        const Notification = req.tenantModels.Notification;

        const notification = await Notification.findOneAndUpdate(
            {
                _id: id,
                tenantId,
                recipientId: String(recipientId),
                recipientRole,
            },
            {
                $set: {
                    isRead: true,
                    readAt: new Date(),
                },
            },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Notification not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Notification marked as read",
            notification,
        });
    } catch (error) {
        console.error("Mark Notification Read Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to mark notification as read",
        });
    }
};

// =====================================
// MARK ALL NOTIFICATIONS AS READ
// =====================================

const markAllAsRead = async (req, res) => {
    try {
        const { recipientId, tenantId, recipientRole } =
            getAuthDetails(req);

        const Notification = req.tenantModels.Notification;

        await Notification.updateMany(
            {
                tenantId,
                recipientId: String(recipientId),
                recipientRole,
                isRead: false,
            },
            {
                $set: {
                    isRead: true,
                    readAt: new Date(),
                },
            }
        );

        return res.status(200).json({
            success: true,
            message: "All notifications marked as read",
        });
    } catch (error) {
        console.error("Mark All Notifications Read Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to mark all notifications as read",
        });
    }
};

// =====================================
// EXPORT CONTROLLER FUNCTIONS
// =====================================

module.exports = {
    createNotification,
    getMyNotifications,
    getUnreadCount,
    markAsRead,
    markAllAsRead,
};