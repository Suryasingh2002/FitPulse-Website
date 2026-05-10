"""Seed sample workouts and challenges (idempotent)."""
from datetime import datetime, timezone
import uuid

SAMPLE_WORKOUTS = [
    {"title": "Full Body HIIT Blast", "category": "weight_loss", "duration": 25, "difficulty": "intermediate", "trainer": "Coach Maya", "video_url": "https://www.youtube.com/embed/ml6cT4AZdqI", "thumbnail": "https://images.pexels.com/photos/35439074/pexels-photo-35439074.jpeg", "description": "A 25-minute high intensity interval workout torching calories and building endurance. No equipment required.", "goal": "burn_fat"},
    {"title": "Beginner Fat Burn", "category": "weight_loss", "duration": 20, "difficulty": "beginner", "trainer": "Coach Leo", "video_url": "https://www.youtube.com/embed/UBMk30rjy0o", "thumbnail": "https://images.unsplash.com/photo-1758599878908-596c2042f563", "description": "Gentle yet effective fat-burning routine made for beginners. Low impact, high reward.", "goal": "burn_fat"},
    {"title": "Upper Body Strength", "category": "muscle_gain", "duration": 40, "difficulty": "advanced", "trainer": "Coach Rhea", "video_url": "https://www.youtube.com/embed/3p8EBPVZ2Iw", "thumbnail": "https://images.unsplash.com/photo-1734189605012-f03d97a4d98f", "description": "Sculpt chest, shoulders, arms and back with compound lifts. Dumbbells recommended.", "goal": "build_muscle"},
    {"title": "Leg Day Annihilation", "category": "muscle_gain", "duration": 45, "difficulty": "advanced", "trainer": "Coach Dev", "video_url": "https://www.youtube.com/embed/RjexvOAsVtI", "thumbnail": "https://images.pexels.com/photos/29392546/pexels-photo-29392546.jpeg", "description": "Brutal lower-body session with squats, lunges and posterior chain work.", "goal": "build_muscle"},
    {"title": "Core Crusher", "category": "muscle_gain", "duration": 15, "difficulty": "intermediate", "trainer": "Coach Aria", "video_url": "https://www.youtube.com/embed/DHD1-2P94DI", "thumbnail": "https://images.pexels.com/photos/35439074/pexels-photo-35439074.jpeg", "description": "15 minutes of planks, twists, and hollow holds to carve a strong midsection.", "goal": "build_muscle"},
    {"title": "Home Cardio Quickie", "category": "home_workout", "duration": 15, "difficulty": "beginner", "trainer": "Coach Maya", "video_url": "https://www.youtube.com/embed/VHyGqsPOUHs", "thumbnail": "https://images.unsplash.com/photo-1758599878908-596c2042f563", "description": "No-equipment cardio routine you can do anywhere. Perfect for busy days.", "goal": "endurance"},
    {"title": "Apartment Friendly Strength", "category": "home_workout", "duration": 30, "difficulty": "intermediate", "trainer": "Coach Leo", "video_url": "https://www.youtube.com/embed/vc1E5CfRfos", "thumbnail": "https://images.unsplash.com/photo-1758599878908-596c2042f563", "description": "Quiet, low-impact strength session designed for small spaces.", "goal": "build_muscle"},
    {"title": "Morning Yoga Flow", "category": "yoga", "duration": 20, "difficulty": "beginner", "trainer": "Coach Priya", "video_url": "https://www.youtube.com/embed/v7AYKMP6rOE", "thumbnail": "https://images.unsplash.com/photo-1758599879024-7379d769f664", "description": "Wake up your body with this gentle flow. Improves mobility and mindfulness.", "goal": "flexibility"},
    {"title": "Power Yoga Burn", "category": "yoga", "duration": 35, "difficulty": "intermediate", "trainer": "Coach Priya", "video_url": "https://www.youtube.com/embed/Eml2xnoLpYE", "thumbnail": "https://images.unsplash.com/photo-1758599879024-7379d769f664", "description": "A dynamic, sweat-inducing yoga session that builds both strength and flexibility.", "goal": "flexibility"},
    {"title": "Evening Stretch & Unwind", "category": "yoga", "duration": 15, "difficulty": "beginner", "trainer": "Coach Aria", "video_url": "https://www.youtube.com/embed/sTANio_2E0Q", "thumbnail": "https://images.unsplash.com/photo-1758599879024-7379d769f664", "description": "Slow down and release the tension of the day. Ideal before bed.", "goal": "flexibility"},
    {"title": "20-Min Fat Torcher", "category": "weight_loss", "duration": 20, "difficulty": "intermediate", "trainer": "Coach Dev", "video_url": "https://www.youtube.com/embed/ZVT0dAqTRxE", "thumbnail": "https://images.pexels.com/photos/35439074/pexels-photo-35439074.jpeg", "description": "High-output intervals to maximise calorie burn in minimal time.", "goal": "burn_fat"},
    {"title": "Push-Pull Hypertrophy", "category": "muscle_gain", "duration": 50, "difficulty": "advanced", "trainer": "Coach Rhea", "video_url": "https://www.youtube.com/embed/IODxDxX7oi4", "thumbnail": "https://images.unsplash.com/photo-1734189605012-f03d97a4d98f", "description": "Classic push-pull split with progressive overload focus for serious gains.", "goal": "build_muscle"},
]

