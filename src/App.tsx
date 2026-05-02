/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect, createContext, useContext } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from './lib/firebase';
import { profileService } from './services/db_services';
import { UserProfile, UserRole } from './types';

// Pages
import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Records from './pages/Records';
import Reminders from './pages/Reminders';
import Chat from './pages/Chat';
import Navbar from './components/Navbar';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType>({ user: null, profile: null, loading: true });

export const useAuth = () => useContext(AuthContext);

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setUser(user);
      if (user) {
        const userProfile = await profileService.getProfile(user.uid);
        setProfile(userProfile);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, profile, loading }}>
      <Router>
        <div className="min-h-screen bg-bg-deep font-sans text-slate-300 selection:bg-emerald-500/20 antialiased">
          {user && <Navbar />}
          <div className={user ? "pl-64 min-h-screen flex flex-col" : "min-h-screen flex flex-col"}>
            <main className="flex-1">
              <Routes>
                <Route path="/" element={!user ? <Landing /> : <Navigate to="/dashboard" />} />
                <Route path="/login" element={!user ? <Login /> : <Navigate to="/dashboard" />} />
                <Route path="/signup" element={!user ? <Signup /> : <Navigate to="/dashboard" />} />
                
                <Route path="/dashboard" element={user ? <Dashboard /> : <Navigate to="/login" />} />
                <Route path="/profile" element={user ? <Profile /> : <Navigate to="/login" />} />
                <Route path="/records" element={user ? <Records /> : <Navigate to="/login" />} />
                <Route path="/reminders" element={user ? <Reminders /> : <Navigate to="/login" />} />
                <Route path="/chat" element={user ? <Chat /> : <Navigate to="/login" />} />
              </Routes>
            </main>
            
            <footer className="py-10 px-8 border-t border-border-subtle bg-black/20">
              <p className="max-w-2xl mx-auto text-center text-[10px] text-slate-500 uppercase tracking-widest leading-loose">
                DISCLAIMER: This system is for demonstration purposes. It is NOT a substitute for professional medical advice, diagnosis, or treatment. Always seek the advice of your physician or other qualified health provider with any questions you may have regarding a medical condition.
              </p>
              <div className="mt-6 text-center text-[10px] text-slate-600 font-bold tracking-tighter">
                &copy; 2026 MEDVAULT SECURE SYSTEMS • VERSION 1.0.4-MVP
              </div>
            </footer>
          </div>
        </div>
      </Router>
    </AuthContext.Provider>
  );
}

