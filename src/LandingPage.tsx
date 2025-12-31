import { useState } from 'react';
import { Heart, Package, Truck, Recycle, MapPin, Calendar, Star, Shirt, Footprints, Watch, Baby, ShoppingBag, Clock, CheckCircle2, User, LogIn } from 'lucide-react';
import { createClient } from '@supabase/supabase-js';
import { useAuth } from './AuthContext';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

interface LandingPageProps {
  onSchedulePickup: (zipCode: string, selectedDay: string) => void;
  onNavigateToLogin: () => void;
  onNavigateToDashboard: () => void;
}

function LandingPage({ onSchedulePickup, onNavigateToLogin, onNavigateToDashboard }: LandingPageProps) {
  const { user } = useAuth();
  const [zipCode, setZipCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCheckPickup = async () => {
    if (zipCode.length !== 5) {
      alert('Please enter a valid 5-digit zip code.');
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from('zipcode_pickups')
      .select('pickup_day')
      .eq('zip_code', zipCode)
      .maybeSingle();

    setLoading(false);

    if (error) {
      alert('Error checking zip code. Please try again.');
      return;
    }

    if (data) {
      onSchedulePickup(zipCode, data.pickup_day);
    } else {
      alert('Sorry, we don\'t service this zip code yet. Please check back soon!');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-blue-25 to-white relative">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(59,130,246,0.08),transparent_50%)]"></div>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_80%,rgba(96,165,250,0.06),transparent_50%)]"></div>
      <nav className="bg-white/90 backdrop-blur-lg border-b border-gray-200/50 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <a href="https://clothingrescue.com/" target="_blank" rel="noopener noreferrer">
                <img src="/png.png" alt="EZ Pickup Logo" className="h-10 drop-shadow-sm hover:opacity-80 transition-opacity cursor-pointer" />
              </a>
            </div>
            <div className="hidden md:flex items-center space-x-8 text-gray-700">
              <a href="#how-it-works" className="hover:text-blue-600 transition-all hover:-translate-y-0.5 font-medium">How It Works</a>
              <a href="#items-accepted" className="hover:text-blue-600 transition-all hover:-translate-y-0.5 font-medium">Items Accepted</a>
              {user ? (
                <>
                  <button
                    onClick={onNavigateToDashboard}
                    className="flex items-center space-x-2 hover:text-blue-600 transition-all hover:-translate-y-0.5 font-medium"
                  >
                    <User className="w-4 h-4" />
                    <span>Dashboard</span>
                  </button>
                  <a href="#schedule" className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition-all hover:shadow-lg hover:-translate-y-0.5 font-medium">Schedule Pickup</a>
                </>
              ) : (
                <>
                  <button
                    onClick={onNavigateToLogin}
                    className="flex items-center space-x-2 hover:text-blue-600 transition-all hover:-translate-y-0.5 font-medium"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Login</span>
                  </button>
                  <a href="#schedule" className="bg-blue-600 text-white px-5 py-2.5 rounded-lg hover:bg-blue-700 transition-all hover:shadow-lg hover:-translate-y-0.5 font-medium">Schedule Pickup</a>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      <main className="relative">
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-32 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <Shirt strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker hidden sm:block" style={{ top: '8%', left: '5%', animationDelay: '0s', transform: 'rotate(-15deg)' }} />
            <Shirt strokeWidth={1} className="absolute w-8 h-8 text-blue-400 animate-flicker sm:hidden" style={{ top: '5%', left: '8%', animationDelay: '0s', transform: 'rotate(-15deg)' }} />

            <Heart strokeWidth={1} className="absolute w-9 h-9 text-blue-300 animate-flicker-slow hidden sm:block" style={{ top: '8%', left: '19%', animationDelay: '0.5s', transform: 'rotate(25deg)' }} />
            <Heart strokeWidth={1} className="absolute w-8 h-8 text-blue-300 animate-flicker-slow sm:hidden" style={{ top: '14%', left: '75%', animationDelay: '0.5s', transform: 'rotate(25deg)' }} />

            <Package strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker hidden sm:block" style={{ top: '8%', left: '33%', animationDelay: '1s', transform: 'rotate(-20deg)' }} />
            <Package strokeWidth={1} className="absolute w-8 h-8 text-blue-500 animate-flicker sm:hidden" style={{ top: '21%', left: '15%', animationDelay: '1s', transform: 'rotate(-20deg)' }} />

            <Recycle strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker-slow hidden sm:block" style={{ top: '8%', left: '47%', animationDelay: '1.5s', transform: 'rotate(30deg)' }} />
            <Recycle strokeWidth={1} className="absolute w-8 h-8 text-blue-400 animate-flicker-slow sm:hidden" style={{ top: '28%', left: '82%', animationDelay: '1.5s', transform: 'rotate(30deg)' }} />

            <ShoppingBag strokeWidth={1} className="absolute w-9 h-9 text-blue-300 animate-flicker hidden sm:block" style={{ top: '8%', left: '61%', animationDelay: '2s', transform: 'rotate(-25deg)' }} />
            <ShoppingBag strokeWidth={1} className="absolute w-8 h-8 text-blue-300 animate-flicker sm:hidden" style={{ top: '11%', left: '45%', animationDelay: '2s', transform: 'rotate(-25deg)' }} />

            <Footprints strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker-slow hidden sm:block" style={{ top: '8%', left: '75%', animationDelay: '2.5s', transform: 'rotate(35deg)' }} />
            <Footprints strokeWidth={1} className="absolute w-8 h-8 text-blue-500 animate-flicker-slow sm:hidden" style={{ top: '35%', left: '22%', animationDelay: '2.5s', transform: 'rotate(35deg)' }} />

            <Shirt strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker hidden sm:block" style={{ top: '8%', left: '89%', animationDelay: '3s', transform: 'rotate(-10deg)' }} />
            <Shirt strokeWidth={1} className="absolute w-8 h-8 text-blue-400 animate-flicker sm:hidden" style={{ top: '18%', left: '88%', animationDelay: '3s', transform: 'rotate(-10deg)' }} />

            <Heart strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker-slow hidden sm:block" style={{ top: '22%', left: '8%', animationDelay: '0.3s', transform: 'rotate(40deg)' }} />
            <Heart strokeWidth={1} className="absolute w-8 h-8 text-blue-500 animate-flicker-slow sm:hidden" style={{ top: '42%', left: '68%', animationDelay: '0.3s', transform: 'rotate(40deg)' }} />

            <Package strokeWidth={1} className="absolute w-9 h-9 text-blue-300 animate-flicker hidden sm:block" style={{ top: '22%', left: '22%', animationDelay: '0.8s', transform: 'rotate(-30deg)' }} />
            <Package strokeWidth={1} className="absolute w-8 h-8 text-blue-300 animate-flicker sm:hidden" style={{ top: '25%', left: '48%', animationDelay: '0.8s', transform: 'rotate(-30deg)' }} />

            <Recycle strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker-slow hidden sm:block" style={{ top: '22%', left: '36%', animationDelay: '1.3s', transform: 'rotate(20deg)' }} />
            <Recycle strokeWidth={1} className="absolute w-8 h-8 text-blue-400 animate-flicker-slow sm:hidden" style={{ top: '48%', left: '12%', animationDelay: '1.3s', transform: 'rotate(20deg)' }} />

            <ShoppingBag strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker hidden sm:block" style={{ top: '22%', left: '50%', animationDelay: '1.8s', transform: 'rotate(-35deg)' }} />
            <ShoppingBag strokeWidth={1} className="absolute w-8 h-8 text-blue-500 animate-flicker sm:hidden" style={{ top: '32%', left: '90%', animationDelay: '1.8s', transform: 'rotate(-35deg)' }} />

            <Footprints strokeWidth={1} className="absolute w-9 h-9 text-blue-300 animate-flicker-slow hidden sm:block" style={{ top: '22%', left: '64%', animationDelay: '2.3s', transform: 'rotate(15deg)' }} />
            <Footprints strokeWidth={1} className="absolute w-8 h-8 text-blue-300 animate-flicker-slow sm:hidden" style={{ top: '55%', left: '58%', animationDelay: '2.3s', transform: 'rotate(15deg)' }} />

            <Shirt strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker hidden sm:block" style={{ top: '22%', left: '78%', animationDelay: '2.8s', transform: 'rotate(-40deg)' }} />
            <Shirt strokeWidth={1} className="absolute w-8 h-8 text-blue-400 animate-flicker sm:hidden" style={{ top: '39%', left: '38%', animationDelay: '2.8s', transform: 'rotate(-40deg)' }} />

            <Heart strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker-slow hidden sm:block" style={{ top: '22%', left: '92%', animationDelay: '3.3s', transform: 'rotate(45deg)' }} />
            <Heart strokeWidth={1} className="absolute w-8 h-8 text-blue-500 animate-flicker-slow sm:hidden" style={{ top: '62%', left: '25%', animationDelay: '3.3s', transform: 'rotate(45deg)' }} />

            <Package strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker hidden sm:block" style={{ top: '36%', left: '5%', animationDelay: '0.6s', transform: 'rotate(10deg)' }} />
            <Package strokeWidth={1} className="absolute w-8 h-8 text-blue-400 animate-flicker sm:hidden" style={{ top: '8%', left: '92%', animationDelay: '0.6s', transform: 'rotate(10deg)' }} />

            <Recycle strokeWidth={1} className="absolute w-9 h-9 text-blue-300 animate-flicker-slow hidden sm:block" style={{ top: '36%', left: '19%', animationDelay: '1.1s', transform: 'rotate(-45deg)' }} />
            <Recycle strokeWidth={1} className="absolute w-8 h-8 text-blue-300 animate-flicker-slow sm:hidden" style={{ top: '69%', left: '78%', animationDelay: '1.1s', transform: 'rotate(-45deg)' }} />

            <ShoppingBag strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker hidden sm:block" style={{ top: '36%', left: '33%', animationDelay: '1.6s', transform: 'rotate(25deg)' }} />
            <ShoppingBag strokeWidth={1} className="absolute w-8 h-8 text-blue-500 animate-flicker sm:hidden" style={{ top: '52%', left: '85%', animationDelay: '1.6s', transform: 'rotate(25deg)' }} />

            <Footprints strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker-slow hidden sm:block" style={{ top: '36%', left: '47%', animationDelay: '2.1s', transform: 'rotate(-15deg)' }} />
            <Footprints strokeWidth={1} className="absolute w-8 h-8 text-blue-400 animate-flicker-slow sm:hidden" style={{ top: '46%', left: '42%', animationDelay: '2.1s', transform: 'rotate(-15deg)' }} />

            <Shirt strokeWidth={1} className="absolute w-9 h-9 text-blue-300 animate-flicker hidden sm:block" style={{ top: '36%', left: '61%', animationDelay: '2.6s', transform: 'rotate(35deg)' }} />
            <Shirt strokeWidth={1} className="absolute w-8 h-8 text-blue-300 animate-flicker sm:hidden" style={{ top: '76%', left: '15%', animationDelay: '2.6s', transform: 'rotate(35deg)' }} />

            <Heart strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker-slow hidden sm:block" style={{ top: '36%', left: '75%', animationDelay: '3.1s', transform: 'rotate(-20deg)' }} />
            <Heart strokeWidth={1} className="absolute w-8 h-8 text-blue-500 animate-flicker-slow sm:hidden" style={{ top: '59%', left: '5%', animationDelay: '3.1s', transform: 'rotate(-20deg)' }} />

            <Package strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker hidden sm:block" style={{ top: '36%', left: '89%', animationDelay: '3.6s', transform: 'rotate(30deg)' }} />
            <Package strokeWidth={1} className="absolute w-8 h-8 text-blue-400 animate-flicker sm:hidden" style={{ top: '83%', left: '62%', animationDelay: '3.6s', transform: 'rotate(30deg)' }} />

            <Recycle strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker-slow" style={{ top: '50%', left: '8%', animationDelay: '0.4s', transform: 'rotate(-25deg)' }} />
            <ShoppingBag strokeWidth={1} className="absolute w-9 h-9 text-blue-300 animate-flicker" style={{ top: '50%', left: '22%', animationDelay: '0.9s', transform: 'rotate(40deg)' }} />
            <Footprints strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker-slow" style={{ top: '50%', left: '36%', animationDelay: '1.4s', transform: 'rotate(-30deg)' }} />
            <Shirt strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker" style={{ top: '50%', left: '50%', animationDelay: '1.9s', transform: 'rotate(20deg)' }} />
            <Heart strokeWidth={1} className="absolute w-9 h-9 text-blue-300 animate-flicker-slow" style={{ top: '50%', left: '64%', animationDelay: '2.4s', transform: 'rotate(-35deg)' }} />
            <Package strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker" style={{ top: '50%', left: '78%', animationDelay: '2.9s', transform: 'rotate(15deg)' }} />
            <Recycle strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker-slow" style={{ top: '50%', left: '92%', animationDelay: '3.4s', transform: 'rotate(-40deg)' }} />

            <ShoppingBag strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker" style={{ top: '64%', left: '5%', animationDelay: '0.7s', transform: 'rotate(45deg)' }} />
            <Footprints strokeWidth={1} className="absolute w-9 h-9 text-blue-300 animate-flicker-slow" style={{ top: '64%', left: '19%', animationDelay: '1.2s', transform: 'rotate(-10deg)' }} />
            <Shirt strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker" style={{ top: '64%', left: '33%', animationDelay: '1.7s', transform: 'rotate(25deg)' }} />
            <Heart strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker-slow" style={{ top: '64%', left: '47%', animationDelay: '2.2s', transform: 'rotate(-45deg)' }} />
            <Package strokeWidth={1} className="absolute w-9 h-9 text-blue-300 animate-flicker" style={{ top: '64%', left: '61%', animationDelay: '2.7s', transform: 'rotate(30deg)' }} />
            <Recycle strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker-slow" style={{ top: '64%', left: '75%', animationDelay: '3.2s', transform: 'rotate(-15deg)' }} />
            <ShoppingBag strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker" style={{ top: '64%', left: '89%', animationDelay: '3.7s', transform: 'rotate(35deg)' }} />

            <Footprints strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker-slow" style={{ top: '78%', left: '8%', animationDelay: '0.2s', transform: 'rotate(-20deg)' }} />
            <Shirt strokeWidth={1} className="absolute w-9 h-9 text-blue-300 animate-flicker" style={{ top: '78%', left: '22%', animationDelay: '0.7s', transform: 'rotate(40deg)' }} />
            <Heart strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker-slow" style={{ top: '78%', left: '36%', animationDelay: '1.2s', transform: 'rotate(-30deg)' }} />
            <Package strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker" style={{ top: '78%', left: '50%', animationDelay: '1.7s', transform: 'rotate(20deg)' }} />
            <Recycle strokeWidth={1} className="absolute w-9 h-9 text-blue-300 animate-flicker-slow" style={{ top: '78%', left: '64%', animationDelay: '2.2s', transform: 'rotate(-35deg)' }} />
            <ShoppingBag strokeWidth={1} className="absolute w-9 h-9 text-blue-400 animate-flicker" style={{ top: '78%', left: '78%', animationDelay: '2.7s', transform: 'rotate(15deg)' }} />
            <Footprints strokeWidth={1} className="absolute w-9 h-9 text-blue-500 animate-flicker-slow" style={{ top: '78%', left: '92%', animationDelay: '3.2s', transform: 'rotate(-40deg)' }} />
          </div>

          <div className="text-center max-w-4xl mx-auto relative z-10">
            <h1 className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 leading-tight drop-shadow-sm">
              Give Your Clothes a
              <span className="block text-blue-600 drop-shadow-sm">Second Life</span>
            </h1>
            <p className="text-xl md:text-2xl text-gray-600 mb-8 leading-relaxed">
              Free doorstep pickup for your gently used clothing. We'll ensure they are used where needed most.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-2 mb-12">
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <span className="text-gray-700 font-semibold text-lg">10k+ Pickups</span>
              </div>
              <span className="text-gray-400 hidden sm:inline">•</span>
              <span className="text-gray-600">Trusted by families across Chicago</span>
            </div>

            <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)] p-8 max-w-2xl mx-auto border border-gray-100/50 relative backdrop-blur-sm">
              <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-gray-50/50 rounded-3xl"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-center mb-6">
                  <div className="bg-blue-50 p-2 rounded-full mr-2 shadow-inner">
                    <MapPin className="w-6 h-6 text-blue-600" />
                  </div>
                  <h2 className="text-2xl font-semibold text-gray-900">Schedule Your Pickup</h2>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
                      placeholder="Enter your zip code"
                      className="w-full px-6 py-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-sm hover:shadow-md bg-white"
                      maxLength={5}
                    />
                  </div>
                  <button
                    onClick={handleCheckPickup}
                    disabled={loading}
                    className="px-8 py-4 bg-gradient-to-br from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-red-400 disabled:to-red-500 text-white font-semibold rounded-xl transition-all transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 shadow-[0_4px_12px_rgba(239,68,68,0.3)] hover:shadow-[0_8px_20px_rgba(239,68,68,0.4)] flex items-center justify-center space-x-2"
                  >
                    <Calendar className="w-5 h-5" />
                    <span>{loading ? 'Checking...' : 'Check My Pickup Date'}</span>
                  </button>
                </div>

                <p className="text-sm text-gray-500 mt-4">
                  Available in the Chicago-Naperville-Elgin metro area. Free pickup for any amount of bags.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="how-it-works" className="bg-gradient-to-b from-white to-gray-50/50 py-24 relative">
          <div className="absolute inset-0 bg-[linear-gradient(rgba(0,0,0,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(0,0,0,0.02)_1px,transparent_1px)] bg-[size:40px_40px]"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <h2 className="text-4xl md:text-5xl font-bold text-center text-gray-900 mb-16">
              Simple, Fast, Impactful
            </h2>

            <div className="grid md:grid-cols-3 gap-12">
              <div className="text-center group">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-50 rounded-2xl mb-6 shadow-lg shadow-blue-100/50 group-hover:shadow-xl group-hover:shadow-blue-200/50 transition-all group-hover:-translate-y-1">
                  <Package className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">1. Pack Your Items</h3>
                <p className="text-gray-600 leading-relaxed">
                  Gather gently used clothing, shoes, and accessories. Any condition accepted - we'll sort and distribute accordingly.
                </p>
              </div>

              <div className="text-center group">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-50 rounded-2xl mb-6 shadow-lg shadow-blue-100/50 group-hover:shadow-xl group-hover:shadow-blue-200/50 transition-all group-hover:-translate-y-1">
                  <Truck className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">2. We Pick Up</h3>
                <p className="text-gray-600 leading-relaxed">
                  Schedule a convenient pickup time. Our friendly drivers will collect your donation right from your doorstep.
                </p>
              </div>

              <div className="text-center group">
                <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-100 to-blue-50 rounded-2xl mb-6 shadow-lg shadow-blue-100/50 group-hover:shadow-xl group-hover:shadow-blue-200/50 transition-all group-hover:-translate-y-1">
                  <Heart className="w-10 h-10 text-blue-600" />
                </div>
                <h3 className="text-2xl font-semibold text-gray-900 mb-4">3. We Deliver Impact</h3>
                <p className="text-gray-600 leading-relaxed">
                  Your donations go where they can be reused. Whether that's being reworn or being recycled.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section id="items-accepted" className="py-24 bg-white relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                What We Accept
              </h2>
              <p className="text-xl text-gray-600">
                We accept a wide range of items in any condition
              </p>
            </div>

            <div className="grid md:grid-cols-3 lg:grid-cols-5 gap-8">
              <div className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl mb-4 group-hover:scale-110 transition-transform shadow-md">
                  <Shirt className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Clothing</h3>
                <p className="text-sm text-gray-600">Shirts, pants, dresses, jackets</p>
              </div>

              <div className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl mb-4 group-hover:scale-110 transition-transform shadow-md">
                  <Footprints className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Footwear</h3>
                <p className="text-sm text-gray-600">Shoes, boots, sneakers</p>
              </div>

              <div className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl mb-4 group-hover:scale-110 transition-transform shadow-md">
                  <Watch className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Accessories</h3>
                <p className="text-sm text-gray-600">Belts, hats, scarves, bags</p>
              </div>

              <div className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl mb-4 group-hover:scale-110 transition-transform shadow-md">
                  <Baby className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Kids Items</h3>
                <p className="text-sm text-gray-600">Children's clothing & toys</p>
              </div>

              <div className="text-center group">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-50 to-blue-100 rounded-2xl mb-4 group-hover:scale-110 transition-transform shadow-md">
                  <ShoppingBag className="w-8 h-8 text-blue-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">Linens</h3>
                <p className="text-sm text-gray-600">Bedding, towels, curtains</p>
              </div>
            </div>

            <div className="mt-12 text-center">
              <p className="text-gray-700 font-medium">
                <CheckCircle2 className="w-5 h-5 inline text-green-600 mr-2" />
                Any condition accepted - We sort and ensure proper distribution
              </p>
            </div>
          </div>
        </section>

        <section className="py-24 bg-gradient-to-br from-gray-50 to-white relative">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
                What Our Donors Say
              </h2>
              <div className="flex items-center justify-center space-x-2 mb-4">
                <div className="flex items-center space-x-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <span className="text-2xl font-bold text-gray-900">4.9</span>
                <span className="text-gray-600">out of 5</span>
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-8">
              <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
                <div className="flex items-center space-x-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 leading-relaxed">
                  "Super easy process! The driver was on time and helped me carry the bags. Love knowing my old clothes are going to people who need them."
                </p>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Sarah M.</p>
                    <p className="text-sm text-gray-600">Naperville, IL</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
                <div className="flex items-center space-x-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 leading-relaxed">
                  "I've been using EZ Pickup for over a year now. They're reliable, professional, and it feels great to declutter while helping others."
                </p>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Michael R.</p>
                    <p className="text-sm text-gray-600">Chicago, IL</p>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-xl transition-all">
                <div className="flex items-center space-x-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>
                <p className="text-gray-700 mb-6 leading-relaxed">
                  "Finally found a service that makes donating convenient. No more driving to donation centers. Highly recommend!"
                </p>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                    <User className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Jessica L.</p>
                    <p className="text-sm text-gray-600">Elgin, IL</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="impact" className="py-24 bg-gradient-to-br from-blue-600 via-blue-700 to-blue-800 text-white relative overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgba(255,255,255,0.1),transparent_50%)]"></div>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_80%,rgba(96,165,250,0.1),transparent_50%)]"></div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
            <div className="text-center mb-16">
              <div className="inline-flex items-center justify-center w-20 h-20 bg-white/10 backdrop-blur-sm rounded-full mb-6 shadow-lg">
                <Recycle className="w-12 h-12 opacity-90" />
              </div>
              <h2 className="text-4xl md:text-5xl font-bold mb-6 drop-shadow-lg">Our Impact in 2024</h2>
              <p className="text-xl text-blue-50 max-w-2xl mx-auto">
                Together, we're reducing waste and helping communities thrive
              </p>
            </div>

            <div className="grid md:grid-cols-4 gap-8 text-center">
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 shadow-[0_8px_30px_rgba(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.2)] transition-all hover:-translate-y-1 border border-white/20">
                <div className="text-5xl font-bold mb-2 drop-shadow-sm">5.4M</div>
                <div className="text-blue-100 text-lg">Items Rescued</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 shadow-[0_8px_30px_rgba(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.2)] transition-all hover:-translate-y-1 border border-white/20">
                <div className="text-5xl font-bold mb-2 drop-shadow-sm">150K</div>
                <div className="text-blue-100 text-lg">Families served</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 shadow-[0_8px_30px_rgba(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.2)] transition-all hover:-translate-y-1 border border-white/20">
                <div className="text-5xl font-bold mb-2 drop-shadow-sm">3.2M</div>
                <div className="text-blue-100 text-lg">lbs Diverted from Landfills</div>
              </div>
              <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 shadow-[0_8px_30px_rgba(0,0,0,0.12)] hover:shadow-[0_12px_40px_rgba(0,0,0,0.2)] transition-all hover:-translate-y-1 border border-white/20">
                <div className="text-5xl font-bold mb-2 drop-shadow-sm">100+</div>
                <div className="text-blue-100 text-lg">Cities Served</div>
              </div>
            </div>
          </div>
        </section>

        <section id="schedule" className="py-24 bg-gradient-to-br from-blue-50 to-white relative">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center space-x-2 bg-red-100 text-red-700 px-4 py-2 rounded-full mb-8 shadow-md animate-pulse">
              <Clock className="w-5 h-5" />
              <span className="font-bold">Limited Slots Available This Week</span>
            </div>

            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Ready to Make a Difference?
            </h2>
            <p className="text-xl text-gray-600 mb-12">
              Join thousands of Chicago families who have donated over 5.4 million items. Schedule your free pickup today.
            </p>

            <div className="bg-white rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.2)] p-8 border border-gray-100/50 relative backdrop-blur-sm">
              <div className="absolute inset-0 bg-gradient-to-br from-white/80 to-gray-50/50 rounded-3xl"></div>
              <div className="relative z-10">
                <div className="flex items-center justify-center mb-6">
                  <div className="bg-blue-50 p-2 rounded-full mr-2 shadow-inner">
                    <MapPin className="w-6 h-6 text-blue-600" />
                  </div>
                  <h3 className="text-2xl font-semibold text-gray-900">Check Your Pickup Date</h3>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      value={zipCode}
                      onChange={(e) => setZipCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
                      placeholder="Enter your zip code"
                      className="w-full px-6 py-4 text-lg border-2 border-gray-200 rounded-xl focus:border-blue-500 focus:outline-none focus:ring-4 focus:ring-blue-100 transition-all shadow-sm hover:shadow-md bg-white"
                      maxLength={5}
                    />
                  </div>
                  <button
                    onClick={handleCheckPickup}
                    disabled={loading}
                    className="px-8 py-4 bg-gradient-to-br from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 disabled:from-red-400 disabled:to-red-500 text-white font-semibold rounded-xl transition-all transform hover:scale-105 hover:-translate-y-0.5 active:scale-95 shadow-[0_4px_12px_rgba(239,68,68,0.3)] hover:shadow-[0_8px_20px_rgba(239,68,68,0.4)] flex items-center justify-center space-x-2"
                  >
                    <Calendar className="w-5 h-5" />
                    <span>{loading ? 'Checking...' : 'Schedule Now'}</span>
                  </button>
                </div>

                <p className="text-sm text-gray-500 mt-6">
                  🚚 Free pickup for any amount • ⚡ Same-week scheduling available • ✓ 100% donation guarantee
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center space-x-2 mb-4 md:mb-0">
              <a href="https://clothingrescue.com/" target="_blank" rel="noopener noreferrer">
                <img src="/png.png" alt="EZ Pickup Logo" className="h-8 hover:opacity-80 transition-opacity cursor-pointer" />
              </a>
            </div>
            <div className="text-center md:text-right">
              <p className="text-sm">© 2025 EZ Pickup. Making a difference, one donation at a time.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default LandingPage;
