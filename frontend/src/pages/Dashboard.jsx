import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../contexts/AuthContext";
import WorkoutCard from "../components/WorkoutCard";
import ChallengeCard from "../components/ChallengeCard";
import { Activity, Bookmark, Flame, Trophy } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

function StatCard({ icon: Icon, label, value, sub }) {
  return (
    <div className="tact-card p-6">
      <div className="flex items-center justify-between">
        <span className="label-uppercase text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <p className="font-display text-5xl mt-2 leading-none">{value}</p>
      {sub && <p className="text-xs text-muted-foreground mt-2">{sub}</p>}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const [myChallenges, setMyChallenges] = useState([]);

  useEffect(() => {
    api.get("/users/me/stats").then((r) => setStats(r.data));
    api.get("/users/me/bookmarks").then((r) => setBookmarks(r.data));
    api.get("/users/me/challenges").then((r) => setMyChallenges(r.data));
  }, []);

  if (!stats) {
    return <div className="min-h-screen flex items-center justify-center">
      <p className="label-uppercase text-muted-foreground">Loading...</p>
    </div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10" data-testid="dashboard-page">
      <span className="label-uppercase text-primary">Dashboard</span>
      <h1 className="font-display text-5xl mt-2">HEY, {user?.name?.toUpperCase()}.</h1>
      <p className="text-muted-foreground mt-2">Here's where you stand today.</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-10">
        <StatCard icon={Activity} label="Workouts" value={stats.total_workouts} sub="Sessions logged" />
        <StatCard icon={Flame} label="Minutes" value={stats.total_minutes} sub="Total movement" />
        <StatCard icon={Trophy} label="Streak" value={`${stats.streak}d`} sub="Keep it going" />
        <StatCard icon={Bookmark} label="Challenges" value={stats.joined_challenges} sub="Joined" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-10">
        <div className="lg:col-span-2 tact-card p-6">
          <span className="label-uppercase text-muted-foreground">Last 7 Days</span>
          <h2 className="font-display text-3xl mt-1 mb-4">ACTIVITY</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={stats.last7}>
              <CartesianGrid stroke="hsl(var(--border))" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)}
                tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
              <YAxis tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 12 }} />
              <Tooltip contentStyle={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                borderRadius: 4,
              }} />
              <Bar dataKey="minutes" fill="hsl(var(--primary))" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="tact-card p-6">
          <span className="label-uppercase text-muted-foreground">My Challenges</span>
          <h2 className="font-display text-3xl mt-1 mb-4">PROGRESS</h2>
          {myChallenges.length === 0 ? (
            <p className="text-sm text-muted-foreground">No challenges joined yet.{" "}
              <Link to="/challenges" className="text-primary hover:underline">Browse →</Link>
            </p>
          ) : (
            <ul className="space-y-4">
              {myChallenges.map((mc) => {
                const pct = Math.round((mc.days_completed.length / mc.total_days) * 100);
                return (
                  <li key={mc.id}>
                    <Link to={`/challenges/${mc.challenge_id}`}
                      className="block hover:text-primary transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{mc.challenge?.title}</span>
                        <span className="text-xs text-primary">{pct}%</span>
                      </div>
                      <div className="h-1 bg-muted rounded mt-1.5 overflow-hidden">
                        <div className="h-full bg-primary transition-all duration-500" style={{ width: `${pct}%` }} />
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </div>

      {bookmarks.length > 0 && (
        <div className="mt-12">
          <span className="label-uppercase text-primary">Saved</span>
          <h2 className="font-display text-3xl mt-2 mb-6">YOUR BOOKMARKS</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {bookmarks.map((w) => <WorkoutCard key={w.id} workout={w} />)}
          </div>
        </div>
      )}
    </div>
  );
}
