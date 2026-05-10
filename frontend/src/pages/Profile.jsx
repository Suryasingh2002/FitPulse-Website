import React from "react";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "../components/ui/button";
import { useNavigate } from "react-router-dom";
import { LogOut, User as UserIcon } from "lucide-react";

export default function Profile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl mx-auto px-6 py-12" data-testid="profile-page">
      <span className="label-uppercase text-primary">Profile</span>
      <h1 className="font-display text-5xl mt-2">{user?.name?.toUpperCase()}</h1>

      <div className="tact-card p-8 mt-8">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-md bg-primary/15 text-primary flex items-center justify-center">
            <UserIcon className="h-8 w-8" />
          </div>
          <div>
            <p className="font-display text-2xl">{user?.name}</p>
            <p className="text-sm text-muted-foreground">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-8">
          <div>
            <p className="label-uppercase text-muted-foreground">Role</p>
            <p className="font-display text-2xl mt-1 capitalize">{user?.role}</p>
          </div>
          <div>
            <p className="label-uppercase text-muted-foreground">Joined</p>
            <p className="font-display text-2xl mt-1">
              {user?.created_at ? new Date(user.created_at).toLocaleDateString() : "—"}
            </p>
          </div>
        </div>

        <Button onClick={() => { logout(); navigate("/"); }} data-testid="profile-logout-btn"
          variant="outline" className="mt-8 rounded-md label-uppercase">
          <LogOut className="h-4 w-4 mr-2" /> Sign out
        </Button>
      </div>
    </div>
  );
}
