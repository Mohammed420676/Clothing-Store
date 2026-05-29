// client/src/pages/admin/Customers.jsx
import React, { useEffect, useState } from 'react';
import Loader from '../../components/Loader'; // Assuming you have a Loader component
import { auth } from '../../firebase'; // Import Firebase auth client SDK

function Customers() {
    const [customers, setCustomers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchCustomers = async () => {
            try {
                setLoading(true);
                setError(null);

                // Get ID token from Firebase client auth for backend authentication
                const idToken = await auth.currentUser?.getIdToken();

                if (!idToken) {
                    throw new Error("No authentication token found. Please log in as an administrator.");
                }

                const response = await fetch('/api/customers', {
                    headers: {
                        'Authorization': `Bearer ${idToken}` // Send token in Authorization header
                    }
                });

                if (!response.ok) {
                    const errorData = await response.json();
                    throw new Error(errorData.error || 'Failed to fetch customers');
                }
                const data = await response.json();
                setCustomers(data.customers);
            } catch (err) {
                console.error("Error fetching customers:", err);
                setError("Failed to load customer data. " + err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchCustomers();
    }, []);

    if (loading) {
        return <Loader />;
    }

    if (error) {
        return <div className="customers-error">Error: {error}</div>;
    }

    return (
        <div className="customers-management">
            <h2>Customer Management</h2>
            <div className="customers-list">
                {customers.length === 0 ? (
                    <p>No customers found.</p>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Total Orders</th>
                                <th>Total Revenue</th>
                                <th>Registered At</th>
                            </tr>
                        </thead>
                        <tbody>
                            {customers.map(customer => (
                                <tr key={customer.uid}>
                                    <td>{customer.name || 'N/A'}</td>
                                    <td>{customer.email}</td>
                                    <td>{customer.totalOrders || 0}</td>
                                    <td>{customer.totalRevenue?.toFixed(2) || '0.00'} ₽</td>
                                    <td>{customer.createdAt ? new Date(customer.createdAt).toLocaleDateString() : 'N/A'}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

export default Customers;