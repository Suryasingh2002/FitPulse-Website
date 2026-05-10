"""FitPulse — Fitness app backend (FastAPI + MongoDB)."""
from dotenv import load_dotenv
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

import os
import uuid
import logging
from datetime import datetime, timezone, timedelta
from typing import List, Optional
from collections import defaultdict

from fastapi import FastAPI, APIRouter, Depends, HTTPException, Query
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field

from auth import (
    hash_password,
    verify_password,
    create_access_token,
    get_current_user,
    require_roles,
)
from seed_data import seed_content

# -------------------- DB --------------------
mongo_url = os.environ["MONGO_URL"]
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ["DB_NAME"]]

# -------------------- App --------------------
app = FastAPI(title="FitPulse API")
app.state.db = db
api = APIRouter(prefix="/api")

logger = logging.getLogger("fitpulse")
logging.basicConfig(level=logging.INFO)


# -------------------- Models --------------------
class RegisterIn(BaseModel):
    name: str = Field(min_length=1, max_length=80)
    email: EmailStr
    password: str = Field(min_length=6, max_length=128)


class LoginIn(BaseModel):
    email: EmailStr
    password: str


class WorkoutIn(BaseModel):
    title: str
    category: str
    duration: int
    difficulty: str
    trainer: str
    video_url: str
    thumbnail: str
    description: str
    goal: Optional[str] = None


class ChallengeIn(BaseModel):
    title: str
    days: int
    category: str
    difficulty: str
    description: str
    cover_image: str
    badge_image: Optional[str] = None


class DietPlanIn(BaseModel):
    title: str
    type: str
    calories: int
    duration_weeks: int
    description: str
    thumbnail: str


def public_user(u: dict) -> dict:
    return {k: u.get(k) for k in ["id", "name", "email", "role", "created_at", "avatar"]}


# -------------------- Auth --------------------
@api.post("/auth/register")
async def register(body: RegisterIn):
    email = body.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(status_code=400, detail="Email already registered")
    user = {
        "id": str(uuid.uuid4()),
        "name": body.name,
        "email": email,
        "password_hash": hash_password(body.password),
        "role": "user",
        "avatar": None,
        "created_at": datetime.now(timezone.utc).isoformat(),
        "bookmarks": [],
    }
    await db.users.insert_one(user)
    token = create_access_token(user["id"], user["email"], user["role"])
    return {"token": token, "user": public_user(user)}


@api.post("/auth/login")
async def login(body: LoginIn):
    email = body.email.lower()
    user = await db.users.find_one({"email": email})
    if not user or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    token = create_access_token(user["id"], user["email"], user["role"])
    return {"token": token, "user": public_user(user)}


@api.get("/auth/me")
async def me(user=Depends(get_current_user)):
    return public_user(user)


# -------------------- Workouts --------------------
@api.get("/workouts")
async def list_workouts(
    category: Optional[str] = None,
    difficulty: Optional[str] = None,
    max_duration: Optional[int] = None,
    goal: Optional[str] = None,
    search: Optional[str] = None,
    limit: int = Query(50, ge=1, le=100),
):
    q: dict = {}
    if category:
        q["category"] = category
    if difficulty:
        q["difficulty"] = difficulty
    if goal:
        q["goal"] = goal
    if max_duration:
        q["duration"] = {"$lte": max_duration}
    if search:
        q["title"] = {"$regex": search, "$options": "i"}
    items = await db.workouts.find(q, {"_id": 0}).to_list(limit)
    return items


@api.get("/workouts/trending")
async def trending_workouts(limit: int = 6):
    items = await db.workouts.find({}, {"_id": 0}).sort("views", -1).to_list(limit)
    return items


@api.get("/workouts/{wid}")
async def get_workout(wid: str):
    w = await db.workouts.find_one({"id": wid}, {"_id": 0})
    if not w:
        raise HTTPException(status_code=404, detail="Workout not found")
    await db.workouts.update_one({"id": wid}, {"$inc": {"views": 1}})
    w["views"] = w.get("views", 0) + 1
    return w


# -------------------- Bookmarks --------------------
class BookmarkIn(BaseModel):
    workout_id: str


@api.post("/users/me/bookmarks")
async def add_bookmark(body: BookmarkIn, user=Depends(get_current_user)):
    await db.users.update_one({"id": user["id"]}, {"$addToSet": {"bookmarks": body.workout_id}})
    return {"ok": True}


@api.delete("/users/me/bookmarks/{workout_id}")
async def remove_bookmark(workout_id: str, user=Depends(get_current_user)):
    await db.users.update_one({"id": user["id"]}, {"$pull": {"bookmarks": workout_id}})
    return {"ok": True}


