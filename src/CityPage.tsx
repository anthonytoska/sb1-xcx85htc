import React, { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getCityBySlug } from './cityData';
import { MapPin, Calendar, Heart, Recycle, TrendingUp, Clock } from 'lucide-react';

export default function CityPage() {
  const { citySlug } = useParams<{ citySlug: string }>();
  const navigate = useNavigate();
  const city = citySlug ? getCityBySlug(citySlug) : undefined;

  useEffect(() => {
    if (city) {
      document.title = city.metaTitle;
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute('content', city.metaDescription);
      } else {
        const meta = document.createElement('meta');
        meta.name = 'description';
        meta.content = city.metaDescription;
        document.head.appendChild(meta);
      }
    }
  }, [city]);

  if (!city) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">City Not Found</h1>
          <button
            onClick={() => navigate('/')}
            className="text-blue-600 hover:text-blue-700 font-semibold"
          >
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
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

      {/* Hero Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 text-red-800 text-sm font-medium border border-red-200 mb-6">
              <MapPin className="w-4 h-4 fill-red-500 text-red-500" />
              <span>{city.county}</span>
            </div>
            <h1 className="text-5xl font-bold text-gray-900 mb-6 tracking-tight">
              Free Clothing Donation Pickup in <span className="text-blue-600">{city.name}</span>, IL
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8 leading-relaxed">
              {city.description} We make it easy to donate your gently used clothes with free home pickup service.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <button
                onClick={() => navigate('/schedule')}
                className="bg-red-600 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-red-700 transition-all shadow-lg hover:shadow-red-500/30 hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Schedule Free Pickup Now
              </button>
              <button
                onClick={() => navigate('/contact')}
                className="bg-white text-gray-700 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-gray-50 transition-all border-2 border-gray-200 shadow-sm"
              >
                Contact Us
              </button>
            </div>
          </div>

          {/* Service Areas */}
          <div className="bg-white rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 p-8 mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-4 text-center">
              We Serve These {city.name} Zip Codes
            </h2>
            <div className="flex flex-wrap gap-3 justify-center">
              {city.zipcodes.map((zip) => (
                <span
                  key={zip}
                  className="bg-blue-50 text-blue-700 px-4 py-2 rounded-lg font-medium"
                >
                  {zip}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">
            How Clothing Donation Works in <span className="text-blue-600">{city.name}</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-lg transition-all">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-600">
                <Calendar className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">1. Schedule Online</h3>
              <p className="text-gray-600 leading-relaxed">
                Choose your preferred pickup date and provide your {city.name} address. Takes less than 2 minutes.
              </p>
            </div>
            <div className="text-center bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-lg transition-all">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-600">
                <Heart className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">2. Prepare Your Items</h3>
              <p className="text-gray-600 leading-relaxed">
                Place your gently used clothes, shoes, and textiles in bags and leave them outside your door.
              </p>
            </div>
            <div className="text-center bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-lg transition-all">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-6 text-blue-600">
                <TrendingUp className="w-8 h-8" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">3. We Pick Up</h3>
              <p className="text-gray-600 leading-relaxed">
                Our team collects your donations from your {city.name} home and ensures they help those in need.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-12 text-center">
            Why <span className="text-blue-600">{city.name}</span> Residents Choose Us
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-lg transition-all">
              <Clock className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">100% Free Service</h3>
              <p className="text-gray-600 leading-relaxed">
                No fees, no hidden costs. We pick up your donations completely free of charge.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-lg transition-all">
              <MapPin className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">Convenient Pickup</h3>
              <p className="text-gray-600 leading-relaxed">
                We come to you! No need to drive to a donation center in {city.name}.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-lg transition-all">
              <Recycle className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">Eco-Friendly</h3>
              <p className="text-gray-600 leading-relaxed">
                Keep textiles out of landfills and support sustainable fashion practices.
              </p>
            </div>
            <div className="bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 hover:shadow-lg transition-all">
              <Heart className="w-10 h-10 text-blue-600 mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">Help Others</h3>
              <p className="text-gray-600 leading-relaxed">
                Your donations support local charities and help families in need.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* What We Accept */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            What We Accept in <span className="text-blue-600">{city.name}</span>
          </h2>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-blue-50/50 rounded-2xl p-6 border border-blue-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-blue-600">✓</span> We Accept
              </h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Clothing (all seasons)</li>
                <li>• Shoes and boots</li>
                <li>• Accessories (bags, belts, hats)</li>
                <li>• Linens and towels</li>
                <li>• Curtains and bedding</li>
                <li>• Coats and jackets</li>
              </ul>
            </div>
            <div className="bg-red-50/50 rounded-2xl p-6 border border-red-100">
              <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
                <span className="text-red-600">✗</span> We Cannot Accept
              </h3>
              <ul className="space-y-2 text-gray-700">
                <li>• Stained or torn items</li>
                <li>• Furniture or appliances</li>
                <li>• Electronics</li>
                <li>• Books or toys</li>
                <li>• Household goods</li>
                <li>• Wet or moldy textiles</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Local Stats */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-950 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-80 h-80 bg-blue-600 rounded-full blur-[120px] opacity-30"></div>
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-red-600 rounded-full blur-[120px] opacity-25"></div>

        <div className="max-w-7xl mx-auto relative z-10">
          <h2 className="text-3xl font-bold mb-8 text-center text-white">
            Making an Impact in <span className="text-blue-400">{city.name}</span>
          </h2>
          <div className="grid md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-white/10">
            <div className="p-4">
              <div className="text-5xl font-bold text-blue-400 mb-2">{city.population}+</div>
              <div className="text-gray-300 font-medium">Residents Served</div>
            </div>
            <div className="p-4">
              <div className="text-5xl font-bold text-red-400 mb-2">{city.zipcodes.length}</div>
              <div className="text-gray-300 font-medium">Zip Codes Covered</div>
            </div>
            <div className="p-4">
              <div className="text-5xl font-bold text-blue-400 mb-2">24hrs</div>
              <div className="text-gray-300 font-medium">Typical Response Time</div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">
            Ready to Donate in <span className="text-blue-600">{city.name}</span>?
          </h2>
          <p className="text-lg text-gray-600 mb-8 leading-relaxed">
            Join thousands of {city.name} residents who have made donating clothes easy and convenient.
            Schedule your free pickup today!
          </p>
          <button
            onClick={() => navigate('/schedule')}
            className="bg-red-600 text-white px-10 py-4 rounded-xl font-semibold text-lg hover:bg-red-700 transition-all shadow-lg hover:shadow-red-500/30 hover:shadow-xl transform hover:-translate-y-0.5"
          >
            Schedule Free Pickup in {city.name}
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-4 border-t border-gray-800">
        <div className="max-w-7xl mx-auto text-center">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Heart className="w-6 h-6 text-blue-400" />
            <span className="text-xl font-bold text-white">DonateEasy</span>
          </div>
          <p className="text-gray-400 mb-6">
            Serving {city.name} and surrounding communities with free clothing donation pickup.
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
            © 2024 DonateEasy. All rights reserved. Serving {city.name}, IL {city.zipcodes.join(', ')}
          </div>
        </div>
      </footer>
    </div>
  );
}
