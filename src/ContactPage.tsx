import { useEffect } from 'react';
import { MapPin, Mail, Phone, ArrowLeft } from 'lucide-react';

interface ContactPageProps {
  zipCode: string;
  onBack: () => void;
}

export default function ContactPage({ zipCode, onBack }: ContactPageProps) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-25 to-white relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.08),transparent_50%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(96,165,250,0.06),transparent_50%)]"></div>
      <nav className="bg-white/90 backdrop-blur-lg border-b border-gray-200/50 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <a href="https://clothingrescue.com/" target="_blank" rel="noopener noreferrer">
                <img src="/png.png" alt="EZ Pickup Logo" className="h-10 drop-shadow-sm hover:opacity-80 transition-opacity cursor-pointer" />
              </a>
            </div>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 mb-8 transition-all hover:-translate-x-1"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="font-semibold">Back to Home</span>
        </button>

        <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)] p-8 md:p-12 border border-gray-100/50 relative backdrop-blur-sm">
          <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-gray-50/50 rounded-3xl"></div>
          <div className="relative z-10">
            <div className="flex items-center justify-center mb-6">
              <div className="bg-gradient-to-br from-amber-100 to-amber-50 p-2 rounded-full mr-3 shadow-lg shadow-amber-100/50">
                <MapPin className="w-8 h-8 text-amber-500" />
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 drop-shadow-sm">Manual Scheduling Required</h1>
            </div>

          <div className="text-center mb-8">
            <p className="text-xl text-gray-600 mb-4">
              Thank you for your interest in donating to EZ Pickup!
            </p>
            <p className="text-lg text-gray-600 mb-2">
              Your zip code <span className="font-semibold text-blue-600">{zipCode}</span> requires manual scheduling.
            </p>
            <p className="text-gray-500">
              Please contact us directly to arrange your pickup.
            </p>
          </div>

            <div className="grid md:grid-cols-2 gap-6 mt-12">
              <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-2xl p-6 border border-blue-100 shadow-lg shadow-blue-100/50 hover:shadow-xl hover:shadow-blue-200/50 transition-all hover:-translate-y-1">
                <div className="flex items-center mb-4">
                  <div className="bg-blue-600 p-2 rounded-lg shadow-sm mr-3">
                    <Mail className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">Email Us</h2>
                </div>
                <a
                  href="mailto:info@clothingrescue.com"
                  className="text-blue-600 hover:text-blue-700 font-medium text-lg transition-colors block"
                >
                  info@clothingrescue.com
                </a>
                <p className="text-sm text-gray-600 mt-2">
                  We typically respond within 24 hours
                </p>
              </div>

              <div className="bg-gradient-to-br from-blue-50 to-blue-100/50 rounded-2xl p-6 border border-blue-100 shadow-lg shadow-blue-100/50 hover:shadow-xl hover:shadow-blue-200/50 transition-all hover:-translate-y-1">
                <div className="flex items-center mb-4">
                  <div className="bg-blue-600 p-2 rounded-lg shadow-sm mr-3">
                    <Phone className="w-6 h-6 text-white" />
                  </div>
                  <h2 className="text-xl font-semibold text-gray-900">Call Us</h2>
                </div>
                <a
                  href="tel:+18442222291"
                  className="text-blue-600 hover:text-blue-700 font-medium text-lg transition-colors block"
                >
                  (844) 222-2291
                </a>
                <p className="text-sm text-gray-600 mt-2">
                  Mon-Fri: 9am - 5pm CST
                </p>
              </div>
            </div>

            <div className="mt-10 pt-8 border-t border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-3">What to Include in Your Message:</h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>Your full address and zip code</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>Approximate number of bags or boxes</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>Your preferred pickup day and time window</span>
                </li>
                <li className="flex items-start">
                  <span className="text-blue-600 mr-2">•</span>
                  <span>Your contact information</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 text-center">
              <p className="text-gray-500 italic">
                We appreciate your patience and look forward to collecting your generous donation!
              </p>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-gray-900 text-gray-300 py-12 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <a href="https://clothingrescue.com/" target="_blank" rel="noopener noreferrer">
                <img src="/png.png" alt="EZ Pickup Logo" className="h-8 hover:opacity-80 transition-opacity cursor-pointer" />
              </a>
            </div>
            <div className="text-center md:text-right">
              <p className="text-sm">© 2024 EZ Pickup. Making a difference, one donation at a time.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
