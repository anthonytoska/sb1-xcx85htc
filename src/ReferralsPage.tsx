import { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Gift, Mail, Send, CheckCircle2, Clock, Package, DollarSign, User, Home, Settings, LogOut, Loader2 } from 'lucide-react';

interface ReferralsPageProps {
  onNavigateToDashboard: () => void;
  onNavigateToProfile: () => void;
  onNavigateToHome: () => void;
}

interface Referral {
  id: string;
  referee_email: string;
  status: string;
  reward_amount: number;
  cashout_request_id: string | null;
  created_at: string;
  updated_at: string;
}

interface CashoutRequest {
  id: string;
  amount: number;
  referral_count: number;
  status: string;
  requested_at: string;
}

export default function ReferralsPage({ onNavigateToDashboard, onNavigateToProfile, onNavigateToHome }: ReferralsPageProps) {
  const { user, signOut, supabase } = useAuth();
  const [referrals, setReferrals] = useState<Referral[]>([]);
  const [loading, setLoading] = useState(true);
  const [newEmail, setNewEmail] = useState('');
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState('');
  const [cashoutRequests, setCashoutRequests] = useState<CashoutRequest[]>([]);
  const [cashingOut, setCashingOut] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    loadReferrals();
    loadCashoutRequests();
  }, [user]);

  const loadReferrals = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('referrals')
      .select('*')
      .eq('referrer_user_id', user.id)
      .order('created_at', { ascending: false });

    setReferrals(data || []);
    setLoading(false);
  };

  const loadCashoutRequests = async () => {
    if (!user) return;

    const { data } = await supabase
      .from('cashout_requests')
      .select('*')
      .eq('user_id', user.id)
      .order('requested_at', { ascending: false });

    setCashoutRequests(data || []);
  };

  const handleSendInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail || !user) return;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(newEmail)) {
      setMessage('Please enter a valid email address');
      return;
    }

    const existingReferral = referrals.find(r => r.referee_email.toLowerCase() === newEmail.toLowerCase());
    if (existingReferral) {
      setMessage('You have already sent an invite to this email');
      return;
    }

    setSending(true);
    setMessage('');

    const { error: insertError } = await supabase
      .from('referrals')
      .insert({
        referrer_user_id: user.id,
        referee_email: newEmail.toLowerCase(),
        status: 'pending',
        reward_amount: 5.00,
      });

    if (insertError) {
      setMessage('Error sending invite. Please try again.');
      setSending(false);
      return;
    }

    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-referral-invite`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            referrerEmail: user.email,
            refereeEmail: newEmail,
          }),
        }
      );

      if (!response.ok) {
        console.error('Email sending failed, but referral was saved');
      }
    } catch (error) {
      console.error('Error sending email:', error);
    }

    setMessage('Invite sent successfully!');
    setNewEmail('');
    setSending(false);
    loadReferrals();
    setTimeout(() => setMessage(''), 3000);
  };

  const handleCashout = async () => {
    if (!user) return;

    const completedReferrals = referrals.filter(r =>
      (r.status === 'completed' || r.status === 'rewarded') && !r.cashout_request_id
    );
    if (completedReferrals.length === 0) return;

    const totalAmount = completedReferrals.reduce((sum, r) => sum + Number(r.reward_amount), 0);

    setCashingOut(true);
    setMessage('');

    try {
      const { data: profileData } = await supabase
        .from('user_profiles')
        .select('name, email')
        .eq('id', user.id)
        .maybeSingle();

      const userName = profileData?.name || 'User';
      const userEmail = profileData?.email || user.email;

      const { data: cashoutData, error: insertError } = await supabase
        .from('cashout_requests')
        .insert({
          user_id: user.id,
          amount: totalAmount,
          referral_count: completedReferrals.length,
          email: userEmail,
          status: 'pending',
        })
        .select()
        .single();

      if (insertError) {
        setMessage('Error creating cashout request. Please try again.');
        setCashingOut(false);
        return;
      }

      const { error: updateError } = await supabase
        .from('referrals')
        .update({
          cashout_request_id: cashoutData.id,
          reward_issued: true,
          reward_issued_at: new Date().toISOString()
        })
        .in('id', completedReferrals.map(r => r.id));

      if (updateError) {
        console.error('Error linking referrals to cashout:', updateError);
      }

      try {
        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-cashout-notification`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              userName,
              userEmail,
              amount: totalAmount,
              referralCount: completedReferrals.length,
              cashoutId: cashoutData.id,
            }),
          }
        );

        if (!response.ok) {
          console.error('Email sending failed, but cashout request was saved');
        }
      } catch (error) {
        console.error('Error sending notification:', error);
      }

      setMessage('Cashout request submitted! You will receive your gift card by email within 24 hours.');
      loadReferrals();
      loadCashoutRequests();
      setTimeout(() => setMessage(''), 5000);
    } catch (error) {
      console.error('Error processing cashout:', error);
      setMessage('Error processing cashout. Please try again.');
    }

    setCashingOut(false);
  };

  const handleLogout = async () => {
    await signOut();
    onNavigateToHome();
  };

  const stats = {
    total: referrals.length,
    pending: referrals.filter(r => r.status === 'pending').length,
    awaitingPickup: referrals.filter(r => r.status === 'pickup_scheduled').length,
    completed: referrals.filter(r => r.status === 'completed' || r.status === 'rewarded').length,
    earned: referrals
      .filter(r => (r.status === 'completed' || r.status === 'rewarded') && !r.cashout_request_id)
      .reduce((sum, r) => sum + Number(r.reward_amount), 0),
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-25 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading referrals...</p>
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
                onClick={onNavigateToDashboard}
                className="flex items-center space-x-2 text-gray-700 hover:text-blue-600 transition-all px-3 py-2 rounded-lg hover:bg-blue-50"
              >
                <User className="w-5 h-5" />
                <span className="font-medium">Dashboard</span>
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
          <div className="flex items-center space-x-3 mb-4">
            <div className="inline-flex items-center justify-center w-12 h-12 bg-gradient-to-br from-green-100 to-green-50 rounded-xl shadow-lg shadow-green-100/50">
              <Gift className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-900">Referral Program</h1>
              <p className="text-gray-600 text-lg">Earn $5 Amazon gift cards for each successful referral</p>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6 mb-12">
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <Mail className="w-8 h-8 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{stats.total}</div>
            <div className="text-gray-600">Total Invites</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <Clock className="w-8 h-8 text-yellow-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{stats.pending}</div>
            <div className="text-gray-600">Pending</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <Package className="w-8 h-8 text-blue-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{stats.awaitingPickup}</div>
            <div className="text-gray-600">Awaiting Pickup</div>
          </div>

          <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
            <div className="flex items-center justify-between mb-4">
              <CheckCircle2 className="w-8 h-8 text-green-600" />
            </div>
            <div className="text-3xl font-bold text-gray-900 mb-1">{stats.completed}</div>
            <div className="text-gray-600">Completed</div>
          </div>

          <div className="bg-gradient-to-br from-green-600 to-green-700 rounded-2xl p-6 shadow-lg text-white">
            <div className="flex items-center justify-between mb-4">
              <DollarSign className="w-8 h-8" />
            </div>
            <div className="text-3xl font-bold mb-1">${stats.earned}</div>
            <div className="text-green-100">Rewards Earned</div>
          </div>
        </div>

        {(stats.earned > 0 || cashoutRequests.length > 0) && (
          <div className="mb-8">
            <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)] p-8 border-2 border-green-200">
              <div className="flex items-center space-x-3 mb-6">
                <DollarSign className="w-8 h-8 text-green-600" />
                <h2 className="text-2xl font-bold text-gray-900">Cash Out Rewards</h2>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <div className="bg-white rounded-xl p-6 mb-4">
                    <div className="text-sm text-gray-600 mb-2">Available to Cash Out</div>
                    <div className="text-4xl font-bold text-green-600 mb-4">${stats.earned}</div>
                    <div className="text-sm text-gray-500">
                      {referrals.filter(r => (r.status === 'completed' || r.status === 'rewarded') && !r.cashout_request_id).length} available referrals
                    </div>
                  </div>

                  {stats.earned > 0 && (
                    <button
                      onClick={handleCashout}
                      disabled={cashingOut || cashoutRequests.some(c => c.status === 'pending')}
                      className="w-full px-6 py-4 bg-gradient-to-br from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold rounded-xl transition-all transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 shadow-[0_4px_12px_rgba(34,197,94,0.3)] hover:shadow-[0_8px_20px_rgba(34,197,94,0.4)] flex items-center justify-center space-x-2"
                    >
                      {cashingOut ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          <span>Processing...</span>
                        </>
                      ) : cashoutRequests.some(c => c.status === 'pending') ? (
                        <>
                          <Clock className="w-5 h-5" />
                          <span>Request Pending</span>
                        </>
                      ) : (
                        <>
                          <Gift className="w-5 h-5" />
                          <span>Cash Out ${stats.earned}</span>
                        </>
                      )}
                    </button>
                  )}

                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 mt-4">
                    <p className="text-xs text-yellow-900 leading-relaxed">
                      <strong>⏰ Processing Time:</strong> Gift cards are sent within 24 hours to your registered email address.
                    </p>
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-gray-900 mb-4">Recent Cashout Requests</h3>
                  {cashoutRequests.length === 0 ? (
                    <div className="bg-white rounded-xl p-6 text-center text-gray-500">
                      No cashout requests yet
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-[300px] overflow-y-auto">
                      {cashoutRequests.map((request) => (
                        <div key={request.id} className="bg-white rounded-xl p-4 border border-gray-200">
                          <div className="flex items-start justify-between mb-2">
                            <div className="text-lg font-bold text-gray-900">${request.amount}</div>
                            {request.status === 'pending' && (
                              <span className="inline-flex items-center space-x-1 text-xs px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full font-medium">
                                <Clock className="w-3 h-3" />
                                <span>Pending</span>
                              </span>
                            )}
                            {request.status === 'completed' && (
                              <span className="inline-flex items-center space-x-1 text-xs px-2 py-1 bg-green-100 text-green-700 rounded-full font-medium">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Sent</span>
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-gray-500">
                            {request.referral_count} referrals • {new Date(request.requested_at).toLocaleDateString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)] p-8 border border-gray-100/50">
            <div className="flex items-center space-x-3 mb-6">
              <Send className="w-6 h-6 text-blue-600" />
              <h2 className="text-2xl font-bold text-gray-900">Send Invite</h2>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-blue-900 leading-relaxed">
                <strong>How it works:</strong> Send an invite to a friend's email. When they schedule a pickup, it moves to "Awaiting Pickup" status. Once completed, you'll receive a $5 Amazon gift card!
              </p>
            </div>

            {message && (
              <div className={`${message.includes('Error') || message.includes('already') ? 'bg-red-50 border-red-200 text-red-700' : 'bg-green-50 border-green-200 text-green-700'} border px-4 py-3 rounded-lg mb-6`}>
                {message}
              </div>
            )}

            <form onSubmit={handleSendInvite} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Friend's Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="email"
                    required
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="friend@example.com"
                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-sm hover:shadow-md bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full px-6 py-4 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 disabled:from-blue-400 disabled:to-blue-500 text-white font-semibold rounded-xl transition-all transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 shadow-[0_4px_12px_rgba(37,99,235,0.3)] hover:shadow-[0_8px_20px_rgba(37,99,235,0.4)] flex items-center justify-center space-x-2"
              >
                <Send className="w-5 h-5" />
                <span>{sending ? 'Sending...' : 'Send Invite'}</span>
              </button>
            </form>
          </div>

          <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)] p-8 border border-gray-100/50">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Your Referrals</h2>

            {referrals.length === 0 ? (
              <div className="text-center py-12">
                <Gift className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-600">No referrals yet. Start by sending your first invite!</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto">
                {referrals.map((referral) => (
                  <div key={referral.id} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <Mail className="w-4 h-4 text-gray-400" />
                          <p className="font-medium text-gray-900">{referral.referee_email}</p>
                        </div>
                        <div className="flex items-center space-x-2">
                          {referral.status === 'pending' && (
                            <span className="inline-flex items-center space-x-1 text-xs px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full font-medium">
                              <Clock className="w-3 h-3" />
                              <span>Pending</span>
                            </span>
                          )}
                          {referral.status === 'pickup_scheduled' && (
                            <span className="inline-flex items-center space-x-1 text-xs px-3 py-1 bg-blue-100 text-blue-700 rounded-full font-medium">
                              <Package className="w-3 h-3" />
                              <span>Awaiting Pickup</span>
                            </span>
                          )}
                          {(referral.status === 'completed' || referral.status === 'rewarded') && (
                            <span className="inline-flex items-center space-x-1 text-xs px-3 py-1 bg-green-100 text-green-700 rounded-full font-medium">
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Completed - ${referral.reward_amount} Earned</span>
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-xs text-gray-500">
                        {new Date(referral.created_at).toLocaleDateString()}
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
