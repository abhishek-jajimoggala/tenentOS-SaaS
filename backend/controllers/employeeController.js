
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");

// =====================================
// Common Helper Functions
// =====================================

const normalizeEmail = (email) => {
    if (typeof email !== "string") return "";
    return email.trim().toLowerCase();
};

const hashOTP = (otp) => {
    return crypto.createHash("sha256").update(String(otp)).digest("hex");
};

const compareOTPHash = (otp, storedHash) => {
    const newHash = hashOTP(otp);

    if (
        typeof storedHash !== "string" ||
        newHash.length !== storedHash.length
    ) {
        return false;
    }

    return crypto.timingSafeEqual(
        Buffer.from(newHash, "hex"),
        Buffer.from(storedHash, "hex")
    );
};

const isValidEmail = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const hasTenant = (req) => {
    return Boolean(req.tenantId && req.tenantModels);
};

const getModels = (req) => {
    if (!hasTenant(req)) {
        throw new Error("Tenant context is missing");
    }

    return req.tenantModels;
};

const sendError = (res, status, message) => {
    return res.status(status).json({
        success: false,
        message
    });
};

const generateEmployeeOTP = () => {
    return crypto.randomInt(100000, 1000000).toString();
};

const generateEmployeeToken = (employee) => {
    if (!process.env.JWT_SECRET) {
        throw new Error("JWT_SECRET is not configured");
    }

    return jwt.sign(
        {
            employeeMongoId: employee._id.toString(),
            employeeId: employee.employeeId,
            tenantId: employee.tenantId,
            role: employee.role,
            userType: "employee"
        },
        process.env.JWT_SECRET,
        { expiresIn: "1d" }
    );
};

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const isValidObjectId = (id) => {
    return mongoose.Types.ObjectId.isValid(id);
};

// =====================================
// 1. Employee Registration
// =====================================

const registerEmployee = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const { Employee } = getModels(req);

        const {
            email,
            mobile,
            password,
            confirmPassword
        } = req.body || {};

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

        const employee = await Employee.create({
            fullName: "",
            username: normalizedEmail,
            email: normalizedEmail,
            password: hashedPassword,
            phoneNumber: normalizedMobile,
            tenantId: req.tenantId,
            role: "Worker",
            status: "pending"
        });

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
// 2. Generate Registration OTP
// =====================================

const generateOTP = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const { Employee, OTP } = getModels(req);

        const normalizedEmail = normalizeEmail(req.body?.email);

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

        const otp = generateEmployeeOTP();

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
            expiresAt: new Date(Date.now() + 5 * 60 * 1000),
            attempts: 0,
            verified: false,
            verificationStatus: "pending"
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
// 3. Verify Registration OTP
// =====================================