@api.get("/users/me/bookmarks")
async def my_bookmarks(user=Depends(get_current_user)):
    u = await db.users.find_one({"id": user["id"]}, {"_id": 0, "bookmarks": 1})
    ids = (u or {}).get("bookmarks", [])
    if not ids:
        return []
    items = await db.workouts.find({"id": {"$in": ids}}, {"_id": 0}).to_list(100)
    return items


# -------------------- Progress --------------------
class ProgressIn(BaseModel):
    workout_id: str
    duration: int


@api.post("/users/me/progress")
async def log_progress(body: ProgressIn, user=Depends(get_current_user)):
    entry = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "workout_id": body.workout_id,
        "duration": body.duration,
        "date": datetime.now(timezone.utc).isoformat(),
    }
    await db.progress.insert_one(entry)
    return {"ok": True, "id": entry["id"]}


@api.get("/users/me/stats")
async def my_stats(user=Depends(get_current_user)):
    entries = await db.progress.find({"user_id": user["id"]}, {"_id": 0}).sort("date", -1).to_list(500)
    total_minutes = sum(e.get("duration", 0) for e in entries)
    total_workouts = len(entries)

    by_day = defaultdict(int)
    for e in entries:
        day = e["date"][:10]
        by_day[day] += e.get("duration", 0)

    today = datetime.now(timezone.utc).date()
    last7 = []
    for i in range(6, -1, -1):
        d = (today - timedelta(days=i)).isoformat()
        last7.append({"date": d, "minutes": by_day.get(d, 0)})

    streak = 0
    for i in range(0, 365):
        d = (today - timedelta(days=i)).isoformat()
        if by_day.get(d, 0) > 0:
            streak += 1
        else:
            break

    joined = await db.user_challenges.count_documents({"user_id": user["id"]})

    return {
        "total_workouts": total_workouts,
        "total_minutes": total_minutes,
        "streak": streak,
        "joined_challenges": joined,
        "last7": last7,
        "recent": entries[:10],
    }


# -------------------- Challenges --------------------
@api.get("/challenges")
async def list_challenges():
    return await db.challenges.find({}, {"_id": 0}).to_list(100)


@api.get("/challenges/{cid}")
async def get_challenge(cid: str):
    c = await db.challenges.find_one({"id": cid}, {"_id": 0})
    if not c:
        raise HTTPException(status_code=404, detail="Challenge not found")
    return c


@api.post("/challenges/{cid}/join")
async def join_challenge(cid: str, user=Depends(get_current_user)):
    c = await db.challenges.find_one({"id": cid})
    if not c:
        raise HTTPException(status_code=404, detail="Challenge not found")
    existing = await db.user_challenges.find_one({"user_id": user["id"], "challenge_id": cid}, {"_id": 0})
    if existing:
        return existing
    entry = {
        "id": str(uuid.uuid4()),
        "user_id": user["id"],
        "challenge_id": cid,
        "days_completed": [],
        "total_days": c["days"],
        "joined_at": datetime.now(timezone.utc).isoformat(),
        "completed": False,
    }
    await db.user_challenges.insert_one(entry)
    entry.pop("_id", None)
    return entry


class DayIn(BaseModel):
    day: int


@api.post("/challenges/{cid}/progress")
async def mark_day(cid: str, body: DayIn, user=Depends(get_current_user)):
    uc = await db.user_challenges.find_one({"user_id": user["id"], "challenge_id": cid})
    if not uc:
        raise HTTPException(status_code=404, detail="Join the challenge first")
    days = set(uc.get("days_completed", []))
    days.add(body.day)
    days_list = sorted(days)
    completed = len(days_list) >= uc["total_days"]
    await db.user_challenges.update_one(
        {"id": uc["id"]},
        {"$set": {"days_completed": days_list, "completed": completed}},
    )
    uc["days_completed"] = days_list
    uc["completed"] = completed
    uc.pop("_id", None)
    return uc


@api.get("/users/me/challenges")
async def my_challenges(user=Depends(get_current_user)):
    entries = await db.user_challenges.find({"user_id": user["id"]}, {"_id": 0}).to_list(100)
    ids = [e["challenge_id"] for e in entries]
    challenges = {
        c["id"]: c
        for c in await db.challenges.find({"id": {"$in": ids}}, {"_id": 0}).to_list(100)
    }
    for e in entries:
        e["challenge"] = challenges.get(e["challenge_id"])
    return entries


# -------------------- Diet Plans --------------------
@api.get("/diet-plans")
async def get_diet_plans(type: Optional[str] = None):
    query = {}
    if type:
        query["type"] = type
    items = await db.diet_plans.find(query, {"_id": 0}).to_list(100)
    return items


