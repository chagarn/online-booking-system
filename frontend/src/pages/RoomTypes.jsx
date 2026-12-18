
import { useEffect, useState } from 'react';
import { RefreshCw, Plus, Pencil, Trash2, X } from 'lucide-react';
import api from '../services/api';

function RoomTypes() {
    const [roomTypes, setRoomTypes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const emptyForm = {
        type_name: '',
        description: '',
        price_per_night: '',
        capacity: ''
    };

    const [formData, setFormData] = useState(emptyForm);

    const fetchRoomTypes = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/admin/room-types');
            setRoomTypes(response.data.roomTypes || []);
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to load room types.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRoomTypes();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const openAddForm = () => {
        setEditingId(null);
        setFormData(emptyForm);
        setError('');
        setMessage('');
        setShowForm(true);
    };

    const openEditForm = (roomType) => {
        setEditingId(roomType.type_id);

        setFormData({
            type_name: roomType.type_name,
            description: roomType.description || '',
            price_per_night: roomType.price_per_night,
            capacity: String(roomType.capacity)
        });

        setError('');
        setMessage('');
        setShowForm(true);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSubmitting(true);
            setError('');
            setMessage('');

            const payload = {
                type_name: formData.type_name.trim(),
                description: formData.description.trim(),
                price_per_night: Number(formData.price_per_night),
                capacity: Number(formData.capacity)
            };

            if (editingId) {
                await api.put(`/admin/room-types/${editingId}`, payload);
                setMessage('Room type updated successfully.');
            } else {
                await api.post('/admin/room-types', payload);
                setMessage('Room type created successfully.');
            }

            setShowForm(false);
            setFormData(emptyForm);
            setEditingId(null);

            await fetchRoomTypes();
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to save room type.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    const handleDelete = async (roomType) => {
        const confirmed = window.confirm(
            `Are you sure you want to delete ${roomType.type_name}?`
        );

        if (!confirmed) return;

        try {
            setError('');
            setMessage('');

            await api.delete(`/admin/room-types/${roomType.type_id}`);

            setMessage('Room type deleted successfully.');
            await fetchRoomTypes();
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to delete room type.'
            );
        }
    };

    return (
        <div className="room-types-page">
            <div className="page-header">
                <div>
                    <h1>Room Types Management</h1>
                    <p>Manage room categories, prices and capacity.</p>
                </div>

                <div className="room-actions">
                    <button
                        className="refresh-button"
                        onClick={fetchRoomTypes}
                        disabled={loading}
                    >
                        <RefreshCw size={16} />
                        Refresh
                    </button>

                    <button
                        className="add-room-button"
                        onClick={openAddForm}
                    >
                        <Plus size={17} />
                        Add Room Type
                    </button>
                </div>
            </div>

            {message && (
                <p className="room-success-message">{message}</p>
            )}

            {error && (
                <p className="room-error-message">{error}</p>
            )}

            {showForm && (
                <div className="room-form-card">
                    <div className="room-form-header">
                        <h2>
                            {editingId ? 'Edit Room Type' : 'Add Room Type'}
                        </h2>

                        <button
                            type="button"
                            className="close-form-button"
                            onClick={() => setShowForm(false)}
                        >
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="room-type-form-grid">
                            <div className="room-form-group">
                                <label>Room Type Name</label>
                                <input
                                    type="text"
                                    name="type_name"
                                    placeholder="e.g. Premium"
                                    value={formData.type_name}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="room-form-group">
                                <label>Price Per Night (THB)</label>
                                <input
                                    type="number"
                                    name="price_per_night"
                                    min="0.01"
                                    step="0.01"
                                    value={formData.price_per_night}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="room-form-group">
                                <label>Maximum Capacity</label>
                                <input
                                    type="number"
                                    name="capacity"
                                    min="1"
                                    step="1"
                                    value={formData.capacity}
                                    onChange={handleInputChange}
                                    required
                                />
                            </div>

                            <div className="room-form-group">
                                <label>Description</label>
                                <input
                                    type="text"
                                    name="description"
                                    placeholder="Room description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                />
                            </div>
                        </div>

                        <div className="room-form-actions">
                            <button
                                type="button"
                                className="cancel-room-button"
                                onClick={() => setShowForm(false)}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="add-room-button"
                                disabled={submitting}
                            >
                                {submitting
                                    ? 'Saving...'
                                    : editingId
                                        ? 'Save Changes'
                                        : 'Add Room Type'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className="rooms-section">
                <h2>All Room Types</h2>

                {loading ? (
                    <p className="table-message">Loading room types...</p>
                ) : roomTypes.length === 0 ? (
                    <p className="table-message">No room types found.</p>
                ) : (
                    <div className="table-container">
                        <table className="room-management-table">
                            <thead>
                                <tr>
                                    <th>Type Name</th>
                                    <th>Price / Night</th>
                                    <th>Capacity</th>
                                    <th>Description</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {roomTypes.map((type) => (
                                    <tr key={type.type_id}>
                                        <td>
                                            <strong>{type.type_name}</strong>
                                        </td>

                                        <td>
                                            ฿{Number(
                                                type.price_per_night
                                            ).toLocaleString('en-US')}
                                        </td>

                                        <td>{type.capacity} guests</td>

                                        <td>{type.description}</td>

                                        <td>
                                            <div className="room-type-actions">
                                                <button
                                                    className="edit-type-button"
                                                    onClick={() =>
                                                        openEditForm(type)
                                                    }
                                                    title="Edit"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    className="delete-type-button"
                                                    onClick={() =>
                                                        handleDelete(type)
                                                    }
                                                    title="Delete"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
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

export default RoomTypes;
