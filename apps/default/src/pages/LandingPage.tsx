import * as React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Smartphone, TrendingUp, FileText, ExternalLink, Phone, Mail } from 'lucide-react';
import BioniqSupportChat from '../components/BioniqSupportChat';

const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  const features = [
    {
      icon: Smartphone,
      title: 'Easy to Use Mobile App',
      description: 'Monitor and Manage your internet connection with ease using our innovative new mobile app.'
    },
    {
      icon: TrendingUp,
      title: 'Data Usage & Speed Monitoring',
      description: "It's now easier than ever to monitor the performance of your internet connection on our in-depth statistics dashboard"
    },
    {
      icon: FileText,
      title: 'Document Control System',
      description: 'Easy & Quick access to all the documentation related to your internet package'
    }
  ];

  const providers = [
    {
      name: 'Bioniq',
      price: 'R299.00',
      description: 'Uncapped Fibre from'
    },
    {
      name: 'Evotel',
      price: 'R529.00',
      description: 'Uncapped Fibre from'
    },
    {
      name: 'OpenServe',
      price: 'R590.00',
      description: 'Uncapped Fibre from'
    },
    {
      name: 'Fibre First',
      price: 'R199.00',
      description: 'Uncapped Fibre from'
    }
  ];

  const testimonials = [
    {
      text: '"After Bioniq did my uncapped WiFi installation, home Internet for me and my family is the best thing ever! Thank you guys for the great service and going the extra mile in setting up my network at home!!"',
      author: 'Nick Lamprecht'
    },
    {
      text: '"Baie dankie vir uitstekende diens,ons as gamers kon nog nie kla oor lyn spoed of lag nie. Alex, Chris en hul span is altyd byderhand vir hulp en raad. 2 Jaar by julle en nog nie een dag n probleem gehad met diens of n probleem wat nie spoedig uitgesorteer was nie".',
      author: 'Chantelle Le Roux'
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Top Bar */}
      <div className="bg-[#3B5998] text-white py-2">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between text-sm">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              <span>087 135 3676</span>
            </div>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              <span>info@bioniq.co.za</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/portal')}
              className="hover:text-gray-200 transition-colors"
            >
              Customer Portal
            </button>
            <button
              onClick={() => navigate('/admin')}
              className="hover:text-gray-200 transition-colors"
            >
              Admin
            </button>
          </div>
        </div>
      </div>

      {/* Logo Bar */}
      <div className="bg-white border-b-2 border-gray-100 py-4">
        <div className="max-w-7xl mx-auto px-6">
          <img 
            src="https://iili.io/Ksf7hdu.png" 
            alt="Bioniq Logo" 
            className="h-16 w-auto"
          />
        </div>
      </div>

      {/* Hero Section */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#3B5998] to-[#2a4470] text-white py-24">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '50px 50px' }} />
        </div>
        
        <div className="relative max-w-7xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-7xl md:text-8xl font-bold italic mb-6">
              Go Faster
            </h1>
            <p className="text-3xl md:text-4xl mb-4">
              Fibre & Wireless
            </p>
            <p className="text-xl text-white/90 mb-12 max-w-2xl mx-auto">
              Get Reliable, Fast Internet for your Home & Business.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={() => navigate('/register')}
                className="px-10 py-4 bg-white text-[#3B5998] hover:bg-gray-100 font-bold rounded-lg transition-all text-lg"
              >
                Get Connected Now
              </button>
              <a
                href="https://www.bioniq.co.za"
                target="_blank"
                rel="noopener noreferrer"
                className="px-10 py-4 bg-transparent border-2 border-white text-white hover:bg-white/10 font-bold rounded-lg transition-all text-lg inline-flex items-center justify-center gap-2"
              >
                Visit Official Website
                <ExternalLink className="w-5 h-5" />
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Control Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-[#3B5998] mb-4">
              You Have Full Control
            </h2>
            <p className="text-lg text-[#525253] max-w-3xl mx-auto">
              Having complete control over your internet plan has never been this easy with our state-of-the-art client portal. Designed to simplify the process of managing and monitoring your plan at a touch of a button.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="w-20 h-20 bg-[#3B5998]/10 rounded-full flex items-center justify-center mx-auto mb-6">
                  <feature.icon className="w-10 h-10 text-[#3B5998]" />
                </div>
                <h3 className="text-xl font-bold text-[#525253] mb-3">{feature.title}</h3>
                <p className="text-[#525253]">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Get Connected Section */}
      <div id="providers" className="py-20 bg-gradient-to-br from-[#3B5998] to-[#2a4470] text-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-5xl font-bold mb-4">Get Connected</h2>
            <p className="text-white/90 text-sm">
              <strong>Disclaimer:</strong> <em>*Availability of services is subject to Bioniq, Evotel, Openserve, or Fibre First coverage in your area. Terms and conditions apply.</em>
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {providers.map((provider, index) => (
              <motion.div
                key={provider.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white/10 backdrop-blur-sm border-2 border-white/20 rounded-xl p-8 text-center hover:bg-white/20 transition-all"
              >
                <h3 className="text-2xl font-bold mb-4">{provider.name}</h3>
                <p className="text-white/80 mb-2">{provider.description}</p>
                <p className="text-3xl font-bold mb-6">*{provider.price}/month</p>
                <button
                  onClick={() => navigate('/register')}
                  className="w-full px-6 py-3 bg-white text-[#3B5998] hover:bg-gray-100 font-bold rounded-lg transition-all"
                >
                  Sign Up Now
                </button>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Testimonials Section */}
      <div className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-[#3B5998] mb-2">What People Are Saying About Bioniq</h2>
            <p className="text-xl text-[#525253]">Testimonials from our Customers</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-gray-50 border-2 border-gray-200 rounded-xl p-8"
              >
                <p className="text-[#525253] text-lg mb-4 italic">{testimonial.text}</p>
                <p className="text-[#3B5998] font-bold">{testimonial.author}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Final CTA Section */}
      <div className="py-24 bg-gradient-to-br from-[#3B5998] to-[#2a4470] text-white">
        <div className="max-w-7xl mx-auto px-6 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h2 className="text-6xl font-bold italic mb-4">SUPER SERVICE</h2>
            <p className="text-3xl mb-8">Fibre & Wireless</p>
            <button
              onClick={() => navigate('/register')}
              className="px-10 py-4 bg-white text-[#3B5998] hover:bg-gray-100 font-bold rounded-lg transition-all text-lg"
            >
              Get Started Today
            </button>
          </motion.div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-[#2a2a2a] text-white">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <img 
                src="https://iili.io/Ksf7hdu.png" 
                alt="Bioniq Logo" 
                className="h-12 w-auto mb-4 brightness-0 invert"
              />
              <p className="text-gray-400 text-sm">
                Bridging the digital divide with world-class connectivity solutions.
              </p>
            </div>
            <div>
              <h3 className="font-bold mb-4">Quick Links</h3>
              <div className="space-y-2 text-gray-400">
                <button onClick={() => navigate('/register')} className="block hover:text-white transition-colors">
                  Get Connected
                </button>
                <button onClick={() => navigate('/portal')} className="block hover:text-white transition-colors">
                  Customer Portal
                </button>
                <a href="https://www.bioniq.co.za" target="_blank" rel="noopener noreferrer" className="block hover:text-white transition-colors">
                  Official Website
                </a>
              </div>
            </div>
            <div>
              <h3 className="font-bold mb-4">Contact Us</h3>
              <div className="space-y-2 text-gray-400">
                <div className="flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  <span>087 135 3676</span>
                </div>
                <div className="flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  <span>info@bioniq.co.za</span>
                </div>
                <a 
                  href="https://www.bioniq.co.za" 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-white transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>www.bioniq.co.za</span>
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-8 text-center text-gray-400 text-sm">
            <p>© {new Date().getFullYear()} Bioniq. All rights reserved.</p>
          </div>
        </div>
      </div>

      <BioniqSupportChat />
    </div>
  );
};

export default LandingPage;