const verifyOTP = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const {
            Employee,
            OTP,
            EmployeeCounter
        } = getModels(req);

        const { email, otp } = req.body || {};
        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !otp) {
            return sendError(res, 400, "Email and OTP are required");
        }

        if (!isValidEmail(normalizedEmail)) {
            return sendError(res, 400, "Invalid email address");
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
            return sendError(res, 400, "OTP has expired. Generate a new OTP");
        }

        if (otpRecord.attempts >= 5) {
            await OTP.deleteOne({ _id: otpRecord._id });
            return sendError(res, 429, "Maximum OTP attempts reached. Generate a new OTP");
        }

        if (!compareOTPHash(String(otp), otpRecord.otpHash)) {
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
                return sendError(res, 409, "OTP is no longer valid");
            }

            if (updatedOTP.attempts >= 5) {
                await OTP.deleteOne({ _id: updatedOTP._id });
                return sendError(res, 429, "Maximum OTP attempts reached");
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
            return sendError(res, 404, "Pending employee registration not found");
        }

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

        try {
            const counter = await EmployeeCounter.findOneAndUpdate(
                { _id: req.tenantId },
                { $inc: { seq: 1 } },
                {
                    new: true,
                    upsert: true,
                    setDefaultsOnInsert: true
                }
            );

            const employeeId =
                `EMP-${String(counter.seq).padStart(4, "0")}`;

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

        } catch (processingError) {
            console.error("Registration OTP Processing Error:", processingError.message);

            await OTP.findOneAndUpdate(
                {
                    _id: claimedOTP._id,
                    verificationStatus: "processing",
                    verified: false
                },
                {
                    $set: {
                        verificationStatus: "pending"
                    }
                }
            );

            throw processingError;
        }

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
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const { Employee } = getModels(req);

        const { employeeId, password } = req.body || {};
        const email = req.body?.email || req.body?.username;

        if (!employeeId || !email || !password) {
            return sendError(res, 400, "Employee ID, email and password are required");
        }

        if (
            typeof employeeId !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return sendError(res, 400, "Invalid login details");
        }

        const normalizedEmail = normalizeEmail(email);

        if (!isValidEmail(normalizedEmail)) {
            return sendError(res, 400, "Invalid login details");
        }

        const employee = await Employee.findOne({
            employeeId: employeeId.trim().toUpperCase(),
            email: normalizedEmail,
            tenantId: req.tenantId,
            status: "active"
        }).select("+password");

        if (!employee) {
            return sendError(res, 401, "Invalid login credentials or inactive account");
        }

        const isPasswordMatch = await bcrypt.compare(password, employee.password);

        if (!isPasswordMatch) {
            return sendError(res, 401, "Invalid login credentials");
        }

        const token = generateEmployeeToken(employee);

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
    department: employee.department || "",
    designation: employee.designation || "",
    joiningDate: employee.joiningDate || null,
    phoneNumber: employee.phoneNumber || "",
    isProfileComplete: employee.isProfileComplete,
    status: employee.status
},
            nextStep: employee.isProfileComplete ? "dashboard" : "complete-profile"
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
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const { Employee } = getModels(req);

        const {
            fullName,
            phoneNumber,
            dateOfBirth,
            gender,
            address,
            githubUrl,
            linkedinUrl
        } = req.body || {};

        const fields = [
            phoneNumber,
            dateOfBirth,
            gender,
            address,
            githubUrl,
            linkedinUrl
        ];

        if (fields.some(field => typeof field !== "string" || !field.trim())) {
            return sendError(res, 400, "All six profile fields are required");
        }

        if (
            fullName !== undefined &&
            (typeof fullName !== "string" || !fullName.trim())
        ) {
            return sendError(res, 400, "Invalid full name");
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
            return sendError(res, 400, "Date of birth must be in YYYY-MM-DD format");
        }

        const dob = new Date(`${dateOfBirth}T00:00:00.000Z`);

        if (
            Number.isNaN(dob.getTime()) ||
            dob.toISOString().slice(0, 10) !== dateOfBirth ||
            dob >= new Date(new Date().toISOString().slice(0, 10))
        ) {
            return sendError(res, 400, "Please enter a valid past date of birth");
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
            return sendError(res, 400, "Please enter a valid GitHub profile URL");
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
            return sendError(res, 400, "Please enter a valid LinkedIn profile URL");
        }

        if (!req.employee?.employeeMongoId) {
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

        if (fullName !== undefined) {
            employee.fullName = fullName.trim();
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
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const { Employee, OTP } = getModels(req);
        const normalizedEmail = normalizeEmail(req.body?.email);

        if (!normalizedEmail || !isValidEmail(normalizedEmail)) {
            return sendError(res, 400, "Valid email is required");
        }

        const employee = await Employee.findOne({
            email: normalizedEmail,
            tenantId: req.tenantId,
            status: "active"
        });

        if (!employee) {
            return res.status(200).json({
                success: true,
                message: "If the account exists, a password reset OTP will be generated"
            });
        }

        const otp = generateEmployeeOTP();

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
            expiresAt: new Date(Date.now() + 5 * 60 * 1000),
            attempts: 0,
            verified: false,
            verificationStatus: "pending"
        });

        if (process.env.NODE_ENV !== "production") {
            console.log("------------------------------------");
            console.log("Employee Forgot Password OTP");
            console.log("Email:", employee.email);
            console.log("Tenant ID:", req.tenantId);
            console.log("OTP:", otp);
            console.log("Expires in: 5 minutes");
            console.log("------------------------------------");
        }

        return res.status(200).json({
            success: true,
            message: "If the account exists, a password reset OTP will be generated"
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
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const { OTP } = getModels(req);
        const { email, otp } = req.body || {};
        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !otp) {
            return sendError(res, 400, "Email and OTP are required");
        }

        if (!isValidEmail(normalizedEmail)) {
            return sendError(res, 400, "Invalid email address");
        }

        if (!/^\d{6}$/.test(String(otp))) {
            return sendError(res, 400, "OTP must be 6 digits");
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
            return sendError(res, 404, "OTP not found. Generate a new OTP");
        }

        if (otpRecord.expiresAt <= new Date()) {
            await OTP.deleteOne({ _id: otpRecord._id });
            return sendError(res, 400, "OTP expired");
        }

        if (otpRecord.attempts >= 5) {
            await OTP.deleteOne({ _id: otpRecord._id });
            return sendError(res, 429, "Maximum OTP attempts reached");
        }

        if (!compareOTPHash(String(otp), otpRecord.otpHash)) {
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
            return sendError(res, 409, "OTP is no longer valid. Generate a new OTP");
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
    let claimedOTP = null;

    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const { Employee, OTP } = getModels(req);

        const {
            email,
            newPassword,
            confirmPassword
        } = req.body || {};

        const normalizedEmail = normalizeEmail(email);

        if (!normalizedEmail || !newPassword || !confirmPassword) {
            return sendError(res, 400, "Email, new password and confirm password are required");
        }

        if (!isValidEmail(normalizedEmail)) {
            return sendError(res, 400, "Invalid email address");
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
            return sendError(res, 400, "Password must be at least 8 characters");
        }

        claimedOTP = await OTP.findOneAndUpdate(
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

        if (!claimedOTP) {
            return sendError(res, 400, "Please verify your OTP before resetting password");
        }

        const employee = await Employee.findOne({
            _id: claimedOTP.employeeId,
            email: normalizedEmail,
            tenantId: req.tenantId,
            status: "active"
        });

        if (!employee) {
            await OTP.deleteOne({ _id: claimedOTP._id });
            claimedOTP = null;
            return sendError(res, 404, "Employee account not found");
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        employee.password = hashedPassword;
        await employee.save();

        await OTP.deleteOne({ _id: claimedOTP._id });
        claimedOTP = null;

        return res.status(200).json({
            success: true,
            message: "Password reset successfully. Please login with your new password"
        });

    } catch (error) {
        console.error("Reset Password Error:", error.message);

        if (claimedOTP) {
            try {
                const { OTP } = getModels(req);

                await OTP.findOneAndUpdate(
                    {
                        _id: claimedOTP._id,
                        verificationStatus: "processing",
                        verified: true
                    },
                    {
                        $set: {
                            verificationStatus: "verified"
                        }
                    }
                );
            } catch (restoreError) {
                console.error("OTP Recovery Error:", restoreError.message);
            }
        }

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

        if (!req.employee?.employeeId) {
            return sendError(res, 401, "Employee authentication required");
        }

        const { Task } = getModels(req);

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
        return sendError(res, 500, "Failed to fetch employee tasks");
    }
};

// =====================================
// 10. Get Employee Profile
// =====================================

const getEmployeeProfile = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        if (!req.employee?.employeeMongoId) {
            return sendError(res, 401, "Employee authentication required");
        }

        const { Employee } = getModels(req);

        const employee = await Employee.findOne({
            _id: req.employee.employeeMongoId,
            tenantId: req.tenantId,
            status: "active"
        }).select(
            "employeeId fullName username email phoneNumber dateOfBirth gender address githubUrl linkedinUrl role status isProfileComplete department designation joiningDate resume profileImage"
        );

        if (!employee) {
            return sendError(res, 404, "Employee account not found");
        }

        return res.status(200).json({
            success: true,
            message: "Employee profile fetched successfully",
            employee
        });

    } catch (error) {
        console.error("Get Employee Profile Error:", error.message);
        return sendError(res, 500, "Failed to fetch employee profile");
    }
};

