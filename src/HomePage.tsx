import { useState, useEffect, useRef } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  Truck,
  Heart,
  Recycle,
  Calendar,
  CheckCircle,
  XCircle,
  MapPin,
  Package,
  Menu,
  X,
  MessageSquare,
  Send,
  Shirt,
  HelpCircle,
  ArrowRight,
  ChevronRight,
  Map,
  Star,
  Quote,
  Plus,
  Minus,
  Mail,
  Trophy,
  Users,
  Target
} from 'lucide-react';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL,
  import.meta.env.VITE_SUPABASE_ANON_KEY
);

type Page = 'home' | 'schedule' | 'items' | 'about' | 'locations' | 'giveback';

interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}

const Button = ({
  children,
  onClick,
  variant = 'primary',
  className = '',
  type = 'button',
  disabled = false
}: {
  children: React.ReactNode,
  onClick?: React.MouseEventHandler<HTMLButtonElement>,
  variant?: 'primary' | 'secondary' | 'accent' | 'outline' | 'white',
  className?: string,
  type?: 'button' | 'submit',
  disabled?: boolean
}) => {
  const baseStyle = "px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-sm flex items-center justify-center gap-2";
  const variants = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 hover:shadow-blue-500/30 hover:shadow-lg",
    accent: "bg-red-600 text-white hover:bg-red-700 hover:shadow-red-500/30 hover:shadow-lg",
    secondary: "bg-gray-900 text-white hover:bg-gray-800 hover:shadow-gray-900/30 hover:shadow-lg",
    outline: "border-2 border-blue-600 text-blue-600 hover:bg-blue-50",
    white: "bg-white text-gray-900 hover:bg-gray-50 shadow-md"
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyle} ${variants[variant]} ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
    >
      {children}
    </button>
  );
};

const Card = ({ children, className = "" }: { children: React.ReactNode, className?: string }) => (
  <div className={`bg-white rounded-2xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 ${className}`}>
    {children}
  </div>
);

const useInView = (options?: IntersectionObserverInit) => {
  const ref = useRef<HTMLDivElement>(null);
  const [isInView, setIsInView] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsInView(true);
        observer.disconnect();
      }
    }, options);

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      observer.disconnect();
    };
  }, [options]);

  return { ref, isInView };
};

const Logo = ({ isFooter = false }: { isFooter?: boolean }) => {
  return (
    <div className="flex items-center select-none">
      <img
        src="/png.png"
        alt="Clothing Rescue Project"
        className="h-10 w-auto object-contain"
        style={{ filter: isFooter ? 'brightness(0) invert(1)' : 'none' }}
      />
    </div>
  );
};

const NewsletterForm = () => {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<'idle' | 'success'>('idle');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setStatus('success');
    setEmail("");
    setTimeout(() => setStatus('idle'), 3000);
  };

  return (
    <div>
      <h4 className="text-white font-semibold mb-4">Stay in the loop</h4>
      <p className="text-sm text-gray-400 mb-4">Get donation tips, impact reports, and community updates.</p>
      {status === 'success' ? (
        <div className="bg-green-500/10 border border-green-500/20 text-green-400 p-3 rounded-lg text-sm flex items-center gap-2 animate-in fade-in">
          <CheckCircle size={16} /> <span>Thanks for subscribing!</span>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 text-white text-sm rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-colors placeholder:text-gray-500"
              required
            />
          </div>
          <button type="submit" className="bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold py-2.5 px-4 rounded-lg transition-colors shadow-lg shadow-gray-900/20">
            Subscribe
          </button>
        </form>
      )}
    </div>
  );
};