SAMPLE_CHALLENGES = [
    {"title": "7-Day Kickstart", "days": 7, "category": "weight_loss", "difficulty": "beginner", "description": "A gentle week-long introduction to daily movement. Build the habit, feel the shift.", "cover_image": "https://images.pexels.com/photos/35439074/pexels-photo-35439074.jpeg", "badge_image": "https://static.prod-images.emergentagent.com/jobs/44d10b60-cbe4-4eda-a435-25b2523e8583/images/00956ab7b7f3c85aa472755f4cffb24592c241b20872c2fe6b4b04f5d3b07fbe.png"},
    {"title": "14-Day Shred", "days": 14, "category": "weight_loss", "difficulty": "intermediate", "description": "Two weeks of focused workouts to ignite fat loss and reveal definition.", "cover_image": "https://images.unsplash.com/photo-1734189605012-f03d97a4d98f", "badge_image": "https://static.prod-images.emergentagent.com/jobs/44d10b60-cbe4-4eda-a435-25b2523e8583/images/00956ab7b7f3c85aa472755f4cffb24592c241b20872c2fe6b4b04f5d3b07fbe.png"},
    {"title": "30-Day Transformation", "days": 30, "category": "muscle_gain", "difficulty": "advanced", "description": "A serious one-month commitment to build strength, endurance, and discipline.", "cover_image": "https://images.pexels.com/photos/29392546/pexels-photo-29392546.jpeg", "badge_image": "https://static.prod-images.emergentagent.com/jobs/44d10b60-cbe4-4eda-a435-25b2523e8583/images/dd830275dbeb4f80978910f2e59c7d7ec28ea18d35c1ada1fc40fcb44d0c31a1.png"},
]

SAMPLE_DIET_PLANS = [
    {
        "title": "Lean Muscle Keto",
        "type": "Muscle Gain",
        "calories": 2800,
        "duration_weeks": 4,
        "thumbnail": "https://images.unsplash.com/photo-1547592166-23ac45744acd",
        "description": "High-protein, low-carb plan designed to build lean tissue while staying shredded."
    },
    {
        "title": "Fat Loss Vegan",
        "type": "Weight Loss",
        "calories": 1800,
        "duration_weeks": 8,
        "thumbnail": "https://images.unsplash.com/photo-1512621776951-a57141f2eefd",
        "description": "Plant-based nutrient-dense meals focused on satiety and metabolic health."
    }
]


async def seed_content(db):
    if await db.workouts.count_documents({}) == 0:
        for w in SAMPLE_WORKOUTS:
            doc = dict(w)
            doc["id"] = str(uuid.uuid4())
            doc["created_at"] = datetime.now(timezone.utc).isoformat()
            doc["views"] = 0
            await db.workouts.insert_one(doc)
    if await db.challenges.count_documents({}) == 0:
        for c in SAMPLE_CHALLENGES:
            doc = dict(c)
            doc["id"] = str(uuid.uuid4())
            doc["created_at"] = datetime.now(timezone.utc).isoformat()
            await db.challenges.insert_one(doc)
    if await db.diet_plans.count_documents({}) == 0:
        for d in SAMPLE_DIET_PLANS:
            doc = dict(d)
            doc["id"] = str(uuid.uuid4())
            doc["created_at"] = datetime.now(timezone.utc).isoformat()
            await db.diet_plans.insert_one(doc)


if __name__ == "__main__":
    import asyncio
    import os
    from motor.motor_asyncio import AsyncIOMotorClient
    from dotenv import load_dotenv

    load_dotenv()
    
    async def run_seed():
        mongo_url = os.environ.get("MONGO_URL")
        db_name = os.environ.get("DB_NAME")
        print(f"Connecting to {db_name}...")
        client = AsyncIOMotorClient(mongo_url)
        db = client[db_name]
        await seed_content(db)
        print("Seeding complete!")

    asyncio.run(run_seed())
