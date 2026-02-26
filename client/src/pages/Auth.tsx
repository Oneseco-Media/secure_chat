import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Lock, ShieldCheck, TerminalSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function Auth() {
  const [isLogin, setIsLogin] = useState(true);
  const [, setLocation] = useLocation();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate auth
    setLocation("/");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
      {/* Background visual flair */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="bg-card border border-border/50 rounded-xl p-8 shadow-2xl relative overflow-hidden backdrop-blur-sm">
          {/* Top border highlight */}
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
            <div className="space-y-2">
              <Label htmlFor="username" className="text-muted-foreground font-mono text-xs uppercase tracking-wider">Access ID</Label>
              <Input 
                id="username" 
                placeholder="Enter identifier..." 
                required 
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
                  className="bg-background/50 border-border font-mono text-sm focus-visible:ring-primary focus-visible:border-primary h-12 pr-10"
                  data-testid="input-password"
                />
                <Lock className="w-4 h-4 text-muted-foreground absolute right-3 top-4" />
              </div>
            </div>

            {/* Cloudflare Turnstile Mockup */}
            <div className="w-full bg-background/50 border border-border rounded-md p-3 flex items-center justify-between mt-2">
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-sm border border-border flex items-center justify-center bg-card shadow-inner">
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 1.5, duration: 0.3 }}
                    className="w-4 h-4 bg-primary rounded-sm shadow-[0_0_8px_rgba(0,255,128,0.5)]"
                  />
                </div>
                <span className="text-sm font-sans text-muted-foreground">Verify you are human</span>
              </div>
              <div className="flex flex-col items-end">
                <ShieldCheck className="w-5 h-5 text-muted-foreground opacity-50 mb-0.5" />
                <span className="text-[9px] font-sans text-muted-foreground leading-none">Cloudflare</span>
                <span className="text-[8px] font-sans text-muted-foreground/50 leading-none">Privacy - Terms</span>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 bg-primary hover:bg-primary/90 text-primary-foreground font-bold mt-4 shadow-[0_0_15px_rgba(0,255,128,0.3)] transition-all"
              data-testid="button-submit-auth"
            >
              {isLogin ? 'Initiate Handshake' : 'Generate Keys & Register'}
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
