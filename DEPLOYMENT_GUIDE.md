# FitPulse Deployment Guide

Follow these steps to deploy **FitPulse** to the cloud for free.

## Phase 1: Database (MongoDB Atlas)
1.  Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and sign up for a free account.
2.  Create a new **Free M0 Cluster**.
3.  In **Database Access**, create a user (e.g., `fitpulse_user`) and save the password.
4.  In **Network Access**, add IP address `0.0.0.0/0` (to allow connections from your cloud servers).
5.  Click **Connect** -> **Drivers** -> Copy the **Connection String**.
    *   It looks like: `mongodb+srv://fitpulse_user:<password>@cluster0.xxxx.mongodb.net/?retryWrites=true&w=majority`
    *   **Action**: Replace `<password>` with your real password and save this string.

---

## Phase 2: Backend (Render)
1.  Push your code to a **GitHub repository**.
2.  Go to [Render.com](https://render.com) and sign up.
3.  Click **New +** -> **Web Service**.
4.  Connect your GitHub repo.
5.  Configure the service:
    *   **Name**: `fitpulse-backend`
    *   **Root Directory**: `backend`
    *   **Runtime**: `Python 3`
    *   **Build Command**: `pip install -r requirements.txt`
    *   **Start Command**: `uvicorn server:app --host 0.0.0.0 --port $PORT`
6.  Click **Advanced** -> **Add Environment Variable**:
    *   `MONGO_URL`: (Your MongoDB string from Phase 1)
    *   `DB_NAME`: `fitpulse_db`
    *   `JWT_SECRET`: (Generate a random string, e.g., `my_super_secret_key`)
    *   `ADMIN_EMAIL`: `admin@fitpulse.com`
    *   `ADMIN_PASSWORD`: (Choose a strong admin password)
7.  Click **Create Web Service**. Wait for it to deploy.
8.  **Action**: Copy the URL Render gives you (e.g., `https://fitpulse-backend.onrender.com`).

---

## Phase 3: Frontend (Vercel)
1.  Go to [Vercel.com](https://vercel.com) and sign up.
2.  Click **Add New** -> **Project**.
3.  Import your GitHub repo.
4.  Configure the project:
    *   **Root Directory**: `frontend`
    *   **Framework Preset**: `Vite` (it should auto-detect)
5.  Add **Environment Variables**:
    *   `VITE_BACKEND_URL`: (The backend URL from Phase 2, e.g., `https://fitpulse-backend.onrender.com`)
6.  Click **Deploy**.

---

## Phase 4: Final Connection (CORS)
1.  Once your frontend is deployed, copy its URL (e.g., `https://fitpulse.vercel.app`).
2.  Go back to your **Render Dashboard** (Backend service).
3.  Go to **Environment** settings.
4.  Add/Update the `CORS_ORIGINS` variable:
    *   `CORS_ORIGINS`: `https://fitpulse.vercel.app` (Your frontend URL)
5.  Render will auto-redeploy.

**Congratulations! Your app is now live.**
