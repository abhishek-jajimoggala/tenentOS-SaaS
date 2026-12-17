const jwt = require("jsonwebtoken");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const Invitation = require("../models/invitationModel");
const OTP = require("../models/otpModel");
const Employee = require("../models/employeeModel");
const EmployeeCounter = require("../models/employeeCounterModel");


// =====================================
// 1. Employee Registration
// =====================================

const registerEmployee = async (req, res) => {
    try {
        const {
            token,
            fullName,
            username,
            password,
            confirmPassword
        } = req.body;

        // Check required fields
        if (!token || !fullName || !username || !password || !confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            });
        }

        // Check password match
        if (password !== confirmPassword) {
            return res.status(400).json({
                success: false,
                message: "Passwords do not match"
            });
        }

        // Check password length
        if (password.length < 8) {
            return res.status(400).json({
                success: false,
                message: "Password must be at least 8 characters"
            });
        }

        // Hash invitation token
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find invitation
        const invitation = await Invitation.findOne({
            tokenHash,
            status: "pending"
        });

        if (!invitation) {
            return res.status(404).json({
                success: false,
                message: "Invalid or expired invitation"
            });
        }

        // Check invitation expiry
        if (invitation.expiresAt < new Date()) {
            return res.status(400).json({
                success: false,
                message: "Invitation has expired"
            });
        }

        // Normalize username
        const normalizedUsername = username.trim().toLowerCase();

        // Check username within the same tenant
        const existingEmployee = await Employee.findOne({
            tenantId: invitation.tenantId,
            username: normalizedUsername
        });

        if (existingEmployee) {
            return res.status(409).json({
                success: false,
                message: "Username already exists in this company"
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create pending employee
        const employee = new Employee({
            fullName: fullName.trim(),
            username: normalizedUsername,
            email: invitation.email,
            password: hashedPassword,
            tenantId: invitation.tenantId,
            role: invitation.role,
            status: "pending"
        });

        await employee.save();

        return res.status(201).json({
            success: true,
            message: "Registration successful. Generate OTP to activate your account",
            employee: {
                fullName: employee.fullName,
                username: employee.username,
                email: employee.email,
                tenantId: employee.tenantId,
                status: employee.status
            }
        });

    } catch (error) {
        console.error("Employee Registration Error:", error.message);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Username already exists"
            });
        }

        return res.status(500).json({
            success: false,
            message: "Employee registration failed"
        });
    }
};


// =====================================
// 2. Generate Employee OTP
// =====================================

const generateOTP = async (req, res) => {
    try {
        const { token } = req.body;

        // Check invitation token
        if (!token) {
            return res.status(400).json({
                success: false,
                message: "Invitation token is required"
            });
        }

        // Hash invitation token
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find invitation
        const invitation = await Invitation.findOne({
            tokenHash,
            status: "pending"
        });

        if (!invitation) {
            return res.status(404).json({
                success: false,
                message: "Invalid or expired invitation"
            });
        }

        // Check invitation expiry
        if (invitation.expiresAt < new Date()) {
            return res.status(400).json({
                success: false,
                message: "Invitation has expired"
            });
        }

        // Find pending employee
        const employee = await Employee.findOne({
            email: invitation.email,
            tenantId: invitation.tenantId,
            status: "pending"
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee registration not found"
            });
        }

        // Generate six-digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        // Hash OTP
        const otpHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        // OTP expires in 5 minutes
        const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

        // Remove previous pending OTP records
        await OTP.deleteMany({
            employeeId: employee._id,
            tenantId: invitation.tenantId,
            verified: false,
            verificationStatus: "pending"
        });

        // Create new OTP record
        const newOTP = new OTP({
            email: invitation.email,
            tenantId: invitation.tenantId,
            employeeId: employee._id,
            invitationTokenHash: tokenHash,
            otpHash,
            expiresAt,
            verificationStatus: "pending"
        });

        await newOTP.save();

        // Development testing only
        if (process.env.NODE_ENV !== "production") {
            console.log("Employee OTP:", otp);
        }

        return res.status(200).json({
            success: true,
            message: "OTP generated successfully. Check your registered email"
        });

    } catch (error) {
        console.error("Generate OTP Error:", error.message);

        return res.status(500).json({
            success: false,
            message: "Failed to generate OTP"
        });
    }
};


// =====================================
// 3. Verify Employee OTP
// =====================================

