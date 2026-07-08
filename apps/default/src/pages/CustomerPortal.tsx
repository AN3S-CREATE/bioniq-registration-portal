import * as React from 'react';
import { motion } from 'framer-motion';
import { Wifi, User, CreditCard, HelpCircle, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BioniqSupportChat from '../components/BioniqSupportChat';

const CustomerPortal: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f5f5f7] to-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-[#525253] hover:text-[#3B5998] transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
          <div className="flex items-center gap-4">
            <img 
              src="https://iili.io/Ksf7hdu.png" 
              alt="Bioniq Logo" 
              className="h-10 w-auto"
            />
            <div>
              <h1 className="text-4xl font-bold italic text-[#3B5998]">Customer Portal</h1>
              <p className="text-[#525253] text-sm mt-1">Manage your Bioniq service</p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white border-2 border-gray-200 rounded-2xl p-6 shadow-lg"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-[#3B5998]/10 rounded-xl flex items-center justify-center">
                <Wifi className="w-6 h-6 text-[#3B5998]" />
              </div>
              <div>
                <div className="text-[#525253] text-sm">Service Status</div>
                <div className="text-[#3B5998] font-bold text-xl">Active</div>
              </div>
            </div>
            <div className="text-[#52AD20] text-sm font-semibold">100 Mbps Fibre</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-[#52AD20]/20 rounded-xl flex items-center justify-center">
                <CreditCard className="w-6 h-6 text-[#52AD20]" />
              </div>
              <div>
                <div className="text-[#A3A6AD] text-sm">Next Billing</div>
                <div className="text-white font-bold text-xl">R 699</div>
              </div>
            </div>
            <div className="text-[#A3A6AD] text-sm">Due: {new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString()}</div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-[#A3A6AD]/20 rounded-xl flex items-center justify-center">
                <User className="w-6 h-6 text-[#A3A6AD]" />
              </div>
              <div>
                <div className="text-[#A3A6AD] text-sm">Account ID</div>
                <div className="text-white font-bold text-lg font-mono">BQN4X7K2M</div>
              </div>
            </div>
            <div className="text-[#A3A6AD] text-sm">Member since {new Date().toLocaleDateString()}</div>
          </motion.div>
        </div>

        {/* Service Details */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-8 mb-8"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Service Details</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <div className="text-[#A3A6AD] text-sm mb-1">Plan</div>
              <div className="text-white font-semibold">100 Mbps Fibre Home</div>
            </div>
            <div>
              <div className="text-[#A3A6AD] text-sm mb-1">Contract Type</div>
              <div className="text-white font-semibold">Month-to-Month</div>
            </div>
            <div>
              <div className="text-[#A3A6AD] text-sm mb-1">Features</div>
              <div className="text-white font-semibold">Uncapped • Unshaped • Unthrottled</div>
            </div>
            <div>
              <div className="text-[#A3A6AD] text-sm mb-1">Installation Address</div>
              <div className="text-white font-semibold">25 Robertson St, Clubville, Mpumalanga</div>
            </div>
          </div>
        </motion.div>

        {/* Support Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-8"
        >
          <div className="flex items-center gap-3 mb-6">
            <HelpCircle className="w-6 h-6 text-[#3B5998]" />
            <h2 className="text-2xl font-bold text-white">Need Help?</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-black/20 border border-white/10 rounded-xl">
              <div>
                <div className="text-white font-semibold mb-1">24/7 Support Line</div>
                <div className="text-[#A3A6AD] text-sm">Call us anytime</div>
              </div>
              <div className="text-[#3B5998] font-bold">087 135 3676</div>
            </div>
            <div className="flex items-center justify-between p-4 bg-black/20 border border-white/10 rounded-xl">
              <div>
                <div className="text-white font-semibold mb-1">Chat with AI Assistant</div>
                <div className="text-[#A3A6AD] text-sm">Get instant help</div>
              </div>
              <div className="text-[#52AD20] text-sm">Click chat button →</div>
            </div>
          </div>
        </motion.div>
      </div>

      <BioniqSupportChat />
    </div>
  );
};

export default CustomerPortal;
