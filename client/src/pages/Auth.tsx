import { useState } from "react";
import { motion } from "framer-motion";
import { Lock, ShieldCheck, TerminalSquare, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/useAuth";
import { useToast } from "@/hooks/use-toast";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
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
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-card border border-border/50 rounded-xl p-8 shadow-2xl relative overflow-hidden backdrop-blur-sm">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary to-transparent opacity-50" />

          <div className="flex flex-col items-center mb-8 text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4 border border-primary/20">
              <ShieldCheck className="w-8 h-8 text-primary" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-foreground">CipherChat</h1>
            <p className="text-muted-foreground mt-2 font-mono text-sm uppercase tracking-wider flex items-center gap-2">
              <TerminalSquare className="w-4 h-4" />
              E2E Encrypted Protocol
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="space-y-2">
                <Label htmlFor="displayName" className="text-muted-foreground font-mono text-xs uppercase tracking-wider">Display Name</Label>
                <Input
                  id="displayName"
                  placeholder="Your name..."
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="bg-background/50 border-border font-mono text-sm focus-visible:ring-primary focus-visible:border-primary h-12"
                  data-testid="input-displayname"
                />
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="username" className="text-muted-foreground font-mono text-xs uppercase tracking-wider">Access ID</Label>
              <Input
                id="username"
                placeholder="Enter identifier..."
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="bg-background/50 border-border font-mono text-sm focus-visible:ring-primary focus-visible:border-primary h-12"
                data-testid="input-username"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-muted-foreground font-mono text-xs uppercase tracking-wider">Passphrase</Label>
              <div className="relative">
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter passphrase..."
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-background/50 border-border font-mono text-sm focus-visible:ring-primary focus-visible:border-primary h-12 pr-10"
                  data-testid="input-password"
                />
                <Lock className="w-4 h-4 text-muted-foreground absolute right-3 top-4" />
              </div>
            </div>

            <Button
              type="submit"
              disabled={isPending}
              className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold mt-4 shadow-[0_0_15px_rgba(0,255,128,0.3)] transition-all"
              data-testid="button-submit-auth"
            >
              {isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                isLogin ? 'Initiate Handshake' : 'Generate Keys & Register'
              )}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => setIsLogin(!isLogin)}
              className="text-xs text-muted-foreground hover:text-primary transition-colors font-mono uppercase tracking-widest"
              data-testid="button-toggle-auth"
            >
              {isLogin ? 'Need an access ID? Register' : 'Already have keys? Authenticate'}
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
