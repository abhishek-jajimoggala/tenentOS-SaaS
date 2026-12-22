
const Tenant = require("../models/tenantModel");

const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");

// =====================================
// Common Helper Functions
// =====================================

const normalizeEmail = (email) => {
    if (typeof email !== "string") return "";
    return email.trim().toLowerCase();
};

const hashOTP = (otp) => {
    return crypto.createHash("sha256").update(otp).digest("hex");
};

const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

// Get tenant-specific models
const getModels = (req) => {
    if (!req.tenantId || !req.tenantModels) {
        throw new Error("Tenant context is missing");
    }

    return req.tenantModels;
};

// =====================================
// 1. Create Admin (Registration)
// =====================================

const createAdmin = async (req, res) => {
    try {
        const {
            fullName,
            companyName,
            email,
            mobileNumber,
            password,
            confirmPassword
        } = req.body;

        if (
            !fullName || !companyName || !email ||
            !mobileNumber || !password || !confirmPassword
        ) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        if (
            typeof fullName !== "string" ||
            typeof companyName !== "string" ||
            typeof email !== "string" ||
            typeof mobileNumber !== "string" ||
            typeof password !== "string" ||
            typeof confirmPassword !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid input values"
            });
        }

        if (!isValidEmail(normalizeEmail(email))) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid email address"
            });
        }

        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        if (!/^[0-9]{10}$/.test(mobileNumber.trim())) {
            return res.status(400).json({
                success: false,
                message: "Enter a valid 10-digit mobile number"
            });
        }

        const normalizedEmail = normalizeEmail(email);
        const tenantId = req.tenantId;
        const { Admin } = getModels(req);

        // Master DB tenant verification
        const tenant = await Tenant.findOne({
            tenantId,
            status: "active"
        });

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Active tenant not found"
            });
        }
        console.log("Resolved Tenant ID:", req.tenantId);
console.log("DB Company Name:", tenant.companyName);
console.log("Request Company Name:", companyName);
        if (
            tenant.companyName.trim().toLowerCase() !==
            companyName.trim().toLowerCase()
        ) {
            return res.status(400).json({
                success: false,
                message: "Company name does not match the selected tenant"
            });
        }

        // Check whether company already has an Admin
        const existingAdmin = await Admin.findOne({ tenantId });

        if (existingAdmin) {
            return res.status(409).json({
                success: false,
                message: "Admin already exists for this company"
            });
        }

        // Check email inside this tenant database
        const existingEmail = await Admin.findOne({
            email: normalizedEmail
        });

        if (existingEmail) {
            return res.status(409).json({
                success: false,
                message: "Email already registered"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const admin = await Admin.create({
            fullName: fullName.trim(),
            companyName: tenant.companyName,
            email: normalizedEmail,
            mobileNumber: mobileNumber.trim(),
            password: hashedPassword,
            tenantId
        });

        return res.status(201).json({
            success: true,
            message: "Admin registered successfully"
        });

    } catch (error) {
        console.log("Admin Registration Error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Admin already registered for this company"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};


const adminLogin = async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            });
        }

        if (!req.tenantId || !req.tenantModels) {
            return res.status(400).json({
                success: false,
                message: "Tenant information is missing"
            });
        }

        if (!process.env.JWT_SECRET) {
            return res.status(500).json({
                success: false,
                message: "JWT_SECRET is not configured"
            });
        }

        const normalizedEmail = normalizeEmail(email);
        const { Admin } = getModels(req);

        // Find Admin inside the resolved tenant database
        const admin = await Admin.findOne({
            email: normalizedEmail,
            tenantId: req.tenantId
        }).select("+password");

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        if (!admin.password) {
            return res.status(500).json({
                success: false,
                message: "Admin password data is missing"
            });
        }

        // Verify password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            admin.password
        );

        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            });
        }

        // Confirm tenant ownership
        if (String(admin.tenantId) !== String(req.tenantId)) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Company mismatch"
            });
        }

        // Generate JWT with correct Admin role
        const token = jwt.sign(
            {
                adminId: String(admin._id),
                tenantId: String(req.tenantId),
                role: "Admin"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
        );

        return res.status(200).json({
            success: true,
            message: "Admin login successful",
            token,
            admin: {
                id: String(admin._id),
                fullName: admin.fullName,
                companyName: admin.companyName,
                email: admin.email,
                mobileNumber: admin.mobileNumber,
                tenantId: String(req.tenantId),
                role: "Admin"
            }
        });

    } catch (error) {
        console.log("Admin Login Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Server error"
        });
    }
};