const verifyOTP = async (req, res) => {
    try {
        const { token, otp } = req.body;

        // Check required fields
        if (!token || !otp) {
            return res.status(400).json({
                success: false,
                message: "Invitation token and OTP are required"
            });
        }

        // Validate OTP format
        if (!/^\d{6}$/.test(otp)) {
            return res.status(400).json({
                success: false,
                message: "OTP must be a 6-digit number"
            });
        }

        // Hash invitation token
        const tokenHash = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        // Find invitation
        const invitation = await Invitation.findOne({
            tokenHash,
            status: "pending"
        });

        if (!invitation) {
            return res.status(404).json({
                success: false,
                message: "Invalid or expired invitation"
            });
        }

        // Check invitation expiry
        if (invitation.expiresAt < new Date()) {
            return res.status(400).json({
                success: false,
                message: "Invitation has expired"
            });
        }

        // Find latest pending OTP
        const otpRecord = await OTP.findOne({
            email: invitation.email,
            tenantId: invitation.tenantId,
            invitationTokenHash: tokenHash,
            verified: false,
            verificationStatus: "pending"
        })
        .sort({ createdAt: -1 })
        .select("+otpHash");

        // Check OTP record
        if (!otpRecord) {
            return res.status(404).json({
                success: false,
                message: "OTP not found. Generate a new OTP"
            });
        }

        // Check OTP expiry
        if (otpRecord.expiresAt < new Date()) {
            return res.status(400).json({
                success: false,
                message: "OTP has expired. Generate a new OTP"
            });
        }

        // Check maximum attempts
        if (otpRecord.attempts >= 5) {
            await OTP.deleteOne({ _id: otpRecord._id });

            return res.status(429).json({
                success: false,
                message: "Maximum OTP attempts reached. Generate a new OTP"
            });
        }

        // Hash entered OTP
        const enteredOTPHash = crypto
            .createHash("sha256")
            .update(otp)
            .digest("hex");

        // Compare OTP hashes
        if (enteredOTPHash !== otpRecord.otpHash) {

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
                {
                    new: true
                }
            );

            if (!updatedOTP) {
                return res.status(409).json({
                    success: false,
                    message: "OTP is already being processed. Try again"
                });
            }

            if (updatedOTP.attempts >= 5) {
                await OTP.deleteOne({ _id: updatedOTP._id });

                return res.status(429).json({
                    success: false,
                    message: "Maximum OTP attempts reached. Generate a new OTP"
                });
            }

            return res.status(400).json({
                success: false,
                message: "Invalid OTP"
            });
        }

        // Find pending employee
        const employee = await Employee.findOne({
            _id: otpRecord.employeeId,
            email: invitation.email,
            tenantId: invitation.tenantId,
            status: "pending"
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Pending employee registration not found"
            });
        }

        // Atomically claim OTP for verification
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
            {
                new: true
            }
        );

        if (!claimedOTP) {
            return res.status(409).json({
                success: false,
                message: "OTP is already being processed or is no longer valid"
            });
        }

        // Generate tenant-wise Employee ID
        const counter = await EmployeeCounter.findOneAndUpdate(
            { _id: invitation.tenantId },
            { $inc: { seq: 1 } },
            {
                new: true,
                upsert: true,
                setDefaultsOnInsert: true
            }
        );

        const employeeId = `EMP-${String(counter.seq).padStart(4, "0")}`;

        // Activate employee
        employee.employeeId = employeeId;
        employee.status = "active";
        await employee.save();

        // Mark invitation as accepted
        const acceptedInvitation = await Invitation.findOneAndUpdate(
            {
                _id: invitation._id,
                status: "pending"
            },
            {
                $set: { status: "accepted" }
            },
            {
                new: true
            }
        );

        if (!acceptedInvitation) {
            throw new Error("Invitation could not be accepted");
        }

        // Mark OTP as verified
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

        return res.status(500).json({
            success: false,
            message: "OTP verification failed"
        });
    }
};

// =====================================
// 4. Employee Login
// =====================================

