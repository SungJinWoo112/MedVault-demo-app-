import { useState } from 'react';
import { createUserWithEmailAndPassword, updateProfile, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '../lib/firebase';
import { profileService } from '../services/db_services';
import { Link, useNavigate } from 'react-router-dom';
import { Mail, Lock, User, UserCheck } from 'lucide-react';
import { UserRole } from '../types';

export default function Signup() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState<UserRole>(UserRole.PATIENT);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      await updateProfile(user, { displayName: name });
      
      await profileService.createProfile({
        uid: user.uid,
        email: user.email!,
        displayName: name,
        role: role,
        bloodGroup: '',
        diseases: [],
        allergies: [],
      });
      
      navigate('/dashboard');
    } catch (err: any) {
      if (err.code === 'auth/operation-not-allowed') {
        setError('Email/Password sign-up is currently disabled in Firebase console. Please enable it or use Google Sign-In.');
      } else {
        setError(err.message || 'Error creating account. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      
      // Check if profile exists, if not create it
      // For Google sign-in, we default to PATIENT role unless they change it later
      try {
        const existingProfile = await profileService.getProfile(user.uid);
        if (!existingProfile) {
          await profileService.createProfile({
            uid: user.uid,
            email: user.email!,
            displayName: user.displayName || 'Vault User',
            role: UserRole.PATIENT,
            bloodGroup: '',
            diseases: [],
            allergies: [],
          });
        }
      } catch (e) {
        // Profile might already exist or error fetching, either way we proceed
      }
      
      navigate('/dashboard');
    } catch (err: any) {
      setError('Google Authentication failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-deep flex flex-col justify-center px-6 py-12 lg:px-8 relative overflow-hidden">
      <div className="absolute bottom-0 right-0 w-full h-full opacity-20 pointer-events-none bg-[radial-gradient(circle_at_50%_120%,#3b82f622,transparent)]" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 text-center">
        <Link to="/" className="inline-flex justify-center items-center gap-3 group">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center text-white font-bold group-hover:rotate-12 transition-transform shadow-lg shadow-emerald-900/40">
            <span>+</span>
          </div>
          <h2 className="text-2xl font-serif text-white tracking-tight">MedVault</h2>
        </Link>
        <h2 className="mt-6 text-2xl font-serif text-white italic tracking-tight">
          Initialize Secure Vault
        </h2>
      </div>

      <div className="mt-10 sm:mx-auto sm:w-full sm:max-w-[480px] relative z-10">
        <div className="bg-bg-card px-10 py-12 shadow-2xl rounded-[2.5rem] border border-border-subtle backdrop-blur-sm">
          <form className="space-y-6" onSubmit={handleSignup}>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-2 font-sans px-1 text-left">Legal Identity</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-600 group-focus-within:text-emerald-500 transition-colors">
                    <User size={18} />
                  </div>
                  <input
                    id="signup-name"
                    name="name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-12 pr-4 py-4 bg-white/2 border border-white/5 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-sans text-sm"
                    placeholder="Alexander Reed"
                  />
                </div>
              </div>

              <div className="col-span-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-2 font-sans px-1 text-left">Access Email</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-600 group-focus-within:text-emerald-500 transition-colors">
                    <Mail size={18} />
                  </div>
                  <input
                    id="signup-email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-12 pr-4 py-4 bg-white/2 border border-white/5 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-sans text-sm"
                    placeholder="alex@vault.secure"
                  />
                </div>
              </div>

              <div className="col-span-2">
                <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-2 font-sans px-1 text-left">Vault Security Pin</label>
                <div className="relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-600 group-focus-within:text-emerald-500 transition-colors">
                    <Lock size={18} />
                  </div>
                  <input
                    id="signup-password"
                    name="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-12 pr-4 py-4 bg-white/2 border border-white/5 rounded-2xl text-white placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 focus:border-emerald-500/50 transition-all font-sans text-sm"
                    placeholder="Minimum 6 characters"
                  />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <label className="block text-[10px] uppercase tracking-widest font-bold text-slate-500 mb-3 font-sans text-left px-1">Primary Designation</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  id="role-patient"
                  type="button"
                  onClick={() => setRole(UserRole.PATIENT)}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-500 ${role === UserRole.PATIENT ? 'bg-emerald-600 border-emerald-500 text-white shadow-lg shadow-emerald-900/30' : 'bg-white/2 border-white/5 text-slate-500 hover:border-white/10'}`}
                >
                  <User size={20} className="mb-2" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Individual</span>
                </button>
                <button
                  id="role-doctor"
                  type="button"
                  onClick={() => setRole(UserRole.DOCTOR)}
                  className={`flex flex-col items-center justify-center p-4 rounded-2xl border transition-all duration-500 ${role === UserRole.DOCTOR ? 'bg-blue-600 border-blue-500 text-white shadow-lg shadow-blue-900/30' : 'bg-white/2 border-white/5 text-slate-500 hover:border-white/10'}`}
                >
                  <UserCheck size={20} className="mb-2" />
                  <span className="text-[10px] font-bold uppercase tracking-widest">Professional</span>
                </button>
              </div>
            </div>

            {error && (
              <div className="text-rose-400 text-[10px] uppercase tracking-widest font-bold bg-rose-500/10 p-3 rounded-lg border border-rose-500/20">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <button
                id="signup-submit"
                type="submit"
                disabled={loading}
                className="w-full flex justify-center py-4 px-4 border border-transparent rounded-2xl shadow-xl text-xs font-bold text-black bg-white hover:bg-emerald-500 hover:text-white focus:outline-none transition-all duration-500 uppercase tracking-[0.2em] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Initializing...' : 'Construct Universal ID'}
              </button>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/5"></div>
                </div>
                <div className="relative flex justify-center text-[9px] uppercase font-bold tracking-widest">
                  <span className="bg-bg-card px-4 text-slate-600">Verification Relay</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleSignIn}
                disabled={loading}
                className="w-full bg-white/2 border border-white/5 py-4 rounded-xl flex items-center justify-center gap-3 hover:bg-white/5 transition-all group disabled:opacity-50"
              >
                <svg className="w-5 h-5 group-hover:scale-110 transition-transform" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span className="text-white text-[10px] font-bold uppercase tracking-widest">Connect Identity via Google</span>
              </button>
            </div>
          </form>

          <p className="mt-10 text-center text-[10px] text-slate-500 uppercase tracking-widest font-bold">
            Already registered?{' '}
            <Link to="/login" className="text-emerald-500 hover:text-emerald-400 transition-colors underline decoration-emerald-500/30 underline-offset-4">
              Access Existing Vault
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
