import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Button } from "../components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "../components/ui/tabs";
import { Trash2, Activity, Users, Dumbbell, Trophy } from "lucide-react";
import { toast } from "sonner";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";

const COLORS = ["#FF3B30", "#3B82F6", "#10B981", "#F59E0B", "#8B5CF6"];

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="tact-card p-5">
      <div className="flex items-center justify-between">
        <span className="label-uppercase text-muted-foreground">{label}</span>
        <Icon className="h-4 w-4 text-primary" />
      </div>
      <p className="font-display text-4xl mt-2 leading-none">{value}</p>
    </div>
  );
}

export default function Admin() {
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [workouts, setWorkouts] = useState([]);
  const [challenges, setChallenges] = useState([]);

  async function refresh() {
    const [a, u, w, c] = await Promise.all([
      api.get("/admin/analytics"),
      api.get("/admin/users"),
      api.get("/workouts?limit=100"),
      api.get("/challenges"),
    ]);
    setAnalytics(a.data); setUsers(u.data); setWorkouts(w.data); setChallenges(c.data);
  }

  useEffect(() => { refresh(); }, []);

  async function deleteUser(id) {
    if (!confirm("Delete user?")) return;
    try { await api.delete(`/admin/users/${id}`); toast.success("User deleted"); refresh(); }
    catch (e) { toast.error(e.response?.data?.detail || "Failed"); }
  }
  async function deleteWorkout(id) {
    if (!confirm("Delete workout?")) return;
    try { await api.delete(`/admin/workouts/${id}`); toast.success("Workout deleted"); refresh(); }
    catch { toast.error("Failed"); }
  }
  async function deleteChallenge(id) {
    if (!confirm("Delete challenge?")) return;
    try { await api.delete(`/admin/challenges/${id}`); toast.success("Challenge deleted"); refresh(); }
    catch { toast.error("Failed"); }
  }

  if (!analytics) {
    return <div className="min-h-screen flex items-center justify-center">
      <p className="label-uppercase text-muted-foreground">Loading...</p>
    </div>;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-10" data-testid="admin-page">
      <span className="label-uppercase text-primary">Admin Panel</span>
      <h1 className="font-display text-5xl mt-2">CONTROL ROOM</h1>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mt-10">
        <Stat icon={Users} label="Users" value={analytics.total_users} />
        <Stat icon={Dumbbell} label="Workouts" value={analytics.total_workouts} />
        <Stat icon={Trophy} label="Challenges" value={analytics.total_challenges} />
        <Stat icon={Activity} label="Sessions" value={analytics.total_sessions_logged} />
        <Stat icon={Trophy} label="Joined" value={analytics.joined_challenges} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
        <div className="tact-card p-6">
          <h2 className="font-display text-2xl mb-4">TOP WORKOUTS BY VIEWS</h2>
          <ul className="space-y-2">
            {analytics.top_workouts.map((w, i) => (
              <li key={w.id} className="flex items-center justify-between text-sm tact-border p-3 rounded-md">
                <span><span className="text-primary font-display text-lg mr-2">{i + 1}</span>{w.title}</span>
                <span className="label-uppercase text-muted-foreground">{w.views || 0} views</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="tact-card p-6">
          <h2 className="font-display text-2xl mb-4">CATEGORY DISTRIBUTION</h2>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={analytics.categories} dataKey="count" nameKey="category"
                outerRadius={80} label={(e) => e.category}>
                {analytics.categories.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: "hsl(var(--card))", border: "1px solid hsl(var(--border))", borderRadius: 4 }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <Tabs defaultValue="users" className="mt-12">
        <TabsList className="rounded-md">
          <TabsTrigger value="users" data-testid="tab-users" className="label-uppercase">Users</TabsTrigger>
          <TabsTrigger value="workouts" data-testid="tab-workouts" className="label-uppercase">Workouts</TabsTrigger>
          <TabsTrigger value="challenges" data-testid="tab-challenges" className="label-uppercase">Challenges</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-4">
          <div className="tact-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="text-left">
                  <th className="p-4 label-uppercase">Name</th>
                  <th className="p-4 label-uppercase">Email</th>
                  <th className="p-4 label-uppercase">Role</th>
                  <th className="p-4 label-uppercase text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="border-t border-border">
                    <td className="p-4">{u.name}</td>
                    <td className="p-4 text-muted-foreground">{u.email}</td>
                    <td className="p-4"><span className="label-uppercase tact-border px-2 py-0.5 rounded-sm">{u.role}</span></td>
                    <td className="p-4 text-right">
                      {u.role !== "admin" && (
                        <Button size="sm" variant="ghost" onClick={() => deleteUser(u.id)}
                          data-testid={`delete-user-${u.id}`}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="workouts" className="mt-4">
          <div className="tact-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="text-left">
                  <th className="p-4 label-uppercase">Title</th>
                  <th className="p-4 label-uppercase">Category</th>
                  <th className="p-4 label-uppercase">Difficulty</th>
                  <th className="p-4 label-uppercase">Duration</th>
                  <th className="p-4 label-uppercase text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {workouts.map((w) => (
                  <tr key={w.id} className="border-t border-border">
                    <td className="p-4">{w.title}</td>
                    <td className="p-4 text-muted-foreground">{w.category}</td>
                    <td className="p-4 text-muted-foreground">{w.difficulty}</td>
                    <td className="p-4 text-muted-foreground">{w.duration} min</td>
                    <td className="p-4 text-right">
                      <Button size="sm" variant="ghost" onClick={() => deleteWorkout(w.id)}
                        data-testid={`delete-workout-${w.id}`}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="challenges" className="mt-4">
          <div className="tact-card overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="text-left">
                  <th className="p-4 label-uppercase">Title</th>
                  <th className="p-4 label-uppercase">Days</th>
                  <th className="p-4 label-uppercase">Difficulty</th>
                  <th className="p-4 label-uppercase text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {challenges.map((c) => (
                  <tr key={c.id} className="border-t border-border">
                    <td className="p-4">{c.title}</td>
                    <td className="p-4 text-muted-foreground">{c.days}</td>
                    <td className="p-4 text-muted-foreground">{c.difficulty}</td>
                    <td className="p-4 text-right">
                      <Button size="sm" variant="ghost" onClick={() => deleteChallenge(c.id)}
                        data-testid={`delete-challenge-${c.id}`}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
