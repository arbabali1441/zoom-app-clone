# 🎥 A+ Meet - Professional Video Conferencing Platform

A full-stack, production-ready video conferencing application built to rival Zoom, Google Meet, and other leading platforms. Features HD video, group calls, screen sharing, real-time chat, and more.

## ✨ Features

### Core Features ✅
- **HD Video Streaming** - Crystal clear video with quality selection
- **High-Quality Audio** - Noise cancellation and echo elimination
- **Group Meetings** - Support for up to 100+ participants
- **Real-Time Chat** - Send messages during meetings
- **Screen Sharing** - Share your screen with all participants
- **Participant Management** - See who is in the meeting and their status
- **Mute/Unmute Controls** - Individual participant audio control
- **Camera On/Off** - Toggle video on and off
- **Leave Meeting** - Gracefully exit from meetings

### Professional Features 🎯
- **User Authentication** - Secure login/registration system
- **Meeting Scheduling** - Schedule meetings in advance
- **Persistent Meeting History** - Track past meetings
- **Meeting Codes** - Easy meeting sharing with unique codes
- **Waiting Room** - Host approval before joining
- **Lock Meeting** - Prevent unauthorized entries
- **User Profiles** - Customizable avatars and display names

### Security 🔒
- **End-to-End Encryption** - Secure peer-to-peer connections
- **JWT Authentication** - Secure token-based auth
- **HTTPS Support** - SSL/TLS encryption
- **Password Hashing** - bcrypt for secure password storage
- **Meeting Passwords** - Optional password protection

### UI/UX 🎨
- **Modern Dark Theme** - Eye-friendly dark interface
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Real-time Updates** - Live participant status updates
- **Intuitive Controls** - Easy-to-use control panel
- **Toast Notifications** - Toast messages for user feedback

## 📋 Prerequisites

- **Node.js** v14 or later
- **MongoDB** v4.4 or later (local or cloud - MongoDB Atlas recommended)
- **npm** or **yarn**
- Modern web browser (Chrome, Firefox, Safari, Edge)

## 🚀 Installation

### 1. Clone the Repository
```bash
git clone https://github.com/arbabali1441/pro-video-conferencing.git
cd pro-video-conferencing
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Setup Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3030
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/pro-video-conference
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
PEER_PORT=3030
PEER_HOST=localhost
```

**Important:** Change `JWT_SECRET` to a secure random string for production!

### 4. Setup MongoDB

#### Option A: Local MongoDB
```bash
# Install MongoDB Community Edition
# https://docs.mongodb.com/manual/installation/

# Start MongoDB
mongod
```

#### Option B: MongoDB Atlas (Cloud)
1. Create account at https://www.mongodb.com/
2. Create a free cluster
3. Get connection string and update `MONGODB_URI` in `.env`

### 5. Start the Server
```bash
npm start
```

Or for development with auto-reload:
```bash
npm run dev
```

Server will start at `http://localhost:3030`

## 📖 Usage

### Home Page
- **Start Instant Meeting** - Create an immediate meeting
- **Schedule Meeting** - Plan for later (coming soon)
- **Join Meeting** - Enter meeting code to join

### In a Meeting
1. **Microphone Button** - Mute/unmute audio
2. **Camera Button** - Turn camera on/off
3. **Share Button** - Share your screen
4. **Chat Button** - Open chat sidebar
5. **Participants Button** - View meeting participants
6. **Leave Button** - Exit the meeting

## 🏗️ Project Structure

```
├── models/                    # Database schemas
│   ├── User.js              # User schema with authentication
│   ├── Meeting.js           # Meeting details and participants
│   └── Message.js           # Chat messages
├── controllers/             # Business logic
│   ├── authController.js    # Authentication logic
│   └── meetingController.js # Meeting management logic
├── routes/                  # API routes
│   ├── authRoutes.js        # Auth endpoints (/api/auth)
│   └── meetingRoutes.js     # Meeting endpoints (/api/meetings)
├── middleware/              # Express middleware
│   └── auth.js              # JWT authentication middleware
├── config/                  # Configuration files
│   └── database.js          # MongoDB connection
├── public/                  # Frontend assets
│   ├── script.js            # Client-side logic
│   └── style.css            # Custom styles
├── views/                   # EJS templates
│   ├── index.ejs            # Home page
│   └── room.ejs             # Meeting room
├── server.js                # Main server file
└── package.json             # Dependencies
```

## 🔌 API Endpoints

### Authentication

#### Register
```
POST /api/auth/register
Content-Type: application/json

{
  "username": "john_doe",
  "email": "john@example.com",
  "password": "secure_password",
  "displayName": "John Doe"
}
```

#### Login
```
POST /api/auth/login
Content-Type: application/json

{
  "email": "john@example.com",
  "password": "secure_password"
}
```

#### Get Current User
```
GET /api/auth/me
Authorization: Bearer {token}
```

