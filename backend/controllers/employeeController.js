
const Task = require("../models/taskModel");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const OTP = require("../models/otpModel");
const Employee = require("../models/employeeModel");
const EmployeeCounter = require("../models/employeeCounterModel");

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

const hasTenant = (req) => {
    return Boolean(req.tenantId);
};

const sendError = (res, status, message) => {
    return res.status(status).json({
        success: false,
        message
    });
};

// =====================================
// 1. Employee Registration
// =====================================

const registerEmployee = async (req, res) => {
    try {
        const { email, mobile, password, confirmPassword } = req.body;

        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        if (!email || !mobile || !password || !confirmPassword) {
            return sendError(res, 400, "All fields are required");
        }

        if (
            typeof email !== "string" ||
            typeof mobile !== "string" ||
            typeof password !== "string" ||
            typeof confirmPassword !== "string"
        ) {
            return sendError(res, 400, "Invalid input values");
        }

        const normalizedEmail = normalizeEmail(email);
        const normalizedMobile = mobile.trim();

        if (!isValidEmail(normalizedEmail)) {
            return sendError(res, 400, "Invalid email address");
        }

        if (!/^[0-9]{10}$/.test(normalizedMobile)) {
            return sendError(
                res,
                400,
                "Enter a valid 10-digit mobile number"
            );
        }

        if (password !== confirmPassword) {
            return sendError(res, 400, "Passwords do not match");
        }

        if (password.length < 8) {
            return sendError(
                res,
                400,
                "Password must be at least 8 characters"
            );
        }

        const existingEmployee = await Employee.findOne({
            tenantId: req.tenantId,
            email: normalizedEmail
        });

        if (existingEmployee) {
            return sendError(
                res,
                409,
                "Email already registered in this company"
            );
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const employee = new Employee({
            fullName: "",
            username: normalizedEmail,
            email: normalizedEmail,
            password: hashedPassword,
            phoneNumber: normalizedMobile,
            tenantId: req.tenantId,
            role: "Worker",
            status: "pending"
        });

        await employee.save();

        return res.status(201).json({
            success: true,
            message: "Employee registered successfully. Generate OTP to continue.",
            employee: {
                email: employee.email,
                tenantId: employee.tenantId,
                status: employee.status
            }
        });

    } catch (error) {
        console.error("Employee Registration Error:", error.message);

        if (error.code === 11000) {
            return sendError(
                res,
                409,
                "Employee already registered in this company"
            );
        }

        return sendError(res, 500, "Employee registration failed");
    }
};

// =====================================
// 2. Generate Employee Registration OTP
// =====================================

const generateOTP = async (req, res) => {
    try {
        const { email } = req.body;

        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
            return sendError(res, 400, "Valid email is required");
        }

        const employee = await Employee.findOne({
            email: normalizedEmail,
            tenantId: req.tenantId,
            status: "pending"
        });

        if (!employee) {
            return sendError(
                res,
                404,
                "Pending employee registration not found"
            );
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        await OTP.deleteMany({
            employeeId: employee._id,
            tenantId: req.tenantId,
            purpose: "registration"
        });

        await OTP.create({
            email: employee.email,
            tenantId: req.tenantId,
            employeeId: employee._id,
            otpHash: hashOTP(otp),
            purpose: "registration",
            expiresAt
        });

        if (process.env.NODE_ENV !== "production") {
            console.log("Employee Registration OTP:", otp);
        }

        return res.status(200).json({
            success: true,
            message: "OTP generated successfully. Check your registered email"
        });

    } catch (error) {
        console.error("Generate OTP Error:", error.message);
        return sendError(res, 500, "Failed to generate OTP");
    }
};

// =====================================
// 3. Verify Employee Registration OTP
// =====================================

const verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !otp) {
            return sendError(res, 400, "Email and OTP are required");
        }

        if (!/^\d{6}$/.test(String(otp))) {
            return sendError(res, 400, "OTP must be a 6-digit number");
        }

        const otpRecord = await OTP.findOne({
            email: normalizedEmail,
            tenantId: req.tenantId,
            purpose: "registration",
            verified: false,
            verificationStatus: "pending"
        })
            .sort({ createdAt: -1 })
            .select("+otpHash");

        if (!otpRecord) {
            return sendError(
                res,
                404,
                "OTP not found. Generate a new OTP"
            );
        }

        if (otpRecord.expiresAt <= new Date()) {
            await OTP.deleteOne({ _id: otpRecord._id });

            return sendError(
                res,
                400,
                "OTP has expired. Generate a new OTP"
            );
        }

        if (otpRecord.attempts >= 5) {
            await OTP.deleteOne({ _id: otpRecord._id });

            return sendError(
                res,
                429,
                "Maximum OTP attempts reached. Generate a new OTP"
            );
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
                return sendError(
                    res,
                    409,
                    "OTP is no longer valid. Generate a new OTP"
                );
            }

            if (updatedOTP.attempts >= 5) {
                await OTP.deleteOne({ _id: updatedOTP._id });

                return sendError(
                    res,
                    429,
                    "Maximum OTP attempts reached. Generate a new OTP"
                );
            }

            return sendError(res, 400, "Invalid OTP");
        }

        const employee = await Employee.findOne({
            _id: otpRecord.employeeId,
            email: normalizedEmail,
            tenantId: req.tenantId,
            status: "pending"
        });

        if (!employee) {
            return sendError(
                res,
                404,
                "Pending employee registration not found"
            );
        }

        // Claim OTP to prevent simultaneous reuse
        const claimedOTP = await OTP.findOneAndUpdate(
            {
                _id: otpRecord._id,
                verificationStatus: "pending",
                verified: false,
                expiresAt: { $gt: new Date() },
                attempts: { $lt: 5 }
            },
            {
                $set: {
                    verificationStatus: "processing"
                }
            },
            { new: true }
        );

        if (!claimedOTP) {
            return sendError(
                res,
                409,
                "OTP is already being processed or is no longer valid"
            );
        }

        // Generate tenant-wise Employee ID
        const counter = await EmployeeCounter.findOneAndUpdate(
            { _id: req.tenantId },
            { $inc: { seq: 1 } },
            {
                new: true,
                upsert: true,
                setDefaultsOnInsert: true
            }
        );

        const employeeId = `EMP-${String(counter.seq).padStart(4, "0")}`;

        employee.employeeId = employeeId;
        employee.status = "active";

        await employee.save();

        await OTP.findOneAndUpdate(
            {
                _id: claimedOTP._id,
                verificationStatus: "processing",
                verified: false
            },
            {
                $set: {
                    verified: true,
                    verificationStatus: "verified"
                }
            }
        );

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully. Employee account activated",
            employee: {
                employeeId: employee.employeeId,
                fullName: employee.fullName,
                username: employee.username,
                email: employee.email,
                tenantId: employee.tenantId,
                role: employee.role,
                status: employee.status
            }
        });

    } catch (error) {
        console.error("OTP Verification Error:", error.message);
        return sendError(res, 500, "OTP verification failed");
    }
};

