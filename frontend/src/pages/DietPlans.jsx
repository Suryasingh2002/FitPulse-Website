import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Button } from "../components/ui/button";
import { Salad, Flame, Dumbbell } from "lucide-react";

export default function DietPlans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    setLoading(true);
    let url = "/diet-plans";
    if (filter !== "all") url += `?type=${filter}`;
    
    api.get(url).then((r) => {
      setPlans(r.data);
      setLoading(false);
    });
  }, [filter]);

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <span className="label-uppercase text-primary">Nutrition Guide</span>
          <h1 className="font-display text-5xl mt-2 uppercase">Fuel Your Body</h1>
          <p className="text-muted-foreground mt-4 max-w-2xl">
            Customized nutrition plans designed to complement your training and accelerate your results.
          </p>
        </div>
      </div>

      <div className="flex gap-2 mt-10 overflow-x-auto pb-4 no-scrollbar">
        {[
          { label: "All Plans", key: "all", icon: <Salad className="h-4 w-4 mr-2" /> },
          { label: "Weight Loss", key: "Weight Loss", icon: <Flame className="h-4 w-4 mr-2" /> },
          { label: "Muscle Gain", key: "Muscle Gain", icon: <Dumbbell className="h-4 w-4 mr-2" /> },
        ].map((f) => (
          <Button
            key={f.key}
            variant={filter === f.key ? "default" : "outline"}
            onClick={() => setFilter(f.key)}
            className="rounded-md label-uppercase whitespace-nowrap"
          >
            {f.icon}
            {f.label}
          </Button>
        ))}
      </div>

      {loading ? (
        <div className="py-20 text-center uppercase tracking-widest text-muted-foreground">Analyzing Nutrition...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-8">
          {plans.map((p) => (
            <div key={p.id} className="tact-card group cursor-pointer overflow-hidden">
              <div className="aspect-[16/9] relative overflow-hidden">
                <img
                  src={p.thumbnail}
                  alt={p.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute top-4 left-4 bg-background/80 backdrop-blur-md px-3 py-1 rounded-md text-[10px] font-bold tracking-tighter uppercase border border-white/10">
                  {p.type}
                </div>
              </div>
              
              <div className="p-6">
                <h3 className="font-display text-2xl uppercase group-hover:text-primary transition-colors">{p.title}</h3>
                <div className="flex items-center gap-4 mt-4 text-xs text-muted-foreground font-medium uppercase tracking-widest">
                  <span className="flex items-center gap-1">
                    <Flame className="h-3 w-3 text-primary" /> {p.calories} KCAL
                  </span>
                  <span>•</span>
                  <span>{p.duration_weeks} WEEKS</span>
                </div>
                <p className="mt-4 text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                  {p.description}
                </p>
                
                <Button className="w-full mt-6 rounded-md label-uppercase text-xs tracking-widest">
                  View Full Plan
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