const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Hi! I can help you figure out what items we accept. Ask me anything!' }
  ]);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;

    const userMsg = input;
    setInput("");
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);

    setTimeout(() => {
      const responses = [
        "Yes, we accept clean clothing in good condition!",
        "That sounds perfect for donation. We'd love to take that!",
        "Please check our accepted items list for detailed guidelines.",
        "Great question! You can donate that item."
      ];
      const randomResponse = responses[Math.floor(Math.random() * responses.length)];
      setMessages(prev => [...prev, { role: 'model', text: randomResponse }]);
    }, 1000);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end pointer-events-none">
      {isOpen && (
        <div className="bg-white pointer-events-auto rounded-2xl shadow-2xl mb-4 w-80 sm:w-96 overflow-hidden border border-gray-100 animate-in slide-in-from-bottom-5 fade-in duration-300">
          <div className="bg-gradient-to-r from-blue-600 to-blue-500 p-4 flex justify-between items-center">
            <div className="flex items-center gap-2 text-white">
              <MessageSquare size={18} />
              <span className="font-semibold">Donation Helper</span>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white transition-colors">
              <X size={18} />
            </button>
          </div>
          <div className="h-80 overflow-y-auto p-4 bg-gray-50 space-y-3" ref={scrollRef}>
            {messages.map((m, i) => (
              <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                  m.role === 'user'
                    ? 'bg-blue-600 text-white rounded-br-none'
                    : 'bg-white border border-gray-200 text-gray-700 rounded-bl-none shadow-sm'
                }`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>
          <div className="p-3 bg-white border-t border-gray-100">
            <div className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder="Can I donate..."
                className="flex-1 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-sm"
              />
              <button
                onClick={handleSend}
                disabled={!input.trim()}
                className="bg-blue-600 text-white p-2 rounded-xl hover:bg-blue-700 transition-colors disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        </div>
      )}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="pointer-events-auto bg-blue-600 hover:bg-blue-700 text-white p-4 rounded-full shadow-lg shadow-blue-600/30 transition-all hover:scale-110 active:scale-95"
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
      </button>
    </div>
  );
};

const Navbar = ({ setPage, currentPage, onSchedule, onLogin }: { setPage: (p: Page) => void, currentPage: Page, onSchedule: () => void, onLogin?: () => void }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const NavLink = ({ page, label }: { page: Page, label: string }) => (
    <button
      onClick={() => { setPage(page); setMobileMenuOpen(false); }}
      className={`font-medium transition-colors ${
        currentPage === page ? 'text-blue-600' : 'text-gray-600 hover:text-blue-600'
      }`}
    >
      {label}
    </button>
  );

  return (
    <nav className="fixed top-0 left-0 right-0 z-40 bg-white/90 backdrop-blur-lg border-b border-gray-200/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="cursor-pointer hover:opacity-90 transition-opacity" onClick={() => setPage('home')}>
            <Logo />
          </div>

          <div className="hidden md:flex items-center gap-8">
            <NavLink page="home" label="Home" />
            <NavLink page="items" label="Accepted Items" />
            <NavLink page="locations" label="Locations" />
            <NavLink page="about" label="Mission" />
            <NavLink page="giveback" label="Giveback" />
            <div className="flex items-center gap-3 ml-4">
              {onLogin && (
                <Button onClick={onLogin} variant="outline" className="py-2.5 px-5 text-sm">
                  My Pickups
                </Button>
              )}
              <Button onClick={onSchedule} variant="accent" className="py-2.5 px-5 text-sm">
                Schedule Pickup
              </Button>
            </div>
          </div>

          <button className="md:hidden text-gray-600" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 absolute w-full px-4 py-6 shadow-xl flex flex-col gap-4">
          <NavLink page="home" label="Home" />
          <NavLink page="items" label="Accepted Items" />
          <NavLink page="locations" label="Locations" />
          <NavLink page="about" label="Mission" />
          <NavLink page="giveback" label="Giveback" />
          {onLogin && (
            <Button onClick={() => { onLogin(); setMobileMenuOpen(false); }} variant="outline" className="w-full justify-center">
              My Pickups
            </Button>
          )}
          <Button onClick={() => { onSchedule(); setMobileMenuOpen(false); }} variant="accent" className="w-full justify-center">
            Schedule Pickup
          </Button>
        </div>
      )}
    </nav>
  );
};

const CharityVote = () => {
  const [charities, setCharities] = useState([
    {
      id: 1,
      name: "Green Earth Alliance",
      category: "Environment",
      description: "Planting trees in urban areas and organizing weekly community park cleanups to revitalize our neighborhoods.",
      image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800",
      votes: 1542,
    },
    {
      id: 2,
      name: "City Youth Arts",
      category: "Education & Arts",
      description: "Providing free art supplies, music lessons, and creative workshops for underprivileged youth in the metro area.",
      image: "https://images.unsplash.com/photo-1502625980072-46a06642e02d?auto=format&fit=crop&q=80&w=800",
      votes: 1240,
    },
    {
      id: 3,
      name: "Senior Companions",
      category: "Community",
      description: "Connecting volunteers with isolated seniors for companionship, grocery delivery, and transportation assistance.",
      image: "https://images.unsplash.com/photo-1581579438747-1dc8d17bbce4?auto=format&fit=crop&q=80&w=800",
      votes: 890,
    }
  ]);

  const [votedId, setVotedId] = useState<number | null>(null);
  const totalVotes = charities.reduce((acc, curr) => acc + curr.votes, 0);

  const handleVote = (id: number) => {
    if (votedId !== null) return;
    setCharities(prev => prev.map(c => c.id === id ? { ...c, votes: c.votes + 1 } : c));
    setVotedId(id);
  };

  return (
    <div className="animate-in fade-in duration-500">
      <div className="bg-gray-900 pt-32 pb-20 px-4 text-center relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-blue-600/20 rounded-full blur-3xl -translate-y-12 translate-x-12"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-red-600/10 rounded-full blur-3xl translate-y-12 -translate-x-12"></div>

        <div className="relative z-10 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-sm font-medium border border-white/10 mb-6">
            <Heart size={14} className="fill-blue-200" />
            <span>Monthly Giveback Program</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-6">You Vote. We Donate.</h1>
          <p className="text-xl text-gray-300 mb-8">
            Every month, we donate a portion of our proceeds to a local charity chosen by you.
            Cast your vote below to decide where this month's donation goes!
          </p>
          <div className="flex justify-center gap-8 text-white/80">
            <div className="flex items-center gap-2">
              <Target size={20} className="text-blue-400" />
              <span>Goal: $5,000 Donation</span>
            </div>
            <div className="flex items-center gap-2">
              <Users size={20} className="text-blue-400" />
              <span>{totalVotes.toLocaleString()} Votes Cast</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 -mt-12 relative z-20">
        <div className="grid md:grid-cols-3 gap-8">
          {charities.map((charity) => {
            const percentage = Math.round((charity.votes / totalVotes) * 100);
            const isLeading = Math.max(...charities.map(c => c.votes)) === charity.votes;
            const isSelected = votedId === charity.id;

            return (
              <Card key={charity.id} className={`flex flex-col h-full border-2 transition-all duration-300 ${isSelected ? 'border-blue-500 ring-4 ring-blue-100' : 'border-transparent hover:border-blue-200'}`}>
                <div className="relative h-48 -mx-6 -mt-6 mb-6 overflow-hidden rounded-t-2xl group">
                  <img src={charity.image} alt={charity.name} className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" />
                  <div className="absolute top-4 right-4 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-xs font-bold text-gray-900 uppercase tracking-wide">
                    {charity.category}
                  </div>
                  {isLeading && (
                    <div className="absolute top-4 left-4 bg-yellow-400 text-yellow-900 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1 shadow-lg">
                      <Trophy size={12} fill="currentColor" /> Leading
                    </div>
                  )}
                </div>

                <h3 className="text-2xl font-bold text-gray-900 mb-2">{charity.name}</h3>
                <p className="text-gray-600 mb-6 flex-grow">{charity.description}</p>

                <div className="mt-auto">
                  <div className="flex justify-between items-end mb-2">
                    <span className="text-sm font-semibold text-gray-500">{charity.votes.toLocaleString()} votes</span>
                    <span className="text-lg font-bold text-blue-600">{percentage}%</span>
                  </div>
                  <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden mb-6">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ease-out ${isLeading ? 'bg-gradient-to-r from-yellow-400 to-orange-500' : 'bg-blue-500'}`}
                      style={{ width: `${percentage}%` }}
                    ></div>
                  </div>

                  <Button
                    variant={isSelected ? "primary" : "outline"}
                    className={`w-full ${isSelected ? 'bg-green-600 hover:bg-green-700 border-green-600' : ''}`}
                    onClick={() => handleVote(charity.id)}
                    disabled={votedId !== null}
                  >
                    {isSelected ? (
                      <>
                        <CheckCircle size={18} /> Voted
                      </>
                    ) : votedId !== null ? (
                      "Vote Cast"
                    ) : (
                      "Vote for this Charity"
                    )}
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      <section className="bg-white py-20 border-t border-gray-100">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Know a great local cause?</h2>
          <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
            We're always looking for new organizations to support. Nominate a registered non-profit for next month's voting round.
          </p>
          <form className="max-w-lg mx-auto bg-gray-50 p-6 rounded-2xl border border-gray-200">
            <div className="space-y-4 text-left">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Charity Name</label>
                <input type="text" className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="e.g. Local Food Bank" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Website (Optional)</label>
                <input type="text" className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="https://..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Why should we support them?</label>
                <textarea className="w-full px-4 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 h-24" placeholder="Tell us about their impact..."></textarea>
              </div>
              <Button variant="secondary" className="w-full justify-center" onClick={(e) => { e.preventDefault(); alert('Nomination submitted!'); }}>
                Submit Nomination
              </Button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
};

const Hero = ({ onSchedule, setPage }: { onSchedule: () => void; setPage: (page: Page) => void }) => (
  <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden bg-gradient-to-br from-blue-50 via-blue-25 to-white">
    <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-12 items-center">
      <div className="space-y-8 relative z-10 animate-in slide-in-from-left duration-700 fade-in">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-100 text-red-800 text-sm font-medium border border-red-200">
          <Heart size={14} className="fill-red-500 text-red-500" />
          <span>Over 1 million lbs saved this year</span>
        </div>
        <h1 className="text-5xl sm:text-6xl font-extrabold text-gray-900 leading-[1.1] tracking-tight">
          Turn your clutter into <span className="text-blue-600">hope.</span>
        </h1>
        <p className="text-lg text-gray-600 max-w-lg leading-relaxed">
          The easiest way to donate your clothes. We come to your door, pick up your donations for free, and ensure they support local charities.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 pt-2">
          <Button onClick={onSchedule} variant="accent">
            Schedule Free Pickup <ArrowRight size={18} />
          </Button>
          <Button variant="outline" onClick={() => setPage('locations')}>
            Locate Drop Off Center
          </Button>
        </div>
        <div className="flex items-center gap-6 pt-6 text-sm text-gray-500 font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle size={16} className="text-blue-500" />
            Free Service
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle size={16} className="text-blue-500" />
            Tax Deductible
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle size={16} className="text-blue-500" />
            Eco-Friendly
          </div>
        </div>
      </div>
      <div className="relative z-10 block animate-in slide-in-from-right duration-700 fade-in delay-200 mt-12 md:mt-0">
        <div className="relative">
          <div className="absolute -inset-4 bg-blue-200 rounded-full blur-3xl opacity-30 animate-pulse"></div>
          <img
            src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?auto=format&fit=crop&q=80&w=1000"
            alt="Happy Volunteer"
            className="rounded-3xl shadow-2xl transform rotate-2 hover:rotate-0 transition-transform duration-500 border-4 border-white object-cover h-[300px] sm:h-[400px] md:h-[500px] w-full"
          />
          <div className="absolute -bottom-6 -left-2 sm:-bottom-8 sm:-left-8 bg-white p-4 rounded-xl shadow-xl flex items-center gap-4 animate-bounce delay-1000 max-w-[200px] sm:max-w-none">
            <div className="bg-blue-50 p-3 rounded-full text-blue-600 shrink-0">
              <Truck size={24} />
            </div>
            <div>
              <p className="text-xs text-gray-500 uppercase font-bold tracking-wider">Next Pickup</p>
              <p className="text-gray-900 font-bold text-sm sm:text-base">Tomorrow in your area</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
);

const FeatureItem = ({ feature, index }: { feature: { icon: React.ElementType, title: string, desc: string }, index: number }) => {
  const { ref, isInView } = useInView({ threshold: 0.2 });
  const Icon = feature.icon;

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out transform ${isInView ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}
      style={{ transitionDelay: `${index * 200}ms` }}
    >
      <Card className="hover:shadow-lg transition-all text-center py-10 h-full flex flex-col items-center">
        <div className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 mb-6 transition-all duration-500 delay-300 ${isInView ? 'scale-100 opacity-100 rotate-0' : 'scale-0 opacity-0 -rotate-45'}`}>
          <Icon size={32} />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-3">{feature.title}</h3>
        <p className="text-gray-600 leading-relaxed">{feature.desc}</p>
      </Card>
    </div>
  );
};

const Features = () => (
  <section className="py-20 bg-white">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center max-w-3xl mx-auto mb-16">
        <h2 className="text-3xl font-bold text-gray-900 mb-4">How it works</h2>
        <p className="text-gray-600 text-lg">Donating shouldn't be a chore. We've simplified the process to three easy steps.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {[
          { icon: Package, title: "1. Pack Your Bags", desc: "Gather your clean clothes and household items into bags or boxes. Label them 'Donation'." },
          { icon: Calendar, title: "2. Schedule Online", desc: "Choose a convenient pickup date. You don't even need to be home!" },
          { icon: Truck, title: "3. We Collect", desc: "Our driver picks up your donations from your doorstep and leaves a tax receipt." },
        ].map((feature, idx) => (
          <FeatureItem key={idx} feature={feature} index={idx} />
        ))}
      </div>
    </div>
  </section>
);

const ImpactStats = () => (
  <section className="py-24 bg-gray-950 text-white relative overflow-hidden">
    <div className="absolute top-0 left-0 w-80 h-80 bg-blue-600 rounded-full blur-[120px] opacity-30"></div>
    <div className="absolute bottom-0 right-0 w-80 h-80 bg-red-600 rounded-full blur-[120px] opacity-25"></div>

    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <div className="grid md:grid-cols-3 gap-8 text-center divide-y md:divide-y-0 md:divide-x divide-white/10">
        <div className="p-4">
          <div className="text-5xl font-bold text-blue-400 mb-2">12M+</div>
          <div className="text-gray-300 font-medium">Pounds Diverted</div>
        </div>
        <div className="p-4">
          <div className="text-5xl font-bold text-red-400 mb-2">850+</div>
          <div className="text-gray-300 font-medium">Local Charities Supported</div>
        </div>
        <div className="p-4">
          <div className="text-5xl font-bold text-blue-400 mb-2">2.5M</div>
          <div className="text-gray-300 font-medium">Happy Donors</div>
        </div>
      </div>
    </div>
  </section>
);

const Testimonials = () => (
  <section className="py-20 bg-slate-50 relative overflow-hidden">
    <div className="absolute top-0 right-0 -mr-20 -mt-20 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-50"></div>
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
      <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">What our donors say</h2>
      <div className="grid md:grid-cols-3 gap-8">
        <Card className="relative hover:shadow-lg transition-all duration-300">
          <div className="text-blue-200 absolute top-4 right-4">
            <Quote size={40} className="rotate-180 opacity-30 fill-current" />
          </div>
          <div className="flex text-yellow-400 mb-4 gap-0.5">
            {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" strokeWidth={0} />)}
          </div>
          <p className="text-gray-600 mb-6 italic leading-relaxed">"This service is a lifesaver! I cleared out my closet in an afternoon and they picked it up the next morning. So easy and efficient!"</p>
          <div>
            <p className="font-bold text-gray-900">Sarah Jenkins</p>
            <p className="text-sm text-gray-500">Los Angeles, CA</p>
          </div>
        </Card>

        <Card className="relative hover:shadow-lg transition-all duration-300">
          <div className="text-blue-200 absolute top-4 right-4">
            <Quote size={40} className="rotate-180 opacity-30 fill-current" />
          </div>
          <div className="flex text-yellow-400 mb-4 gap-0.5">
            {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" strokeWidth={0} />)}
          </div>
          <p className="text-gray-600 mb-6 italic leading-relaxed">"I love that my old clothes are actually going to help local charities instead of just sitting in a landfill. The tracking is great."</p>
          <div>
            <p className="font-bold text-gray-900">Michael Chen</p>
            <p className="text-sm text-gray-500">Pasadena, CA</p>
          </div>
        </Card>

        <Card className="relative hover:shadow-lg transition-all duration-300">
          <div className="text-blue-200 absolute top-4 right-4">
            <Quote size={40} className="rotate-180 opacity-30 fill-current" />
          </div>
          <div className="flex text-yellow-400 mb-4 gap-0.5">
            {[...Array(5)].map((_, i) => <Star key={i} size={16} fill="currentColor" strokeWidth={0} />)}
          </div>
          <p className="text-gray-600 mb-6 italic leading-relaxed">"Scheduled a pickup online in 2 minutes. The driver was polite and left a tax receipt right on my door handle. Highly recommend."</p>
          <div>
            <p className="font-bold text-gray-900">Emily Rodriguez</p>
            <p className="text-sm text-gray-500">Santa Monica, CA</p>
          </div>
        </Card>
      </div>
    </div>
  </section>
);

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const faqs = [
    { q: "Do I need to be home for the pickup?", a: "No! Just leave your labeled bags or boxes on your doorstep by 8am on the scheduled day. Our driver will collect them and leave a receipt." },
    { q: "Is this service really free?", a: "Yes, 100% free. We cover our operational costs through the responsible recycling and resale of donated items." },
    { q: "What happens to my clothes?", a: "Usable items are sold to thrift stores to fund charities or exported to developing markets. Unusable items are recycled into insulation or wiping rags." },
    { q: "Can I get a tax receipt?", a: "Absolutely. Our driver will leave a tax receipt at your door, or we can email it to you upon completion of the pickup." },
    { q: "How should I package my items?", a: "Please place items in plastic trash bags or cardboard boxes. Make sure they are closed securely and labeled 'ClothingRescue'." }
  ];

  return (
    <section className="py-20 bg-white">
      <div className="max-w-3xl mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <div key={i} className={`border rounded-2xl overflow-hidden transition-all duration-300 ${openIndex === i ? 'border-blue-200 bg-blue-50/30' : 'border-gray-200 hover:border-blue-200'}`}>
              <button
                onClick={() => setOpenIndex(openIndex === i ? null : i)}
                className="w-full flex items-center justify-between p-6 text-left focus:outline-none"
              >
                <span className={`font-semibold text-lg ${openIndex === i ? 'text-blue-700' : 'text-gray-900'}`}>{faq.q}</span>
                {openIndex === i ? <Minus size={20} className="text-blue-600 flex-shrink-0" /> : <Plus size={20} className="text-gray-400 flex-shrink-0" />}
              </button>
              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${openIndex === i ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="p-6 pt-0 text-gray-600 leading-relaxed">
                  {faq.a}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const FindPickupCTA = ({ onFind }: { onFind: (zipCode: string, pickupDay: string) => void }) => {
  const [zipCode, setZipCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCheckPickup = async () => {
    if (zipCode.length !== 5) {
      setError('Please enter a valid 5-digit zip code');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const { data, error: dbError } = await supabase
        .from('zipcode_pickups')
        .select('pickup_day')
        .eq('zip_code', zipCode)
        .maybeSingle();

      setLoading(false);

      if (dbError) {
        setError('Error checking zip code. Please try again.');
        return;
      }

      if (data) {
        onFind(zipCode, data.pickup_day);
      } else {
        setError('Sorry, we don\'t service this zip code yet.');
      }
    } catch (err) {
      setLoading(false);
      setError('Error checking zip code. Please try again.');
    }
  };

  return (
    <section className="relative py-28 px-4 overflow-hidden isolate">
      <div className="absolute inset-0 bg-gradient-to-br from-gray-900 via-blue-900 to-blue-800 -z-20"></div>

      <div className="absolute top-0 right-0 -translate-y-12 translate-x-12 w-96 h-96 bg-blue-500/20 rounded-full blur-3xl -z-10 mix-blend-overlay"></div>
      <div className="absolute bottom-0 left-0 translate-y-12 -translate-x-12 w-96 h-96 bg-red-500/10 rounded-full blur-3xl -z-10 mix-blend-overlay"></div>

      <div className="absolute inset-0 opacity-[0.03] -z-10" style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>

      <div className="max-w-4xl mx-auto text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 text-blue-100 text-sm font-medium border border-white/20 mb-8 backdrop-blur-sm shadow-lg">
          <Truck size={16} className="text-blue-300" />
          <span>Next-Day Pickup Available</span>
        </div>

        <h2 className="text-4xl md:text-6xl font-extrabold text-white mb-6 tracking-tight leading-[1.1]">
          Ready to clear the <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-200 to-white drop-shadow-sm">clutter?</span>
        </h2>
        <p className="text-blue-100 mb-12 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed opacity-90 font-light">
          Enter your zip code to see when our drivers are in your neighborhood next. It's free, fast, and tax-deductible.
        </p>

        <form onSubmit={(e) => { e.preventDefault(); handleCheckPickup(); }} className="relative max-w-lg mx-auto group">
          <div className="absolute -inset-1 bg-gradient-to-r from-blue-400 to-red-400 rounded-2xl blur opacity-20 transition duration-1000 group-hover:opacity-40"></div>

          <div className="relative bg-white p-2 rounded-2xl shadow-2xl flex flex-col sm:flex-row items-center gap-2">
            <div className="flex-1 w-full relative flex items-center">
              <div className="pl-4 text-gray-400">
                <MapPin size={22} />
              </div>
              <input
                type="text"
                value={zipCode}
                onChange={(e) => setZipCode(e.target.value.replace(/\D/g, '').slice(0, 5))}
                placeholder="Enter Zip Code"
                className="w-full py-3 px-3 text-lg font-medium text-gray-900 placeholder:text-gray-400 outline-none bg-transparent"
                maxLength={5}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full sm:w-auto bg-gray-900 hover:bg-blue-600 text-white font-bold py-3.5 px-8 rounded-xl transition-all duration-300 shadow-lg whitespace-nowrap flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50"
            >
              {loading ? 'Checking...' : (
                <>
                  Find Pickup <ArrowRight size={18} />
                </>
              )}
            </button>
          </div>
          {error && (
            <div className="absolute -bottom-8 left-0 right-0 text-center text-red-200 text-sm font-medium animate-in fade-in slide-in-from-top-1 flex items-center justify-center gap-1">
              <XCircle size={14} /> {error}
            </div>
          )}
        </form>

        <p className="mt-8 text-sm text-blue-200/60">
          100% Free • Tax Deductible Receipts • Eco-Friendly
        </p>
      </div>
    </section>
  );
};

const AcceptedItems = () => {
  const categories = [
    { name: "Clothing", items: "Men's, Women's, Children's", icon: Shirt },
    { name: "Shoes", items: "Sneakers, Boots, Sandals", icon: ArrowRight },
    { name: "Accessories", items: "Handbags, Belts, Scarves, Hats", icon: Package },
    { name: "Household", items: "Toys, Games, Kitchenware, Decor", icon: Heart }
  ];

  return (
    <section className="py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold text-gray-900">Donation Guidelines</h2>
        <p className="text-gray-600 mt-2">To ensure your donation does the most good, please follow these guidelines.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        <div>
          <h3 className="text-xl font-bold text-blue-700 mb-6 flex items-center gap-2">
            <CheckCircle className="fill-blue-100 text-blue-600" /> We Accept
          </h3>
          <div className="grid grid-cols-1 gap-4">
            {categories.map((cat, i) => (
              <div key={i} className="flex items-center gap-4 p-4 bg-white rounded-xl border border-gray-100 shadow-sm">
                <div className="bg-blue-50 p-3 rounded-lg text-blue-600">
                  <cat.icon size={20} />
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">{cat.name}</h4>
                  <p className="text-sm text-gray-500">{cat.items}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-xl font-bold text-red-600 mb-6 flex items-center gap-2">
            <XCircle className="fill-red-50 text-red-600" /> We Cannot Accept
          </h3>
          <Card className="bg-red-50/50 border-red-100">
            <ul className="space-y-4">
              {[
                "Furniture (Couches, Chairs, Tables)",
                "Large Appliances (Fridges, Washers)",
                "Mattresses or Box Springs",
                "Hazardous Materials or Liquids",
                "Construction Debris",
                "Automobile Parts"
              ].map((item, i) => (
                <li key={i} className="flex items-center gap-3 text-gray-700">
                  <X size={16} className="text-red-400 shrink-0" />
                  {item}
                </li>
              ))}
            </ul>
          </Card>
          <div className="mt-6 p-4 bg-gray-50 rounded-xl text-sm text-gray-600">
            <p className="flex gap-2">
              <HelpCircle size={16} className="shrink-0 mt-0.5" />
              Not sure about an item? Use our AI chat helper in the bottom right corner to ask instantly!
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

const Locations = () => (
  <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto animate-in fade-in duration-500">
    <div className="text-center mb-12">
      <h1 className="text-3xl font-bold text-gray-900">Find a Drop-Off Center</h1>
      <p className="text-gray-600 mt-2">Prefer to drop off yourself? Visit one of our 24/7 secure donation bins or centers.</p>
    </div>

    <div className="grid lg:grid-cols-3 gap-8">
      <div className="lg:col-span-2 bg-slate-100 rounded-3xl overflow-hidden min-h-[400px] relative shadow-inner">
        <img
          src="https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=1000"
          className="w-full h-full object-cover opacity-80"
          alt="Map visual"
        />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="bg-white/90 backdrop-blur px-6 py-3 rounded-xl shadow-lg font-medium text-gray-900 flex items-center gap-2">
            <Map size={18} /> Interactive Map View
          </span>
        </div>
      </div>

      <div className="space-y-4">
        {[
          { name: "Downtown HQ", address: "123 Charity Lane, Metro City", hours: "Mon-Fri: 8am - 6pm" },
          { name: "Westside Community Center", address: "4500 West Blvd, Metro City", hours: "24/7 Drop-off Bin" },
          { name: "North Hills Mall", address: "8800 Mall Ring Rd, Metro City", hours: "24/7 Drop-off Bin (Zone C)" },
        ].map((loc, idx) => (
          <Card key={idx} className="hover:shadow-lg cursor-pointer border-l-4 border-l-blue-500 hover:border-l-blue-600 transition-all">
            <h3 className="font-bold text-gray-900">{loc.name}</h3>
            <div className="flex items-start gap-2 mt-2 text-gray-600 text-sm">
              <MapPin size={16} className="mt-0.5 shrink-0 text-blue-500" />
              <span>{loc.address}</span>
            </div>
            <div className="flex items-start gap-2 mt-2 text-gray-600 text-sm">
              <Calendar size={16} className="mt-0.5 shrink-0 text-blue-500" />
              <span>{loc.hours}</span>
            </div>
            <div className="mt-4 pt-4 border-t border-gray-100 flex justify-end">
              <button className="text-blue-600 font-medium text-sm hover:underline flex items-center gap-1 group">
                Get Directions <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </Card>
        ))}

        <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100 mt-4">
          <h4 className="font-semibold text-blue-900 mb-2">Can't make it to a bin?</h4>
          <p className="text-sm text-blue-700 mb-4">Our pickup service is completely free and comes to your door!</p>
          <Button variant="primary" className="w-full text-sm py-2">Schedule Pickup</Button>
        </div>
      </div>
    </div>
  </section>
);

interface HomePageProps {
  onSchedule: (zipCode: string, pickupDay: string) => void;
  onLogin?: () => void;
}

function HomePage({ onSchedule, onLogin }: HomePageProps) {
  const [page, setPage] = useState<Page>('home');

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  const handleScheduleClick = () => {
    window.scrollTo({ top: document.getElementById('cta')?.offsetTop || 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-gray-900">
      <Navbar setPage={setPage} currentPage={page} onSchedule={handleScheduleClick} onLogin={onLogin} />

      <main className="min-h-screen flex flex-col">
        {page === 'home' && (
          <>
            <Hero onSchedule={handleScheduleClick} setPage={setPage} />
            <Features />
            <ImpactStats />
            <Testimonials />
            <FAQ />
            <div id="cta">
              <FindPickupCTA onFind={onSchedule} />
            </div>
          </>
        )}

        {page === 'items' && (
          <div className="pt-24">
            <AcceptedItems />
          </div>
        )}

        {page === 'locations' && (
          <Locations />
        )}

        {page === 'giveback' && (
          <CharityVote />
        )}

        {page === 'about' && (
          <div className="pt-32 pb-20 px-4 max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold text-gray-900 mb-8">Our Mission</h1>
            <Card className="prose prose-lg max-w-none p-8">
              <p>
                ClothingRescue was founded with a simple mission: <strong>Make it easier to do good.</strong>
              </p>
              <p>
                Every year, millions of pounds of textiles end up in landfills. Meanwhile, local charities struggle to find quality donations to support their programs. We bridge that gap.
              </p>
              <p>
                By providing a free, convenient home pickup service, we empower households to recycle their usable goods. We then monetize or distribute these goods to fund local charities, support veteran programs, and provide affordable clothing to developing nations.
              </p>
              <div className="grid md:grid-cols-2 gap-6 mt-8 not-prose">
                <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                  <h3 className="font-bold text-blue-800 mb-2">Environmental Impact</h3>
                  <p className="text-sm text-blue-700">Reducing landfill waste and carbon footprint through textile recycling.</p>
                </div>
                <div className="bg-red-50 p-6 rounded-xl border border-red-100">
                  <h3 className="font-bold text-red-800 mb-2">Community Support</h3>
                  <p className="text-sm text-red-700">Generating consistent funding for local non-profits and shelters.</p>
                </div>
              </div>
            </Card>
          </div>
        )}
      </main>

      <footer className="bg-gray-900 text-gray-400 py-12 px-4 border-t border-gray-800">
        <div className="max-w-7xl mx-auto grid md:grid-cols-4 gap-8 mb-8">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-4 cursor-pointer" onClick={() => setPage('home')}>
              <Logo isFooter={true} />
            </div>
            <p className="max-w-sm text-sm">
              The modern, eco-friendly way to donate clothing. We make giving back as easy as ordering a pizza.
            </p>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Links</h4>
            <ul className="space-y-2 text-sm">
              <li><button onClick={() => setPage('home')} className="hover:text-blue-500 transition-colors">Home</button></li>
              <li><button onClick={() => setPage('schedule')} className="hover:text-blue-500 transition-colors">Schedule Pickup</button></li>
              <li><button onClick={() => setPage('items')} className="hover:text-blue-500 transition-colors">Accepted Items</button></li>
              <li><button onClick={() => setPage('locations')} className="hover:text-blue-500 transition-colors">Locations</button></li>
              <li><button onClick={() => window.location.href = '/cities'} className="hover:text-blue-500 transition-colors">Cities We Serve</button></li>
              <li><button onClick={() => setPage('giveback')} className="hover:text-blue-500 transition-colors">Giveback</button></li>
              <li><button onClick={() => setPage('about')} className="hover:text-blue-500 transition-colors">Mission</button></li>
            </ul>
          </div>
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <ul className="space-y-2 text-sm">
              <li>support@clothingrescue.com</li>
              <li>1-800-DONATE-1</li>
              <li>Los Angeles, CA</li>
            </ul>
          </div>
          <div>
            <NewsletterForm />
          </div>
        </div>
        <div className="max-w-7xl mx-auto pt-8 border-t border-gray-800 text-sm text-center">
          © 2024 ClothingRescue Inc. All rights reserved.
        </div>
      </footer>

      <ChatWidget />
    </div>
  );
}

export default HomePage;
