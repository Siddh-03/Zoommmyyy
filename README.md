# 🎥 Zoommmyyy - Video Conferencing Platform

A full-stack video conferencing application inspired by Zoom, built with modern web technologies for seamless real-time communication.

## 🚀 Live Demo

**Frontend:** [https://zoommmyyy.onrender.com](https://zoommmyyy.onrender.com)

## 📋 Features

- 🎥 **Real-time Video Conferencing** - High-quality video and audio communication
- 💬 **Instant Messaging** - Chat functionality during meetings
- 🔐 **User Authentication** - Secure login and registration system
- 📱 **Responsive Design** - Works seamlessly across desktop and mobile devices
- 🌐 **Real-time Communication** - Socket.IO powered live interactions
- 🎨 **Modern UI** - Clean and intuitive interface built with Material-UI

## 🛠️ Technology Stack

### Frontend
- **React 19** - Latest React for building user interfaces
- **Vite** - Fast build tool and development server
- **Material-UI (MUI)** - Modern React component library
- **React Router DOM** - Client-side routing
- **Socket.IO Client** - Real-time bidirectional communication
- **Axios** - HTTP client for API requests

### Backend
- **Node.js** - JavaScript runtime environment
- **Express.js** - Web application framework
- **Socket.IO** - Real-time communication library
- **MongoDB** with **Mongoose** - Database and ODM
- **JWT** - JSON Web Tokens for authentication
- **bcrypt** - Password hashing
- **CORS** - Cross-Origin Resource Sharing

## 📁 Project Structure

```
zoommmyyy/
├── Frontend/
│   └── vite-project/
│       ├── src/
│       ├── public/
│       ├── package.json
│       └── vite.config.js
└── Backend/
    ├── controllers/
    │   ├── socketManager.js
    │   └── user.controller.js
    ├── models/
    ├── routes/
    ├── app.js
    └── package.json
```

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/Siddh-03/zoommmyyy.git
   cd zoommmyyy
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

1. **Environment Variables**
   Create a `.env` file in the Backend directory:
   ```env
   PORT=3000
   MONGO_URI=mongodb://localhost:27017/Zooom_db
   JWT_SECRET=your_jwt_secret_key
   ```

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

## 📊 API Endpoints

### User Routes
- `POST /api/v1/users/register` - User registration
- `POST /api/v1/users/login` - User authentication
- `GET /api/v1/users/profile` - Get user profile

### Socket Events
- Real-time video/audio streaming
- Chat messaging
- User presence tracking
- Room management

## 🔧 Available Scripts

### Backend
- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm run prod` - Start with PM2 process manager

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## 🌐 Deployment

The application is deployed on Render:
- **Frontend**: Deployed as a static site
- **Backend**: Deployed as a web service
- **Database**: MongoDB Atlas (cloud)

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

## 🙏 Acknowledgments

- Inspired by Zoom's video conferencing platform
- Built with modern web development best practices
- Utilizes cutting-edge technologies for optimal performance

---

⭐ Star this repository if you found it helpful!