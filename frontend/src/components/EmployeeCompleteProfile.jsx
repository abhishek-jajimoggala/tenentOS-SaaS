
import { useLocation, useNavigate } from 'react-router-dom'
import { useState } from 'react'

function EmployeeCompleteProfile() {
    const location = useLocation()
    const navigate = useNavigate()

    const tenant = location.state?.tenant
    const employee = location.state?.employee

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

        setFormData({
            ...formData,
            [name]: value
        })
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
            setError(err.message)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="employee-login-container">
            <div className="employee-login-card">

                <h2>Complete Your Profile</h2>

                <p className="company-info">
                    {tenant?.companyName || 'Employee Profile'}
                </p>

                <p>
                    Employee ID: {employee?.employeeId || 'Not available'}
                </p>

                <form onSubmit={handleSubmit}>

                    <div className="form-group">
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

                    <div className="form-group">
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

                    <div className="form-group">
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

                    <div className="form-group">
                        <label>Address</label>
                        <textarea
                            name="address"
                            value={formData.address}
                            onChange={handleChange}
                            placeholder="Enter your address"
                            required
                        />
                    </div>

                    <div className="form-group">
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

                    <div className="form-group">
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

                    {error && (
                        <p className="error-message">{error}</p>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? 'Saving Profile...' : 'Complete Profile'}
                    </button>

                </form>
            </div>
        </div>
    )
}

export default EmployeeCompleteProfile
