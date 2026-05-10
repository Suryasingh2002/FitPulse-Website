import React from "react";
import { Link } from "react-router-dom";
import { Trophy } from "lucide-react";

export default function ChallengeCard({ challenge, progress }) {
  const pct = progress ? Math.round((progress.days_completed.length / progress.total_days) * 100) : 0;
  return (
    <Link to={`/challenges/${challenge.id}`} data-testid={`challenge-card-${challenge.id}`}
      className="group tact-card overflow-hidden block transition-transform duration-200 hover:-translate-y-1">
      <div className="relative aspect-[16/10] overflow-hidden">
        <img src={challenge.cover_image} alt={challenge.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 gradient-fade-bottom" />
        <div className="absolute top-3 left-3 flex items-center gap-1.5 text-white">
          <Trophy className="h-3.5 w-3.5 text-primary" />
          <span className="label-uppercase">{challenge.days} Days</span>
        </div>
        {progress && (
          <div className="absolute bottom-3 right-3 bg-primary text-primary-foreground px-2 py-1 rounded-sm">
            <span className="label-uppercase">{pct}%</span>
          </div>
        )}
      </div>
      <div className="p-5">
        <h3 className="font-display text-2xl leading-none mb-2 group-hover:text-primary transition-colors duration-200">
          {challenge.title}
        </h3>
        <p className="text-sm text-muted-foreground line-clamp-2">{challenge.description}</p>
      </div>
    </Link>
  );
}
