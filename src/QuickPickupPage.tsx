import { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Calendar, MapPin, Package, X, AlertCircle, Zap } from 'lucide-react';
import { useAuth } from './AuthContext';
import { getNextPickupDate, formatPickupDate, getAvailablePickupDates } from './dateUtils';
import ConfirmationPage from './ConfirmationPage';

interface QuickPickupPageProps {
  onBack: () => void;
}

interface UserProfile {
  name: string;
  email: string;
  phone: string;
  street_address: string;
  city: string;
  state: string;
  zip_code: string;
}

export default function QuickPickupPage({ onBack }: QuickPickupPageProps) {
  const { user, supabase } = useAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [pickupDay, setPickupDay] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customDate, setCustomDate] = useState<Date | null>(null);
  const [bagCount, setBagCount] = useState('1-5');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    loadUserData();
  }, []);

  const loadUserData = async () => {
    if (!user) {
      setError('You must be logged in to use quick pickup.');
      setLoading(false);
      return;
    }

    const { data: profileData, error: profileError } = await supabase
      .from('user_profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (profileError || !profileData) {
      setError('Unable to load your profile. Please try again.');
      setLoading(false);
      return;
    }

    if (!profileData.street_address || !profileData.city || !profileData.zip_code) {
      setError('Please complete your profile information before using quick pickup.');
      setLoading(false);
      return;
    }

    setProfile(profileData);

    const { data: zipData, error: zipError } = await supabase
      .from('zipcode_pickups')
      .select('pickup_day')
      .eq('zip_code', profileData.zip_code)
      .maybeSingle();

    if (zipError || !zipData) {
      setError(`Pickup service is not available for zip code ${profileData.zip_code}. Please update your address or use the regular pickup form.`);
      setLoading(false);
      return;
    }

    setPickupDay(zipData.pickup_day);
    setLoading(false);
  };

  const availableDates = useMemo(() => {
    if (!pickupDay) return [];
    return getAvailablePickupDates(pickupDay, 8);
  }, [pickupDay]);

  const pickupDate = useMemo(() => {
    if (!pickupDay) return '';
    const date = customDate || getNextPickupDate(pickupDay);
    return formatPickupDate(date);
  }, [pickupDay, customDate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !user) return;

    setIsSubmitting(true);

    try {
      const { data: submission, error: dbError } = await supabase
        .from('pickup_submissions')
        .insert({
          zip_code: profile.zip_code,
          pickup_date: pickupDate,
          name: profile.name,
          email: profile.email,
          phone: profile.phone,
          street_address: profile.street_address,
          city: profile.city,
          state: profile.state,
          address: `${profile.street_address}, ${profile.city}, ${profile.state} ${profile.zip_code}`,
          bag_count: bagCount,
          user_id: user.id,
        })
        .select()
        .single();

      if (dbError || !submission) {
        console.error('Database error:', dbError);
        alert('There was an error submitting your pickup. Please try again.');
        setIsSubmitting(false);
        return;
      }

      let emailSuccess = false;
      let emailErrorMessage = '';

      try {
        const emailResponse = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-pickup-emails`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            },
            body: JSON.stringify({
              name: profile.name,
              email: profile.email,
              phone: profile.phone,
              streetAddress: profile.street_address,
              city: profile.city,
              state: profile.state,
              zipCode: profile.zip_code,
              pickupDate: pickupDate,
              bagCount: bagCount,
            }),
          }
        );

        const emailResult = await emailResponse.json();

        if (emailResponse.ok && emailResult.emailSent) {
          emailSuccess = true;
        } else {
          emailErrorMessage = emailResult.error || 'Unknown email error';
          console.error('Email send error:', emailErrorMessage);
        }
      } catch (emailError) {
        emailErrorMessage = emailError instanceof Error ? emailError.message : 'Failed to send emails';
        console.error('Email send error:', emailError);
      }

      await supabase
        .from('pickup_submissions')
        .update({
          email_sent: emailSuccess,
          email_error: emailSuccess ? null : emailErrorMessage,
        })
        .eq('id', submission.id);

      setEmailSent(emailSuccess);
      setShowConfirmation(true);
    } catch (error) {
      console.error('Submission error:', error);
      alert('There was an error submitting your pickup. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (showConfirmation && profile) {
    return (
      <ConfirmationPage
        name={profile.name}
        email={profile.email}
        pickupDate={pickupDate}
        emailSent={emailSent}
        onReturnHome={onBack}
      />
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-25 to-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your information...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-25 to-white relative">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.08),transparent_50%)]"></div>
        <nav className="bg-white/90 backdrop-blur-lg border-b border-gray-200/50 sticky top-0 z-50 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <button
              onClick={onBack}
              className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-all hover:-translate-x-1"
            >
              <ArrowLeft className="w-5 h-5" />
              <span className="font-semibold">Back to Dashboard</span>
            </button>
          </div>
        </nav>
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
            <AlertCircle className="w-16 h-16 text-red-600 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Unable to Load Quick Pickup</h2>
            <p className="text-gray-700 mb-6">{error}</p>
            <button
              onClick={onBack}
              className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl transition-all"
            >
              Return to Dashboard
            </button>
          </div>
        </main>
      </div>
    );
  }

  if (!profile) return null;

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
            <span className="font-semibold">Back to Dashboard</span>
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-2 rounded-lg shadow-lg">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 drop-shadow-sm">
              Quick Pickup
            </h1>
          </div>
          <p className="text-lg text-gray-600">
            Schedule a pickup in seconds using your saved information
          </p>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100/50 border-l-4 border-green-600 p-6 rounded-lg shadow-lg shadow-green-100/50 mb-8">
          <div className="flex items-start space-x-3">
            <MapPin className="w-6 h-6 text-green-600 flex-shrink-0 mt-1" />
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Pickup Address</h3>
              <p className="text-gray-800 font-medium">{profile.name}</p>
              <p className="text-gray-700">{profile.street_address}</p>
              <p className="text-gray-700">{profile.city}, {profile.state} {profile.zip_code}</p>
              <p className="text-gray-700 mt-1">{profile.phone}</p>
              <button
                onClick={onBack}
                className="text-sm text-green-700 hover:text-green-800 font-medium underline hover:no-underline transition-all mt-2"
              >
                Need to use a different address? Go back and use regular form
              </button>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)] p-8 border border-gray-100/50 relative backdrop-blur-sm">
          <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-gray-50/50 rounded-3xl"></div>
          <div className="relative z-10">
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-l-4 border-blue-600 p-4 rounded-lg shadow-lg shadow-blue-100/50">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      <div className="bg-blue-600 p-1 rounded-md shadow-sm">
                        <Calendar className="w-5 h-5 text-white" />
                      </div>
                      <p className="text-lg font-semibold text-gray-900">
                        Your pickup date: <span className="text-blue-600">{pickupDate}</span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowDatePicker(true)}
                      className="text-sm text-blue-700 hover:text-blue-800 font-medium underline hover:no-underline transition-all"
                    >
                      Change date
                    </button>
                  </div>
                  <p className="text-gray-700">Pickup day: {pickupDay}s in your area</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Number of Bags *
                </label>
                <select
                  required
                  value={bagCount}
                  onChange={(e) => setBagCount(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-sm hover:shadow-md bg-white"
                >
                  <option value="1-5">1-5 Bags</option>
                  <option value="6-10">6-10 Bags</option>
                  <option value="11-19">11-19 Bags</option>
                  <option value="20+">20+ Bags</option>
                </select>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200 rounded-xl p-4 shadow-lg shadow-blue-100/50">
                <div className="flex items-start space-x-3">
                  <Package className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm text-blue-900 font-medium mb-2">
                      You will receive an SMS with an ETA the morning of your pickup. Please have bags out by 8am.
                    </p>
                    <p className="text-sm text-blue-800">
                      Estimated impact: ~{parseInt(bagCount.split('-')[0]) * 15} items rescued, ~{parseInt(bagCount.split('-')[0]) * 10} lbs diverted from landfills
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 px-6 py-4 bg-gradient-to-br from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-red-400 disabled:to-red-500 text-white font-semibold rounded-xl transition-all transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 shadow-[0_4px_12px_rgba(239,68,68,0.3)] hover:shadow-[0_8px_20px_rgba(239,68,68,0.4)]"
                >
                  {isSubmitting ? 'Scheduling...' : 'Confirm Quick Pickup'}
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  disabled={isSubmitting}
                  className="px-6 py-4 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 text-gray-800 font-semibold rounded-xl transition-all hover:shadow-md shadow-sm"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      {showDatePicker && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-[0_30px_90px_-15px_rgba(0,0,0,0.3)] max-w-md w-full p-6 relative border border-gray-100/50">
            <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-gray-50/50 rounded-3xl"></div>
            <div className="relative z-10">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-2xl font-bold text-gray-900">Select Pickup Date</h3>
                <button
                  onClick={() => setShowDatePicker(false)}
                  className="text-gray-400 hover:text-gray-600 transition-all hover:rotate-90 p-1 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>

              <p className="text-sm text-gray-600 mb-4">
                Choose from available {pickupDay}s for pickup in your area:
              </p>

              <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
                {availableDates.map((date, index) => {
                  const isSelected = customDate?.getTime() === date.getTime();
                  return (
                    <button
                      key={index}
                      type="button"
                      onClick={() => {
                        setCustomDate(date);
                        setShowDatePicker(false);
                      }}
                      className={`w-full px-4 py-3 rounded-xl border-2 text-left transition-all shadow-sm hover:shadow-md ${
                        isSelected
                          ? 'border-blue-600 bg-gradient-to-br from-blue-50 to-blue-100/50 text-blue-900 shadow-blue-100/50'
                          : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 bg-white'
                      }`}
                    >
                      <div className="font-semibold">{formatPickupDate(date)}</div>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setShowDatePicker(false)}
                className="mt-6 w-full px-4 py-3 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold rounded-xl transition-all hover:shadow-md shadow-sm"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
