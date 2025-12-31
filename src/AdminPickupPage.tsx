import { useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { Package, CheckCircle2, ArrowLeft, Search, Calendar, DollarSign, XCircle, Clock } from 'lucide-react';

interface AdminPickupPageProps {
  onBack: () => void;
}

interface Pickup {
  id: string;
  name: string;
  email: string;
  phone: string;
  street_address: string;
  city: string;
  zip_code: string;
  pickup_date: string;
  bag_count: string;
  pickup_completed: boolean;
  completed_at: string | null;
  created_at: string;
  user_id: string | null;
  referred_by: string | null;
}

interface CashoutRequest {
  id: string;
  user_id: string;
  email: string;
  amount: number;
  referral_count: number;
  status: string;
  notes: string | null;
  requested_at: string;
  processed_at: string | null;
}

export default function AdminPickupPage({ onBack }: AdminPickupPageProps) {
  const { supabase } = useAuth();
  const [activeTab, setActiveTab] = useState<'pickups' | 'cashouts'>('pickups');

  const [pickups, setPickups] = useState<Pickup[]>([]);
  const [filteredPickups, setFilteredPickups] = useState<Pickup[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<'all' | 'scheduled' | 'completed'>('all');
  const [adminKey, setAdminKey] = useState('');
  const [completing, setCompleting] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');

  const [cashoutRequests, setCashoutRequests] = useState<CashoutRequest[]>([]);
  const [filteredCashouts, setFilteredCashouts] = useState<CashoutRequest[]>([]);
  const [cashoutSearchTerm, setCashoutSearchTerm] = useState('');
  const [cashoutFilter, setCashoutFilter] = useState<'all' | 'pending' | 'completed' | 'failed'>('all');
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  const [notes, setNotes] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    window.scrollTo(0, 0);
    if (isAuthenticated) {
      loadPickups();
      loadCashoutRequests();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    filterPickups();
  }, [pickups, searchTerm, filter]);

  useEffect(() => {
    filterCashouts();
  }, [cashoutRequests, cashoutSearchTerm, cashoutFilter]);

  const loadPickups = async () => {
    const { data } = await supabase
      .from('pickup_submissions')
      .select('*')
      .order('created_at', { ascending: false });

    setPickups(data || []);
    setLoading(false);
  };

  const filterPickups = () => {
    let filtered = pickups;

    if (filter === 'scheduled') {
      filtered = filtered.filter(p => !p.pickup_completed);
    } else if (filter === 'completed') {
      filtered = filtered.filter(p => p.pickup_completed);
    }

    if (searchTerm) {
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.zip_code.includes(searchTerm)
      );
    }

    setFilteredPickups(filtered);
  };

  const loadCashoutRequests = async () => {
    const { data } = await supabase
      .from('cashout_requests')
      .select('*')
      .order('requested_at', { ascending: false });

    setCashoutRequests(data || []);
  };

  const filterCashouts = () => {
    let filtered = cashoutRequests;

    if (cashoutFilter === 'pending') {
      filtered = filtered.filter(c => c.status === 'pending');
    } else if (cashoutFilter === 'completed') {
      filtered = filtered.filter(c => c.status === 'completed');
    } else if (cashoutFilter === 'failed') {
      filtered = filtered.filter(c => c.status === 'failed');
    }

    if (cashoutSearchTerm) {
      filtered = filtered.filter(c =>
        c.email.toLowerCase().includes(cashoutSearchTerm.toLowerCase()) ||
        c.amount.toString().includes(cashoutSearchTerm)
      );
    }

    setFilteredCashouts(filtered);
  };

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === 'password') {
      setIsAuthenticated(true);
      setPasswordInput('');
    } else {
      alert('Incorrect password');
      setPasswordInput('');
    }
  };

  const handleCompletePickup = async (pickupId: string) => {
    if (!adminKey) {
      alert('Please enter the admin key');
      return;
    }

    setCompleting(pickupId);

    try {
      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/complete-pickup`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          pickupId,
          adminKey,
        }),
      });

      const result = await response.json();

      if (result.success) {
        alert('Pickup marked as completed!');
        loadPickups();
      } else {
        alert(`Error: ${result.error}`);
      }
    } catch (error) {
      alert('Error completing pickup');
    }

    setCompleting(null);
  };

  const handleUpdateCashoutStatus = async (cashoutId: string, newStatus: 'completed' | 'failed') => {
    if (!adminKey || adminKey !== 'password') {
      alert('Please enter the correct admin key');
      return;
    }

    const confirmed = confirm(`Are you sure you want to mark this cashout request as ${newStatus}?`);
    if (!confirmed) return;

    setUpdatingStatus(cashoutId);

    try {
      if (newStatus === 'failed') {
        const { error: unlinkError } = await supabase
          .from('referrals')
          .update({
            cashout_request_id: null,
            reward_issued: false,
            reward_issued_at: null
          })
          .eq('cashout_request_id', cashoutId);

        if (unlinkError) {
          console.error('Error unlinking referrals:', unlinkError);
        }
      }

      const { error } = await supabase
        .from('cashout_requests')
        .update({
          status: newStatus,
          processed_at: new Date().toISOString(),
          notes: notes[cashoutId] || null,
        })
        .eq('id', cashoutId);

      if (error) {
        alert(`Error updating status: ${error.message}`);
      } else {
        alert(`Cashout request marked as ${newStatus}!${newStatus === 'failed' ? ' Referrals have been made available again.' : ''}`);
        loadCashoutRequests();
        setNotes(prev => {
          const updated = { ...prev };
          delete updated[cashoutId];
          return updated;
        });
      }
    } catch (error) {
      alert('Error updating cashout status');
    }

    setUpdatingStatus(null);
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-25 to-white relative flex items-center justify-center">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.08),transparent_50%)]"></div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(96,165,250,0.06),transparent_50%)]"></div>

        <div className="relative z-10 w-full max-w-md px-4">
          <div className="bg-white rounded-3xl shadow-2xl p-8 border border-gray-100">
            <div className="text-center mb-8">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Package className="w-8 h-8 text-blue-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Admin Access</h1>
              <p className="text-gray-600">Enter password to continue</p>
            </div>

            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Password
                </label>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all"
                  autoFocus
                />
              </div>

              <button
                type="submit"
                className="w-full px-6 py-3 bg-gradient-to-br from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-semibold rounded-xl transition-all transform hover:scale-105"
              >
                Login
              </button>

              <button
                type="button"
                onClick={onBack}
                className="w-full px-6 py-3 text-gray-600 hover:text-gray-900 font-semibold transition-all"
              >
                Back to Home
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-25 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading admin data...</p>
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
          <button
            onClick={onBack}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-all hover:-translate-x-1"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-semibold">Back to Home</span>
          </button>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Admin Dashboard</h1>
          <p className="text-gray-600 text-lg">Manage pickups and cashout requests</p>
        </div>

        <div className="mb-6 flex gap-2">
          <button
            onClick={() => setActiveTab('pickups')}
            className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all ${
              activeTab === 'pickups'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200'
            }`}
          >
            <Package className="w-5 h-5" />
            <span>Pickup Management</span>
          </button>
          <button
            onClick={() => setActiveTab('cashouts')}
            className={`flex items-center space-x-2 px-6 py-3 rounded-xl font-semibold transition-all ${
              activeTab === 'cashouts'
                ? 'bg-blue-600 text-white shadow-lg'
                : 'bg-white text-gray-700 hover:bg-gray-50 border-2 border-gray-200'
            }`}
          >
            <DollarSign className="w-5 h-5" />
            <span>Cashout Requests</span>
          </button>
        </div>

        {activeTab === 'pickups' && (
          <>
            <div className="bg-white rounded-3xl shadow-lg p-6 mb-6">
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Admin Key (for marking pickups complete)
                </label>
                <input
                  type="password"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  placeholder="Enter admin key: password"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all"
                />
              </div>

              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search by name, email, or zip code"
                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setFilter('all')}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                      filter === 'all'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    All ({pickups.length})
                  </button>
                  <button
                    onClick={() => setFilter('scheduled')}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                      filter === 'scheduled'
                        ? 'bg-yellow-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Scheduled ({pickups.filter(p => !p.pickup_completed).length})
                  </button>
                  <button
                    onClick={() => setFilter('completed')}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                      filter === 'completed'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Completed ({pickups.filter(p => p.pickup_completed).length})
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {filteredPickups.length === 0 ? (
                <div className="bg-white rounded-3xl shadow-lg p-12 text-center">
                  <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No pickups found</h3>
                  <p className="text-gray-600">Try adjusting your search or filter</p>
                </div>
              ) : (
                filteredPickups.map((pickup) => (
                  <div
                    key={pickup.id}
                    className={`bg-white rounded-2xl shadow-lg p-6 border-2 transition-all ${
                      pickup.pickup_completed
                        ? 'border-green-200 bg-green-50/50'
                        : 'border-gray-200 hover:shadow-xl'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-4">
                          <h3 className="text-xl font-bold text-gray-900">{pickup.name}</h3>
                          {pickup.pickup_completed ? (
                            <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-semibold rounded-full flex items-center space-x-1">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Completed</span>
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-sm font-semibold rounded-full">
                              Scheduled
                            </span>
                          )}
                          {pickup.referred_by && (
                            <span className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-semibold rounded-full">
                              Referred
                            </span>
                          )}
                        </div>

                        <div className="grid md:grid-cols-2 gap-4 text-gray-700">
                          <div>
                            <p className="font-semibold">Contact</p>
                            <p>{pickup.email}</p>
                            <p>{pickup.phone}</p>
                          </div>
                          <div>
                            <p className="font-semibold">Address</p>
                            <p>{pickup.street_address}</p>
                            <p>{pickup.city}, {pickup.zip_code}</p>
                          </div>
                          <div>
                            <p className="font-semibold flex items-center space-x-2">
                              <Calendar className="w-4 h-4" />
                              <span>Pickup Date</span>
                            </p>
                            <p>{pickup.pickup_date}</p>
                          </div>
                          <div>
                            <p className="font-semibold">Bag Count</p>
                            <p>{pickup.bag_count} bags</p>
                          </div>
                        </div>

                        {pickup.completed_at && (
                          <p className="text-sm text-green-600 mt-4">
                            Completed on {new Date(pickup.completed_at).toLocaleDateString()}
                          </p>
                        )}
                      </div>

                      {!pickup.pickup_completed && (
                        <button
                          onClick={() => handleCompletePickup(pickup.id)}
                          disabled={completing === pickup.id || !adminKey}
                          className="ml-4 px-6 py-3 bg-gradient-to-br from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold rounded-xl transition-all transform hover:scale-105 disabled:cursor-not-allowed"
                        >
                          {completing === pickup.id ? 'Completing...' : 'Mark Complete'}
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}

        {activeTab === 'cashouts' && (
          <>
            <div className="bg-white rounded-3xl shadow-lg p-6 mb-6">
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Admin Key (for updating cashout status)
                </label>
                <input
                  type="password"
                  value={adminKey}
                  onChange={(e) => setAdminKey(e.target.value)}
                  placeholder="Enter admin key: password"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all"
                />
              </div>

              <div className="flex flex-col md:flex-row gap-4 mb-6">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <input
                    type="text"
                    value={cashoutSearchTerm}
                    onChange={(e) => setCashoutSearchTerm(e.target.value)}
                    placeholder="Search by email or amount"
                    className="w-full pl-10 pr-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => setCashoutFilter('all')}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                      cashoutFilter === 'all'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    All ({cashoutRequests.length})
                  </button>
                  <button
                    onClick={() => setCashoutFilter('pending')}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                      cashoutFilter === 'pending'
                        ? 'bg-yellow-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Pending ({cashoutRequests.filter(c => c.status === 'pending').length})
                  </button>
                  <button
                    onClick={() => setCashoutFilter('completed')}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                      cashoutFilter === 'completed'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Completed ({cashoutRequests.filter(c => c.status === 'completed').length})
                  </button>
                  <button
                    onClick={() => setCashoutFilter('failed')}
                    className={`px-4 py-2 rounded-lg font-semibold transition-all ${
                      cashoutFilter === 'failed'
                        ? 'bg-red-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Failed ({cashoutRequests.filter(c => c.status === 'failed').length})
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {filteredCashouts.length === 0 ? (
                <div className="bg-white rounded-3xl shadow-lg p-12 text-center">
                  <DollarSign className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">No cashout requests found</h3>
                  <p className="text-gray-600">Try adjusting your search or filter</p>
                </div>
              ) : (
                filteredCashouts.map((cashout) => (
                  <div
                    key={cashout.id}
                    className={`bg-white rounded-2xl shadow-lg p-6 border-2 transition-all ${
                      cashout.status === 'completed'
                        ? 'border-green-200 bg-green-50/50'
                        : cashout.status === 'failed'
                        ? 'border-red-200 bg-red-50/50'
                        : 'border-gray-200 hover:shadow-xl'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-4">
                          <h3 className="text-xl font-bold text-gray-900">{cashout.email}</h3>
                          {cashout.status === 'pending' && (
                            <span className="px-3 py-1 bg-yellow-100 text-yellow-700 text-sm font-semibold rounded-full flex items-center space-x-1">
                              <Clock className="w-4 h-4" />
                              <span>Pending</span>
                            </span>
                          )}
                          {cashout.status === 'completed' && (
                            <span className="px-3 py-1 bg-green-100 text-green-700 text-sm font-semibold rounded-full flex items-center space-x-1">
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Completed</span>
                            </span>
                          )}
                          {cashout.status === 'failed' && (
                            <span className="px-3 py-1 bg-red-100 text-red-700 text-sm font-semibold rounded-full flex items-center space-x-1">
                              <XCircle className="w-4 h-4" />
                              <span>Failed</span>
                            </span>
                          )}
                        </div>

                        <div className="grid md:grid-cols-2 gap-4 text-gray-700">
                          <div>
                            <p className="font-semibold flex items-center space-x-2">
                              <DollarSign className="w-4 h-4" />
                              <span>Amount</span>
                            </p>
                            <p className="text-2xl font-bold text-green-600">${cashout.amount.toFixed(2)}</p>
                          </div>
                          <div>
                            <p className="font-semibold">Referrals Completed</p>
                            <p className="text-lg">{cashout.referral_count} referrals</p>
                          </div>
                          <div>
                            <p className="font-semibold">Requested</p>
                            <p>{new Date(cashout.requested_at).toLocaleDateString()} at {new Date(cashout.requested_at).toLocaleTimeString()}</p>
                          </div>
                          {cashout.processed_at && (
                            <div>
                              <p className="font-semibold">Processed</p>
                              <p>{new Date(cashout.processed_at).toLocaleDateString()} at {new Date(cashout.processed_at).toLocaleTimeString()}</p>
                            </div>
                          )}
                        </div>

                        {cashout.notes && (
                          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                            <p className="text-sm font-semibold text-gray-700 mb-1">Admin Notes:</p>
                            <p className="text-sm text-gray-600">{cashout.notes}</p>
                          </div>
                        )}

                        {cashout.status === 'pending' && (
                          <div className="mt-4">
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                              Add Notes (optional)
                            </label>
                            <input
                              type="text"
                              value={notes[cashout.id] || ''}
                              onChange={(e) => setNotes(prev => ({ ...prev, [cashout.id]: e.target.value }))}
                              placeholder="Enter any notes about this cashout"
                              className="w-full px-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none transition-all"
                            />
                          </div>
                        )}
                      </div>

                      {cashout.status === 'pending' && (
                        <div className="ml-4 flex flex-col gap-2">
                          <button
                            onClick={() => handleUpdateCashoutStatus(cashout.id, 'completed')}
                            disabled={updatingStatus === cashout.id || !adminKey}
                            className="px-6 py-3 bg-gradient-to-br from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold rounded-xl transition-all transform hover:scale-105 disabled:cursor-not-allowed whitespace-nowrap"
                          >
                            {updatingStatus === cashout.id ? 'Updating...' : 'Mark Completed'}
                          </button>
                          <button
                            onClick={() => handleUpdateCashoutStatus(cashout.id, 'failed')}
                            disabled={updatingStatus === cashout.id || !adminKey}
                            className="px-6 py-3 bg-gradient-to-br from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold rounded-xl transition-all transform hover:scale-105 disabled:cursor-not-allowed whitespace-nowrap"
                          >
                            {updatingStatus === cashout.id ? 'Updating...' : 'Mark Failed'}
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
