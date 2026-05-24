import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useAuth, TacticalSetup } from "../context/AuthContext";
import { 
  LogIn, 
  UserPlus, 
  X, 
  Database, 
  CheckCircle, 
  LogOut, 
  Compass, 
  Sparkles, 
  FolderHeart, 
  Trash2, 
  Save,
  UserCheck, 
  AlertCircle
} from "lucide-react";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  // Options for arena preset interactions
  onLoadSetup?: (setup: TacticalSetup) => void;
  currentSetupData?: {
    line: string;
    length: string;
    shot: string;
    fielders: any[];
  };
}

export default function AuthModal({ 
  isOpen, 
  onClose, 
  onLoadSetup, 
  currentSetupData 
}: AuthModalProps) {
  const { 
    user, 
    isLiveSupabase, 
    login, 
    signUp, 
    logout, 
    saveSetup, 
    loadSetups, 
    deleteSetup,
    authError, 
    clearAuthError 
  } = useAuth();

  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loadingAction, setLoadingAction] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Setup management inside modal
  const [savedSetups, setSavedSetups] = useState<TacticalSetup[]>([]);
  const [newSetupName, setNewSetupName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Load setups if user is logged in
  useEffect(() => {
    if (user) {
      loadUserSetups();
    }
  }, [user]);

  const loadUserSetups = async () => {
    try {
      const list = await loadSetups();
      setSavedSetups(list);
    } catch (err) {
      console.error("Failed to load presets:", err);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoadingAction(true);
    clearAuthError();
    setSuccessMsg(null);

    try {
      if (isSignUp) {
        await signUp(email, password);
        setSuccessMsg("Account registered successfully! Connected to sandbox.");
      } else {
        await login(email, password);
        setSuccessMsg("Logged in successfully!");
      }
    } catch (err: any) {
      console.error(err);
    } finally {
      setLoadingAction(false);
    }
  };

  const handleSaveCurrent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSetupName.trim() || !currentSetupData) return;
    setIsSaving(true);
    setSuccessMsg(null);

    try {
      const saved = await saveSetup(
        newSetupName.trim(),
        currentSetupData.line,
        currentSetupData.length,
        currentSetupData.shot,
        currentSetupData.fielders
      );
      if (saved) {
        setSuccessMsg(`Preset "${newSetupName}" saved!`);
        setNewSetupName("");
        loadUserSetups();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteItem = async (id: string) => {
    try {
      await deleteSetup(id);
      loadUserSetups();
      setSuccessMsg("Preset layout cleared.");
    } catch (err) {
      console.error(err);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-[200] flex items-center justify-center p-4">
        {/* Modal wrapper box */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-[#070b14] border border-[#162a45] rounded-2.5xl p-6 max-w-lg w-full shadow-2xl relative text-slate-100 max-h-[92vh] overflow-y-auto"
        >
          {/* Close button */}
          <button 
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors p-1.5 hover:bg-slate-900 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Connection status indicator pill */}
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-[9px] font-mono tracking-wider text-slate-400 mb-4">
            <Database className="w-3 h-3 text-[#00f2fe]" />
            <span>
              STATUS: {isLiveSupabase ? (
                <span className="text-emerald-400 font-bold uppercase">LIVE SUPABASE PRO</span>
              ) : (
                <span className="text-[#00f2fe] font-bold uppercase">SANDBOX SIMULATOR</span>
              )}
            </span>
          </div>

          <h2 className="text-xl font-black font-mono tracking-wide text-white mb-1 flex items-center gap-2">
            {user ? <UserCheck className="w-5 h-5 text-[#facc15]" /> : <LogIn className="w-5 h-5 text-[#00f2fe]" />}
            {user ? "Tactical Account Control" : "Squad Member Authentication"}
          </h2>
          <p className="text-xs text-slate-400 font-sans mb-5 leading-relaxed">
            {user 
              ? "Access synced fielding presets, backup defense matrices, and team line-ups." 
              : "Access real-time database persistence by logging in with Supabase credentials."}
          </p>

          {/* Toast / status messages */}
          <AnimatePresence mode="wait">
            {authError && (
              <motion.div 
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 p-3 bg-rose-950/30 border border-rose-900/50 rounded-lg text-rose-400 text-xs flex items-start gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                <div className="font-mono">{authError}</div>
              </motion.div>
            )}

            {successMsg && (
              <motion.div 
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="mb-4 p-3 bg-emerald-950/30 border border-emerald-950/50 rounded-lg text-emerald-400 text-xs flex items-start gap-2.5"
                onAnimationComplete={() => setTimeout(() => setSuccessMsg(null), 3500)}
              >
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                <div className="font-mono">{successMsg}</div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Authenticated content vs Setup Authentication forms */}
          {user ? (
            <div className="space-y-6">
              {/* User Logged In Info */}
              <div className="p-4 bg-slate-900/50 border border-slate-800/80 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-mono uppercase tracking-widest text-[#facc15] block mb-0.5">
                    Logged in as
                  </span>
                  <p className="text-sm font-bold font-mono text-white select-all">{user.email}</p>
                  <p className="text-[10px] font-mono text-slate-450 mt-0.5">
                    Security Level: {user.isVerified ? (
                      <span className="text-emerald-400 font-bold">✓ Verified Coach</span>
                    ) : (
                      <span className="text-amber-400 font-bold">⚠️ Verification Pending</span>
                    )}
                  </p>
                  <p className="text-[9px] font-mono text-slate-500 mt-1">
                    {user.isSimulated 
                      ? "⚡ Running in Offline Local storage backup" 
                      : "✓ Syncing instantly into Supabase tables!"}
                  </p>
                </div>
                <button
                  onClick={async () => {
                    await logout();
                    setSuccessMsg("Goodbye!");
                  }}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-rose-900/30 hover:border-rose-500/50 hover:bg-rose-950/20 text-rose-400 rounded-lg text-[10px] font-mono transition-all"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>LOGOUT</span>
                </button>
              </div>

              {/* SAVING CURRENT SANDBOX STATE */}
              {currentSetupData && (
                <div className="border border-blue-900/40 bg-blue-950/10 rounded-xl p-4">
                  <span className="text-[9px] font-mono uppercase tracking-widest text-[#00f2fe] flex items-center gap-1 mb-2">
                    <Save className="w-3 h-3 text-[#00f2fe]" />
                    Backup Current Setup
                  </span>
                  <form onSubmit={handleSaveCurrent} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="e.g. Outswing Slips Cordon"
                      value={newSetupName}
                      onChange={(e) => setNewSetupName(e.target.value)}
                      className="flex-1 bg-slate-950 border border-slate-800 rounded px-2.5 py-1.5 text-xs font-mono text-[#00f2fe] focus:outline-none focus:border-blue-500"
                      maxLength={30}
                    />
                    <button
                      type="submit"
                      disabled={isSaving || !newSetupName.trim()}
                      className="px-3 py-1.5 bg-[#00f2fe] hover:brightness-110 disabled:brightness-50 text-slate-950 rounded font-mono font-bold text-xs"
                    >
                      {isSaving ? "SAVING..." : "SAVE"}
                    </button>
                  </form>
                  <p className="text-[9px] text-slate-500 font-mono mt-1.5">
                    Captured: Line {currentSetupData.line}, Length {currentSetupData.length}, with {currentSetupData.fielders.length} fielders positioned on canvas.
                  </p>
                </div>
              )}

              {/* USER'S SAVED PRESETS */}
              <div className="space-y-2.5">
                <span className="text-[10px] font-mono uppercase tracking-widest text-[#facc15] flex items-center gap-1.5 font-bold mb-1">
                  <FolderHeart className="w-4 h-4 text-[#facc15]" />
                  Saved Custom Field Presets ({savedSetups.length})
                </span>

                {savedSetups.length === 0 ? (
                  <div className="border border-dashed border-slate-800 p-6 rounded-xl text-center text-slate-500">
                    <Compass className="w-6 h-6 mx-auto text-slate-700 mb-2" />
                    <p className="text-[10px] uppercase font-mono">No Custom Layouts Saved Yet</p>
                    <p className="text-[9px] text-slate-600 mt-0.5">Adjust positions on field, name your strategy, and hit Backup above!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-2 max-h-[160px] overflow-y-auto pr-1">
                    {savedSetups.map((setup) => (
                      <div 
                        key={setup.id}
                        className="p-2.5 bg-slate-900/60 border border-slate-800 hover:border-blue-500/20 rounded-lg flex items-center justify-between"
                      >
                        <div className="flex-1 min-w-0 pr-2">
                          <p className="text-xs font-bold text-white truncate font-mono">{setup.name}</p>
                          <div className="flex gap-2 text-[9px] font-mono text-slate-400 mt-0.5 truncate">
                            <span>{setup.line}</span>
                            <span>•</span>
                            <span>{setup.length}</span>
                            <span>•</span>
                            <span className="text-[#00f2fe]">{setup.fielders.length} F</span>
                          </div>
                        </div>

                        <div className="flex gap-1.5 shrink-0">
                          {onLoadSetup && (
                            <button
                              onClick={() => {
                                onLoadSetup(setup);
                                setSuccessMsg(`Loaded layout: ${setup.name}`);
                              }}
                              className="px-2 py-1 bg-blue-900/40 hover:bg-blue-800/60 border border-blue-500/30 text-[#00f2fe] rounded text-[9px] font-mono"
                            >
                              LOAD
                            </button>
                          )}
                          <button
                            onClick={() => handleDeleteItem(setup.id)}
                            className="p-1 hover:bg-slate-800 border-slate-800 text-slate-500 hover:text-rose-500 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* Login forms */
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                  Captain / Coach ID Email Address:
                </label>
                <input
                  type="email"
                  required
                  placeholder="captain@cricmind.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-[#00f2fe] focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="text-[10px] tracking-wider uppercase font-mono text-slate-500 block mb-1">
                  Tactical Code Stash Password:
                </label>
                <input
                  type="password"
                  required
                  placeholder={isSignUp ? "Set secure code (min 5 chars)" : "••••••••"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0d1527] border border-[#162a45] p-2 text-xs font-mono rounded text-[#00f2fe] focus:outline-none focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={loadingAction}
                className="w-full py-2.5 bg-gradient-to-r from-blue-600 to-[#00f2fe] text-slate-950 rounded-lg text-xs font-bold uppercase tracking-wider hover:brightness-110 transition-all font-mono"
              >
                {loadingAction 
                  ? "Verifying database match..." 
                  : isSignUp ? "Sign Up as Coach" : "Validate Authority Sign-In"}
              </button>

              <div className="flex justify-between items-center text-[10px] text-slate-400 font-mono mt-2">
                <span>
                  {isSignUp ? "Already have a tactical ledger?" : "New to CricMind laboratory?"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsSignUp(!isSignUp);
                    clearAuthError();
                  }}
                  className="text-[#facc15] hover:underline hover:text-white"
                >
                  {isSignUp ? "Switch to Sign In" : "Register New Account"}
                </button>
              </div>

              {/* Informative notice about live keys */}
              {!isLiveSupabase && (
                <div className="rounded-lg bg-orange-950/20 border border-orange-900/30 p-3 mt-4 text-[9px] text-[#facc15]/80 font-mono leading-relaxed">
                  <span className="font-bold text-[#facc15] flex items-center gap-1.5 mb-1">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                    PREVIEW NOTE ON PERSISTENT DATABASE ENGINE:
                  </span>
                  No live Supabase credentials detected in the Cloud env yet. You can sign in instantly using any mock credentials—it will auto-run in local storage sandbox backup mode. Add secret keys <strong>VITE_SUPABASE_URL</strong> and <strong>VITE_SUPABASE_ANON_KEY</strong> to verify full cloud integration.
                </div>
              )}
            </form>
          )}

          <div className="border-t border-[#162a45]/40 pt-4 mt-6 flex justify-between items-center">
            <span className="text-[8px] font-mono text-slate-500 uppercase tracking-widest">
              CricMind Security Module v1.2.2
            </span>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white transition-colors text-[9px] font-mono uppercase tracking-widest border border-slate-800 rounded px-2.5 py-1 hover:bg-slate-900"
            >
              Back to Lab
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
