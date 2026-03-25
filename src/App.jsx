import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './AuthContext';
import ZLaundry from './ZLaundry';
import LoginPage from './LoginPage';
import Register from './Register';
import ZLaundryMachines from './Machines';
import ZLaundryBooking from './Booking';
import Queue from './Queue';
import Notifications from './Notifications';
import AdminDashboard from './admin';
import Staff from './staff';
import DevUtils from './DevUtils';
import Profile from './Profile';
import FeedbackPage from './FeedbackPage';
import AboutUs from './AboutUs';

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<ZLaundry />} />
          <Route path="/aboutus" element={<AboutUs />} />
          <Route path="/machines" element={<ZLaundryMachines />} />
          <Route path="/booking" element={<ZLaundryBooking />} />
          <Route path="/queue" element={<Queue />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<Register />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/staff" element={<Staff />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/feedback" element={<FeedbackPage />} />
          <Route path="/dev" element={<DevUtils />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