// =====================================
// 4. Employee Login
// =====================================

const employeeLogin = async (req, res) => {
    try {
        const { employeeId, password } = req.body;

        // Accept username for compatibility with existing frontend
        const email = req.body.email || req.body.username;

        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        if (!employeeId || !email || !password) {
            return sendError(
                res,
                400,
                "Employee ID, email and password are required"
            );
        }

        if (
            typeof employeeId !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return sendError(res, 400, "Invalid login details");
        }

        const normalizedEmail = normalizeEmail(email);

        const employee = await Employee.findOne({
            employeeId: employeeId.trim().toUpperCase(),
            email: normalizedEmail,
            tenantId: req.tenantId,
            status: "active"
        }).select("+password");

        if (!employee) {
            return sendError(
                res,
                401,
                "Invalid login credentials or inactive account"
            );
        }

        const isPasswordMatch = await bcrypt.compare(
            password,
            employee.password
        );

        if (!isPasswordMatch) {
            return sendError(res, 401, "Invalid login credentials");
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        const token = jwt.sign(
            {
                employeeMongoId: employee._id,
                employeeId: employee.employeeId,
                tenantId: employee.tenantId,
                role: employee.role,
                userType: "employee"
            },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        return res.status(200).json({
            success: true,
            message: "Employee login successful",
            token,
            employee: {
                employeeId: employee.employeeId,
                fullName: employee.fullName,
                username: employee.username,
                email: employee.email,
                tenantId: employee.tenantId,
                role: employee.role,
                isProfileComplete: employee.isProfileComplete,
                status: employee.status
            },
            nextStep: employee.isProfileComplete
                ? "dashboard"
                : "complete-profile"
        });

    } catch (error) {
        console.error("Employee Login Error:", error.message);
        return sendError(res, 500, "Employee login failed");
    }
};

// =====================================
// 5. Complete Employee Profile
// =====================================

const completeEmployeeProfile = async (req, res) => {
    try {
        const {
            phoneNumber,
            dateOfBirth,
            gender,
            address,
            githubUrl,
            linkedinUrl
        } = req.body;

        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const fields = [
            phoneNumber,
            dateOfBirth,
            gender,
            address,
            githubUrl,
            linkedinUrl
        ];

        if (
            fields.some(
                field =>
                    typeof field !== "string" ||
                    !field.trim()
            )
        ) {
            return sendError(
                res,
                400,
                "All six profile fields are required"
            );
        }

        const normalizedPhone = phoneNumber.trim();
        const normalizedGender = gender.trim();
        const normalizedAddress = address.trim();
        const normalizedGithub = githubUrl.trim();
        const normalizedLinkedin = linkedinUrl.trim();

        if (!/^[0-9+\-\s()]{7,20}$/.test(normalizedPhone)) {
            return sendError(res, 400, "Please enter a valid phone number");
        }

        if (!["Male", "Female", "Other"].includes(normalizedGender)) {
            return sendError(res, 400, "Invalid gender selection");
        }

        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
            return sendError(
                res,
                400,
                "Date of birth must be in YYYY-MM-DD format"
            );
        }

        const dob = new Date(`${dateOfBirth}T00:00:00.000Z`);

        if (
            Number.isNaN(dob.getTime()) ||
            dob.toISOString().slice(0, 10) !== dateOfBirth ||
            dob >= new Date(new Date().toISOString().slice(0, 10))
        ) {
            return sendError(
                res,
                400,
                "Please enter a valid past date of birth"
            );
        }

        let github;
        let linkedin;

        try {
            github = new URL(normalizedGithub);
        } catch {
            return sendError(res, 400, "Invalid GitHub profile URL");
        }

        if (
            github.protocol !== "https:" ||
            !["github.com", "www.github.com"].includes(github.hostname) ||
            github.pathname === "/" ||
            github.username ||
            github.password
        ) {
            return sendError(
                res,
                400,
                "Please enter a valid GitHub profile URL"
            );
        }

        try {
            linkedin = new URL(normalizedLinkedin);
        } catch {
            return sendError(res, 400, "Invalid LinkedIn profile URL");
        }

        if (
            linkedin.protocol !== "https:" ||
            !["linkedin.com", "www.linkedin.com"].includes(linkedin.hostname) ||
            !/^\/in\/[^/]+\/?$/.test(linkedin.pathname) ||
            linkedin.username ||
            linkedin.password
        ) {
            return sendError(
                res,
                400,
                "Please enter a valid LinkedIn profile URL"
            );
        }

        if (!req.employee || !req.employee.employeeMongoId) {
            return sendError(res, 401, "Employee authentication required");
        }

        const employee = await Employee.findOne({
            _id: req.employee.employeeMongoId,
            tenantId: req.tenantId,
            status: "active"
        });

        if (!employee) {
            return sendError(res, 404, "Employee account not found");
        }

        employee.phoneNumber = normalizedPhone;
        employee.dateOfBirth = dob;
        employee.gender = normalizedGender;
        employee.address = normalizedAddress;
        employee.githubUrl = normalizedGithub;
        employee.linkedinUrl = normalizedLinkedin;
        employee.isProfileComplete = true;

        await employee.save();

        return res.status(200).json({
            success: true,
            message: "Employee profile completed successfully",
            employee: {
                employeeId: employee.employeeId,
                fullName: employee.fullName,
                email: employee.email,
                phoneNumber: employee.phoneNumber,
                dateOfBirth: employee.dateOfBirth,
                gender: employee.gender,
                address: employee.address,
                githubUrl: employee.githubUrl,
                linkedinUrl: employee.linkedinUrl,
                isProfileComplete: employee.isProfileComplete
            }
        });

    } catch (error) {
        console.error("Profile Completion Error:", error.message);
        return sendError(res, 500, "Employee profile completion failed");
    }
};

// =====================================
// 6. Forgot Password - Generate OTP
// =====================================

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;

        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
            return sendError(res, 400, "Valid email is required");
        }

        const employee = await Employee.findOne({
            email: normalizedEmail,
            tenantId: req.tenantId,
            status: "active"
        });

        if (!employee) {
            return sendError(res, 404, "Employee account not found");
        }

        const otp = crypto.randomInt(100000, 1000000).toString();

        await OTP.deleteMany({
            employeeId: employee._id,
            tenantId: req.tenantId,
            purpose: "forgot-password"
        });

        await OTP.create({
            email: employee.email,
            tenantId: req.tenantId,
            employeeId: employee._id,
            otpHash: hashOTP(otp),
            purpose: "forgot-password",
            expiresAt: new Date(Date.now() + 5 * 60 * 1000)
        });

        if (process.env.NODE_ENV !== "production") {
            console.log("Forgot Password OTP:", otp);
        }

        return res.status(200).json({
            success: true,
            message: "Password reset OTP generated successfully"
        });

    } catch (error) {
        console.error("Forgot Password Error:", error.message);
        return sendError(res, 500, "Failed to generate password reset OTP");
    }
};

