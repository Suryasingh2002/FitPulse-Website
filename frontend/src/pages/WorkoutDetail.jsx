import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api, categoryLabel } from "../lib/api";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "../components/ui/button";
import { Bookmark, Check, Clock, User as UserIcon, ArrowLeft, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function WorkoutDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const [workout, setWorkout] = useState(null);
  const [bookmarked, setBookmarked] = useState(false);
  const [logging, setLogging] = useState(false);

  useEffect(() => {
    api.get(`/workouts/${id}`).then((r) => setWorkout(r.data));
    if (user) {
      api.get("/users/me/bookmarks").then((r) => {
        setBookmarked(r.data.some((w) => w.id === id));
      });
    }
  }, [id, user]);

  async function toggleBookmark() {
    if (!user) { toast.error("Sign in to bookmark workouts"); return; }
    try {
      if (bookmarked) {
        await api.delete(`/users/me/bookmarks/${id}`);
        setBookmarked(false);
        toast.success("Bookmark removed");
      } else {
        await api.post("/users/me/bookmarks", { workout_id: id });
        setBookmarked(true);
        toast.success("Bookmarked");
      }
    } catch { toast.error("Something went wrong"); }
  }

  async function completeWorkout() {
    if (!user) { toast.error("Sign in to track progress"); return; }
    setLogging(true);
    try {
      await api.post("/users/me/progress", { workout_id: id, duration: workout.duration });
      toast.success(`Nice! +${workout.duration} min logged`);
    } catch { toast.error("Could not log session"); }
    finally { setLogging(false); }
  }

  if (!workout) {
    return <div className="min-h-screen flex items-center justify-center">
      <p className="label-uppercase text-muted-foreground">Loading...</p>
    </div>;
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-10" data-testid="workout-detail-page">
      <Link to="/workouts" className="inline-flex items-center label-uppercase text-muted-foreground hover:text-foreground mb-6"
        data-testid="back-to-workouts">
        <ArrowLeft className="h-4 w-4 mr-2" /> Back to workouts
      </Link>

      <div className="tact-card overflow-hidden">
        <div className="aspect-video bg-black">
          <iframe className="w-full h-full" src={workout.video_url} title={workout.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen data-testid="workout-video-iframe" />
        </div>
        <div className="p-8">
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="label-uppercase tact-border px-3 py-1 rounded-sm">{categoryLabel(workout.category)}</span>
            <span className="label-uppercase tact-border px-3 py-1 rounded-sm">{workout.difficulty}</span>
            <span className="label-uppercase tact-border px-3 py-1 rounded-sm flex items-center gap-1.5">
              <Clock className="h-3 w-3" /> {workout.duration} MIN
            </span>
          </div>
          <h1 className="font-display text-5xl leading-none">{workout.title}</h1>
          <div className="flex items-center gap-2 mt-3 text-sm text-muted-foreground">
            <UserIcon className="h-4 w-4" /> {workout.trainer}
          </div>
          <p className="mt-6 text-foreground/80 leading-relaxed">{workout.description}</p>

          <div className="flex flex-wrap gap-3 mt-8">
            <Button onClick={completeWorkout} disabled={logging} data-testid="complete-workout-btn"
              className="rounded-md bg-primary hover:bg-primary/90 text-primary-foreground label-uppercase h-11 px-6">
              <CheckCircle2 className="h-4 w-4 mr-2" /> {logging ? "Logging..." : "Mark Complete"}
            </Button>
            <Button onClick={toggleBookmark} variant="outline" data-testid="bookmark-btn"
              className="rounded-md label-uppercase h-11 px-6">
              {bookmarked ? <><Check className="h-4 w-4 mr-2 text-primary" /> Saved</> : <><Bookmark className="h-4 w-4 mr-2" /> Save</>}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
