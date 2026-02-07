# HRMS Lite - Human Resource Management System

A lightweight, full-stack Human Resource Management System for managing employee records and tracking daily attendance.

## 🚀 Features

### 1. **Dashboard** 
- **Real-time Statistics**: Total employees, present/absent counts, attendance rate
- **Department Distribution**: Visual representation of employee distribution across departments
- **Recent Activity**: Live feed of today's attendance markings
- **Quick Actions**: Fast navigation to key features
- **Visual Analytics**: Interactive charts and metrics

### 2. **Employee Management**
- Add new employees with unique IDs
- View complete employee list
- Delete employee records
- Employee details include:
  - Employee ID (unique identifier)
  - Full Name
  - Email Address
  - Department

### 3. **Attendance Management**
- Mark daily attendance (Present/Absent)
- Select employee and date
- View attendance records per employee
- Real-time attendance tracking

### 4. **Reports & Analytics**
- **Comprehensive Attendance Reports**: Generate detailed reports for any employee
- **Date Range Filtering**: Custom date range selection (default: last 30 days)
- **Summary Statistics**: Total days, present days, absent days, attendance rate
- **Visual Analytics**: Pie chart representation of attendance patterns
- **Export Functionality**: Export reports to CSV format
- **Print Support**: Print-friendly report layouts
- **Detailed Records**: View complete attendance history with timestamps

### 5. **Navigation & UI**
- Professional, responsive navbar
- Mobile-friendly design
- Gradient backgrounds and modern styling
- Intuitive user interface
- Loading states and error handling

## 🛠️ Tech Stack

### Frontend
- **React** (v18+)
- **React Router DOM** - Client-side routing
- **Tailwind CSS** - Styling
- **Axios** - HTTP client

### Backend
- **Node.js**
- **Express.js** - RESTful API
- **MongoDB** - Database
- **Mongoose** - ODM

## 📋 Prerequisites

- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone <your-repo-url>
cd hrms-lite
```

### 2. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
npm install

# Create .env file
touch .env
```

Add the following to your `.env` file:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/hrms_lite
# Or use MongoDB Atlas connection string
# MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/hrms_lite
```

```bash
# Start the backend server
npm start
# or for development with auto-reload
npm run dev
```

The backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start the development server
npm start
```

The frontend will run on `http://localhost:3000`

## 📁 Project Structure

```
hrms-lite/
├── backend/
│   ├── models/
│   │   ├── employee.js
│   │   └── attendence.js
│   ├── routes/
│   │   ├── employeeRoutes.js
│   │   └── attendanceRoutes.js
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx
│   │   │   ├── AddEmployee.jsx
│   │   │   ├── EmployeeList.jsx
│   │   │   ├── Attendance.jsx
│   │   │   └── Reports.jsx
│   │   ├── components/
│   │   │   └── navbar.jsx
│   │   ├── api/
│   │   │   └── api.js
│   │   ├── App.jsx
│   │   └── index.js
│   └── package.json
│
└── README.md
```

## 🔌 API Endpoints

### Employee Routes
- `POST /employees` - Add new employee
- `GET /employees` - Get all employees
- `DELETE /employees/:id` - Delete employee

### Attendance Routes
- `POST /attendance` - Mark attendance
- `GET /attendance/:employeeId` - Get attendance records for an employee

## 💡 Usage Guide

### Adding an Employee
1. Navigate to "Add Employee" from the navbar
2. Fill in the required fields:
   - Employee ID (must be unique)
   - Full Name
   - Email Address
   - Department (select from dropdown)
3. Click "Add Employee"

### Marking Attendance
1. Navigate to "Attendance" from the navbar
2. Select an employee from the dropdown
3. Choose the date
4. Select status (Present/Absent)
5. Click "Mark Attendance"

### Viewing Dashboard
1. Navigate to "Dashboard" (home page)
2. View real-time statistics:
   - Total employees
   - Present today
   - Absent today
   - Attendance rate
3. Check department distribution
4. See recent attendance activity
5. Use quick actions for fast navigation

### Generating Reports
1. Navigate to "Reports" from the navbar
2. Select an employee from the dropdown
3. Choose date range (From and To dates)
4. Click "Generate Report"
5. View summary statistics and detailed records
6. Export to CSV or print the report

### Managing Employees
1. Navigate to "Employees" to view the complete list
2. Use the delete button to remove employees
3. View employee details including ID, name, email, and department

## 🎨 Features Highlights

### Dashboard Analytics
- **Real-time Metrics**: Live statistics updated instantly
- **Visual Charts**: Department distribution with color-coded bars
- **Activity Feed**: Recent attendance markings with timestamps
- **Quick Actions**: Direct access to common tasks

### Advanced Reporting
- **Flexible Date Ranges**: Filter attendance by any date range
- **Comprehensive Statistics**: 
  - Total days in range
  - Present days count
  - Absent days count
  - Attendance percentage
- **Visual Analytics**: Pie chart showing attendance distribution
- **Export Options**: Download reports in CSV format
- **Print Support**: Clean print layouts for physical reports

### User Experience
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Loading States**: Visual feedback during data fetching
- **Error Handling**: Clear error messages and validation
- **Empty States**: Helpful messages when no data is available
- **Form Validation**: Real-time validation with error messages

## 🚀 Deployment

### Frontend Deployment (Vercel/Netlify)
1. Build the production version:
```bash
cd frontend
npm run build
```
2. Deploy the `build` folder to Vercel or Netlify

### Backend Deployment (Render/Railway)
1. Push your code to GitHub
2. Connect your repository to Render or Railway
3. Set environment variables:
   - `MONGODB_URI`
   - `PORT`
4. Deploy

### Update Frontend API URL
After deploying the backend, update the API base URL in `frontend/src/api/api.js`:
```javascript
const API = axios.create({
  baseURL: "https://your-backend-url.com",
});
```

## 📝 Assumptions & Limitations

### Assumptions
- Single admin user (no authentication required as per requirements)
- Employee IDs are managed manually and must be unique
- Attendance can only be marked once per day per employee
- Date format is YYYY-MM-DD

### Current Limitations
- No user authentication/authorization
- No role-based access control
- No leave management
- No payroll features
- No email notifications
- Attendance cannot be edited once marked (only deletion possible)

### Future Enhancements (Out of Scope)
- User authentication and authorization
- Multi-tenant support
- Leave management system
- Payroll processing
- Email notifications
- Attendance editing
- Bulk attendance upload
- Advanced analytics and insights
- Mobile application

## 🐛 Troubleshooting

### Backend Issues
- **MongoDB connection error**: Ensure MongoDB is running and connection string is correct
- **Port already in use**: Change PORT in .env file

### Frontend Issues
- **API connection error**: Check if backend is running on correct port
- **Module not found**: Run `npm install` in the frontend directory

## 📄 License

This project is created as part of a coding assignment.

## 👥 Contributing

This is an assignment project. Contributions are not expected.

## 📞 Support

For any queries or issues, please refer to the code comments or contact the developer.

---

**Note**: This is a lightweight HRMS system designed for demonstration and evaluation purposes. It focuses on core HR operations with a clean, stable, and functional implementation.