import React from "react";
import { Link } from "react-router-dom";
import { Clock, Flame } from "lucide-react";

const difficultyColor = {
  beginner: "text-emerald-400",
  intermediate: "text-amber-400",
  advanced: "text-primary",
};

export default function WorkoutCard({ workout }) {
  return (
    <Link to={`/workouts/${workout.id}`} data-testid={`workout-card-${workout.id}`}
      className="group tact-card overflow-hidden block transition-transform duration-200 hover:-translate-y-1">
      <div className="relative aspect-video overflow-hidden">
        <img src={workout.thumbnail} alt={workout.title}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 gradient-fade-bottom" />
        <div className="absolute top-3 left-3">
          <span className={`label-uppercase ${difficultyColor[workout.difficulty] || "text-white"} bg-black/60 px-2 py-1 rounded-sm`}>
            {workout.difficulty}
          </span>
        </div>
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-white">
          <Clock className="h-3.5 w-3.5" />
          <span className="label-uppercase">{workout.duration} min</span>
        </div>
        <div className="absolute bottom-3 right-3 flex items-center gap-1 text-white">
          <Flame className="h-3.5 w-3.5 text-primary" />
          <span className="label-uppercase">{workout.category.replace("_", " ")}</span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="font-display text-xl leading-none mb-1 group-hover:text-primary transition-colors duration-200">
          {workout.title}
        </h3>
        <p className="text-xs text-muted-foreground mt-2">By {workout.trainer}</p>
      </div>
    </Link>
  );
}