// =====================================
// 11. Update Employee Profile
// =====================================

const updateEmployeeProfile = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        if (!req.employee?.employeeMongoId) {
            return sendError(res, 401, "Employee authentication required");
        }

        const { Employee } = getModels(req);

        const employee = await Employee.findOne({
            _id: req.employee.employeeMongoId,
            tenantId: req.tenantId,
            status: "active"
        });

        if (!employee) {
            return sendError(res, 404, "Employee account not found");
        }

        const {
            fullName,
            phoneNumber,
            dateOfBirth,
            gender,
            address,
            githubUrl,
            linkedinUrl
        } = req.body || {};

        if (fullName !== undefined) {
            if (typeof fullName !== "string" || !fullName.trim()) {
                return sendError(res, 400, "Please enter your full name");
            }

            employee.fullName = fullName.trim();
        }

        if (phoneNumber !== undefined) {
            if (
                typeof phoneNumber !== "string" ||
                !/^[0-9+\-\s()]{7,20}$/.test(phoneNumber.trim())
            ) {
                return sendError(res, 400, "Please enter a valid mobile number");
            }

            employee.phoneNumber = phoneNumber.trim();
        }

        if (dateOfBirth !== undefined) {
            if (dateOfBirth === "") {
                employee.dateOfBirth = null;
            } else {
                if (
                    typeof dateOfBirth !== "string" ||
                    !/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)
                ) {
                    return sendError(res, 400, "Invalid date of birth");
                }

                const dob = new Date(`${dateOfBirth}T00:00:00.000Z`);

                if (
                    Number.isNaN(dob.getTime()) ||
                    dob.toISOString().slice(0, 10) !== dateOfBirth ||
                    dob >= new Date(new Date().toISOString().slice(0, 10))
                ) {
                    return sendError(res, 400, "Please enter a valid past date of birth");
                }

                employee.dateOfBirth = dob;
            }
        }

        if (gender !== undefined) {
            if (
                typeof gender !== "string" ||
                !["Male", "Female", "Other", ""].includes(gender)
            ) {
                return sendError(res, 400, "Invalid gender");
            }

            employee.gender = gender;
        }

        if (address !== undefined) {
            if (typeof address !== "string") {
                return sendError(res, 400, "Invalid address");
            }

            employee.address = address.trim();
        }

        const validateProfileUrl = (value, domain, pathPattern) => {
            if (!value) return true;

            try {
                const url = new URL(value);

                return (
                    url.protocol === "https:" &&
                    [domain, `www.${domain}`].includes(url.hostname) &&
                    pathPattern.test(url.pathname) &&
                    !url.username &&
                    !url.password
                );
            } catch {
                return false;
            }
        };

        if (githubUrl !== undefined) {
            if (
                typeof githubUrl !== "string" ||
                !validateProfileUrl(githubUrl.trim(), "github.com", /^\/[^/]+\/?$/)
            ) {
                return sendError(res, 400, "Invalid GitHub profile URL");
            }

            employee.githubUrl = githubUrl.trim();
        }

        if (linkedinUrl !== undefined) {
            if (
                typeof linkedinUrl !== "string" ||
                !validateProfileUrl(linkedinUrl.trim(), "linkedin.com", /^\/in\/[^/]+\/?$/)
            ) {
                return sendError(res, 400, "Invalid LinkedIn profile URL");
            }

            employee.linkedinUrl = linkedinUrl.trim();
        }

        await employee.save();

        return res.status(200).json({
            success: true,
            message: "Employee profile updated successfully",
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
                role: employee.role,
                isProfileComplete: employee.isProfileComplete,
                department: employee.department,
                designation: employee.designation,
                joiningDate: employee.joiningDate
            }
        });

    } catch (error) {
        console.error("Update Employee Profile Error:", error.message);
        return sendError(res, 500, "Failed to update employee profile");
    }
};

