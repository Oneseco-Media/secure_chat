import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, ShieldCheck, Fingerprint, Loader2, Eye, EyeOff, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/useAuth";
import { useToast } from "@/hooks/use-toast";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08, delayChildren: 0.2 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 16, filter: "blur(4px)" },
  visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } }
};

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { login, register } = useAuth();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLogin) {
      login.mutate({ username, password }, {
        onError: (err: any) => {
          toast({ title: "Authentication failed", description: err.message, variant: "destructive" });
        },
      });
    } else {
      register.mutate({ username, password, displayName: displayName || username }, {
        onError: (err: any) => {
          toast({ title: "Registration failed", description: err.message, variant: "destructive" });
        },
      });
    }
  };

  const isPending = login.isPending || register.isPending;

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden noise-bg">
      <div className="absolute top-[-30%] left-[-15%] w-[60%] h-[60%] bg-primary/[0.04] rounded-full blur-[150px] pointer-events-none animate-pulse-glow" />
      <div className="absolute bottom-[-30%] right-[-15%] w-[50%] h-[50%] bg-primary/[0.03] rounded-full blur-[120px] pointer-events-none animate-pulse-glow" style={{ animationDelay: "1.5s" }} />
      <div className="absolute top-[20%] right-[10%] w-[25%] h-[25%] bg-destructive/[0.02] rounded-full blur-[100px] pointer-events-none" />

      <div className="absolute inset-0 hex-pattern pointer-events-none opacity-40" />

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="w-full max-w-[420px] relative z-10"
      >
        <motion.div variants={itemVariants} className="text-center mb-8">
          <div className="relative inline-block">
            <motion.div
              className="w-20 h-20 rounded-2xl bg-card border border-border flex items-center justify-center mx-auto mb-5 relative glow-border"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 300 }}
            >
              <ShieldCheck className="w-9 h-9 text-primary" strokeWidth={1.5} />
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-primary rounded-full flex items-center justify-center">
                <Zap className="w-2.5 h-2.5 text-primary-foreground" strokeWidth={3} />
              </div>
            </motion.div>
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-foreground mb-1" style={{ letterSpacing: "0.04em" }}>
            CipherChat
          </h1>
          <p className="text-muted-foreground font-mono text-[11px] uppercase tracking-[0.3em] flex items-center justify-center gap-2">
            <span className="w-6 h-px bg-muted-foreground/30" />
            Encrypted Protocol v2.0
            <span className="w-6 h-px bg-muted-foreground/30" />
          </p>
        </motion.div>

        <motion.div variants={itemVariants}>
          <div className="bg-card/80 backdrop-blur-xl rounded-2xl p-7 relative overflow-hidden glow-border scanline">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent" />

            <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
              {!isLogin && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-2"
                >
                  <Label htmlFor="displayName" className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.2em]">
                    Display Name
                  </Label>
                  <Input
                    id="displayName"
                    placeholder="How others will see you"
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="bg-background/60 border-border/60 text-sm h-11 rounded-xl focus-visible:ring-primary/50 focus-visible:border-primary/40 transition-all duration-300 placeholder:text-muted-foreground/40"
                    data-testid="input-displayname"
                  />
                </motion.div>
              )}

              <div className="space-y-2">
                <Label htmlFor="username" className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.2em] flex items-center gap-2">
                  <Fingerprint className="w-3 h-3" /> Access ID
                </Label>
                <Input
                  id="username"
                  placeholder="Your unique identifier"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-background/60 border-border/60 text-sm h-11 rounded-xl focus-visible:ring-primary/50 focus-visible:border-primary/40 transition-all duration-300 placeholder:text-muted-foreground/40"
                  data-testid="input-username"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-muted-foreground font-mono text-[10px] uppercase tracking-[0.2em] flex items-center gap-2">
                  <Lock className="w-3 h-3" /> Passphrase
                </Label>
                <div className="relative group">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter secure passphrase"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-background/60 border-border/60 text-sm h-11 rounded-xl pr-11 focus-visible:ring-primary/50 focus-visible:border-primary/40 transition-all duration-300 placeholder:text-muted-foreground/40"
                    data-testid="input-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground/50 hover:text-primary transition-colors"
                    data-testid="button-toggle-password"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isPending}
                className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl shadow-[0_0_20px_hsl(185_80%_55%_/_0.25)] hover:shadow-[0_0_30px_hsl(185_80%_55%_/_0.4)] transition-all duration-300 tracking-wide"
                data-testid="button-submit-auth"
              >
                {isPending ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <span className="flex items-center gap-2">
                    {isLogin ? 'Authenticate' : 'Generate Keys'}
                    <span className="text-primary-foreground/60 font-mono text-xs">
                      {isLogin ? '[ ENTER ]' : '[ CREATE ]'}
                    </span>
                  </span>
                )}
              </Button>
            </form>
          </div>
        </motion.div>

        <motion.div variants={itemVariants} className="mt-5 text-center">
          <button
            onClick={() => setIsLogin(!isLogin)}
            className="text-[11px] text-muted-foreground hover:text-primary transition-all duration-300 font-mono tracking-wider group"
            data-testid="button-toggle-auth"
          >
            <span className="group-hover:opacity-0 transition-opacity">
              {isLogin ? 'No access? Create identity' : 'Have credentials? Sign in'}
            </span>
            <span className="absolute left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity text-primary">
              {isLogin ? '→ Register' : '→ Login'}
            </span>
          </button>
        </motion.div>

        <motion.div variants={itemVariants} className="mt-8 flex items-center justify-center gap-6 text-muted-foreground/30">
          <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest">
            <div className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-pulse" />
            AES-256
          </div>
          <div className="w-px h-3 bg-muted-foreground/20" />
          <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest">
            <div className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-pulse" style={{ animationDelay: "0.5s" }} />
            E2E
          </div>
          <div className="w-px h-3 bg-muted-foreground/20" />
          <div className="flex items-center gap-1.5 font-mono text-[9px] uppercase tracking-widest">
            <div className="w-1.5 h-1.5 rounded-full bg-primary/60 animate-pulse" style={{ animationDelay: "1s" }} />
            Zero-Knowledge
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
