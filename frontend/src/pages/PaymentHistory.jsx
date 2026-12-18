
import { useEffect, useState } from 'react';
import api from '../services/api';

function PaymentHistory() {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchPayments();
    }, []);

    const fetchPayments = async () => {
        try {
            setLoading(true);

            const response = await api.get('/payments/my');

            setPayments(response.data.payments || []);
        } catch (error) {
            setError(
                error.response?.data?.message ||
                'Unable to load payment history'
            );
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="payment-history-page">
                Loading payment history...
            </div>
        );
    }

    return (
        <div className="payment-history-page">
            <h1>Payment History</h1>
            <p>View your previous payment transactions.</p>

            {error && (
                <p className="booking-error">{error}</p>
            )}

            {!error && payments.length === 0 && (
                <div className="payment-history-empty">
                    <h3>No payment history</h3>
                    <p>You have not made any payments yet.</p>
                </div>
            )}

            <div className="payment-history-list">
                {payments.map((payment) => (
                    <div
                        className="payment-history-card"
                        key={payment.payment_id}
                    >
                        <div className="payment-history-header">
                            <h3>Payment #{payment.payment_id}</h3>

                            <span className={`payment-status ${payment.payment_status}`}>
                                {payment.payment_status}
                            </span>
                        </div>

                        <p>
                            <strong>Booking Code:</strong>{' '}
                            {payment.booking_code}
                        </p>

                        <p>
                            <strong>Amount:</strong>{' '}
                            ฿{Number(payment.amount).toLocaleString()}
                        </p>

                        <p>
                            <strong>Payment Method:</strong>{' '}
                            {payment.payment_method}
                        </p>

                        <p>
                            <strong>Paid At:</strong>{' '}
                            {payment.paid_at
                                ? new Date(payment.paid_at).toLocaleString()
                                : '-'}
                        </p>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default PaymentHistory;
