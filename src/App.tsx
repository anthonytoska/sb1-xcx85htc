import { BrowserRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useAuth } from './AuthContext';
import HomePage from './HomePage';
import LandingPage from './LandingPage';
import PickupForm from './PickupForm';
import ContactPage from './ContactPage';
import LoginPage from './LoginPage';
import SignupPage from './SignupPage';
import DashboardPage from './DashboardPage';
import ProfilePage from './ProfilePage';
import ReferralsPage from './ReferralsPage';
import AdminPickupPage from './AdminPickupPage';
import QuickPickupPage from './QuickPickupPage';
import CityPage from './CityPage';
import CitiesPage from './CitiesPage';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

function HomePageWrapper() {
  const navigate = useNavigate();
  return <HomePage
    onSchedule={(zip: string, day: string) => navigate('/schedule', { state: { zipCode: zip, selectedDay: day } })}
    onLogin={() => navigate('/login')}
  />;
}

function LandingPageWrapper() {
  const navigate = useNavigate();
  return (
    <LandingPage
      onSchedulePickup={(zip: string, day: string) => navigate('/schedule', { state: { zipCode: zip, selectedDay: day } })}
      onNavigateToLogin={() => navigate('/login')}
      onNavigateToDashboard={() => navigate('/dashboard')}
    />
  );
}

function ContactPageWrapper() {
  const navigate = useNavigate();
  return <ContactPage zipCode="" onBack={() => navigate('/')} />;
}

function PickupFormWrapper() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [userProfile, setUserProfile] = useState<any>(null);

  const state = location.state as { zipCode?: string; selectedDay?: string } | null;
  const zipCode = state?.zipCode || '';
  const selectedDay = state?.selectedDay || '';

  useEffect(() => {
    if (user) {
      loadUserProfile();
    }
  }, [user]);

  const loadUserProfile = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .maybeSingle();

    if (data) {
      setUserProfile(data);
    }
  };

  return (
    <PickupForm
      zipCode={zipCode}
      pickupDay={selectedDay}
      userId={user?.id}
      userProfile={userProfile}
      onBack={() => navigate('/')}
    />
  );
}

function LoginPageWrapper() {
  const navigate = useNavigate();
  return (
    <LoginPage
      onBack={() => navigate('/')}
      onLoginSuccess={() => navigate('/dashboard')}
      onSwitchToSignup={() => navigate('/signup')}
    />
  );
}

function SignupPageWrapper() {
  const navigate = useNavigate();
  return (
    <SignupPage
      onBack={() => navigate('/')}
      onSignupSuccess={() => navigate('/dashboard')}
      onSwitchToLogin={() => navigate('/login')}
    />
  );
}

function DashboardPageWrapper() {
  const navigate = useNavigate();
  return (
    <DashboardPage
      onNavigateToProfile={() => navigate('/profile')}
      onNavigateToReferrals={() => navigate('/referrals')}
      onNavigateToHome={() => navigate('/')}
      onNavigateToQuickPickup={() => navigate('/quick-pickup')}
    />
  );
}

function QuickPickupPageWrapper() {
  const navigate = useNavigate();
  return <QuickPickupPage onBack={() => navigate('/dashboard')} />;
}

function ProfilePageWrapper() {
  const navigate = useNavigate();
  return (
    <ProfilePage
      onNavigateToDashboard={() => navigate('/dashboard')}
      onNavigateToReferrals={() => navigate('/referrals')}
      onNavigateToHome={() => navigate('/')}
    />
  );
}

function ReferralsPageWrapper() {
  const navigate = useNavigate();
  return (
    <ReferralsPage
      onNavigateToDashboard={() => navigate('/dashboard')}
      onNavigateToProfile={() => navigate('/profile')}
      onNavigateToHome={() => navigate('/')}
    />
  );
}

function AdminPickupPageWrapper() {
  const navigate = useNavigate();
  return <AdminPickupPage onBack={() => navigate('/')} />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePageWrapper />} />
        <Route path="/landing" element={<LandingPageWrapper />} />
        <Route path="/schedule" element={<PickupFormWrapper />} />
        <Route path="/contact" element={<ContactPageWrapper />} />
        <Route path="/login" element={<LoginPageWrapper />} />
        <Route path="/signup" element={<SignupPageWrapper />} />
        <Route path="/dashboard" element={<DashboardPageWrapper />} />
        <Route path="/quick-pickup" element={<QuickPickupPageWrapper />} />
        <Route path="/profile" element={<ProfilePageWrapper />} />
        <Route path="/referrals" element={<ReferralsPageWrapper />} />
        <Route path="/admin" element={<AdminPickupPageWrapper />} />
        <Route path="/cities" element={<CitiesPage />} />
        <Route path="/cities/:citySlug" element={<CityPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
