import React from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useTheme } from "../contexts/ThemeContext";
import { Button } from "./ui/button";
import { Flame, Sun, Moon, LogOut, LayoutDashboard, ShieldCheck, User as UserIcon } from "lucide-react";
import {
  DropdownMenu, DropdownMenuTrigger, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuSeparator, DropdownMenuLabel,
} from "./ui/dropdown-menu";

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggle } = useTheme();
  const navigate = useNavigate();

  const navLinkCls = ({ isActive }) =>
    `label-uppercase transition-colors duration-200 ${
      isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-6 flex h-16 items-center justify-between">
        <Link to="/" data-testid="navbar-logo" className="flex items-center gap-2">
          <Flame className="h-6 w-6 text-primary" />
          <span className="font-display text-xl tracking-tight">FITPULSE</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8">
          <NavLink to="/workouts" className={navLinkCls} data-testid="nav-workouts">Workouts</NavLink>
          <NavLink to="/challenges" className={navLinkCls} data-testid="nav-challenges">Challenges</NavLink>
          <NavLink to="/diet-plans" className={navLinkCls} data-testid="nav-diet-plans">Diet Plans</NavLink>
          {user && <NavLink to="/dashboard" className={navLinkCls} data-testid="nav-dashboard">Dashboard</NavLink>}
        </nav>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" onClick={toggle} data-testid="theme-toggle"
            className="rounded-md" aria-label="Toggle theme">
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          {!user ? (
            <>
              <Button variant="ghost" onClick={() => navigate("/login")} data-testid="nav-login-btn"
                className="rounded-md label-uppercase">Sign in</Button>
              <Button onClick={() => navigate("/register")} data-testid="nav-register-btn"
                className="rounded-md bg-primary hover:bg-primary/90 text-primary-foreground label-uppercase">
                Join Now
              </Button>
            </>
          ) : (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" data-testid="user-menu-trigger"
                  className="rounded-md flex items-center gap-2">
                  <div className="h-8 w-8 rounded-md bg-primary/15 text-primary flex items-center justify-center">
                    <UserIcon className="h-4 w-4" />
                  </div>
                  <span className="hidden sm:inline text-sm">{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="text-xs uppercase tracking-widest text-muted-foreground">
                  {user.role}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => navigate("/dashboard")} data-testid="menu-dashboard">
                  <LayoutDashboard className="h-4 w-4 mr-2" /> Dashboard
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => navigate("/profile")} data-testid="menu-profile">
                  <UserIcon className="h-4 w-4 mr-2" /> Profile
                </DropdownMenuItem>
                {user.role === "admin" && (
                  <DropdownMenuItem onClick={() => navigate("/admin")} data-testid="menu-admin">
                    <ShieldCheck className="h-4 w-4 mr-2" /> Admin
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => { logout(); navigate("/"); }} data-testid="menu-logout">
                  <LogOut className="h-4 w-4 mr-2" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </header>
  );
}