// =====================================
// 12. Upload Employee Profile Image
// =====================================

const uploadEmployeeProfileImage = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        if (!req.employee?.employeeMongoId) {
            return sendError(res, 401, "Employee authentication required");
        }

        if (!req.file) {
            return sendError(res, 400, "Please select a profile image");
        }

        const { Employee } = getModels(req);

        const employee = await Employee.findOne({
            _id: req.employee.employeeMongoId,
            tenantId: req.tenantId,
            status: "active"
        });

        if (!employee) {
            return sendError(res, 404, "Employee account not found");
        }

        const imagePath = `/uploads/profile-images/${req.file.filename}`;

        employee.profileImage = imagePath;
        await employee.save();

        return res.status(200).json({
            success: true,
            message: "Profile image uploaded successfully",
            profileImage: employee.profileImage
        });

    } catch (error) {
        console.error("Profile Image Upload Error:", error.message);
        return sendError(res, 500, "Failed to upload profile image");
    }
};

// =====================================
// 13. Admin - Get All Company Employees
// =====================================

const getAllCompanyEmployees = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const { Employee } = getModels(req);
        const { search, role, status } = req.query || {};

        const filter = {
            tenantId: req.tenantId
        };

        // Supports default and custom tenant roles
        if (role && typeof role === "string" && role.trim()) {
            filter.role = role.trim();
        }

        if (status && ["active", "inactive", "pending"].includes(status)) {
            filter.status = status;
        }

        if (search && typeof search === "string") {
            const searchValue = search.trim();

            if (searchValue) {
                const safeSearch = escapeRegex(searchValue);

                filter.$or = [
                    { employeeId: { $regex: safeSearch, $options: "i" } },
                    { fullName: { $regex: safeSearch, $options: "i" } },
                    { email: { $regex: safeSearch, $options: "i" } }
                ];
            }
        }

        const isViewer =
    req.employeeRecord?.role?.toLowerCase() === "viewer";

