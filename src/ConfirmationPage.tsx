import { useEffect } from 'react';
import { CheckCircle, Calendar, Mail, Home, AlertTriangle } from 'lucide-react';

interface ConfirmationPageProps {
  name: string;
  email: string;
  pickupDate: string;
  emailSent: boolean;
  onReturnHome: () => void;
}

export default function ConfirmationPage({ name, email, pickupDate, emailSent, onReturnHome }: ConfirmationPageProps) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-25 to-white flex items-center justify-center px-4 relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.08),transparent_50%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(96,165,250,0.06),transparent_50%)]"></div>
      <div className="max-w-2xl w-full relative">
        <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)] p-8 md:p-12 border border-gray-100/50 text-center relative backdrop-blur-sm">
          <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-gray-50/50 rounded-3xl"></div>
          <div className="relative z-10">
            <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-50 rounded-full mb-6 shadow-lg shadow-blue-100/50">
              <CheckCircle className="w-12 h-12 text-blue-600" />
            </div>

            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4 drop-shadow-sm">
              You're All Set!
            </h1>

            <p className="text-xl text-gray-600 mb-8">
              Thank you, {name}! Your pickup has been scheduled.
            </p>

            <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200 rounded-xl p-6 mb-4 text-left shadow-lg shadow-blue-100/50">
            <div className="flex items-start space-x-3 mb-4">
              <Calendar className="w-6 h-6 text-blue-600 mt-1" />
              <div>
                <p className="font-semibold text-gray-900 text-lg">Pickup Date</p>
                <p className="text-gray-700">{pickupDate}</p>
              </div>
            </div>

            <div className="flex items-start space-x-3">
              <Mail className="w-6 h-6 text-blue-600 mt-1" />
              <div>
                <p className="font-semibold text-gray-900 text-lg">
                  {emailSent ? 'Confirmation Sent' : 'Pickup Scheduled'}
                </p>
                <p className="text-gray-700">
                  {emailSent ? `Check ${email} for details` : 'Your pickup is confirmed'}
                </p>
              </div>
            </div>
          </div>

            {!emailSent && (
              <div className="bg-gradient-to-br from-amber-50 to-amber-100/50 border border-amber-300 rounded-xl p-4 mb-4 shadow-lg shadow-amber-100/50">
                <div className="flex items-start space-x-3">
                  <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                  <div className="text-left">
                    <p className="font-semibold text-amber-900 text-sm mb-1">
                      Email Notification Issue
                    </p>
                    <p className="text-sm text-amber-800">
                      We couldn't send the confirmation email, but your pickup is still scheduled for {pickupDate}.
                      Please save this information. You will receive an SMS with an ETA the morning of your pickup.
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 border border-blue-200 rounded-xl p-4 mb-8 shadow-lg shadow-blue-100/50">
              <p className="text-sm text-blue-900 font-medium">
                You will receive an SMS with an ETA the morning of your pickup.
                Please have your bags out by 8am at the front door or designated pickup location.
              </p>
            </div>

            <button
              onClick={onReturnHome}
              className="w-full md:w-auto px-8 py-4 bg-gradient-to-br from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-semibold rounded-xl transition-all transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 shadow-[0_4px_12px_rgba(239,68,68,0.3)] hover:shadow-[0_8px_20px_rgba(239,68,68,0.4)] flex items-center justify-center space-x-2 mx-auto"
            >
              <Home className="w-5 h-5" />
              <span>Return to Home</span>
            </button>

            <p className="text-gray-500 text-sm mt-8">
              Thank you for helping us give clothes a second life!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