// =====================================
// 3. Admin Dashboard
// =====================================

const getAdminDashboard = async (req, res) => {
    try {
        const { Admin, Employee } = getModels(req);

        const admin = await Admin.findOne({
            _id: req.admin.adminId,
            tenantId: req.tenantId
        }).select("-password");

        if (!admin) {
            return res.status(404).json({
                success: false,
                message: "Admin not found"
            });
        }

        const tenant = await Tenant.findOne({
            tenantId: req.tenantId,
            status: "active"
        });

        if (!tenant) {
            return res.status(404).json({
                success: false,
                message: "Company not found"
            });
        }

        const totalEmployees = await Employee.countDocuments({
            tenantId: req.tenantId
        });

        const activeEmployees = await Employee.countDocuments({
            tenantId: req.tenantId,
            status: "active"
        });

        const recentEmployees = await Employee.find({
            tenantId: req.tenantId
        })
            .select("employeeId fullName username email role status")
            .sort({ createdAt: -1 })
            .limit(5)
            .lean();

        return res.status(200).json({
            success: true,
            message: "Admin dashboard loaded successfully",

            companyName: tenant.companyName,
            tenantId: tenant.tenantId,
            subdomain: tenant.subdomain,

            theme: tenant.theme || "blue",

            admin: {
                fullName: admin.fullName,
                email: admin.email,
                mobileNumber: admin.mobileNumber,
                role: admin.role
            },

            totalEmployees,
            activeEmployees,

            recentEmployees: recentEmployees.map((emp) => ({
                employeeId: emp.employeeId || "Not Generated",
                name: emp.fullName || emp.username || emp.email,
                role: emp.role || "Worker",
                status: emp.status
            }))
        });

    } catch (error) {
        console.log("Admin Dashboard Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to load Admin Dashboard"
        });
    }
};

// =====================================
// 4. Admin Forgot Password - Generate OTP
// =====================================

const adminForgotPassword = async (req, res) => {
    try {
        const normalizedEmail = normalizeEmail(req.body.email);

        if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Valid email is required"
            });
        }

        const { Admin, OTP } = getModels(req);

        const admin = await Admin.findOne({
            email: normalizedEmail,
            tenantId: req.tenantId
        });

        // Generic response to avoid account enumeration
        if (!admin) {
            return res.status(200).json({
                success: true,
                message: "If the account exists, an OTP has been generated"
            });
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        await OTP.deleteMany({
            adminId: admin._id,
            tenantId: req.tenantId,
            purpose: "admin-forgot-password"
        });

        await OTP.create({
            email: admin.email,
            tenantId: req.tenantId,
            adminId: admin._id,
            employeeId: null,
            otpHash: hashOTP(otp),
            purpose: "admin-forgot-password",
            expiresAt: new Date(Date.now() + 5 * 60 * 1000)
        });

        // Temporary OTP console output for development/testing
        if (process.env.NODE_ENV !== "production") {
            console.log("Admin Password Reset OTP:", otp);
        }

        return res.status(200).json({
            success: true,
            message: "If the account exists, an OTP has been generated"
        });

    } catch (error) {
        console.log("Admin Forgot Password Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to generate password reset OTP"
        });
    }
};

// =====================================
// 5. Verify Admin Forgot Password OTP
// =====================================