const employeeFields = isViewer
    ? "employeeId fullName email role department designation joiningDate status"
    : "employeeId fullName username email phoneNumber dateOfBirth gender address githubUrl linkedinUrl profileImage role status isProfileComplete department designation joiningDate createdAt updatedAt";

const employees = await Employee.find(filter)
    .select(employeeFields)
            .sort({ createdAt: -1 })
            .lean();

        const totalEmployees = await Employee.countDocuments({
            tenantId: req.tenantId
        });

        const activeEmployees = await Employee.countDocuments({
            tenantId: req.tenantId,
            status: "active"
        });

        const inactiveEmployees = await Employee.countDocuments({
            tenantId: req.tenantId,
            status: "inactive"
        });

        const pendingEmployees = await Employee.countDocuments({
            tenantId: req.tenantId,
            status: "pending"
        });

        return res.status(200).json({
            success: true,
            message: "Company employees fetched successfully",
            totalEmployees,
            activeEmployees,
            inactiveEmployees,
            pendingEmployees,
            filteredEmployees: employees.length,
            employees
        });

    } catch (error) {
        console.error("Get All Company Employees Error:", error.message);
        return sendError(res, 500, "Failed to fetch company employees");
    }
};

// =====================================
// 14. Admin - Get Single Employee Details
// =====================================

const getCompanyEmployeeDetails = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        if (!isValidObjectId(req.params.id)) {
            return sendError(res, 400, "Invalid employee ID");
        }

        const { Employee } = getModels(req);

        const employee = await Employee.findOne({
            _id: req.params.id,
            tenantId: req.tenantId
        })
            .select(
                "employeeId fullName username email phoneNumber dateOfBirth gender address githubUrl linkedinUrl profileImage role status isProfileComplete department designation joiningDate createdAt updatedAt"
            )
            .lean();

        if (!employee) {
            return sendError(res, 404, "Employee not found");
        }

        return res.status(200).json({
            success: true,
            message: "Employee details fetched successfully",
            employee
        });

    } catch (error) {
        console.error("Get Employee Details Error:", error.message);
        return sendError(res, 500, "Failed to fetch employee details");
    }
};
// =====================================
// Viewer - Get Company Employees (Read Only)
// =====================================

const getViewerCompanyEmployees = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        if (req.employeeRecord?.role?.toLowerCase() !== "viewer") {
            return sendError(res, 403, "Viewer access required");
        }

        const { Employee } = getModels(req);

        const { search } = req.query || {};

        const filter = {
            tenantId: req.tenantId
        };

        if (search && typeof search === "string" && search.trim()) {
            const safeSearch = escapeRegex(search.trim());

            filter.$or = [
                { employeeId: { $regex: safeSearch, $options: "i" } },
                { fullName: { $regex: safeSearch, $options: "i" } },
                { email: { $regex: safeSearch, $options: "i" } }
            ];
        }

        const employees = await Employee.find(filter)
            .select(
                "employeeId fullName email role department designation joiningDate status"
            )
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json({
            success: true,
            totalEmployees: employees.length,
            employees
        });

    } catch (error) {
        console.error("Viewer Employee List Error:", error.message);
        return sendError(res, 500, "Failed to fetch employees");
    }
};


// =====================================
// Viewer - Get Single Employee Details
// =====================================

