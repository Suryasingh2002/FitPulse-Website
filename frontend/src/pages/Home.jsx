import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api, CATEGORIES } from "../lib/api";
import WorkoutCard from "../components/WorkoutCard";
import ChallengeCard from "../components/ChallengeCard";
import { Button } from "../components/ui/button";
import { ArrowRight, Play, Trophy, Zap } from "lucide-react";

const HERO_IMG = "https://images.pexels.com/photos/29392546/pexels-photo-29392546.jpeg";

export default function Home() {
  const [workouts, setWorkouts] = useState([]);
  const [challenges, setChallenges] = useState([]);

  useEffect(() => {
    api.get("/workouts?limit=8").then((r) => setWorkouts(r.data));
    api.get("/challenges").then((r) => setChallenges(r.data));
  }, []);

  return (
    <div data-testid="home-page">
      {/* HERO */}
      <section className="relative">
        <div className="absolute inset-0">
          <img src={HERO_IMG} alt="Gym" className="h-full w-full object-cover" />
          <div className="absolute inset-0 bg-black/70" />
        </div>
        <div className="relative max-w-7xl mx-auto px-6 py-28 md:py-40 text-white">
          <span className="label-uppercase text-primary">Performance Fitness Platform</span>
          <h1 className="font-display text-6xl md:text-8xl leading-[0.9] mt-4 max-w-4xl">
            TRAIN LIKE<br/>YOU MEAN IT.
          </h1>
          <p className="mt-6 max-w-xl text-lg text-white/80">
            Guided video workouts, daily challenges, and progress tracking — built for people who don't skip Mondays.
          </p>
          <div className="mt-10 flex gap-4 flex-wrap">
            <Link to="/register">
              <Button data-testid="hero-cta-start" size="lg"
                className="rounded-md bg-primary hover:bg-primary/90 text-primary-foreground label-uppercase h-12 px-8">
                <Play className="h-4 w-4 mr-2" /> Start Training
              </Button>
            </Link>
            <Link to="/workouts">
              <Button data-testid="hero-cta-explore" size="lg" variant="outline"
                className="rounded-md bg-transparent border-white/30 text-white hover:bg-white/10 hover:text-white label-uppercase h-12 px-8">
                Explore Workouts <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
          <div className="mt-16 grid grid-cols-3 gap-8 max-w-xl">
            <Stat k="12+" label="Workouts" />
            <Stat k="3" label="Challenges" />
            <Stat k="∞" label="Sweat" />
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <SectionHead kicker="Categories" title="PICK YOUR LANE" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
          {CATEGORIES.map((c) => (
            <Link key={c.key} to={`/workouts?category=${c.key}`} data-testid={`category-card-${c.key}`}
              className="group relative tact-card overflow-hidden aspect-[3/4]">
              <img src={c.image} alt={c.label}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 gradient-fade-bottom" />
              <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                <h3 className="font-display text-2xl">{c.label.toUpperCase()}</h3>
                <p className="text-xs text-white/70 mt-1">{c.description}</p>
                <div className="mt-4 inline-flex items-center label-uppercase text-primary">
                  Explore <ArrowRight className="h-3 w-3 ml-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* TRENDING */}
      <section className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex items-end justify-between">
          <SectionHead kicker="Trending" title="HOT THIS WEEK" />
          <Link to="/workouts" className="label-uppercase text-primary hover:underline" data-testid="view-all-workouts">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-10">
          {workouts.slice(0, 8).map((w) => (
            <WorkoutCard key={w.id} workout={w} />
          ))}
        </div>
      </section>

      {/* CHALLENGES */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <SectionHead kicker="Challenges" title="MAKE IT A STREAK" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-10">
          {challenges.map((c) => (
            <ChallengeCard key={c.id} challenge={c} />
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="max-w-7xl mx-auto px-6 py-24">
        <div className="tact-card p-12 text-center">
          <Trophy className="h-10 w-10 text-primary mx-auto" />
          <h2 className="font-display text-5xl mt-4">READY TO SWEAT?</h2>
          <p className="text-muted-foreground max-w-md mx-auto mt-4">
            Join FitPulse today. Free forever. No credit card. No gimmicks.
          </p>
          <Link to="/register">
            <Button data-testid="cta-create-account" size="lg"
              className="mt-8 rounded-md bg-primary hover:bg-primary/90 text-primary-foreground label-uppercase h-12 px-10">
              <Zap className="h-4 w-4 mr-2" /> Create Free Account
            </Button>
          </Link>
        </div>
      </section>
    </div>
  );
}

function SectionHead({ kicker, title }) {
  return (
    <div>
      <span className="label-uppercase text-primary">{kicker}</span>
      <h2 className="font-display text-4xl md:text-5xl mt-2">{title}</h2>
    </div>
  );
}

function Stat({ k, label }) {
  return (
    <div>
      <p className="font-display text-4xl md:text-5xl">{k}</p>
      <p className="label-uppercase text-white/60 mt-1">{label}</p>
    </div>
  );
}
