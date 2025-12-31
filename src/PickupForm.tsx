import { useState, useMemo, useEffect } from 'react';
import { ArrowLeft, Calendar, MapPin, X } from 'lucide-react';
import { useAuth } from './AuthContext';
import { getNextPickupDate, formatPickupDate, getAvailablePickupDates } from './dateUtils';
import ConfirmationPage from './ConfirmationPage';

interface PickupFormProps {
  zipCode: string;
  pickupDay: string;
  onBack: () => void;
  userId?: string;
  userProfile?: {
    name: string;
    email: string;
    phone: string;
    street_address: string;
    city: string;
  };
}

export default function PickupForm({ zipCode, pickupDay, onBack, userId, userProfile }: PickupFormProps) {
  const { supabase } = useAuth();
  const [formData, setFormData] = useState({
    name: userProfile?.name || '',
    email: userProfile?.email || '',
    phone: userProfile?.phone || '',
    streetAddress: userProfile?.street_address || '',
    city: userProfile?.city || '',
    bagCount: '1-5',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmation, setShowConfirmation] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [customDate, setCustomDate] = useState<Date | null>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    if (!pickupDay || !zipCode) {
      onBack();
    }
  }, [pickupDay, zipCode]);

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
    setIsSubmitting(true);

    try {
      const { data: submission, error: dbError } = await supabase
        .from('pickup_submissions')
        .insert({
          zip_code: zipCode,
          pickup_date: pickupDate,
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          street_address: formData.streetAddress,
          city: formData.city,
          state: 'IL',
          address: `${formData.streetAddress}, ${formData.city}, IL ${zipCode}`,
          bag_count: formData.bagCount,
          user_id: userId || null,
        })
        .select()
        .single();

      if (dbError) {
        console.error('Database error:', dbError);
        alert('There was an error submitting your pickup. Please try again.');
        setIsSubmitting(false);
        return;
      }

      if (!submission) {
        console.error('No submission data returned');
        alert('There was an error submitting your pickup. Please try again.');
        setIsSubmitting(false);
        return;
      }

      try {
        const { data: matchingReferrals } = await supabase
          .from('referrals')
          .select('*')
          .eq('referee_email', formData.email.toLowerCase())
          .eq('status', 'pending');

        if (matchingReferrals && matchingReferrals.length > 0) {
          for (const referral of matchingReferrals) {
            await supabase
              .from('referrals')
              .update({
                status: 'pickup_scheduled',
                pickup_submission_id: submission.id,
                updated_at: new Date().toISOString(),
              })
              .eq('id', referral.id);
          }
        }
      } catch (referralError) {
        console.error('Error updating referral status:', referralError);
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
              name: formData.name,
              email: formData.email,
              phone: formData.phone,
              streetAddress: formData.streetAddress,
              city: formData.city,
              state: 'IL',
              zipCode: zipCode,
              pickupDate: pickupDate,
              bagCount: formData.bagCount,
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

      const { error: updateError } = await supabase
        .from('pickup_submissions')
        .update({
          email_sent: emailSuccess,
          email_error: emailSuccess ? null : emailErrorMessage,
        })
        .eq('id', submission.id);

      if (updateError) {
        console.error('Error updating email status:', updateError);
      }

      setEmailSent(emailSuccess);
      setShowConfirmation(true);
      setIsSubmitting(false);
    } catch (error) {
      console.error('Submission error:', error);
      alert('There was an error submitting your pickup. Please try again.');
      setIsSubmitting(false);
    }
  };

  if (!pickupDay || !zipCode) {
    return null;
  }

  if (showConfirmation) {
    return (
      <ConfirmationPage
        name={formData.name}
        email={formData.email}
        pickupDate={pickupDate}
        emailSent={emailSent}
        onReturnHome={onBack}
      />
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
            <span className="font-semibold">Back</span>
          </button>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 relative">
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 drop-shadow-sm">
            Schedule Your Pickup
          </h1>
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
                Need a different date?
              </button>
            </div>
            <p className="text-gray-700">Zip Code: {zipCode}</p>
          </div>
        </div>

        <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)] p-8 border border-gray-100/50 relative backdrop-blur-sm">
          <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-gray-50/50 rounded-3xl"></div>
          <div className="relative z-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="John Doe"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-sm hover:shadow-md bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="john@example.com"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-sm hover:shadow-md bg-white"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Phone Number *
                </label>
                <input
                  type="tel"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="(555) 123-4567"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-sm hover:shadow-md bg-white"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Number of Bags *
                </label>
                <select
                  required
                  value={formData.bagCount}
                  onChange={(e) => setFormData({ ...formData, bagCount: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-sm hover:shadow-md bg-white"
                >
                  <option value="1-5">1-5 Bags</option>
                  <option value="6-10">6-10 Bags</option>
                  <option value="11-19">11-19 Bags</option>
                  <option value="20+">20+ Bags</option>
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900 flex items-center">
                <MapPin className="w-5 h-5 text-blue-600 mr-2" />
                Pickup Address
              </h3>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={formData.streetAddress}
                  onChange={(e) => setFormData({ ...formData, streetAddress: e.target.value })}
                  placeholder="123 Main St, Apt 4B"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-sm hover:shadow-md bg-white"
                />
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    City *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="Chicago"
                    className="w-full px-4 py-3 border-2 border-gray-200 rounded-lg focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-sm hover:shadow-md bg-white"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    State
                  </label>
                  <input
                    type="text"
                    value="IL"
                    readOnly
                    className="w-full px-4 py-3 border-2 border-gray-200 bg-gray-50 rounded-lg text-gray-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Zip Code
                  </label>
                  <input
                    type="text"
                    value={zipCode}
                    readOnly
                    className="w-full px-4 py-3 border-2 border-gray-200 bg-gray-50 rounded-lg text-gray-600"
                  />
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200 rounded-xl p-4 shadow-lg shadow-blue-100/50">
              <p className="text-sm text-blue-900 font-medium">
                You will receive an SMS with an ETA the morning of your pickup. Please have bags out by 8am.
              </p>
            </div>

            <div className="flex gap-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 px-6 py-4 bg-gradient-to-br from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-red-400 disabled:to-red-500 text-white font-semibold rounded-xl transition-all transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 shadow-[0_4px_12px_rgba(239,68,68,0.3)] hover:shadow-[0_8px_20px_rgba(239,68,68,0.4)]"
              >
                {isSubmitting ? 'Submitting...' : 'Confirm Pickup'}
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
