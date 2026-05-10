import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { toast } from "sonner";
import { formatError } from "../lib/api";
import { Flame } from "lucide-react";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await login(email, password);
      toast.success(`Welcome back, ${u.name}`);
      navigate(u.role === "admin" ? "/admin" : "/dashboard");
    } catch (err) {
      toast.error(formatError(err.response?.data?.detail) || err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2">
      <div className="hidden lg:block relative">
        <img src="https://images.pexels.com/photos/29392546/pexels-photo-29392546.jpeg"
          alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute inset-0 p-12 flex flex-col justify-end text-white">
          <span className="label-uppercase text-primary">Sign In</span>
          <h2 className="font-display text-6xl mt-2 leading-[0.9]">WELCOME<br/>BACK.</h2>
          <p className="text-white/70 mt-4 max-w-sm">Pick up where you left off. Your streak is waiting.</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 mb-8" data-testid="login-logo">
            <Flame className="h-6 w-6 text-primary" />
            <span className="font-display text-xl">FITPULSE</span>
          </Link>
          <h1 className="font-display text-4xl mb-2">GET BACK TO IT.</h1>
          <p className="text-muted-foreground text-sm mb-8">Sign in with your email and password.</p>
          <form onSubmit={onSubmit} className="space-y-4" data-testid="login-form">
            <div>
              <Label className="label-uppercase text-muted-foreground">Email</Label>
              <Input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com" data-testid="login-email-input"
                className="mt-2 rounded-md tact-border bg-background h-11" />
            </div>
            <div>
              <Label className="label-uppercase text-muted-foreground">Password</Label>
              <Input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••" data-testid="login-password-input"
                className="mt-2 rounded-md tact-border bg-background h-11" />
            </div>
            <Button type="submit" disabled={busy} data-testid="login-submit-btn"
              className="w-full rounded-md bg-primary hover:bg-primary/90 text-primary-foreground label-uppercase h-11">
              {busy ? "Signing in..." : "Sign In"}
            </Button>
          </form>
          <p className="text-sm text-muted-foreground mt-6">
            New here?{" "}
            <Link to="/register" className="text-primary hover:underline label-uppercase" data-testid="goto-register">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
