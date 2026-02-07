# HRMS Lite - Deployment Guide

This guide provides step-by-step instructions for deploying the HRMS Lite application.

## 📋 Prerequisites

- GitHub account
- MongoDB Atlas account (for cloud database)
- Vercel/Netlify account (for frontend)
- Render/Railway account (for backend)

## 🗄️ Database Setup (MongoDB Atlas)

### 1. Create MongoDB Atlas Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Sign up for a free account
3. Create a new cluster (free tier available)

### 2. Configure Database Access
1. In Atlas dashboard, go to "Database Access"
2. Add a new database user
3. Set username and password (save these!)
4. Grant "Read and write to any database" privileges

### 3. Configure Network Access
1. Go to "Network Access"
2. Click "Add IP Address"
3. Select "Allow Access from Anywhere" (0.0.0.0/0)
4. Confirm

### 4. Get Connection String
1. Go to "Database" → "Connect"
2. Choose "Connect your application"
3. Copy the connection string
4. Replace `<password>` with your database user password
5. Replace `<database-name>` with `hrms_lite`

Example:
```
mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/hrms_lite?retryWrites=true&w=majority
```

## 🚀 Backend Deployment (Render)

### 1. Prepare Repository
1. Push your code to GitHub
2. Ensure your backend code is in a separate folder or repository

### 2. Deploy to Render
1. Go to [Render](https://render.com/)
2. Sign up/Login with GitHub
3. Click "New +" → "Web Service"
4. Connect your GitHub repository
5. Configure:
   - **Name**: hrms-lite-backend
   - **Root Directory**: backend (if in monorepo)
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

### 3. Set Environment Variables
In Render dashboard, go to "Environment":
```
MONGODB_URI=your_mongodb_atlas_connection_string
PORT=5000
NODE_ENV=production
```

### 4. Deploy
1. Click "Create Web Service"
2. Wait for deployment to complete
3. Copy the live URL (e.g., `https://hrms-lite-backend.onrender.com`)

## 🌐 Frontend Deployment (Vercel)

### 1. Update API URL
Before deploying, update `frontend/src/api/api.js`:
```javascript
const API = axios.create({
  baseURL: "https://your-backend-url.onrender.com", // Your Render URL
});
```

### 2. Deploy to Vercel
1. Go to [Vercel](https://vercel.com/)
2. Sign up/Login with GitHub
3. Click "Add New Project"
4. Import your GitHub repository
5. Configure:
   - **Framework Preset**: Create React App
   - **Root Directory**: frontend (if in monorepo)
   - **Build Command**: `npm run build`
   - **Output Directory**: build

### 3. Deploy
1. Click "Deploy"
2. Wait for deployment to complete
3. Copy the live URL (e.g., `https://hrms-lite.vercel.app`)

## ✅ Post-Deployment Checklist

### Backend Verification
- [ ] Access backend URL in browser
- [ ] Check if API health endpoint returns response (`GET /`)
- [ ] Test employee endpoints
- [ ] Test attendance endpoints

### Frontend Verification
- [ ] Access frontend URL in browser
- [ ] Navigate to all pages (Dashboard, Employees, Add Employee, Attendance, Reports)
- [ ] Test adding an employee
- [ ] Test marking attendance
- [ ] Test generating reports
- [ ] Check mobile responsiveness

### CORS Configuration
If you encounter CORS errors, update backend `server.js`:
```javascript
app.use(cors({
  origin: 'https://your-frontend-url.vercel.app',
  credentials: true
}));
```

## 🔧 Alternative Deployment Options

### Backend Alternatives

#### Railway
1. Go to [Railway](https://railway.app/)
2. Sign up with GitHub
3. New Project → Deploy from GitHub repo
4. Add MongoDB Atlas connection string as environment variable
5. Deploy

#### Heroku
1. Install Heroku CLI
2. `heroku login`
3. `heroku create hrms-lite-backend`
4. `git push heroku main`
5. `heroku config:set MONGODB_URI=your_connection_string`

### Frontend Alternatives

#### Netlify
1. Go to [Netlify](https://www.netlify.com/)
2. New site from Git
3. Connect GitHub repository
4. Build settings:
   - Build command: `npm run build`
   - Publish directory: `build`
5. Deploy

## 🐛 Troubleshooting

### Common Issues

#### 1. MongoDB Connection Error
```
Error: MongooseServerSelectionError
```
**Solution:**
- Verify MongoDB Atlas connection string is correct
- Check if IP whitelist includes 0.0.0.0/0
- Ensure database user has correct permissions

#### 2. CORS Error
```
Access to fetch has been blocked by CORS policy
```
**Solution:**
- Update CORS configuration in backend
- Ensure backend URL is correctly set in frontend

#### 3. Build Failures
**Solution:**
- Check Node.js version compatibility
- Verify all dependencies are in package.json
- Clear cache and rebuild

#### 4. API Not Responding
**Solution:**
- Check if backend service is running
- Verify environment variables are set correctly
- Check backend logs for errors

## 📊 Performance Optimization

### Backend
- Enable compression middleware
- Add rate limiting
- Implement caching where appropriate
- Use MongoDB indexes for faster queries

### Frontend
- Enable lazy loading for routes
- Optimize images
- Implement code splitting
- Use production build

## 🔒 Security Considerations

### Important Notes
1. Never commit `.env` files to GitHub
2. Use strong passwords for database users
3. Regularly update dependencies
4. Implement rate limiting on API endpoints
5. Validate all user inputs
6. Use HTTPS in production

### Recommended Security Enhancements
- Add input sanitization
- Implement API authentication
- Add request rate limiting
- Use helmet.js for security headers
- Enable MongoDB authentication

## 📝 Environment Variables Summary

### Backend (.env)
```env
PORT=5000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/hrms_lite
NODE_ENV=production
```

### Frontend (if needed)
```env
REACT_APP_API_URL=https://your-backend-url.onrender.com
```

## 🎯 Final Testing

After deployment, test the following workflow:

1. **Add Employee**
   - Navigate to Add Employee
   - Fill in employee details
   - Submit and verify success

2. **View Employees**
   - Navigate to Employee List
   - Verify all employees are displayed
   - Test delete functionality

3. **Mark Attendance**
   - Navigate to Attendance
   - Select employee and date
   - Mark as Present/Absent
   - Verify success

4. **View Dashboard**
   - Navigate to Dashboard
   - Verify statistics are correct
   - Check department distribution
   - View recent activity

5. **Generate Report**
   - Navigate to Reports
   - Select employee and date range
   - Generate report
   - Verify data accuracy
   - Test CSV export
   - Test print functionality

## 📞 Support

If you encounter issues during deployment:
1. Check the troubleshooting section above
2. Review deployment platform logs
3. Verify all environment variables are set correctly
4. Ensure database connection is working

## 🎉 Congratulations!

Your HRMS Lite application is now live and accessible to users!

**Important URLs to save:**
- Frontend URL: `https://your-app.vercel.app`
- Backend URL: `https://your-api.onrender.com`
- Database: MongoDB Atlas Dashboard

---

**Note**: This deployment guide assumes a basic setup. For production environments, consider implementing additional security measures, monitoring, and backup strategies.