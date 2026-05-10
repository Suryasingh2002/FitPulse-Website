import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import ChallengeCard from "../components/ChallengeCard";
import { useAuth } from "../contexts/AuthContext";

export default function Challenges() {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState([]);
  const [myProgress, setMyProgress] = useState({});

  useEffect(() => {
    api.get("/challenges").then((r) => setChallenges(r.data));
    if (user) {
      api.get("/users/me/challenges").then((r) => {
        const map = {};
        r.data.forEach((p) => { map[p.challenge_id] = p; });
        setMyProgress(map);
      });
    }
  }, [user]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12" data-testid="challenges-page">
      <span className="label-uppercase text-primary">Challenges</span>
      <h1 className="font-display text-5xl mt-2">FORGE THE STREAK.</h1>
      <p className="text-muted-foreground mt-3 max-w-xl">
        Multi-day commitments designed to build the habit. Pick one. Show up. Win.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-12">
        {challenges.map((c) => (
          <ChallengeCard key={c.id} challenge={c} progress={myProgress[c.id]} />
        ))}
      </div>
    </div>
  );
}