const getViewerEmployeeDetails = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        if (req.employeeRecord?.role?.toLowerCase() !== "viewer") {
            return sendError(res, 403, "Viewer access required");
        }

        if (!isValidObjectId(req.params.id)) {
            return sendError(res, 400, "Invalid employee ID");
        }

        const { Employee } = getModels(req);

        const employee = await Employee.findOne({
            _id: req.params.id,
            tenantId: req.tenantId
        })
            .select(
                "employeeId fullName email role department designation joiningDate status"
            )
            .lean();

        if (!employee) {
            return sendError(res, 404, "Employee not found");
        }

        return res.status(200).json({
            success: true,
            employee
        });

    } catch (error) {
        console.error("Viewer Employee Details Error:", error.message);
        return sendError(res, 500, "Failed to fetch employee details");
    }
};
// =====================================
// 15. Admin - Add Employee
// =====================================

const adminCreateEmployee = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        const { Employee, EmployeeCounter, Role } = getModels(req);

        const {
            fullName,
            email,
            password,
            role,
            department,
            designation,
            joiningDate,
            phoneNumber
        } = req.body || {};

        if (!fullName || !email || !password) {
            return sendError(res, 400, "Full name, email and password are required");
        }

        if (
            typeof fullName !== "string" ||
            typeof email !== "string" ||
            typeof password !== "string"
        ) {
            return sendError(res, 400, "Invalid input values");
        }

        const normalizedFullName = fullName.trim();
        const normalizedEmail = normalizeEmail(email);

        if (!normalizedFullName) {
            return sendError(res, 400, "Full name cannot be empty");
        }

        if (!isValidEmail(normalizedEmail)) {
            return sendError(res, 400, "Invalid email address");
        }

        if (password.length < 8) {
            return sendError(res, 400, "Password must be at least 8 characters");
        }

        const normalizedRole =
            typeof role === "string" && role.trim()
                ? role.trim()
                : "Worker";

        const selectedRole = await Role.findOne({
            tenantId: req.tenantId,
            roleName: normalizedRole
        });

        if (!selectedRole) {
            return sendError(
                res,
                400,
                "Selected role does not exist in this company"
            );
        }

        if (selectedRole.roleName === "Admin") {
            return sendError(
                res,
                400,
                "Admin role cannot be assigned to an employee"
            );
        }

        const existingEmployee = await Employee.findOne({
            tenantId: req.tenantId,
            email: normalizedEmail
        });

        if (existingEmployee) {
            return sendError(res, 409, "Email already exists in this company");
        }

        let normalizedJoiningDate = null;

        if (joiningDate) {
            if (
                typeof joiningDate !== "string" ||
                !/^\d{4}-\d{2}-\d{2}$/.test(joiningDate)
            ) {
                return sendError(res, 400, "Joining date must be in YYYY-MM-DD format");
            }

            normalizedJoiningDate = new Date(`${joiningDate}T00:00:00.000Z`);

            if (
                Number.isNaN(normalizedJoiningDate.getTime()) ||
                normalizedJoiningDate.toISOString().slice(0, 10) !== joiningDate
            ) {
                return sendError(res, 400, "Invalid joining date");
            }
        }

        if (phoneNumber !== undefined && typeof phoneNumber !== "string") {
            return sendError(res, 400, "Invalid phone number");
        }

        if (department !== undefined && typeof department !== "string") {
            return sendError(res, 400, "Invalid department");
        }

        if (designation !== undefined && typeof designation !== "string") {
            return sendError(res, 400, "Invalid designation");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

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

        const employee = await Employee.create({
            fullName: normalizedFullName,
            username: normalizedEmail,
            email: normalizedEmail,
            password: hashedPassword,
            employeeId,
            tenantId: req.tenantId,
            role: selectedRole.roleName,
            status: "active",
            phoneNumber: phoneNumber ? phoneNumber.trim() : "",
            department: department ? department.trim() : "",
            designation: designation ? designation.trim() : "",
            joiningDate: normalizedJoiningDate,
            isProfileComplete: false
        });

        return res.status(201).json({
            success: true,
            message: "Employee created successfully",
            employee: {
                _id: employee._id,
                employeeId: employee.employeeId,
                fullName: employee.fullName,
                email: employee.email,
                role: employee.role,
                status: employee.status,
                department: employee.department,
                designation: employee.designation,
                joiningDate: employee.joiningDate,
                phoneNumber: employee.phoneNumber
            }
        });

    } catch (error) {
        console.error("Admin Create Employee Error:", error.message);

        if (error.code === 11000) {
            return sendError(res, 409, "Employee email or ID already exists");
        }

        return sendError(res, 500, "Failed to create employee");
    }
};