@api.get("/diet-plans/{did}")
async def get_diet_plan(did: str):
    plan = await db.diet_plans.find_one({"id": did}, {"_id": 0})
    if not plan:
        raise HTTPException(status_code=404, detail="Diet plan not found")
    return plan


@api.post("/admin/diet-plans")
async def admin_create_diet_plan(body: DietPlanIn, user=Depends(require_roles(["admin"]))):
    doc = body.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.diet_plans.insert_one(doc)
    doc.pop("_id", None)
    return doc


# -------------------- Admin --------------------
@api.get("/admin/users")
async def admin_users(user=Depends(require_roles(["admin"]))):
    return await db.users.find({}, {"_id": 0, "password_hash": 0}).to_list(1000)


@api.delete("/admin/users/{uid}")
async def admin_delete_user(uid: str, user=Depends(require_roles(["admin"]))):
    if uid == user["id"]:
        raise HTTPException(status_code=400, detail="Cannot delete self")
    res = await db.users.delete_one({"id": uid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="User not found")
    return {"ok": True}


@api.post("/admin/workouts")
async def admin_create_workout(body: WorkoutIn, user=Depends(require_roles(["admin", "trainer"]))):
    doc = body.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    doc["views"] = 0
    await db.workouts.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.put("/admin/workouts/{wid}")
async def admin_update_workout(wid: str, body: WorkoutIn, user=Depends(require_roles(["admin", "trainer"]))):
    res = await db.workouts.update_one({"id": wid}, {"$set": body.model_dump()})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Workout not found")
    return await db.workouts.find_one({"id": wid}, {"_id": 0})


@api.delete("/admin/workouts/{wid}")
async def admin_delete_workout(wid: str, user=Depends(require_roles(["admin"]))):
    res = await db.workouts.delete_one({"id": wid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Workout not found")
    return {"ok": True}


@api.post("/admin/challenges")
async def admin_create_challenge(body: ChallengeIn, user=Depends(require_roles(["admin"]))):
    doc = body.model_dump()
    doc["id"] = str(uuid.uuid4())
    doc["created_at"] = datetime.now(timezone.utc).isoformat()
    await db.challenges.insert_one(doc)
    doc.pop("_id", None)
    return doc


@api.delete("/admin/challenges/{cid}")
async def admin_delete_challenge(cid: str, user=Depends(require_roles(["admin"]))):
    res = await db.challenges.delete_one({"id": cid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Challenge not found")
    return {"ok": True}


@api.get("/admin/analytics")
async def admin_analytics(user=Depends(require_roles(["admin"]))):
    total_users = await db.users.count_documents({})
    total_workouts = await db.workouts.count_documents({})
    total_challenges = await db.challenges.count_documents({})
    total_progress = await db.progress.count_documents({})
    joined_challenges = await db.user_challenges.count_documents({})

    top_workouts = await db.workouts.find(
        {}, {"_id": 0, "id": 1, "title": 1, "views": 1, "category": 1}
    ).sort("views", -1).to_list(5)

    pipeline = [{"$group": {"_id": "$category", "count": {"$sum": 1}}}]
    cat_agg = await db.workouts.aggregate(pipeline).to_list(10)
    categories = [{"category": c["_id"], "count": c["count"]} for c in cat_agg]

    return {
        "total_users": total_users,
        "total_workouts": total_workouts,
        "total_challenges": total_challenges,
        "total_sessions_logged": total_progress,
        "joined_challenges": joined_challenges,
        "top_workouts": top_workouts,
        "categories": categories,
    }


# -------------------- Health --------------------
@api.get("/")
async def root():
    return {"name": "FitPulse API", "status": "ok"}


app.include_router(api)

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
async def on_startup():
    await db.users.create_index("email", unique=True)
    await db.workouts.create_index("category")
    await db.user_challenges.create_index([("user_id", 1), ("challenge_id", 1)])

    admin_email = os.environ.get("ADMIN_EMAIL", "admin@fitpulse.com").lower()
    admin_password = os.environ.get("ADMIN_PASSWORD", "admin123")
    existing = await db.users.find_one({"email": admin_email})
    if not existing:
        await db.users.insert_one({
            "id": str(uuid.uuid4()),
            "name": "Admin",
            "email": admin_email,
            "password_hash": hash_password(admin_password),
            "role": "admin",
            "avatar": None,
            "created_at": datetime.now(timezone.utc).isoformat(),
            "bookmarks": [],
        })
        logger.info("Seeded admin user: %s", admin_email)
    else:
        if not verify_password(admin_password, existing["password_hash"]):
            await db.users.update_one(
                {"email": admin_email},
                {"$set": {"password_hash": hash_password(admin_password), "role": "admin"}},
            )

    await seed_content(db)
    logger.info("Startup complete")


@app.on_event("shutdown")
async def on_shutdown():
    client.close()