// =====================================
// 7. Verify Forgot Password OTP
// =====================================

const verifyForgotPasswordOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !otp) {
            return sendError(res, 400, "Email and OTP are required");
        }

        if (!/^\d{6}$/.test(String(otp))) {
            return sendError(res, 400, "OTP must contain 6 digits");
        }

        const otpRecord = await OTP.findOne({
            email: normalizedEmail,
            tenantId: req.tenantId,
            purpose: "forgot-password",
            verified: false,
            verificationStatus: "pending"
        })
            .sort({ createdAt: -1 })
            .select("+otpHash");

        if (!otpRecord) {
            return sendError(
                res,
                404,
                "OTP not found. Generate a new OTP"
            );
        }

        if (otpRecord.expiresAt <= new Date()) {
            await OTP.deleteOne({ _id: otpRecord._id });
            return sendError(res, 400, "OTP expired");
        }

        if (otpRecord.attempts >= 5) {
            await OTP.deleteOne({ _id: otpRecord._id });
            return sendError(res, 429, "Maximum OTP attempts reached");
        }

        if (hashOTP(String(otp)) !== otpRecord.otpHash) {
            const updatedOTP = await OTP.findOneAndUpdate(
                {
                    _id: otpRecord._id,
                    verificationStatus: "pending",
                    verified: false,
                    attempts: { $lt: 5 }
                },
                { $inc: { attempts: 1 } },
                { new: true }
            );

            if (!updatedOTP) {
                return sendError(res, 409, "OTP is no longer valid");
            }

            if (updatedOTP.attempts >= 5) {
                await OTP.deleteOne({ _id: updatedOTP._id });
                return sendError(res, 429, "Maximum OTP attempts reached");
            }

            return sendError(res, 400, "Invalid OTP");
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
            return sendError(
                res,
                409,
                "OTP is no longer valid. Generate a new OTP"
            );
        }

        return res.status(200).json({
            success: true,
            message: "OTP verified successfully. You can now reset your password"
        });

    } catch (error) {
        console.error("Forgot Password OTP Error:", error.message);
        return sendError(res, 500, "OTP verification failed");
    }
};