// =====================================
// 16. Admin - Update Employee Details
// =====================================

const updateCompanyEmployee = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        if (!isValidObjectId(req.params.id)) {
            return sendError(res, 400, "Invalid employee ID");
        }

        const { Employee, Role } = getModels(req);

        const employee = await Employee.findOne({
            _id: req.params.id,
            tenantId: req.tenantId
        });

        if (!employee) {
            return sendError(res, 404, "Employee not found");
        }

        const {
            fullName,
            role,
            department,
            designation,
            joiningDate,
            phoneNumber
        } = req.body || {};

        if (fullName !== undefined) {
            if (typeof fullName !== "string" || !fullName.trim()) {
                return sendError(res, 400, "Invalid full name");
            }

            employee.fullName = fullName.trim();
        }

        // Validate and assign tenant role
        if (role !== undefined) {
            if (typeof role !== "string" || !role.trim()) {
                return sendError(res, 400, "Invalid role");
            }

            const selectedRole = await Role.findOne({
                tenantId: req.tenantId,
                roleName: role.trim()
            });

            if (!selectedRole) {
                return sendError(
                    res,
                    400,
                    "Selected role does not exist in this company"
                );
            }

            if (selectedRole.roleName === "Admin") {
                return sendError(
                    res,
                    400,
                    "Admin role cannot be assigned to an employee"
                );
            }

            employee.role = selectedRole.roleName;
        }

        if (department !== undefined) {
            if (typeof department !== "string") {
                return sendError(res, 400, "Invalid department");
            }

            employee.department = department.trim();
        }

        if (designation !== undefined) {
            if (typeof designation !== "string") {
                return sendError(res, 400, "Invalid designation");
            }

            employee.designation = designation.trim();
        }

        if (phoneNumber !== undefined) {
            if (
                typeof phoneNumber !== "string" ||
                (phoneNumber.trim() && !/^[0-9+\-\s()]{7,20}$/.test(phoneNumber.trim()))
            ) {
                return sendError(res, 400, "Invalid phone number");
            }

            employee.phoneNumber = phoneNumber.trim();
        }

        if (joiningDate !== undefined) {
            if (joiningDate === "") {
                employee.joiningDate = null;
            } else {
                if (
                    typeof joiningDate !== "string" ||
                    !/^\d{4}-\d{2}-\d{2}$/.test(joiningDate)
                ) {
                    return sendError(res, 400, "Invalid joining date");
                }

                const date = new Date(`${joiningDate}T00:00:00.000Z`);

                if (
                    Number.isNaN(date.getTime()) ||
                    date.toISOString().slice(0, 10) !== joiningDate
                ) {
                    return sendError(res, 400, "Invalid joining date");
                }

                employee.joiningDate = date;
            }
        }

        await employee.save();

        return res.status(200).json({
            success: true,
            message: "Employee details updated successfully",
            employee: {
                _id: employee._id,
                employeeId: employee.employeeId,
                fullName: employee.fullName,
                email: employee.email,
                role: employee.role,
                status: employee.status,
                department: employee.department,
                designation: employee.designation,
                joiningDate: employee.joiningDate,
                phoneNumber: employee.phoneNumber
            }
        });

    } catch (error) {
        console.error("Update Company Employee Error:", error.message);
        return sendError(res, 500, "Failed to update employee details");
    }
};

// =====================================
// 17. Admin - Update Employee Status
// =====================================