const employeeLogin = async (req, res) => {
    try {
        const { employeeId, username, password } = req.body;

        // Check required fields
        if (!employeeId || !username || !password) {
            return res.status(400).json({
                success: false,
                message: "Employee ID, username and password are required"
            });
        }

        // Normalize username
        const normalizedUsername = username.trim().toLowerCase();

        // Find active employee in current tenant
        const employee = await Employee.findOne({
            employeeId: employeeId.trim().toUpperCase(),
            username: normalizedUsername,
            tenantId: req.tenantId,
            status: "active"
        }).select("+password");

        if (!employee) {
            return res.status(401).json({
                success: false,
                message: "Invalid login credentials or inactive account"
            });
        }

        // Compare password
        const isPasswordMatch = await bcrypt.compare(
            password,
            employee.password
        );

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid login credentials"
            });
        }

        // Check JWT secret
        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET is not configured");
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                employeeMongoId: employee._id,
                employeeId: employee.employeeId,
                tenantId: employee.tenantId,
                role: employee.role,
                userType: "employee"
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "1d"
            }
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

        return res.status(500).json({
            success: false,
            message: "Employee login failed"
        });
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

        // Check all mandatory fields
        if (
            !phoneNumber ||
            !dateOfBirth ||
            !gender ||
            !address ||
            !githubUrl ||
            !linkedinUrl
        ) {
            return res.status(400).json({
                success: false,
                message: "All six profile fields are required"
            });
        }

        // Check field types
        const fields = [
            phoneNumber,
            dateOfBirth,
            gender,
            address,
            githubUrl,
            linkedinUrl
        ];

        if (fields.some(field => typeof field !== "string")) {
            return res.status(400).json({
                success: false,
                message: "Invalid profile field values"
            });
        }

        // Normalize values
        const normalizedPhone = phoneNumber.trim();
        const normalizedGender = gender.trim();
        const normalizedAddress = address.trim();
        const normalizedGithub = githubUrl.trim();
        const normalizedLinkedin = linkedinUrl.trim();

        // Validate phone number
        if (!/^[0-9+\-\s()]{7,20}$/.test(normalizedPhone)) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid phone number"
            });
        }

        // Validate gender
        if (!["Male", "Female", "Other"].includes(normalizedGender)) {
            return res.status(400).json({
                success: false,
                message: "Invalid gender selection"
            });
        }

        // Validate date of birth (YYYY-MM-DD)
        if (!/^\d{4}-\d{2}-\d{2}$/.test(dateOfBirth)) {
            return res.status(400).json({
                success: false,
                message: "Date of birth must be in YYYY-MM-DD format"
            });
        }

        const dob = new Date(`${dateOfBirth}T00:00:00.000Z`);

        if (
            Number.isNaN(dob.getTime()) ||
            dob.toISOString().slice(0, 10) !== dateOfBirth ||
            dob >= new Date(new Date().toISOString().slice(0, 10))
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid past date of birth"
            });
        }

        // Validate GitHub URL
        let github;
        try {
            github = new URL(normalizedGithub);
        } catch {
            return res.status(400).json({
                success: false,
                message: "Invalid GitHub profile URL"
            });
        }

        if (
            github.protocol !== "https:" ||
            !["github.com", "www.github.com"].includes(github.hostname) ||
            github.pathname === "/" ||
            github.username ||
            github.password
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid GitHub profile URL"
            });
        }

        // Validate LinkedIn URL
        let linkedin;
        try {
            linkedin = new URL(normalizedLinkedin);
        } catch {
            return res.status(400).json({
                success: false,
                message: "Invalid LinkedIn profile URL"
            });
        }

        if (
            linkedin.protocol !== "https:" ||
            !["linkedin.com", "www.linkedin.com"].includes(linkedin.hostname) ||
            !linkedin.pathname.startsWith("/in/") ||
            linkedin.username ||
            linkedin.password
        ) {
            return res.status(400).json({
                success: false,
                message: "Please enter a valid LinkedIn profile URL"
            });
        }

        // Find employee using authenticated JWT identity
        const employee = await Employee.findOne({
            _id: req.employee.employeeMongoId,
            tenantId: req.tenantId,
            status: "active"
        });

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: "Employee account not found"
            });
        }

        // Update only employee-editable profile fields
        employee.phoneNumber = normalizedPhone;
        employee.dateOfBirth = dob;
        employee.gender = normalizedGender;
        employee.address = normalizedAddress;
        employee.githubUrl = normalizedGithub;
        employee.linkedinUrl = normalizedLinkedin;

        // Mark profile complete after successful validation
        employee.isProfileComplete = true;

        await employee.save();

        return res.status(200).json({
            success: true,
            message: "Employee profile completed successfully",
            employee: {
                employeeId: employee.employeeId,
                fullName: employee.fullName,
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

        return res.status(500).json({
            success: false,
            message: "Employee profile completion failed"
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
    employeeLogin,completeEmployeeProfile
};
