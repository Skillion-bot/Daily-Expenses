import React, { useState } from 'react';
import { useAuth } from '../AuthContext';
import { Lock, LogIn, Loader2, Info } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const AuthScreen: React.FC = () => {
  const { login } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGoogleLogin = async () => {
    setLoading(true);
    setError(null);
    try {
      await login();
      // Auth state update will be handled by Context listener
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-dark flex items-center justify-center p-6 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-accent/5 via-transparent to-transparent">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-accent/10 rounded-[32px] border border-accent/20 mb-6 group">
            <Lock className="text-accent group-hover:scale-110 transition-transform" size={40} />
          </div>
          <h1 className="text-4xl font-bold text-white tracking-tight mb-2">SpendWise X</h1>
          <p className="text-text-dim uppercase tracking-[4px] text-[10px] font-bold">Secure Wealth Vault</p>
        </div>

        <div className="bg-card-dark rounded-[40px] border border-border-dark p-10 shadow-2xl overflow-hidden relative text-center">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent/30 to-transparent" />
          
          <h2 className="text-xl font-bold text-white mb-4 tracking-tight">Access Your Vault</h2>
          <p className="text-sm text-text-dim mb-10 leading-relaxed max-w-[280px] mx-auto">
            Use your secure account to encrypt and sync your financial activity across devices.
          </p>

          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-danger/10 border border-danger/20 rounded-2xl p-4 flex items-start gap-3 mb-6 text-left"
              >
                <Info className="text-danger flex-shrink-0" size={18} />
                <p className="text-xs text-danger font-medium">{error}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <button
            onClick={handleGoogleLogin}
            disabled={loading}
            className="w-full bg-white text-bg-dark font-bold py-5 rounded-2xl shadow-xl flex items-center justify-center gap-4 active:scale-[0.98] transition-all disabled:opacity-50 group"
          >
            {loading ? (
              <Loader2 className="animate-spin" size={20} />
            ) : (
              <>
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                <span className="uppercase tracking-[2px]">Sign in with Google</span>
              </>
            )}
          </button>

          <div className="mt-10 flex items-center justify-center gap-2 text-[10px] text-text-dim uppercase tracking-widest font-bold opacity-40">
            <LogIn size={12} />
            <span>Secure Entry Point</span>
          </div>
        </div>

        <div className="mt-8 text-center">
          <p className="text-[10px] text-text-dim uppercase tracking-widest font-bold opacity-60">
            End-to-End Local Encryption Active
          </p>
        </div>
      </motion.div>
    </div>
  );
};

export default AuthScreen;
