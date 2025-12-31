import { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Package, Calendar, TrendingUp, Leaf, Gift, User, Settings, LogOut, Home, Zap } from 'lucide-react';

interface DashboardPageProps {
  onNavigateToProfile: () => void;
  onNavigateToReferrals: () => void;
  onNavigateToHome: () => void;
  onNavigateToQuickPickup: () => void;
}

interface Pickup {
  id: string;
  pickup_date: string;
  bag_count: string;
  street_address: string;
  city: string;
  zip_code: string;
  pickup_completed: boolean;
  created_at: string;
}

interface UserProfile {
  name: string;
  total_pickups: number;
  total_bags_donated: number;
  total_items_rescued: number;
  total_lbs_diverted: number;
}

export default function DashboardPage({ onNavigateToProfile, onNavigateToReferrals, onNavigateToHome, onNavigateToQuickPickup }: DashboardPageProps) {
  const { user, signOut, supabase } = useAuth();
  const [pickups, setPickups] = useState<Pickup[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    window.scrollTo(0, 0);
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    const { data: pickupsData } = await supabase
      .from('pickup_submissions')
      .select('*')
      .or(`user_id.eq.${user.id},email.eq.${user.email}`)
      .order('created_at', { ascending: false });

    const { data: profileData } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    setPickups(pickupsData || []);
    setProfile(profileData);
    setLoading(false);
  };

  const handleLogout = async () => {
    await signOut();
    onNavigateToHome();
  };

  const estimatedImpact = {
    items: pickups.reduce((sum, p) => {
      const bagCount = p.bag_count.includes('+') ? 20 : parseInt(p.bag_count.split('-')[0]);
      return sum + bagCount * 15;
    }, 0),
    lbs: pickups.reduce((sum, p) => {
      const bagCount = p.bag_count.includes('+') ? 20 : parseInt(p.bag_count.split('-')[0]);
      return sum + bagCount * 10;
    }, 0),
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-25 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-25 to-white relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.08),transparent_50%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(96,165,250,0.06),transparent_50%)]"></div>

      <nav className="bg-white/90 backdrop-blur-lg border-b border-gray-200/50 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <img src="/png.png" alt="EZ Pickup Logo" className="h-10 drop-shadow-sm" />
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={onNavigateToHome}
                className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-all px-3 py-2 rounded-lg hover:bg-blue-50"
              >
                <Home className="w-5 h-5" />
                <span className="font-medium">Home</span>
              </button>
              <button
                onClick={onNavigateToReferrals}
                className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-all px-3 py-2 rounded-lg hover:bg-blue-50"
              >
                <Gift className="w-5 h-5" />
                <span className="font-medium">Referrals</span>
              </button>
              <button
                onClick={onNavigateToProfile}
                className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-all px-3 py-2 rounded-lg hover:bg-blue-50"
              >
                <Settings className="w-5 h-5" />
                <span className="font-medium">Profile</span>
              </button>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 text-red-600 hover:text-red-700 transition-all px-3 py-2 rounded-lg hover:bg-red-50"
              >
                <LogOut className="w-5 h-5" />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome back, {profile?.name || 'Donor'}!</h1>
          <p className="text-gray-600 text-lg">Here's your impact at a glance</p>
        </div>

        <div className="grid md:grid-cols-4 gap-6 mb-12">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-4">
              <Package className="w-8 h-8 text-blue-600" />
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{pickups.length}</div>
            <div className="text-gray-600">Total Pickups</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-4">
              <Package className="w-8 h-8 text-blue-600" />
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{estimatedImpact.items.toLocaleString()}</div>
            <div className="text-gray-600">Items Donated</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
            <div className="flex items-center justify-between mb-4">
              <Leaf className="w-8 h-8 text-green-600" />
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{estimatedImpact.lbs.toLocaleString()}</div>
            <div className="text-gray-600">lbs Diverted</div>
          </div>

          <button
            onClick={onNavigateToReferrals}
            className="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl p-6 shadow-lg text-white hover:shadow-xl transition-all transform hover:scale-105 w-full text-left"
          >
            <div className="flex items-center justify-between mb-4">
              <Gift className="w-8 h-8" />
            </div>
            <div className="text-3xl font-bold mb-1">Refer & Earn</div>
            <div className="text-green-100">$5 per referral</div>
          </button>
        </div>

        <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)] p-8 border border-gray-100/50 relative backdrop-blur-sm">
          <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-gray-50/50 rounded-3xl"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Your Pickups</h2>
              <div className="flex gap-3">
                <button
                  onClick={onNavigateToQuickPickup}
                  className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-br from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold rounded-lg transition-all transform hover:scale-105 hover:-translate-y-0.5 shadow-lg"
                >
                  <Zap className="w-4 h-4" />
                  <span>Quick Schedule</span>
                </button>
                <button
                  onClick={onNavigateToHome}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg transition-all"
                >
                  Schedule New Pickup
                </button>
              </div>
            </div>

            {pickups.length === 0 ? (
              <div className="text-center py-12">
                <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">No pickups yet</h3>
                <p className="text-gray-600 mb-6">Schedule your first pickup to start making an impact!</p>
                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                  <button
                    onClick={onNavigateToQuickPickup}
                    className="flex items-center justify-center space-x-2 px-6 py-3 bg-gradient-to-br from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-semibold rounded-xl transition-all transform hover:scale-105"
                  >
                    <Zap className="w-5 h-5" />
                    <span>Quick Schedule</span>
                  </button>
                  <button
                    onClick={onNavigateToHome}
                    className="px-6 py-3 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl transition-all transform hover:scale-105"
                  >
                    Schedule Pickup
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {pickups.map((pickup) => (
                  <div
                    key={pickup.id}
                    className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-xl p-6 border border-blue-100 hover:shadow-lg transition-all"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <Calendar className="w-5 h-5 text-blue-600" />
                          <span className="font-semibold text-gray-900 text-lg">{pickup.pickup_date}</span>
                          {pickup.pickup_completed && (
                            <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-semibold rounded-full">
                              Completed
                            </span>
                          )}
                        </div>
                        <p className="text-gray-700 ml-8">
                          {pickup.street_address}, {pickup.city}, {pickup.zip_code}
                        </p>
                        <p className="text-gray-600 ml-8 mt-1">
                          {pickup.bag_count} bags
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