// =====================================
// 8. Reset Employee Password
// =====================================

const resetPassword = async (req, res) => {
    try {
        const {
            email,
            newPassword,
            confirmPassword
        } = req.body;

        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !newPassword || !confirmPassword) {
            return sendError(
                res,
                400,
                "Email, new password and confirm password are required"
            );
        }

        if (
            typeof newPassword !== "string" ||
            typeof confirmPassword !== "string"
        ) {
            return sendError(res, 400, "Invalid password values");
        }

        if (newPassword !== confirmPassword) {
            return sendError(res, 400, "Passwords do not match");
        }

        if (newPassword.length < 8) {
            return sendError(
                res,
                400,
                "Password must be at least 8 characters"
            );
        }

        // Claim verified OTP so it cannot be reused
        const otpRecord = await OTP.findOneAndUpdate(
            {
                email: normalizedEmail,
                tenantId: req.tenantId,
                purpose: "forgot-password",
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
            return sendError(
                res,
                400,
                "Please verify your OTP before resetting password"
            );
        }

        const employee = await Employee.findOne({
            _id: otpRecord.employeeId,
            email: normalizedEmail,
            tenantId: req.tenantId,
            status: "active"
        });

        if (!employee) {
            await OTP.deleteOne({ _id: otpRecord._id });
            return sendError(res, 404, "Employee account not found");
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        employee.password = hashedPassword;
        await employee.save();

        await OTP.deleteOne({ _id: otpRecord._id });

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. Please login with your new password"
        });

    } catch (error) {
        console.error("Reset Password Error:", error.message);
        return sendError(res, 500, "Password reset failed");
    }
};

// =====================================
// 9. Get Employee Assigned Tasks
// =====================================

const getEmployeeTasks = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        if (!req.employee || !req.employee.employeeId) {
            return sendError(res, 401, "Employee authentication required");
        }

        const tasks = await Task.find({
            employeeId: req.employee.employeeId,
            tenantId: req.tenantId
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Employee tasks fetched successfully",
            totalTasks: tasks.length,
            tasks
        });

    } catch (error) {
        console.error("Get Employee Tasks Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch employee tasks"
        });
    }
};

// =====================================
// Export Controller Functions
// =====================================

module.exports = {
    registerEmployee,
    generateOTP,
    verifyOTP,
    employeeLogin,
    completeEmployeeProfile,
    forgotPassword,
    verifyForgotPasswordOTP,
    resetPassword,
    getEmployeeTasks
};
