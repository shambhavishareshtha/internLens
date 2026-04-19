import React, { useState } from 'react';
import { auth, db } from '../services/firebase';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, Mail, Lock, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useEffect } from 'react';

const Signup = () => {
  const { currentUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (currentUser) navigate('/dashboard');
  }, [currentUser, navigate]);


  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      await updateProfile(user, { displayName: name });

      await setDoc(doc(db, 'users', user.uid), {
        name,
        email,
        branch: '',
        skills: [],
        createdAt: new Date().toISOString()
      });

      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto min-h-[80vh] flex flex-col justify-center animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="bg-white p-8 rounded-3xl shadow-2xl shadow-primary-100 border border-neutral-100">
        <div className="text-center mb-10">
          <div className="inline-flex p-4 rounded-2xl bg-primary-50 text-primary-600 mb-4 ring-8 ring-primary-50/50">
            <UserPlus size={32} />
          </div>
          <h1 className="text-3xl font-black text-neutral-900 tracking-tight">Create Account</h1>
          <p className="text-neutral-500 mt-2 font-medium">Join InternLens and boost your career</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-100 text-red-600 px-4 py-3 rounded-2xl mb-6 text-sm font-medium flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-red-600 animate-pulse"></span>
            {error}
          </div>
        )}

        <form onSubmit={handleSignup} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest mb-1.5 ml-1">Full Name</label>
            <div className="relative group">
              <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-neutral-400 group-focus-within:text-primary-500 transition-colors">
                <UserIcon size={18} />
              </span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full pl-11 pr-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium placeholder:text-neutral-400"
                placeholder="e.g. Alex Johnson"
              />
            </div>
          </div>

          <div>
             <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest mb-1.5 ml-1">Email Address</label>
             <div className="relative group">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-neutral-400 group-focus-within:text-primary-500 transition-colors">
                  <Mail size={18} />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full pl-11 pr-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium placeholder:text-neutral-400"
                  placeholder="name@university.com"
                />
             </div>
          </div>

          <div>
             <label className="block text-xs font-bold text-neutral-500 uppercase tracking-widest mb-1.5 ml-1">Secure Password</label>
             <div className="relative group">
                <span className="absolute inset-y-0 left-0 pl-4 flex items-center text-neutral-400 group-focus-within:text-primary-500 transition-colors">
                  <Lock size={18} />
                </span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full pl-11 pr-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-2xl focus:ring-4 focus:ring-primary-500/10 focus:border-primary-500 transition-all outline-none font-medium placeholder:text-neutral-400"
                  placeholder="••••••••"
                />
             </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full relative bg-primary-600 hover:bg-primary-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-primary-200 transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 overflow-hidden group"
          >
            <span className="relative z-10 flex items-center justify-center gap-2">
              {loading ? (
                <>
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  Creating Account...
                </>
              ) : 'Get Started Now'}
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-primary-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-neutral-100 text-center">
          <p className="text-neutral-500 font-medium text-sm">
            Already have an account?{' '}
            <Link to="/login" className="text-primary-600 font-bold hover:text-primary-700 transition-colors">
              Log In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
