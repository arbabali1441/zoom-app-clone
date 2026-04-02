# Quick Start Guide - A+ Meet

Get up and running with ProConf in 5 minutes!

## Prerequisites Check

```bash
# Check Node.js
node --version  # Should be v14+

# Check npm
npm --version   # Should be v6+

# Check MongoDB
mongosh --version  # Or mongo --version
```

## 1️⃣ Clone & Install (1 minute)

```bash
git clone https://github.com/arbabali1441/pro-video-conferencing.git
cd pro-video-conferencing
npm install
```

## 2️⃣ Setup Database (1 minute)

### Option A: Local MongoDB
```bash
# Start MongoDB in a new terminal
mongod

# The database will be created automatically
```

### Option B: MongoDB Atlas (Cloud)
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create cluster
4. Copy connection string
5. Paste in `.env` file (update MONGODB_URI)

## 3️⃣ Configure Environment (30 seconds)

Create `.env` file:
```bash
cp .env.example .env
```

For local MongoDB, `.env` already has correct settings. Just make sure:
- `MONGODB_URI=mongodb://localhost:27017/pro-video-conference`
- `JWT_SECRET=change_me_in_production`

## 4️⃣ Start Server (30 seconds)

```bash
npm start
```

You should see:
```
╔════════════════════════════════════════╗
║   🎥 Pro Video Conferencing Platform    ║
║   Server running on port 3030          ║
║   Environment: development             ║
╚════════════════════════════════════════╝
```

## 5️⃣ Test It Out!

1. Open http://localhost:3030
2. Click "Start Instant Meeting"
3. Open another browser tab/window to same URL
4. Click the same meeting link
5. Start chatting and video calling! 🎉

---

## 📱 Common Commands

| Command | What it does |
|---------|-------------|
| `npm start` | Start production server |
| `npm run dev` | Start with auto-reload |
| `npm test` | Run tests (not yet implemented) |

---

## 🚨 Common Issues & Fixes

### ❌ "MongoDB connection failed"
```bash
# Make sure MongoDB is running
mongod

# Or check MongoDB Atlas connection string in .env
```

### ❌ "Port 3030 already in use"
```bash
# Change port in .env
PORT=3031

# Or free up port 3030
lsof -i :3030
kill -9 <PID>
```

### ❌ "Camera/Microphone not working"
- Check browser permissions
- Try a different browser
- Refresh the page

### ❌ "import/export errors"
```bash
# Make sure package.json has "type": "module"
# Currently it should be set correctly
```

---

## 🎯 Next Steps

1. ✅ Local testing complete?
2. 📝 Create user accounts
3. 🔗 Share meeting links
4. 🚀 Deploy to production

---

## 📚 Need More Help?

- Check full README.md for detailed documentation
- Review API endpoints in README.md
- Check troubleshooting section

---

**You're all set! Happy conferencing! 🎉**
