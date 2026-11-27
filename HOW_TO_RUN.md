# How to Run SEISMICA

Follow these quick commands to spin up the SEISMICA Command Center locally.

## 📋 Prerequisites
- **Node.js** ≥ 18.0.0
- **npm** ≥ 9.0.0

---

## ⚡ Setup & Run Commands

### 1. Install Dependencies

You need to install packages for both the backend and frontend.

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

---

### 2. Set Up Environment Variables (Backend)

Ensure the default configuration file exists:

```bash
cd ../backend
cp .env.example .env
```

---

### 3. Start the Servers

To run the application, start the backend API server and frontend application server in separate terminal windows or panes:

#### 🖥️ Terminal 1: Start Backend API
```bash
cd backend
npm run dev
```
*The backend server will run on **http://localhost:5000***.

#### 🖥️ Terminal 2: Start Frontend Dashboard
```bash
cd frontend
npm start
```
*The React application will build and automatically open in your default browser at **http://localhost:3000***.

---

### 🕹️ Usage Instructions

1. Adjust the **Magnitude Slider** or **Timeframe buttons** in the Left Control Matrix.
2. Select desired **Drone Parameters**.
3. Click the **DISPATCH DRONE** button.
4. Watch the map populate with the color-synchronized seismic markers and optimized TSP reconnaissance route.

## Research planning modules

The top navigation keeps **EPICENTER ROUTING** separate from **SEARCH COVERAGE**, **ROUTE ANALYSIS**, and **MISSIONS**.

- In **SEARCH COVERAGE**, select an earthquake risk anchor (optional), click **SELECT REGION ON MAP**, then click two map corners to define a rectangle. Choose grid and energy assumptions before generating a plan.
- In **ROUTE ANALYSIS**, dispatch at least two epicenter waypoints first; then adjust the objective and energy weights and compare candidates.
- In **MISSIONS**, select a saved mission to assign the simulated UAV, advance search progress, create reproducible candidate reports, verify a candidate, and replan the remaining cells.

Mission records are stored locally in `backend/data/missions.json`. Set `SEISMICA_MISSIONS_FILE` to an alternate JSON path when running the backend if desired. These flows are planning simulations; they do not control a real aircraft or detect real survivors.

## Tests

```bash
cd backend
npm test

cd ../frontend
npm test -- --watchAll=false
npm run build
```