const updateCompanyEmployeeStatus = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        if (!isValidObjectId(req.params.id)) {
            return sendError(res, 400, "Invalid employee ID");
        }

        const { Employee } = getModels(req);
        const { status } = req.body || {};

        if (!["active", "inactive"].includes(status)) {
            return sendError(res, 400, "Status must be active or inactive");
        }

        const employee = await Employee.findOne({
            _id: req.params.id,
            tenantId: req.tenantId
        });

        if (!employee) {
            return sendError(res, 404, "Employee not found");
        }

        if (employee.status === "pending" && status === "active") {
            return sendError(
                res,
                400,
                "Pending employee must complete OTP verification before activation"
            );
        }

        employee.status = status;
        await employee.save();

        return res.status(200).json({
            success: true,
            message: `Employee ${status} successfully`,
            employee: {
                employeeId: employee.employeeId,
                fullName: employee.fullName,
                email: employee.email,
                role: employee.role,
                status: employee.status,
                department: employee.department,
                designation: employee.designation,
                joiningDate: employee.joiningDate
            }
        });

    } catch (error) {
        console.error("Update Employee Status Error:", error.message);
        return sendError(res, 500, "Failed to update employee status");
    }
};

// =====================================
// 18. Get Employee Notification Preferences
// =====================================

const getNotificationPreferences = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        if (!req.employee?.employeeMongoId) {
            return sendError(res, 401, "Employee authentication required");
        }

        const { Employee } = getModels(req);

        const employee = await Employee.findOne({
            _id: req.employee.employeeMongoId,
            tenantId: req.tenantId,
            status: "active"
        }).select("notificationPreferences");

        if (!employee) {
            return sendError(res, 404, "Employee account not found");
        }

        const preferences = {
            taskUpdates: true,
            leaveUpdates: true,
            announcements: true,
            emailNotifications: false,
            ...(employee.notificationPreferences?.toObject?.() ||
                employee.notificationPreferences ||
                {})
        };

        return res.status(200).json({
            success: true,
            message: "Notification preferences fetched successfully",
            preferences
        });

    } catch (error) {
        console.error("Get Notification Preferences Error:", error.message);
        return sendError(res, 500, "Failed to fetch notification preferences");
    }
};

// =====================================
// 19. Update Employee Notification Preferences
// =====================================

const updateNotificationPreferences = async (req, res) => {
    try {
        if (!hasTenant(req)) {
            return sendError(res, 400, "Invalid company");
        }

        if (!req.employee?.employeeMongoId) {
            return sendError(res, 401, "Employee authentication required");
        }

        const { Employee } = getModels(req);

        const employee = await Employee.findOne({
            _id: req.employee.employeeMongoId,
            tenantId: req.tenantId,
            status: "active"
        });

        if (!employee) {
            return sendError(res, 404, "Employee account not found");
        }

        const allowedKeys = [
            "taskUpdates",
            "leaveUpdates",
            "announcements",
            "emailNotifications"
        ];

        const updates = req.body?.preferences;

        if (
            !updates ||
            typeof updates !== "object" ||
            Array.isArray(updates)
        ) {
            return sendError(res, 400, "Invalid notification preferences");
        }

        const updateKeys = Object.keys(updates);

        if (
            updateKeys.length === 0 ||
            updateKeys.some(key => !allowedKeys.includes(key))
        ) {
            return sendError(res, 400, "Invalid preference fields");
        }

        for (const key of updateKeys) {
            if (typeof updates[key] !== "boolean") {
                return sendError(res, 400, `${key} must be true or false`);
            }
        }

        const currentPreferences = {
            taskUpdates: true,
            leaveUpdates: true,
            announcements: true,
            emailNotifications: false,
            ...(employee.notificationPreferences?.toObject?.() ||
                employee.notificationPreferences ||
                {})
        };

        employee.notificationPreferences = {
            ...currentPreferences,
            ...updates
        };

        await employee.save();

        return res.status(200).json({
            success: true,
            message: "Notification preferences updated successfully",
            preferences: employee.notificationPreferences
        });

    } catch (error) {
        console.error("Update Notification Preferences Error:", error.message);
        return sendError(res, 500, "Failed to update notification preferences");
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
    getEmployeeProfile,
    updateEmployeeProfile,
    uploadEmployeeProfileImage,
    forgotPassword,
    verifyForgotPasswordOTP,
    resetPassword,
    getEmployeeTasks,
    getAllCompanyEmployees,
    getCompanyEmployeeDetails,
    adminCreateEmployee,
    updateCompanyEmployee,
    updateCompanyEmployeeStatus,
    getNotificationPreferences,
    updateNotificationPreferences,
    getViewerCompanyEmployees,
getViewerEmployeeDetails,
};