#### Update Profile
```
PUT /api/auth/update
Authorization: Bearer {token}
Content-Type: application/json

{
  "displayName": "Updated Name",
  "avatar": "avatar_url"
}
```

### Meetings

#### Create Meeting
```
POST /api/meetings
Authorization: Bearer {token}
Content-Type: application/json

{
  "title": "Team Standup",
  "description": "Daily team sync",
  "scheduledFor": "2024-04-05T10:00:00Z"
}
```

#### Get All Meetings
```
GET /api/meetings
Authorization: Bearer {token}
```

#### Get Single Meeting
```
GET /api/meetings/{meetingId}
Authorization: Bearer {token}
```

#### Start Meeting
```
PUT /api/meetings/{meetingId}/start
Authorization: Bearer {token}
```

#### End Meeting
```
PUT /api/meetings/{meetingId}/end
Authorization: Bearer {token}
```

#### Lock/Unlock Meeting
```
PUT /api/meetings/{meetingId}/lock
Authorization: Bearer {token}
```

## 🔧 Socket.io Events

### Client to Server

- `join-room` - Join a meeting room
- `send-message` - Send a chat message
- `toggle-audio` - Mute/unmute
- `toggle-video` - Turn camera on/off
- `start-screen-share` - Begin screen sharing
- `stop-screen-share` - Stop screen sharing
- `disconnect` - Leave the meeting

### Server to Client

- `user-connected` - New user joined
- `user-disconnected` - User left
- `room-users` - List of room users
- `receive-message` - New chat message
- `user-audio-toggled` - User muted/unmuted
- `user-video-toggled` - User camera on/off
- `user-screen-share-started` - User sharing screen
- `user-screen-share-stopped` - User stopped sharing

## 📝 Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| PORT | Server port | 3030 |
| NODE_ENV | Environment | development/production |
| MONGODB_URI | MongoDB connection string | mongodb://localhost:27017/db |
| JWT_SECRET | JWT signing secret | your_secret_key |
| JWT_EXPIRE | JWT expiration | 7d |
| PEER_PORT | PeerJS server port | 3030 |
| PEER_HOST | PeerJS server host | localhost |

## 🧪 Testing

### Test Instant Meeting
```bash
# Open two browser windows to http://localhost:3030
# Click "Start Instant Meeting" to create a room
# Share the link or code in the second window to join
```

### Test Authentication
```bash
# Click "Sign Up" on homepage
# Register with email and password
# Login with credentials
```

## 🚢 Deployment

### Heroku Deployment

1. Create Heroku account at https://www.heroku.com

2. Install Heroku CLI

3. Login and deploy:
```bash
heroku login
heroku create your-app-name
git push heroku main
```

4. Set environment variables:
```bash
heroku config:set MONGODB_URI=your_mongodb_url
heroku config:set JWT_SECRET=your_secret_key
heroku config:set NODE_ENV=production
```

### Docker Deployment

Create `Dockerfile`:
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 3030
CMD ["npm", "start"]
```

Build and run:
```bash
docker build -t aplusmeet .
docker run -p 3030:3030 proconf
```

## 🛠️ Troubleshooting

### "Cannot GET /..."
- Ensure server is running on correct port
- Check if MongoDB is connected

### "Your browser doesn't support WebRTC"
- Use a modern browser (Chrome, Firefox, Safari, Edge)
- WebRTC is not supported in older browsers

### "Microphone/Camera not working"
- Check browser permissions for camera/microphone
- Try a different browser
- Ensure device doesn't have physical restrictions

### "Cannot connect to MongoDB"
- Verify MongoDB is running
- Check MONGODB_URI in .env file
- For MongoDB Atlas, whitelist your IP

## 🔐 Security Checklist

- [ ] Change JWT_SECRET in production
- [ ] Use HTTPS in production
- [ ] Setup strong MongoDB authentication
- [ ] Enable CORS properly for production
- [ ] Use environment variables, not hardcoded values
- [ ] Implement rate limiting
- [ ] Add input validation
- [ ] Regular security audits

## 🤝 Contributing

Contributions are welcome! Fork the repository and create a pull request with your improvements.

## 📄 License

MIT License - See LICENSE file for details

## 📞 Support

- Issues: GitHub Issues
- Email: support@aplusmeet.dev
- Documentation: https://aplusmeet.dev/docs

## 🎉 Roadmap

- [ ] AI-powered meeting summaries
- [ ] Live transcription and captions
- [ ] Virtual backgrounds
- [ ] Whiteboard collaboration
- [ ] Breakout rooms
- [ ] Recording and playback
- [ ] Meeting analytics
- [ ] Mobile apps (iOS/Android)
- [ ] Calendar integration
- [ ] Waiting room improvements

## 🌟 Show Your Support

Star ⭐ this repository if you find it useful!

---

**Made with ❤️ for better video conferencing.**
