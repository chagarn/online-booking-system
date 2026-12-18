
import { useEffect, useState } from 'react';
import { RefreshCw, Search, Users as UsersIcon } from 'lucide-react';
import api from '../services/api';

function Users() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [search, setSearch] = useState('');

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/admin/users');
            setUsers(response.data.users || []);
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to load users.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleRoleChange = async (userId, newRole) => {
        try {
            setError('');
            setMessage('');

            await api.patch(`/admin/users/${userId}/role`, {
                role: newRole
            });

            setMessage('User role updated successfully.');
            await fetchUsers();
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to update user role.'
            );
        }
    };

    const filteredUsers = users.filter((user) => {
        const keyword = search.toLowerCase();

        return (
            user.full_name.toLowerCase().includes(keyword) ||
            user.email.toLowerCase().includes(keyword) ||
            user.role.toLowerCase().includes(keyword)
        );
    });

    return (
        <div className="users-page">
            <div className="page-header">
                <div>
                    <h1>User Management</h1>
                    <p>Manage users and their access roles.</p>
                </div>

                <button
                    className="refresh-button"
                    onClick={fetchUsers}
                    disabled={loading}
                >
                    <RefreshCw size={16} />
                    Refresh
                </button>
            </div>

            {message && (
                <p className="users-success-message">{message}</p>
            )}

            {error && (
                <p className="users-error-message">{error}</p>
            )}

            <div className="users-summary">
                <div className="users-summary-card">
                    <UsersIcon size={24} />
                    <div>
                        <p>Total Users</p>
                        <h2>{users.length}</h2>
                    </div>
                </div>

                <div className="users-summary-card">
                    <div>
                        <p>Administrators</p>
                        <h2>
                            {users.filter((user) => user.role === 'admin').length}
                        </h2>
                    </div>
                </div>

                <div className="users-summary-card">
                    <div>
                        <p>Customers</p>
                        <h2>
                            {users.filter((user) => user.role === 'customer').length}
                        </h2>
                    </div>
                </div>
            </div>

            <div className="users-section">
                <div className="users-section-header">
                    <h2>All Users</h2>

                    <div className="users-search">
                        <Search size={17} />
                        <input
                            type="text"
                            placeholder="Search name, email or role..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                </div>

                {loading ? (
                    <p className="table-message">Loading users...</p>
                ) : filteredUsers.length === 0 ? (
                    <p className="table-message">No users found.</p>
                ) : (
                    <div className="table-container">
                        <table className="users-table">
                            <thead>
                                <tr>
                                    <th>User</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Created At</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map((user) => (
                                    <tr key={user.user_id}>
                                        <td>
                                            <strong>{user.full_name}</strong>
                                        </td>

                                        <td>{user.email}</td>

                                        <td>
                                            <select
                                                className={`user-role-select ${user.role}`}
                                                value={user.role}
                                                onChange={(e) =>
                                                    handleRoleChange(
                                                        user.user_id,
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                <option value="admin">Admin</option>
                                                <option value="customer">Customer</option>
                                            </select>
                                        </td>

                                        <td>
                                            {new Date(user.created_at).toLocaleDateString(
                                                'en-GB',
                                                {
                                                    day: '2-digit',
                                                    month: 'short',
                                                    year: 'numeric'
                                                }
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

export default Users;
