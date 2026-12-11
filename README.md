# 🎥 Zoommmyyy - Video Conferencing Platform

A full-stack video conferencing application that runs entirely in the browser. Share a meeting code, check your camera in the lobby, and talk.

## 🚀 Live Demo

**Frontend:** [https://zoommmyyy.onrender.com](https://zoommmyyy.onrender.com)

## 📋 Features

- 🎥 **Video and audio calls** - Peer-to-peer WebRTC calls between browsers, nothing to install
- ⚡ **Instant meetings** - Start a room in one click and share its invite link
- 🚪 **Lobby** - Camera preview and microphone / camera switches before you join
- 🖥️ **Screen sharing** - The shared screen takes the stage, your microphone stays on
- 💬 **In-call chat** - Side panel with unread badge
- 🙋 **Raise hand** - Shown on your tile and at the top of the participants list
- 🎉 **Emoji reactions** - Float over your tile for a few seconds
- 👥 **Participants panel** - Who is in the call, with microphone, camera and hand state
- ⏱️ **Meeting timer** - Time you have spent in the call
- ⌨️ **Keyboard shortcuts** - `M` microphone, `V` camera, `H` hand, `C` chat, `P` participants
- 🧑‍🤝‍🧑 **Adaptive layout** - One-to-one view, grid for groups, spotlight while someone presents
- 🔐 **Accounts** - Register, sign in and stay signed in
- 🕘 **Meeting history** - Every room you join while signed in is saved; rejoin, copy the invite link, remove entries or clear the list
- 👤 **Guest access** - Anyone with a code or link can join without an account
- 📱 **Responsive** - Works on desktop and phones

## 🛠️ Technology Stack

### Frontend
- **React 19** with **Vite**
- **Material UI (MUI)** and CSS modules
- **React Router DOM** - Client-side routing
- **Socket.IO Client** - Signalling and chat
- **WebRTC** - Audio, video and screen sharing
- **Axios** - HTTP client for API requests

### Backend
- **Node.js** with **Express 5**
- **Socket.IO** - Signalling relay and chat
- **MongoDB** with **Mongoose**
- **bcrypt** - Password hashing
- Random session tokens stored with the user (sent as `Authorization: Bearer <token>`)

## 📁 Project Structure

```
Zoommmyyy/
├── Frontend/
│   └── vite-project/
│       ├── public/
│       └── src/
│           ├── components/      # Brand, header, route guard, meeting UI
│           ├── context/         # Auth context and provider
│           ├── hooks/           # useMeetingRoom
│           ├── lib/             # meetingClient (WebRTC + signalling)
│           ├── pages/           # Landing, Authentication, Home, History, VideoComponent
│           ├── styles/          # CSS modules
│           ├── utils/
│           ├── environment.js   # Backend URL
│           └── theme.js         # MUI theme
└── Backend/
    ├── config/
    │   └── origins.js           # Allowed CORS origins
    ├── controllers/
    │   ├── socketManager.js
    │   └── user.controller.js
    ├── middleware/
    │   └── auth.js
    ├── models/
    ├── routes/
    ├── app.js
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18.11 or higher)
- MongoDB (local or cloud instance)
- npm

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Siddh-03/Zoommmyyy.git
   cd Zoommmyyy
   ```

2. **Backend Setup**
   ```bash
   cd Backend
   npm install
   ```

3. **Frontend Setup**
   ```bash
   cd Frontend/vite-project
   npm install
   ```

### Configuration

**Backend** - create `Backend/.env` (see `Backend/.env.example`):

```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/Zooom_db
CLIENT_URL=http://localhost:5173
```

| Variable | Purpose | Default |
| --- | --- | --- |
| `PORT` | Port the server listens on | `3000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/Zooom_db` |
| `CLIENT_URL` | Origins allowed to call the API and open sockets, comma separated | `https://zoommmyyy.onrender.com` and `http://localhost:5173` |

**Frontend** - create `Frontend/vite-project/.env` (see `.env.example`):

```env
VITE_API_URL=http://localhost:3000
```

| Variable | Purpose | Default |
| --- | --- | --- |
| `VITE_API_URL` | Backend base URL for the REST API | `https://zoommmyyy-backend.onrender.com` |
| `VITE_SOCKET_URL` | Socket.IO server, only if it differs from the API host | value of `VITE_API_URL` |

### Running the Application

1. **Start the Backend Server**
   ```bash
   cd Backend
   npm run dev
   ```
   Server will run on `http://localhost:3000`

2. **Start the Frontend Development Server**
   ```bash
   cd Frontend/vite-project
   npm run dev
   ```
   Frontend will run on `http://localhost:5173`

Camera and microphone access needs a secure context: `localhost` works, any other host must be served over HTTPS.

## 📊 API Endpoints

Base path: `/api/v1/users`

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `POST` | `/register` | - | Create an account (`name`, `username`, `password`) |
| `POST` | `/login` | - | Sign in, returns `{ token, user }` |
| `GET` | `/me` | Bearer | Current user for a stored token |
| `POST` | `/add_to_activity` | Bearer | Save a meeting code to the history (`meetingCode`) |
| `GET` | `/get_all_activity` | Bearer | Meeting history, newest first |
| `DELETE` | `/activity/:id` | Bearer | Remove one entry from the history |
| `DELETE` | `/activity` | Bearer | Clear the whole history |

`GET /health` returns `{ "status": "ok" }`.

### Socket Events

| Event | Direction | Payload | Description |
| --- | --- | --- | --- |
| `join-call` | client → server | `roomId` | Enter a room |
| `all-users` | server → client | `socketId[]` | People already in the room |
| `user-joined` | server → room | `socketId` | Someone entered |
| `user-left` | server → room | `socketId` | Someone left |
| `signal` | both | `toId / fromId, message` | WebRTC offers, answers, ICE candidates, participant state (name, microphone, camera, raised hand) and reactions |
| `chat-message` | both | `text, sender, roomId / socketId` | Chat |

## 🔧 Available Scripts

### Backend
- `npm start` - Start the server
- `npm run dev` - Start with automatic restarts (`node --watch`)
- `npm run prod` - Start with PM2 (requires PM2 to be installed)

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🌐 Deployment

The application is deployed on Render:
- **Frontend**: Static site built from `Frontend/vite-project` (`npm run build`, publish `dist`)
- **Backend**: Web service running `npm start` in `Backend`
- **Database**: MongoDB Atlas (cloud)

Notes:
- The static site needs a rewrite rule from `/*` to `/index.html`, otherwise opening a meeting link such as `/meet/my-room` directly returns a 404.
- Set `CLIENT_URL` on the backend if the frontend is served from another origin.
- `VITE_API_URL` is read at build time.

## ⚠️ Limitations

- Calls are a peer-to-peer mesh, so they work best for small groups.
- Only a public STUN server is configured. Participants behind strict firewalls may need a TURN server to connect.
- Chat messages are not stored and disappear when the call ends.
- The meeting timer counts from the moment you joined, not from when the room was first opened.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the ISC License.

## 👨‍💻 Author

**Siddharth**
- GitHub: [@Siddh-03](https://github.com/Siddh-03)

---

⭐ Star this repository if you found it helpful!