const verifyAdminForgotPasswordOTP = async (req, res) => {
    try {
        const { otp } = req.body;
        const normalizedEmail = normalizeEmail(req.body.email);

        if (!normalizedEmail || !otp) {
            return res.status(400).json({
                success: false,
                message: "Email and OTP are required"
            });
        }

        if (!/^\d{6}$/.test(String(otp))) {
            return res.status(400).json({
                success: false,
                message: "OTP must contain 6 digits"
            });
        }

        const { Admin, OTP } = getModels(req);

        const admin = await Admin.findOne({
            email: normalizedEmail,
            tenantId: req.tenantId
        });

        if (!admin) {
            return res.status(400).json({
                success: false,
                message: "Invalid or expired OTP"
            });
        }

        const otpRecord = await OTP.findOne({
            email: normalizedEmail,
            tenantId: req.tenantId,
            adminId: admin._id,
            purpose: "admin-forgot-password",
            verified: false,
            verificationStatus: "pending"
        })
            .sort({ createdAt: -1 })
            .select("+otpHash");

        if (!otpRecord) {
            return res.status(404).json({
                success: false,
                message: "OTP not found. Generate a new OTP"
            });
        }

        if (otpRecord.expiresAt <= new Date()) {
            await OTP.deleteOne({ _id: otpRecord._id });

            return res.status(400).json({
                success: false,
                message: "OTP expired. Generate a new OTP"
            });
        }

        if (otpRecord.attempts >= 5) {
            await OTP.deleteOne({ _id: otpRecord._id });

            return res.status(429).json({
                success: false,
                message: "Maximum OTP attempts reached"
            });
        }

        if (hashOTP(String(otp)) !== otpRecord.otpHash) {
            const updatedOTP = await OTP.findOneAndUpdate(
                {
                    _id: otpRecord._id,
                    verificationStatus: "pending",
                    verified: false,
                    attempts: { $lt: 5 }
                },
                {
                    $inc: { attempts: 1 }
                },
                { new: true }
            );

            if (!updatedOTP) {
                return res.status(409).json({
                    success: false,
                    message: "OTP is no longer valid"
                });
            }

            if (updatedOTP.attempts >= 5) {
                await OTP.deleteOne({ _id: updatedOTP._id });

                return res.status(429).json({
                    success: false,
                    message: "Maximum OTP attempts reached"
                });
            }

            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        const verifiedOTP = await OTP.findOneAndUpdate(
            {
                _id: otpRecord._id,
                verificationStatus: "pending",
                verified: false,
                expiresAt: { $gt: new Date() },
                attempts: { $lt: 5 }
            },
            {
                $set: {
                    verified: true,
                    verificationStatus: "verified"
                }
            },
            { new: true }
        );

        if (!verifiedOTP) {
            return res.status(409).json({
                success: false,
                message: "OTP is no longer valid. Generate a new OTP"
            });
        }

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully. You can now reset your password"
        });

    } catch (error) {
        console.log("Admin OTP Verification Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "OTP verification failed"
        });
    }
};

// =====================================
// 6. Reset Admin Password
// =====================================

const resetAdminPassword = async (req, res) => {
    try {
        const {
            email,
            newPassword,
            confirmPassword
        } = req.body;

        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !newPassword || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Email and both password fields are required"
            });
        }

        if (
            typeof newPassword !== "string" ||
            typeof confirmPassword !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid password values"
            });
        }

        if (newPassword !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match"
            });
        }

        if (newPassword.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 8 characters"
            });
        }

        const { Admin, OTP } = getModels(req);

        // Claim verified OTP so it cannot be reused
        const otpRecord = await OTP.findOneAndUpdate(
            {
                email: normalizedEmail,
                tenantId: req.tenantId,
                purpose: "admin-forgot-password",
                verified: true,
                verificationStatus: "verified",
                expiresAt: { $gt: new Date() }
            },
            {
                $set: {
                    verificationStatus: "processing"
                }
            },
            {
                new: true,
                sort: { createdAt: -1 }
            }
        );

        if (!otpRecord) {
            return res.status(400).json({
                success: false,
                message: "Please verify your OTP before resetting password"
            });
        }

        const admin = await Admin.findOne({
            _id: otpRecord.adminId,
            email: normalizedEmail,
            tenantId: req.tenantId
        });

        if (!admin) {
            await OTP.deleteOne({ _id: otpRecord._id });

            return res.status(404).json({
                success: false,
                message: "Admin account not found"
            });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        admin.password = hashedPassword;
        await admin.save();

        await OTP.deleteOne({ _id: otpRecord._id });

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. Please login with your new password"
        });

    } catch (error) {
        console.log("Admin Password Reset Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Password reset failed"
        });
    }
};

// =====================================
// 7. Check Admin Registration Status
// =====================================

const checkAdminRegistrationStatus = async (req, res) => {
    try {
        const { Admin } = getModels(req);

        const admin = await Admin.findOne({
            tenantId: req.tenantId
        });

        return res.status(200).json({
            success: true,
            isRegistered: !!admin,
            message: admin
                ? "Company Admin already registered"
                : "Company Admin not registered"
        });

    } catch (error) {
        console.log("Admin Registration Status Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Unable to check admin registration status"
        });
    }
};

// =====================================
// Export Controller Functions
// =====================================

module.exports = {
    createAdmin,
    adminLogin,
    getAdminDashboard,
    adminForgotPassword,
    verifyAdminForgotPasswordOTP,
    resetAdminPassword,
    checkAdminRegistrationStatus
};
