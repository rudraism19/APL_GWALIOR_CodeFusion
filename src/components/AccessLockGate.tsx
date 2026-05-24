import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../context/AuthContext";
import { 
  Lock, 
  Mail, 
  LogIn, 
  CheckCircle, 
  UserPlus, 
  Sparkles, 
  Clock, 
  RefreshCw, 
  KeyRound,
  ShieldAlert,
  HelpCircle,
  TrendingUp,
  Award
} from "lucide-react";

interface AccessLockGateProps {
  onSuccess: () => void;
}

export default function AccessLockGate({ onSuccess }: AccessLockGateProps) {
  const { 
    user, 
    login, 
    signUp, 
    isLiveSupabase, 
    authError, 
    clearAuthError,
    simulateVerifyEmail,
    refreshVerificationStatus
  } = useAuth();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setSubmitting(true);
    clearAuthError();
    setSuccessMsg(null);

    try {
      if (isSignUp) {
        await signUp(email, password);
        setSuccessMsg("Account configured under Coach command registry. Verification dispatch triggered.");
      } else {
        await login(email, password);
        setSuccessMsg("Credentials authorized successfully!");
        onSuccess();
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refreshVerificationStatus();
      if (user?.isVerified) {
        setSuccessMsg("Email successfully verified by live database handshake!");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setRefreshing(false);
    }
  };

  // If logged in but email verification is pending
  if (user && !user.isVerified) {
    return (
      <div className="min-h-screen bg-[#04060b] text-slate-100 flex items-center justify-center p-4 relative antialiased">
        {/* Ambient tech lighting props */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[450px] h-[300px] bg-[radial-gradient(ellipse_at_center,rgba(250,204,21,0.02)_0%,transparent_75%)] pointer-events-none" />

        <div className="max-w-md w-full bg-[#070b14]/90 border border-[#162a45] rounded-2xl p-6 md:p-8 shadow-2xl relative z-10 backdrop-blur-sm">
          <div className="flex justify-center mb-5">
            <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/30 flex items-center justify-center">
              <Mail className="w-8 h-8 text-[#facc15]" />
            </div>
          </div>

          <h3 className="text-lg font-black font-mono tracking-wider text-center text-white mb-2 uppercase flex items-center justify-center gap-2">
            <ShieldAlert className="w-5 h-5 text-[#facc15] animate-pulse" />
            Email Verification Required
          </h3>

          <p className="text-xs text-slate-400 font-sans text-center leading-relaxed mb-6">
            We have dispatched a dynamic validation seal to your mailbox (<strong className="text-white select-all">{user.email}</strong>). Please verify your account to unlock high-fidelity coordinates, slider customizers, and coaching telemetry.
          </p>

          <div className="bg-[#0b1220] border border-[#162a45]/60 rounded-xl p-4 mb-6 space-y-2.5">
            <div className="flex items-center gap-2 text-[10px] font-mono text-slate-300">
              <Clock className="w-3.5 h-3.5 text-sky-400" />
              <span>Checking Live Verification: <strong className="text-amber-400 uppercase">PENDING</strong></span>
            </div>
            
            <p className="text-[9px] text-slate-500 font-mono leading-relaxed">
              * The preview is connected via client security tokens. Check spam folders if the email doesn't arrive in 60s.
            </p>
          </div>

          <div className="space-y-2.5">
            {isLiveSupabase ? (
              <button
                onClick={handleRefresh}
                disabled={refreshing}
                className="w-full py-2.5 bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-white border border-sky-450/40 rounded-lg text-xs font-bold uppercase tracking-wider transition-all font-mono flex items-center justify-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Refresh Handshake Status</span>
              </button>
            ) : (
              <div className="space-y-2">
                <button
                  onClick={() => {
                    simulateVerifyEmail();
                    setSuccessMsg("Local simulation check skipped. High fidelity labs online!");
                  }}
                  className="w-full py-2.5 bg-gradient-to-r from-amber-500 to-[#facc15] hover:brightness-110 text-slate-950 rounded-lg text-xs font-bold uppercase tracking-wider transition-all font-mono flex items-center justify-center gap-1.5 shadow-[0_4px_12px_rgba(250,204,21,0.2)]"
                >
                  <CheckCircle className="w-3.5 h-3.5 text-slate-950" />
                  <span>Simulate Verification Link Tap</span>
                </button>
                <p className="text-[9px] text-center text-slate-500 font-mono">
                  * Live credentials not set: bypass the email verification gate instantly in sandbox simulator.
                </p>
              </div>
            )}

            <button
              onClick={() => {
                window.location.reload();
              }}
              className="w-full py-2.5 border border-[#162a45] hover:bg-slate-900 text-slate-400 hover:text-white rounded-lg text-xs font-bold uppercase tracking-wider transition-all font-mono"
            >
              Sign in with another ID
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Otherwise, user is not logged in
  return (
    <div className="min-h-screen bg-[#04060b] text-slate-100 flex items-center justify-center p-4 relative antialiased">
      {/* Structural Stadium Arena Ambient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[550px] h-[350px] bg-[radial-gradient(ellipse_at_center,rgba(0,242,254,0.03)_0%,transparent_75%)] pointer-events-none" />

      <div className="max-w-md w-full bg-[#070b14]/90 border border-[#162a45] rounded-2xl p-6 md:p-8 shadow-2xl relative z-10 backdrop-blur-sm">
        
        {/* Status header badge */}
        <div className="flex justify-center mb-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-[#0b1220] border border-[#162a45]/80 text-[10px] font-mono tracking-wider text-slate-400">
            <Lock className="w-3.5 h-3.5 text-[#00f2fe]" />
            <span>CRICMIND CODES LOCKED</span>
          </div>
        </div>

        <h3 className="text-xl font-black font-mono tracking-wide text-center text-white mb-1 uppercase">
          {isSignUp ? "Register Team Command" : "Command Access Required"}
        </h3>
        <p className="text-xs text-slate-400 font-sans text-center leading-relaxed mb-6">
          Provide your credentials below to calibrate field settings, track run rates, and utilize the interactive pitch map.
        </p>

        {authError && (
          <div className="mb-4 p-3 bg-rose-950/30 border border-rose-900/50 rounded-lg text-rose-400 text-xs flex items-start gap-2.5 font-mono">
            <ShieldAlert className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
            <div>{authError}</div>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3 bg-emerald-950/30 border border-emerald-950/50 rounded-lg text-emerald-400 text-xs flex items-start gap-2.5 font-mono">
            <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
            <div>{successMsg}</div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
              Command Captain Email ID:
            </label>
            <input
              type="email"
              required
              placeholder="captain@cricmind.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-[#0d1527] border border-[#162a45] p-2.5 text-xs font-mono rounded text-[#00f2fe] focus:outline-none focus:border-blue-500 placeholder-slate-600 transition-colors"
            />
          </div>

          <div>
            <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
              Secure Pass-code:
            </label>
            <div className="relative">
              <input
                type="password"
                required
                placeholder={isSignUp ? "Set safe password (min 5 chars)" : "••••••••"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-[#0d1527] border border-[#162a45] p-2.5 text-xs font-mono rounded text-[#00f2fe] focus:outline-none focus:border-blue-500 placeholder-slate-600 transition-colors"
              />
              <KeyRound className="w-3.5 h-3.5 text-slate-600 absolute right-3 top-3.5" />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-[#00f2fe] hover:brightness-110 active:scale-[0.98] disabled:opacity-55 text-slate-950 rounded-lg text-xs font-bold uppercase tracking-wider transition-all font-mono flex items-center justify-center gap-1.5 shadow-[0_4px_12px_rgba(0,242,254,0.15)]"
          >
            {isSignUp ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
            <span>
              {submitting ? "Processing Handshake..." : isSignUp ? "Sign Up Team Coach" : "Validate Authority Credentials"}
            </span>
          </button>

          <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono pt-1">
            <span>
              {isSignUp ? "Back to base login?" : "No command code yet?"}
            </span>
            <button
              type="button"
              onClick={() => {
                setIsSignUp(!isSignUp);
                clearAuthError();
              }}
              className="text-[#facc15] hover:underline"
            >
              {isSignUp ? "Authenticate Access" : "Register Command"}
            </button>
          </div>
        </form>

        {/* Informational guide */}
        <div className="border-t border-[#162a45]/40 mt-6 pt-5 flex items-start gap-2.5 text-[9px] text-slate-500 leading-snug">
          <HelpCircle className="w-4 h-4 text-sky-500/60 shrink-0 mt-0.5" />
          <p className="font-mono">
            Access to our high-fidelity physics simulator is strictly gated. Sign up a sandbox account to test email verification and create defensive matrices.
          </p>
        </div>
      </div>
    </div>
  );
}
