import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';

const BioniqSupportChat: React.FC = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [showWelcome, setShowWelcome] = React.useState(true);

  const channels = [
    {
      name: 'WhatsApp',
      icon: (
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <defs>
            <linearGradient x1="50.001%" y1="100.003%" x2="50.001%" y2=".003%" id="a">
              <stop stopColor="#FFF" offset="0%"></stop>
              <stop stopColor="#FFF" offset="100%"></stop>
            </linearGradient>
          </defs>
          <g fill="none" fillRule="evenodd">
            <circle fill="#25D366" cx="60" cy="60" r="60"></circle>
            <path d="M.313 32.828a32.757 32.757 0 0 0 4.382 16.407L.038 66.239l17.403-4.563a32.808 32.808 0 0 0 15.687 3.995h.014c18.092 0 32.82-14.724 32.828-32.817.003-8.77-3.409-17.015-9.607-23.218C50.165 3.433 41.923.016 33.142.01 15.046.011.32 14.733.312 32.827l.001.001zm10.363 15.55-.65-1.032a27.203 27.203 0 0 1-4.17-14.516C5.86 17.79 18.1 5.554 33.151 5.554c7.288.003 14.138 2.844 19.29 8 5.152 5.155 7.987 12.009 7.985 19.297-.007 15.04-12.247 27.277-27.286 27.277h-.01a27.255 27.255 0 0 1-13.888-3.802l-.997-.591L7.92 58.443l2.757-10.066zM33.142 65.67z" fill="#FFF" fillRule="nonzero" transform="translate(26.953 26.836)"></path>
            <path d="M51.89 45.943c-.614-1.366-1.26-1.393-1.845-1.417-.479-.02-1.026-.02-1.572-.02-.547 0-1.436.206-2.187 1.027-.753.82-2.872 2.805-2.872 6.84 0 4.037 2.94 7.936 3.35 8.484.41.547 5.674 9.093 14.011 12.381 6.93 2.732 8.34 2.189 9.843 2.052 1.504-.136 4.853-1.983 5.537-3.899.683-1.915.683-3.557.478-3.9-.205-.341-.752-.547-1.572-.957-.82-.41-4.853-2.395-5.605-2.668-.752-.274-1.299-.41-1.846.411-.547.82-2.118 2.667-2.596 3.214-.479.549-.957.617-1.778.207-.82-.412-3.462-1.277-6.596-4.071-2.439-2.174-4.085-4.86-4.563-5.68-.479-.82-.052-1.265.36-1.674.368-.368.82-.958 1.23-1.437.41-.479.546-.82.82-1.368.273-.547.137-1.026-.068-1.436-.206-.41-1.8-4.467-2.53-6.089" fill="#FFF"></path>
          </g>
        </svg>
      ),
      color: '#25D366',
      url: 'https://www.taskade.com/spaces/q4l7fmhb31egue7f/app/default/preview',
      description: 'Chat with Bioniq Support Team'
    },
    {
      name: 'Telegram',
      icon: (
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <g fill="none" fillRule="evenodd">
            <circle fill="#27A5E7" cx="60" cy="60" r="60"></circle>
            <g fill="#FFF" fillRule="nonzero">
              <path d="M49 87.5c-1.944 0-1.614-.734-2.284-2.585L41 66.103 85 40"></path>
              <path d="M49 87.5c1.5 0 2.163-.686 3-1.5l8-7.779-9.979-6.018"></path>
              <path d="M50.02 72.205 74.2 90.069c2.76 1.523 4.75.735 5.438-2.561l9.843-46.382c1.007-4.04-1.54-5.872-4.18-4.674L27.506 58.738c-3.945 1.582-3.922 3.783-.72 4.764l14.832 4.629 34.337-21.663c1.62-.983 3.108-.454 1.887.63"></path>
            </g>
          </g>
        </svg>
      ),
      color: '#27A5E7',
      url: 'https://t.me/bioniq_support',
      description: 'Fast messaging support'
    },
    {
      name: 'Messenger',
      icon: (
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <g fill="none" fillRule="evenodd">
            <circle fill="#0084FF" cx="60" cy="60" r="60"></circle>
            <path d="M60.023 24.023c-20.281 0-36 14.857-36 34.922 0 10.496 4.303 19.564 11.307 25.83a2.9 2.9 0 0 1 .971 2.05l.196 6.403c.065 2.043 2.173 3.369 4.042 2.55l7.142-3.15a2.873 2.873 0 0 1 1.92-.146c3.28.906 6.779 1.384 10.422 1.384 20.282 0 36-14.857 36-34.921 0-20.065-15.718-34.922-36-34.922zM81.638 50.89 71.062 67.666a5.405 5.405 0 0 1-7.808 1.441l-8.41-6.309a2.162 2.162 0 0 0-2.6.007l-11.358 8.62c-1.514 1.152-3.498-.666-2.477-2.274l10.575-16.776a5.405 5.405 0 0 1 7.809-1.442l8.41 6.31a2.162 2.162 0 0 0 2.6-.008l11.358-8.62c1.514-1.151 3.498.667 2.477 2.275z" fill="#FFF"></path>
          </g>
        </svg>
      ),
      color: '#0084FF',
      url: 'https://m.me/bioniq.co.za',
      description: 'Facebook Messenger chat'
    }
  ];

  const handleChannelClick = (url: string) => {
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  React.useEffect(() => {
    const timer = setTimeout(() => {
      setShowWelcome(false);
    }, 8000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      {/* Welcome Message */}
      <AnimatePresence>
        {showWelcome && !isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            className="fixed bottom-28 right-6 z-40 max-w-xs"
          >
            <div className="bg-white border-2 border-gray-200 rounded-2xl p-4 shadow-2xl relative">
              <button
                onClick={() => setShowWelcome(false)}
                className="absolute top-2 right-2 text-gray-400 hover:text-gray-600"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 bg-[#3B5998] rounded-full flex items-center justify-center flex-shrink-0">
                  <MessageCircle className="w-5 h-5 text-white" />
                </div>
                <div>
                  <p className="font-bold text-[#525253] mb-1">Team Bioniq</p>
                  <p className="text-sm text-[#525253]">
                    Ask us anything. We will reply as soon as possible.
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Chat Widget */}
      <div className="fixed bottom-6 right-6 z-50">
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.8, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.8, y: 20 }}
              className="absolute bottom-20 right-0 w-80 bg-white border-2 border-gray-200 rounded-2xl shadow-2xl overflow-hidden"
            >
              {/* Header */}
              <div className="bg-[#3B5998] text-white p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <MessageCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="font-bold">Team Bioniq</p>
                      <p className="text-xs text-white/80">Online</p>
                    </div>
                  </div>
                  <button
                    onClick={() => setIsOpen(false)}
                    className="text-white/80 hover:text-white"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <p className="text-sm text-white/90">
                  Ask us anything. We will reply as soon as possible.
                </p>
              </div>

              {/* Channel Options */}
              <div className="p-6 space-y-3">
                <p className="text-sm text-[#525253] font-medium mb-4">
                  Choose your preferred channel:
                </p>
                {channels.map((channel, index) => {
                  const isWhatsApp = index === 0;
                  return (
                    <motion.button
                      key={channel.name}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleChannelClick(channel.url)}
                      className={`w-full flex items-center gap-4 p-4 rounded-xl transition-all group relative ${
                        isWhatsApp
                          ? 'bg-[#25D366]/10 hover:bg-[#25D366]/20 border-2 border-[#25D366]'
                          : 'bg-gray-50 hover:bg-gray-100 border-2 border-gray-200'
                      }`}
                    >
                      {isWhatsApp && (
                        <div className="absolute -top-2 -right-2 bg-[#52AD20] text-white text-xs font-bold px-2 py-1 rounded-full">
                          Recommended
                        </div>
                      )}
                      <div className="w-12 h-12 flex-shrink-0">
                        {channel.icon}
                      </div>
                      <div className="flex-1 text-left">
                        <p className={`font-bold transition-colors ${
                          isWhatsApp 
                            ? 'text-[#25D366] group-hover:text-[#1ea952]' 
                            : 'text-[#525253] group-hover:text-[#3B5998]'
                        }`}>
                          {channel.name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {channel.description}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Footer */}
              <div className="border-t-2 border-gray-100 p-3 text-center">
                <a
                  href="https://www.bioniq.co.za"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-gray-400 hover:text-[#3B5998] transition-colors"
                >
                  Powered by Bioniq
                </a>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsOpen(!isOpen)}
          className="w-16 h-16 bg-[#3B5998] hover:bg-[#2a4470] text-white rounded-full shadow-2xl flex items-center justify-center transition-colors relative"
        >
          <AnimatePresence mode="wait">
            {isOpen ? (
              <motion.div
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <X className="w-7 h-7" />
              </motion.div>
            ) : (
              <motion.div
                key="open"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                <MessageCircle className="w-7 h-7" />
              </motion.div>
            )}
          </AnimatePresence>
          
          {/* Notification Badge */}
          {!isOpen && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="absolute -top-1 -right-1 w-5 h-5 bg-[#52AD20] rounded-full border-2 border-white flex items-center justify-center"
            >
              <span className="text-white text-xs font-bold">3</span>
            </motion.div>
          )}
        </motion.button>
      </div>
    </>
  );
};

export default BioniqSupportChat;
