import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api, CATEGORIES } from "../lib/api";
import WorkoutCard from "../components/WorkoutCard";
import { Button } from "../components/ui/button";
import { Search, Filter } from "lucide-react";

export default function Workouts() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [workouts, setWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const category = searchParams.get("category") || "all";
  const search = searchParams.get("search") || "";

  useEffect(() => {
    setLoading(true);
    let url = "/workouts?limit=100";
    if (category !== "all") url += `&category=${category}`;
    if (search) url += `&search=${search}`;
    
    api.get(url).then((r) => {
      setWorkouts(r.data);
      setLoading(false);
    });
  }, [category, search]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12" data-testid="workouts-page">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span className="label-uppercase text-primary">Workout Library</span>
          <h1 className="font-display text-5xl mt-2">CHOOSE YOUR CHALLENGE</h1>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search workouts..."
              className="tact-border bg-background rounded-md pl-10 pr-4 py-2 text-sm w-full md:w-64"
              value={search}
              onChange={(e) => setSearchParams({ category, search: e.target.value })}
            />
          </div>
        </div>
      </div>

      <div className="flex gap-2 mt-10 overflow-x-auto pb-4 no-scrollbar">
        <Button
          variant={category === "all" ? "default" : "outline"}
          onClick={() => setSearchParams({ category: "all", search })}
          className="rounded-md label-uppercase whitespace-nowrap"
        >
          All
        </Button>
        {CATEGORIES.map((c) => (
          <Button
            key={c.key}
            variant={category === c.key ? "default" : "outline"}
            onClick={() => setSearchParams({ category: c.key, search })}
            className="rounded-md label-uppercase whitespace-nowrap"
          >
            {c.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center uppercase tracking-widest text-muted-foreground">Loading workouts...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-6">
          {workouts.map((w) => (
            <WorkoutCard key={w.id} workout={w} />
          ))}
          {workouts.length === 0 && (
            <div className="col-span-full py-20 text-center tact-card">
              <p className="text-muted-foreground">No workouts found matching your criteria.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
