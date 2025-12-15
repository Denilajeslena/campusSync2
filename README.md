# 🎓 CampusSync

![CampusSync Banner](./githubAssets/banner.jpg)

<div align="center">
  
![CampusSync](https://img.shields.io/badge/CampusSync-Event%20Management-5B6FED?style=for-the-badge&logo=calendar)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.2-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)
![Status](https://img.shields.io/badge/Status-In%20Development-yellow?style=for-the-badge)

**A comprehensive event management platform for colleges. Streamline event creation, registration, approval workflows, and attendance tracking all in one place.**

[Features](#-features) • [Installation](#-installation) • [Tech Stack](#-tech-stack) • [Project Structure](#-project-structure) • [Team](#-team)

---

</div>

## ✨ Features

### 🎉 Event Management
- **Event Discovery** - Browse and explore campus events with smart filtering
- **Quick Registration** - One-click registration with email confirmation
- **Event Creation** - Clubs can create events with rich details (date, venue, capacity, images)
- **Status Workflow** - Draft → Pending → Approved → Live event lifecycle

### 👥 User Roles & Access
- **Student Accounts** - Browse events, register, and track attendance
- **Club Admins** - Create and manage events, view registrations
- **System Admins** - Approve events, manage users, monitor platform activity
- **Role-Based Permissions** - Secure access control for all user types

### ✅ Admin Features
- **Approval Dashboard** - Review and approve pending events
- **Batch Operations** - Approve/reject multiple events
- **Feedback System** - Provide comments on rejected events
- **Activity Monitoring** - Track platform usage and engagement

### 📱 Smart Attendance
- **QR Code Generation** - Unique QR codes for each event
- **Mobile Scanning** - Browser-based QR scanner (no app required)
- **Real-Time Tracking** - Instant attendance marking
- **Export Reports** - Download attendance data (CSV/PDF)

### 🔔 Notifications
- **Email Alerts** - Event approvals, registrations, and reminders
- **Automated Reminders** - 24-hour advance event notifications
- **Status Updates** - Real-time updates on event changes
- **In-App Notifications** - Notification bell with unread counts

### 📊 Analytics
- **Event Statistics** - Registration trends and attendance rates
- **Club Insights** - Performance metrics for club admins
- **Platform Dashboard** - System-wide analytics for admins

## 🛠️ Installation

### Prerequisites
- **Node.js** (v18 or higher)
- **MongoDB** (local or Atlas)
- **npm** or **yarn**

### Setup

#### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/campussync.git
cd campussync
```

#### 2. Backend Setup
```bash
cd server
npm install

# Create .env file
cp .env.example .env
# Edit .env with your credentials

# Start development server
npm run dev
```

#### 3. Frontend Setup
```bash
cd client
npm install

# Start development server
npm run dev
```

#### 4. Access the Application
```
Frontend:  http://localhost:5173
Backend:   http://localhost:5000
```

### Environment Variables

#### Backend (.env)
```env
# Database
MONGO_URI=mongodb://localhost:27017/campussync

# JWT
JWT_SECRET=your_secret_key_here
JWT_EXPIRE=7d

# Email (Gmail)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your.email@gmail.com
EMAIL_PASS=your_app_password

# Server
PORT=5000
NODE_ENV=development
```

#### Frontend (.env)
```env
VITE_API_URL=http://localhost:5000/api
```

## 🚀 Tech Stack

### Frontend
- **React 18** - Modern UI library with hooks
- **TypeScript** - Type-safe JavaScript
- **Vite** - Fast build tool and dev server
- **Tailwind CSS** - Utility-first styling
- **shadcn/ui** - Accessible component library
- **Zustand** - Lightweight state management
- **React Router** - Client-side routing
- **Axios** - HTTP client
- **React Query** - Data fetching & caching

### Backend
- **Node.js & Express** - Server runtime and web framework
- **MongoDB & Mongoose** - NoSQL database and ODM
- **JWT** - JSON Web Tokens for authentication
- **Bcrypt** - Password hashing
- **Nodemailer** - Email service integration
- **Multer** - File upload middleware

### Additional Tools
- **QR Code** - `qrcode` npm package for generation
- **html5-qrcode** - Browser-based QR scanning
- **date-fns** - Date manipulation and formatting
- **Lucide React** - Icon library

## 📁 Project Structure

```
CampusSync/
├── node_modules/               # Dependencies
├── public/                     # Static assets
├── src/
│   ├── assets/
│   │   └── stock_images/       # Event and club images
│   ├── components/
│   │   ├── layout/
│   │   │   ├── navbar.tsx      # Main navigation component
│   │   │   └── layout.tsx      # Page layout wrapper
│   │   └── ui/              
│   │       ├── badge.tsx    
│   │       ├── button.tsx   
│   │       ├── card.tsx   
│   │       ├── dialog.tsx   
│   │       ├── form.tsx     
│   │       ├── input.tsx      
│   │       ├── label.tsx     
│   │       ├── select.tsx
│   │       ├── spinner.tsx 
│   │       ├── tabs.tsx 
│   │       ├── textarea.tsx   
│   │       └── toast.tsx
│   ├── hooks/                  
│   │       └── use-toast.ts
│   ├── lib/
│   │   ├── store.ts            # Zustand state management
│   │   └── utils.ts            # Utility functions
│   ├── pages/
│   │   ├── dashboard/          # Dashboard pages
│   │       ├── admin.tsx            
│   │       ├── club-admin.tsx            
│   │       ├── main.tsx            
│   │       └── student.tsx           
│   │   ├── auth.tsx            
│   │   ├── club.tsx            # Club details page
│   │   ├── event.tsx           # Event details page
│   │   └── home.tsx            # Landing page
│   ├── App.css                 # App-level styles
│   ├── App.tsx                 # Main app component
│   ├── index.css               # Global styles & Tailwind
│   ├── main.tsx                # App entry point
│   └── vite-env.d.ts           # Vite type declarations
├── gitAssets/
├── .gitignore
├── eslint.config.js            # ESLint configuration
├── index.html                  # HTML entry point
├── package-lock.json
├── package.json                # Dependencies & scripts
├── postcss.config.js           # PostCSS configuration
├── tailwind.config.js          # Tailwind configuration
├── tsconfig.json               # TypeScript configuration
├── tsconfig.node.json          # TypeScript Node config
└── vite.config.ts              # Vite build configuration
```

## 📜 Available Scripts

### Frontend
| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

### Backend
| Command | Description |
|---------|-------------|
| `npm run dev` | Start with nodemon (hot reload) |
| `npm start` | Start production server |
| `npm run seed` | Seed database with sample data |

## 🎨 Design System

### Color Palette
```css
Primary:     #5B6FED  /* Electric Indigo - Brand */
Secondary:   #FF6B4A  /* Vibrant Coral - Accents */
Background:  #FAFBFC  /* Clean Light Gray */
Success:     #10B981  /* Approved status */
Warning:     #F59E0B  /* Pending status */
Error:       #EF4444  /* Rejected status */
```

### Typography
- **Font:** Plus Jakarta Sans, Inter, system-ui
- **Scale:** 12px, 14px, 16px, 18px, 24px, 32px, 48px

## 🚀 Future Enhancements

- [ ] Real-time notifications (WebSockets)
- [ ] Calendar integration (Google Calendar, Outlook)
- [ ] Event recommendations based on interests
- [ ] Mobile app (React Native)
- [ ] Social features (comments, ratings)
- [ ] Multi-language support
- [ ] Dark mode

## 👥 Team

This project is developed by a collaborative team of students:

| Name | Role | GitHub |
|------|------|--------|
| Member 1 | Full Stack Developer | [@username1](https://github.com/username1) |
| Member 2 | Frontend Developer | [@username2](https://github.com/username2) |
| Member 3 | Backend Developer | [@username3](https://github.com/username3) |
| Member 4 | UI/UX Designer | [@username4](https://github.com/username4) |

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Design Inspiration** - Modern event management platforms
- **Icons** - [Lucide Icons](https://lucide.dev/)
- **UI Components** - [shadcn/ui](https://ui.shadcn.com/)
- **MERN Stack** - Community and documentation

## 📧 Contact

**Project Lead** - [your.email@example.com](mailto:your.email@example.com)

Project Link: [https://github.com/yourusername/CampusSync](https://github.com/yourusername/CampusSync)

---

<div align="center">
  
Made with ❤️ and lots of ☕ by the CampusSync Team

If you found this project helpful, consider giving it a ⭐!

</div>