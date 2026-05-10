import React, { useEffect, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { api } from "../lib/api";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "../components/ui/button";
import { ArrowLeft, Trophy, Check } from "lucide-react";
import { toast } from "sonner";

export default function ChallengeDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [challenge, setChallenge] = useState(null);
  const [progress, setProgress] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/challenges/${id}`).then((r) => setChallenge(r.data));
    if (user) {
      api.get("/users/me/challenges").then((r) => {
        const found = r.data.find((p) => p.challenge_id === id);
        setProgress(found || null);
      });
    }
  }, [id, user]);

  async function joinChallenge() {
    if (!user) { navigate("/login"); return; }
    setBusy(true);
    try {
      const { data } = await api.post(`/challenges/${id}/join`);
      setProgress(data);
      toast.success("Challenge joined! Let's go.");
    } catch { toast.error("Could not join challenge"); }
    finally { setBusy(false); }
  }

  async function markDay(day) {
    setBusy(true);
    try {
      const { data } = await api.post(`/challenges/${id}/progress`, { day });
      setProgress(data);
      toast.success(data.completed ? "Challenge complete! Badge earned." : `Day ${day} crushed.`);
    } catch { toast.error("Could not update progress"); }
    finally { setBusy(false); }
  }

  if (!challenge) {
    return <div className="min-h-screen flex items-center justify-center">
      <p className="label-uppercase text-muted-foreground">Loading...</p>
    </div>;
  }

  const completed = new Set(progress?.days_completed || []);
  const pct = progress ? Math.round((progress.days_completed.length / progress.total_days) * 100) : 0;

  return (
    <div className="max-w-6xl mx-auto px-6 py-10" data-testid="challenge-detail-page">
      <Link to="/challenges" className="inline-flex items-center label-uppercase text-muted-foreground hover:text-foreground mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" /> Back to challenges
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 tact-card overflow-hidden">
          <img src={challenge.cover_image} alt={challenge.title} className="w-full aspect-[16/9] object-cover" />
          <div className="p-8">
            <div className="flex flex-wrap gap-2 mb-4">
              <span className="label-uppercase tact-border px-3 py-1 rounded-sm">{challenge.days} DAYS</span>
              <span className="label-uppercase tact-border px-3 py-1 rounded-sm">{challenge.difficulty}</span>
            </div>
            <h1 className="font-display text-5xl">{challenge.title}</h1>
            <p className="mt-6 text-foreground/80">{challenge.description}</p>
          </div>
        </div>

        <div className="tact-card p-6 h-fit">
          {!progress ? (
            <>
              <Trophy className="h-8 w-8 text-primary" />
              <h3 className="font-display text-2xl mt-4">JOIN THE CHALLENGE</h3>
              <p className="text-sm text-muted-foreground mt-2">
                Commit to {challenge.days} days of focused effort. Earn your badge.
              </p>
              <Button onClick={joinChallenge} disabled={busy} data-testid="join-challenge-btn"
                className="w-full mt-6 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground label-uppercase h-11">
                {busy ? "Joining..." : "Join Now"}
              </Button>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between">
                <span className="label-uppercase text-muted-foreground">Progress</span>
                <span className="font-display text-2xl text-primary">{pct}%</span>
              </div>
              <div className="h-1.5 bg-muted rounded mt-2 overflow-hidden">
                <div className="h-full bg-primary transition-all duration-500" style={{ width: `${pct}%` }} />
              </div>
              {progress.completed && (
                <div className="mt-4 p-3 tact-border rounded-md bg-primary/5">
                  <p className="label-uppercase text-primary flex items-center gap-2">
                    <Check className="h-4 w-4" /> Badge earned
                  </p>
                  {challenge.badge_image && (
                    <img src={challenge.badge_image} alt="Badge" className="h-20 mx-auto mt-2" />
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {progress && (
        <div className="mt-10">
          <h2 className="font-display text-3xl mb-4">DAILY PROGRESS</h2>
          <div className="grid grid-cols-5 sm:grid-cols-7 md:grid-cols-10 gap-2">
            {Array.from({ length: challenge.days }).map((_, i) => {
              const day = i + 1;
              const done = completed.has(day);
              return (
                <button key={day} onClick={() => !done && markDay(day)}
                  disabled={done || busy} data-testid={`day-${day}-btn`}
                  className={`aspect-square rounded-md border tact-border flex flex-col items-center justify-center transition-colors duration-200 ${
                    done ? "bg-primary border-primary text-primary-foreground" : "hover:border-primary"
                  }`}>
                  <span className="label-uppercase text-[10px]">Day</span>
                  <span className="font-display text-2xl leading-none">{day}</span>
                  {done && <Check className="h-3 w-3 mt-1" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
