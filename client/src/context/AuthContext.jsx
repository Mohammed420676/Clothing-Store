// client/src/context/AuthContext.jsx
import { createContext, useContext, useEffect, useState } from 'react';
import { auth } from '../firebase';
import { signInWithEmailAndPassword, signOut, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchUserProfile = async (userId) => {
        try {
            const userDocRef = doc(db, 'users', userId);
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
                return userDoc.data();
            }
            return null;
        } catch (error) {
            console.error("AuthContext: Error fetching user profile:", error);
            return null;
        }
    };

    useEffect(() => {
        const unsubscribe = auth.onAuthStateChanged(async (authUser) => {
            if (authUser) {
                const userProfile = await fetchUserProfile(authUser.uid);
                if (userProfile) {
                    setUser({
                        uid: authUser.uid,
                        email: authUser.email,
                        ...userProfile,
                        isAdmin: userProfile.role === 'admin',
                    });
                } else {
                    setUser({
                        uid: authUser.uid,
                        email: authUser.email,
                        role: 'pending_profile',
                        isAdmin: false,
                    });
                    console.warn(`AuthContext: User profile not found in Firestore for UID ${authUser.uid}. This might be a new user or a migration issue.`);
                }
            } else {
                setUser(null);
            }
            setLoading(false);
        });

        return unsubscribe;
    }, []);

    const login = async (email, password) => {
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            // After successful Firebase Auth login, force a re-fetch of the user profile from Firestore
            const userProfile = await fetchUserProfile(userCredential.user.uid);
            setUser({
                uid: userCredential.user.uid,
                email: userCredential.user.email,
                ...userProfile,
                isAdmin: userProfile?.role === 'admin',
            });
            return { uid: userCredential.user.uid, email: userCredential.user.email, role: userProfile?.role };
        } catch (error) {
            console.error("AuthContext: Login error:", error);
            throw error;
        }
    };

    const registerUser = async (email, password, name, address) => {
        try {
            // 1. Create user in Firebase Authentication
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            const uid = userCredential.user.uid;
            console.log("AuthContext: Firebase Auth user created, UID:", uid);

            // 2. Send user data (including the new UID) to your backend to save to Firestore 'users' collection
            console.log("AuthContext: Sending user profile data to backend /api/register:", { uid: uid, email: email, name: name, address: address });
            const response = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ uid: uid, email: email, name: name, address: address }),
            });

            if (!response.ok) {
                let errorData = {};
                try {
                    errorData = await response.json();
                    console.error("AuthContext: Backend registration error response:", errorData);
                } catch (jsonError) {
                    console.error("AuthContext: Failed to parse backend error response JSON:", jsonError);
                    throw new Error(`Backend registration failed with status ${response.status}: ${response.statusText || 'Unknown error.'}`);
                }
                throw new Error(errorData.error || `Backend registration failed: ${response.statusText}`);
            }

            const result = await response.json();
            console.log("AuthContext: Backend registration successful response:", result);

            // Set local user state with the profile details from the successful backend response
            setUser({
                uid,
                email,
                name,
                address,
                role: 'customer',
                isAdmin: false,
                totalOrders: 0,
                totalRevenue: 0,
            });
            return { uid: uid, email: email, role: 'customer' };

        } catch (error) {
            console.error("AuthContext: Registration error:", error);
            throw error;
        }
    };

    const logout = async () => {
        try {
            await signOut(auth);
            setUser(null);
        } catch (error) {
            console.error("AuthContext: Logout error:", error);
            throw error;
        }
    };

    const value = {
        user,
        loading,
        login,
        logout,
        registerUser,
        fetchUserProfile,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);

// import { createContext, useContext, useEffect, useState } from 'react';
// import { auth } from '../firebase';
// import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
// import { doc, getDoc } from 'firebase/firestore';
// import { db } from '../firebase'; // Make sure db is exported from your firebase config

// const AuthContext = createContext();

// export const AuthProvider = ({ children }) => {
//   const [user, setUser] = useState(null);
//   const [loading, setLoading] = useState(true);

//   const fetchUserRole = async (userId) => {
//     try {
//       const userRoleDoc = await getDoc(doc(db, 'userRoles', userId));
//       if (userRoleDoc.exists()) {
//         return userRoleDoc.data().role;
//       }
//       return null;
//     } catch (error) {
//       console.error("Error fetching user role:", error);
//       return null;
//     }
//   };

//   useEffect(() => {
//     const unsubscribe = auth.onAuthStateChanged(async (authUser) => {
//       if (authUser) {
//         const role = await fetchUserRole(authUser.uid);
//         setUser({
//            uid: authUser.uid,
//   email: authUser.email,
//   role, // Add this line to store the role
//   isAdmin: role === 'admin',
//   isChef: role === 'chef'
          
//         });
//       } else {
//         setUser(null);
//       }
//       setLoading(false);
//     });

//     return unsubscribe;
//   }, []);

//   const login = async (email, password) => {
//     try {
//       const userCredential = await signInWithEmailAndPassword(auth, email, password);
//       const role = await fetchUserRole(userCredential.user.uid);
      
//       setUser({
//         uid: userCredential.user.uid,
//         email: userCredential.user.email,
//         role,
//         isAdmin: role === 'admin',
//         isChef: role === 'chef'
//       });
      
//     } catch (error) {
//       console.error("Login error:", error);
//       throw error;
//     }
//   };

//   const logout = async () => {
//     try {
//       await signOut(auth);
//       setUser(null);
//     } catch (error) {
//       console.error("Logout error:", error);
//       throw error;
//     }
//   };

//   const value = {
//     user,
//     loading,
//     login,
//     logout
//   };

//   return (
//     <AuthContext.Provider value={value}>
//       {!loading && children}
//     </AuthContext.Provider>
//   );
// };

// export const useAuth = () => useContext(AuthContext);