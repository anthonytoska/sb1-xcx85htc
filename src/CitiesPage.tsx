import React from 'react';
import { useNavigate } from 'react-router-dom';
import { cities } from './cityData';
import { MapPin, Heart, ArrowRight } from 'lucide-react';

export default function CitiesPage() {
  const navigate = useNavigate();

  React.useEffect(() => {
    document.title = 'Free Clothing Donation Pickup in Chicago Area Cities | DonateEasy';
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute('content', 'Free clothing donation pickup service available in 20+ Chicago area cities. Schedule convenient home pickup for your gently used clothes, shoes, and textiles.');
    } else {
      const meta = document.createElement('meta');
      meta.name = 'description';
      meta.content = 'Free clothing donation pickup service available in 20+ Chicago area cities. Schedule convenient home pickup for your gently used clothes, shoes, and textiles.';
      document.head.appendChild(meta);
    }
  }, []);

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white/90 backdrop-blur-lg border-b border-gray-200/50 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <button onClick={() => navigate('/')} className="flex items-center space-x-2">
            <Heart className="w-6 h-6 text-blue-600" />
            <span className="text-xl font-bold text-gray-900">DonateEasy</span>
          </button>
          <button
            onClick={() => navigate('/schedule')}
            className="bg-red-600 text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-red-700 transition-all shadow-sm hover:shadow-red-500/30 hover:shadow-lg"
          >
            Schedule Pickup
          </button>
        </div>
      </header>

      <main className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-5xl font-bold text-gray-900 mb-6 tracking-tight">
              Serving Chicago Area Communities
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              We provide free clothing donation pickup service across 20+ cities in the Chicago metropolitan area.
              Select your city below to learn more about our services in your area.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cities.map((city) => (
              <button
                key={city.slug}
                onClick={() => navigate(`/cities/${city.slug}`)}
                className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-lg transition-all p-6 text-left group transform hover:-translate-y-1"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-blue-100 transition-colors">
                    <MapPin className="w-6 h-6 text-blue-600" />
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {city.name}
                </h2>
                <p className="text-gray-600 mb-3">{city.county}</p>
                <div className="flex items-center space-x-2 text-sm text-gray-500">
                  <span>{city.population} residents</span>
                  <span>•</span>
                  <span>{city.zipcodes.length} zip codes</span>
                </div>
              </button>
            ))}
          </div>

          <div className="mt-16 bg-gray-950 relative overflow-hidden rounded-2xl shadow-2xl p-12 text-white text-center">
            <div className="absolute top-0 left-0 w-80 h-80 bg-blue-600 rounded-full blur-[120px] opacity-30"></div>
            <div className="absolute bottom-0 right-0 w-80 h-80 bg-red-600 rounded-full blur-[120px] opacity-25"></div>

            <div className="relative z-10">
              <h2 className="text-3xl font-bold mb-4">
                Don't See Your City?
              </h2>
              <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto leading-relaxed">
                We're expanding our service area! Enter your zip code to check if we serve your location.
              </p>
              <button
                onClick={() => navigate('/schedule')}
                className="bg-white text-gray-900 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-50 transition-colors shadow-lg"
              >
                Check Your Zip Code
              </button>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-gray-900 text-gray-400 py-12 px-4 border-t border-gray-800">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Heart className="w-6 h-6 text-blue-400" />
            <span className="text-xl font-bold text-white">DonateEasy</span>
          </div>
          <p className="text-gray-400 mb-6">
            Free clothing donation pickup across the Chicago metropolitan area.
          </p>
          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-400">
            <button onClick={() => navigate('/')} className="hover:text-blue-500 transition-colors">
              Home
            </button>
            <button onClick={() => navigate('/cities')} className="hover:text-blue-500 transition-colors">
              Cities We Serve
            </button>
            <button onClick={() => navigate('/schedule')} className="hover:text-blue-500 transition-colors">
              Schedule Pickup
            </button>
            <button onClick={() => navigate('/contact')} className="hover:text-blue-500 transition-colors">
              Contact
            </button>
          </div>
          <div className="mt-8 pt-8 border-t border-gray-800 text-sm text-gray-500">
            © 2024 DonateEasy. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}
