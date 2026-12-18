
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import { ArrowLeft, BedDouble, Users, Hotel } from 'lucide-react';


function RoomDetails() {
    const { roomId } = useParams();

    const [room, setRoom] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchRoom = async () => {
            try {
                const response = await api.get(`/rooms/${roomId}`);
                setRoom(response.data.data);
            } catch (error) {
                setError(
                    error.response?.data?.message || 'Failed to load room details'
                );
            } finally {
                setLoading(false);
            }
        };

        fetchRoom();
    }, [roomId]);

    if (loading) {
        return <p>Loading room details...</p>;
    }

    if (error || !room) {
        return (
            <div>
                <p className="customer-error">{error || 'Room not found'}</p>
                <Link to="/customer/rooms">Back to Rooms</Link>
            </div>
        );
    }

    return (
        <div className="room-details-page">
            <Link to="/customer/rooms" className="back-to-rooms">
                <ArrowLeft size={18} />
                Back to Rooms
            </Link>

            <div className="room-details-card">
                <div className="room-details-image">
                    <BedDouble size={80} />
                </div>

                <div className="room-details-content">
                    <span className={`room-status ${room.status}`}>
                        {room.status}
                    </span>

                    <h1>Room {room.room_number}</h1>
                    <h2>{room.type_name}</h2>

                    <p>{room.description}</p>

                    <div className="room-details-info">
                        <div>
                            <Users size={20} />
                            <span>Capacity: {room.capacity} guests</span>
                        </div>

                        <div>
                            <Hotel size={20} />
                            <span>Room Number: {room.room_number}</span>
                        </div>
                    </div>

                    <div className="room-details-price">
                        <strong>
                            ฿{Number(room.price_per_night).toLocaleString()}
                        </strong>
                        <span> / night</span>
                    </div>
                        {room.status === 'available' ? (
                            <Link
                                to={`/customer/rooms/${room.room_id}/book`}
                                className="customer-primary-button"
                            >
                                Book This Room
                            </Link>
                        ) : (
                            <p>This room is currently under maintenance.</p>
                        )}
                </div>
            </div>
        </div>
    );
}

export default RoomDetails;
