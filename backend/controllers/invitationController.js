
const crypto = require("crypto");

const Invitation = require("../models/invitationModel");

// Send Employee Invitation
const sendInvitation = async (req, res) => {
    try {
        const { email } = req.body;

        // Check email
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email"
            });
        }

        // Get tenant and admin details
        const tenantId = req.tenantId;
        const adminId = req.admin.adminId;

        // Normalize email
        const normalizedEmail = email.toLowerCase().trim();

        // Check existing pending invitation
        let invitation = await Invitation.findOne({
            tenantId,
            email: normalizedEmail,
            status: "pending"
        });

        // Mark expired invitation
        if (invitation && invitation.expiresAt <= new Date()) {
            invitation.status = "expired";
            await invitation.save();
            invitation = null;
        }

        // Generate secure invitation token
        const token = crypto.randomBytes(32).toString("hex");

        // Hash invitation token
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Set expiry time to 8 hours
        const expiresAt = new Date(
            Date.now() + 8 * 60 * 60 * 1000
        );

        if (invitation) {
            // Update existing pending invitation
            invitation.tokenHash = tokenHash;
            invitation.expiresAt = expiresAt;
            invitation.invitedBy = adminId;
        } else {
            // Create new invitation
            invitation = new Invitation({
                email: normalizedEmail,
                tenantId,
                tokenHash,
                expiresAt,
                role: "Worker",
                invitedBy: adminId
            });
        }

        await invitation.save();

        // Generate frontend invitation link
        const invitationLink =
            `${process.env.FRONTEND_URL}/register?token=${token}`;

        return res.status(201).json({
            success: true,
            message: "Employee invitation created successfully",
            invitationLink
        });

    } catch (error) {
        console.log("Invitation Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to create invitation"
        });
    }
};

// Validate Employee Invitation
const validateInvitation = async (req, res) => {
    try {
        const { token } = req.params;

        // Check token
        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Invitation token is required"
            });
        }

        // Hash received token
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find invitation using token hash
        const invitation = await Invitation.findOne({
            tokenHash,
            status: "pending"
        }).select("+tokenHash");

        // Check whether invitation exists
        if (!invitation) {
            return res.status(404).json({
                success: false,
                message: "Invalid or already used invitation"
            });
        }

        // Check invitation expiry
        if (invitation.expiresAt <= new Date()) {

            invitation.status = "expired";
            await invitation.save();

            return res.status(410).json({
                success: false,
                message: "Invitation has expired"
            });
        }

        // Send invitation details
        return res.status(200).json({
            success: true,
            message: "Invitation is valid",
            invitation: {
                email: invitation.email,
                tenantId: invitation.tenantId,
                role: invitation.role
            }
        });

    } catch (error) {
        console.log("Invitation Validation Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to validate invitation"
        });
    }
};


module.exports = {
    sendInvitation,validateInvitation
};
