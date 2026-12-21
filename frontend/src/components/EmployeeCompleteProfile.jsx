
import { useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import '../css/EmployeeCompleteProfile.css'
import '../css/AuthBackground.css'

function EmployeeCompleteProfile() {
    const location = useLocation()
    const navigate = useNavigate()

    const tenant = location.state?.tenant
    const employee = location.state?.employee

    const allowedThemes = [
        'blue', 'red', 'purple', 'green',
        'orange', 'teal', 'dark'
    ]

    const theme = allowedThemes.includes(tenant?.theme)
        ? tenant.theme
        : 'blue'

    const [formData, setFormData] = useState({
        phoneNumber: '',
        dateOfBirth: '',
        gender: '',
        address: '',
        githubUrl: '',
        linkedinUrl: ''
    })

    const [error, setError] = useState('')
    const [loading, setLoading] = useState(false)

    const handleChange = (e) => {
        const { name, value } = e.target

        setFormData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')

        const token = localStorage.getItem('employeeToken')

        if (!tenant?.subdomain || !token) {
            setError('Session expired. Please login again.')
            return
        }

        setLoading(true)

        try {
            const response = await fetch(
                'http://localhost:5000/api/employees/complete-profile',
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`,
                        'x-tenant-subdomain': tenant.subdomain
                    },
                    body: JSON.stringify(formData)
                }
            )

            const data = await response.json()

            if (!response.ok || !data.success) {
                throw new Error(data.message || 'Profile completion failed')
            }

            navigate('/employee-dashboard', {
                state: {
                    tenant,
                    employee: data.employee
                },
                replace: true
            })

        } catch (err) {
            setError(err.message || 'Profile completion failed. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className={`employee-complete-container auth-background theme-${theme}`}>
            <div className="employee-complete-card">

                {/* Brand */}
                <div className="complete-brand">
                    <div className="complete-brand-icon">T</div>
                    <span>TenantOS</span>
                </div>

                {/* Header */}
                <div className="complete-header">
                    <div className="complete-header-icon">
                        <svg
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <circle cx="12" cy="8" r="4" />
                            <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                        </svg>
                    </div>

                    <h1>Complete Your Profile</h1>

                    <p>
                        Add your personal information to finish setting up
                        your employee account.
                    </p>
                </div>

                {/* Company Details */}
                <div className="complete-company-box">
                    <div>
                        <span className="complete-caption">COMPANY</span>
                        <h3>{tenant?.companyName || 'Employee Profile'}</h3>
                    </div>

                    <div className="complete-employee-id">
                        <span>EMPLOYEE ID</span>
                        <strong>{employee?.employeeId || 'Not available'}</strong>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="complete-profile-form">

                    <div className="complete-section-heading">
                        <span className="complete-section-icon">01</span>
                        <div>
                            <h3>Personal Information</h3>
                            <p>Enter your contact and personal details</p>
                        </div>
                    </div>

                    <div className="complete-form-grid">

                        <div className="complete-form-group">
                            <label>Phone Number</label>
                            <input
                                type="tel"
                                name="phoneNumber"
                                value={formData.phoneNumber}
                                onChange={handleChange}
                                placeholder="Enter phone number"
                                required
                            />
                        </div>

                        <div className="complete-form-group">
                            <label>Date of Birth</label>
                            <input
                                type="date"
                                name="dateOfBirth"
                                value={formData.dateOfBirth}
                                max={new Date().toISOString().split('T')[0]}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="complete-form-group complete-full-width">
                            <label>Gender</label>
                            <select
                                name="gender"
                                value={formData.gender}
                                onChange={handleChange}
                                required
                            >
                                <option value="">Select Gender</option>
                                <option value="Male">Male</option>
                                <option value="Female">Female</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div className="complete-form-group complete-full-width">
                            <label>Address</label>
                            <textarea
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                placeholder="Enter your full address"
                                rows={3}
                                required
                            />
                        </div>

                    </div>

                    <div className="complete-section-heading complete-social-heading">
                        <span className="complete-section-icon">02</span>
                        <div>
                            <h3>Professional Profiles</h3>
                            <p>Add your GitHub and LinkedIn profile links</p>
                        </div>
                    </div>

                    <div className="complete-form-grid">

                        <div className="complete-form-group complete-full-width">
                            <label>GitHub Profile URL</label>
                            <input
                                type="url"
                                name="githubUrl"
                                value={formData.githubUrl}
                                onChange={handleChange}
                                placeholder="https://github.com/username"
                                required
                            />
                        </div>

                        <div className="complete-form-group complete-full-width">
                            <label>LinkedIn Profile URL</label>
                            <input
                                type="url"
                                name="linkedinUrl"
                                value={formData.linkedinUrl}
                                onChange={handleChange}
                                placeholder="https://www.linkedin.com/in/username"
                                required
                            />
                        </div>

                    </div>

                    {error && (
                        <p className="complete-profile-error">
                            {error}
                        </p>
                    )}

                    <button
                        type="submit"
                        className="complete-profile-submit"
                        disabled={loading}
                    >
                        {loading ? 'Saving Your Profile...' : 'Save & Continue to Dashboard'}
                        {!loading && <span>→</span>}
                    </button>

                    <p className="complete-profile-footer">
                        Your information will be securely saved to your company account.
                    </p>

                </form>
            </div>
        </div>
    )
}

export default EmployeeCompleteProfile
