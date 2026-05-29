// client/src/pages/Profile.jsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Loader';
import { useNavigate, Link } from 'react-router-dom'; // Import Link for 'View Details'
import { auth } from '../firebase'; // Import Firebase auth client SDK
import './Profile.css'; // NEW: Import the CSS file

function CustomerProfile() {
    const { user, loading: authLoading } = useAuth();
    const [profileData, setProfileData] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editName, setEditName] = useState('');
    const [editAddress, setEditAddress] = useState('');
    const [error, setError] = useState(null);
    const [profileLoading, setProfileLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const getProfile = async () => {
            if (user && user.uid) {
                try {
                    setProfileLoading(true);
                    setError(null);
                    const idToken = await auth.currentUser?.getIdToken();

                    if (!idToken) {
                        throw new Error("No authentication token found. Please log in.");
                    }

                    // Fetch user profile from backend
                    const profileResponse = await fetch('/api/profile', {
                        headers: {
                            'Authorization': `Bearer ${idToken}`
                        }
                    });
                    if (!profileResponse.ok) {
                        const errorData = await profileResponse.json();
                        throw new Error(errorData.error || 'Failed to fetch profile.');
                    }
                    const profileInfo = await profileResponse.json();
                    setProfileData(profileInfo.data);
                    setEditName(profileInfo.data.name || '');
                    setEditAddress(profileInfo.data.address || '');

                    // Fetch user's order history from backend
                    const ordersResponse = await fetch(`/api/orders`, {
                        headers: {
                            'Authorization': `Bearer ${idToken}`
                        }
                    });
                    if (ordersResponse.ok) {
                        const ordersData = await ordersResponse.json();
                        setProfileData(prev => ({ ...prev, orders: ordersData.orders || [] }));
                    } else {
                        console.warn("Could not fetch order history for user.");
                        setProfileData(prev => ({ ...prev, orders: [] }));
                    }

                } catch (err) {
                    console.error("Error fetching profile:", err);
                    setError(err.message || 'Failed to load profile data.');
                } finally {
                    setProfileLoading(false);
                }
            } else if (!authLoading) {
                navigate('/auth');
            }
        };

        if (!authLoading) {
            getProfile();
        }
    }, [user, authLoading, navigate]);

    const handleUpdateProfile = async (e) => {
        e.preventDefault();
        setError(null);
        try {
            const idToken = await auth.currentUser?.getIdToken();
            if (!idToken) {
                throw new Error("No authentication token found. Please log in.");
            }

            const response = await fetch('/api/profile/update', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${idToken}`
                },
                body: JSON.stringify({ name: editName, address: editAddress })
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Failed to update profile.');
            }
            // Trigger a re-fetch of the profile data to ensure it's fully updated and consistent
            await getProfile(); // Call getProfile to refresh data after update
            setIsEditing(false);
            alert('Profile updated successfully!');
        } catch (err) {
            console.error("Error updating profile:", err);
            setError(err.message || 'Error updating profile.');
        }
    };

    if (authLoading || profileLoading) {
        return <Loader />;
    }

    if (error) {
        return <div className="profile-error">Error: {error}</div>;
    }

    if (!user || !profileData) {
        return <div className="profile-no-data">Please log in to view your profile.</div>;
    }

    return (
        <div className="customer-profile">
            <h2>My Profile</h2>
            {isEditing ? (
                <form onSubmit={handleUpdateProfile} className="profile-edit-form">
                    <label>
                        Name:
                        <input
                            type="text"
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            required
                        />
                    </label>
                    <label>
                        Address:
                        <input
                            type="text"
                            value={editAddress}
                            onChange={(e) => setEditAddress(e.target.value)}
                            required
                        />
                    </label>
                    <div> {/* Button container for better spacing */}
                        <button type="submit">Save Changes</button>
                        <button type="button" onClick={() => setIsEditing(false)}>Cancel</button>
                    </div>
                </form>
            ) : (
                <div className="profile-details">
                    <p><strong>Email:</strong> {profileData.email}</p>
                    <p><strong>Name:</strong> {profileData.name || 'Not set'}</p>
                    <p><strong>Address:</strong> {profileData.address || 'Not set'}</p>
                    <button onClick={() => setIsEditing(true)}>Edit Profile</button>
                </div>
            )}

            <hr />

            <h3>Order History</h3>
            {profileData.orders && profileData.orders.length > 0 ? (
                <ul className="order-history-list">
                    {profileData.orders.map(order => (
                        <li key={order.id} className="order-history-item">
                            <p>Order ID: <strong>{order.id}</strong></p>
                            <p>Date: {new Date(order.timestamp).toLocaleString()}</p>
                            <p>Total: {order.totalCost || '0.00'} ₽</p>
                            <p>Status: {order.status}</p>
                            <p>Items: {order.cartItems?.map(item => `${item.title} (x${item.quantity})`).join(', ')}</p>
                            <Link to={`/order-confirmation/${order.id}`} className="view-order-details-link">View Details</Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <p>No orders placed yet.</p>
            )}
        </div>
    );
}

export default CustomerProfile;