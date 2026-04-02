# Deployment Guide - A+ Meet

Quick reference for deploying A+ Meet to production.

## 🌐 Free Deployment Options

### Option 1: Heroku (Easiest)

```bash
# Install Heroku CLI
brew install heroku  # Mac
# or download from https://devcenter.heroku.com/articles/heroku-cli

# Login
heroku login

# Create app
heroku create your-aplusmeet-app

# Set environment variables
heroku config:set MONGODB_URI="mongodb+srv://user:pass@cluster.mongodb.net/pro-video"
heroku config:set JWT_SECRET="your-secure-random-string"
heroku config:set NODE_ENV="production"

# Deploy
git push heroku main

# View logs
heroku logs --tail

# Your app is live at: https://your-aplusmeet-app.herokuapp.com
```

### Option 2: Railway.app (Modern Alternative)

1. Go to https://railway.app
2. Create account (GitHub login available)
3. Create new project
4. Connect GitHub repo
5. Set environment variables
6. Deploy!

### Option 3: Render

1. Go to https://render.com
2. Connect GitHub repo
3. Create Web Service
4. Add environment variables:
   - MONGODB_URI
   - JWT_SECRET
   - NODE_ENV=production
5. Deploy!

### Option 4: Replit

1. Go to https://replit.com
2. Create new project from GitHub
3. Create `.env` with variables
4. Run project
5. Get shared URL

---

## 🗄️ MongoDB Setup

### Cloud Database (Recommended)

**MongoDB Atlas Free Tier:**

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up (free account)
3. Create cluster (free tier available)
4. Get connection string
5. Update `.env` with connection string:
   ```
   MONGODB_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/pro-video?retryWrites=true&w=majority
   ```

---

## 🔐 Production Security

### Before Deployment

- [ ] Change `JWT_SECRET` to random 32+ character string
- [ ] Use strong MongoDB password
- [ ] Enable HTTPS (automatic with Heroku/Railway)
- [ ] Set `NODE_ENV=production`
- [ ] Review `.env` file
- [ ] Don't commit `.env` file

### Generate Secure Secret

```bash
# Linux/Mac
openssl rand -base64 32

# Node.js
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Environment Variables for Production

```env
NODE_ENV=production
PORT=3030
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/db
JWT_SECRET=your_very_secure_random_string_32_chars
JWT_EXPIRE=7d
PEER_PORT=3030
PEER_HOST=your-domain.herokuapp.com
```

---

## 🐳 Docker Deployment

### Build Docker Image

```bash
# Create Dockerfile (already provided in project)
docker build -t aplusmeet:latest .

# Run container
docker run -p 3030:3030 \
  -e MONGODB_URI="your-mongodb-url" \
  -e JWT_SECRET="your-secret" \
  aplusmeet:latest

# Your app runs at http://localhost:3030
```

### Push to Docker Hub

```bash
# Tag image
docker tag aplusmeet:latest youruser/aplusmeet:latest

# Push
docker push youruser/aplusmeet:latest

# Others can now deploy:
docker run -p 3030:3030 youruser/aplusmeet:latest
```

---

## 🚀 AWS Deployment

### Using AWS Elastic Beanstalk

```bash
# Install EB CLI
pip install awsebcli

# Initialize
eb init -p node.js-18 aplusmeet

# Create environment
eb create aplusmeet-env

# Set environment variables
eb setenv NODE_ENV=production MONGODB_URI="..." JWT_SECRET="..."

# Deploy
eb deploy

# View app
eb open
```

---

## 📊 Monitoring

### Enable Application Logging

```bash
# Heroku logs
heroku logs --tail

# Railway logs (via dashboard)
# Render logs (via dashboard)

# Local testing
NODE_ENV=development npm run dev
```

### Monitor Performance

- Use free tier of:
  - New Relic
  - Papertrail
  - Sentry
  - LogRocket

---

## ⚡ Performance Tips

1. **Enable compression** - Already done with express compression()
2. **Use CDN** - CloudFlare (free)
3. **Database indexes** - Added automatically by mongoose
4. **Connection pooling** - Configured in MongoDB Atlas
5. **Caching** - Can be added later

---

## 🔧 Troubleshooting Deployment

### "Deployment failed"
- Check logs: `heroku logs --tail`
- Verify package.json has correct scripts
- Ensure all dependencies are listed

### "Cannot connect to database"
- Verify MONGODB_URI is correct
- Check MongoDB white-list IP settings
- Test connection locally first

### "Port not available"
- Ensure PORT environment variable is set
- Check if process is already running

### "Out of memory"
- Upgrade plan (not needed for small deployments)
- Optimize database queries

---

## 👥 Custom Domain

### Add Custom Domain (Heroku)

```bash
# Verify you own domain
heroku domains:add www.myaplusmeet.com

# Update DNS records at your domain registrar
# Add CNAME: www -> your-app.herokuapp.com
```

### SSL/HTTPS
- Automatic with Heroku
- Automatic with Railway, Render
- Use Let's Encrypt for custom domains

---

## 📈 Scaling Tips

**When you grow:**
1. Upgrade database plan
2. Add more server dynos (Heroku)
3. Implement caching (Redis)
4. Use CDN (CloudFlare)
5. Monitor performance metrics
6. Optimize database queries
7. Load balancing (auto with Heroku)

---

## 🎯 Deployment Checklist

- [ ] MongoDB Atlas account created
- [ ] Environment variables set
- [ ] `.env` file NOT committed
- [ ] Code pushed to GitHub
- [ ] Deployment platform account ready
- [ ] Environment variables configured
- [ ] Build succeeds locally
- [ ] Database connected
- [ ] App starts successfully
- [ ] Shared with others!

---

## 💰 Cost Estimate

| Service | Free Tier | Cost |
|---------|-----------|------|
| Heroku | 550 dyno hours/month | $7-25/month |
| Railway | Includes free credits | Pay as you go |
| Render | Free | Free (with limits) |
| MongoDB Atlas | 512MB storage | Free to $57+/month |
| CloudFlare CDN | Yes | Free to $200+/month |

**Total Basic Setup: $7-10/month**

---

## 📞 Support

For deployment issues:
1. Check service documentation
2. Review logs carefully
3. Test locally first
4. Search GitHub issues
5. Ask in community forums

---

**You're ready to go live! 🚀**
