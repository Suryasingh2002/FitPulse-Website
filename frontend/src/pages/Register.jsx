import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { toast } from "sonner";
import { formatError } from "../lib/api";
import { Flame } from "lucide-react";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const u = await register(form.name, form.email, form.password);
      toast.success(`Welcome, ${u.name}! Let's get moving.`);
      navigate("/dashboard");
    } catch (err) {
      toast.error(formatError(err.response?.data?.detail) || err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] grid lg:grid-cols-2">
      <div className="hidden lg:block relative">
        <img src="https://images.pexels.com/photos/35439074/pexels-photo-35439074.jpeg"
          alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-black/60" />
        <div className="absolute inset-0 p-12 flex flex-col justify-end text-white">
          <span className="label-uppercase text-primary">Create Account</span>
          <h2 className="font-display text-6xl mt-2 leading-[0.9]">START THE<br/>STREAK.</h2>
          <p className="text-white/70 mt-4 max-w-sm">Join thousands tracking daily wins with FitPulse.</p>
        </div>
      </div>
      <div className="flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          <Link to="/" className="inline-flex items-center gap-2 mb-8">
            <Flame className="h-6 w-6 text-primary" />
            <span className="font-display text-xl">FITPULSE</span>
          </Link>
          <h1 className="font-display text-4xl mb-2">JOIN FITPULSE.</h1>
          <p className="text-muted-foreground text-sm mb-8">Free forever. No card required.</p>
          <form onSubmit={onSubmit} className="space-y-4" data-testid="register-form">
            <div>
              <Label className="label-uppercase text-muted-foreground">Name</Label>
              <Input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                data-testid="register-name-input" className="mt-2 rounded-md h-11" />
            </div>
            <div>
              <Label className="label-uppercase text-muted-foreground">Email</Label>
              <Input type="email" required value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                data-testid="register-email-input" className="mt-2 rounded-md h-11" />
            </div>
            <div>
              <Label className="label-uppercase text-muted-foreground">Password (min 6)</Label>
              <Input type="password" required minLength={6} value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                data-testid="register-password-input" className="mt-2 rounded-md h-11" />
            </div>
            <Button type="submit" disabled={busy} data-testid="register-submit-btn"
              className="w-full rounded-md bg-primary hover:bg-primary/90 text-primary-foreground label-uppercase h-11">
              {busy ? "Creating..." : "Create Account"}
            </Button>
          </form>
          <p className="text-sm text-muted-foreground mt-6">
            Already registered?{" "}
            <Link to="/login" className="text-primary hover:underline label-uppercase" data-testid="goto-login">
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
