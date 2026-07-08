import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Loader2 } from 'lucide-react';
import axios from 'axios';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const AgentChat: React.FC = () => {
  const [isOpen, setIsOpen] = React.useState(false);
  const [messages, setMessages] = React.useState<Message[]>([]);
  const [input, setInput] = React.useState('');
  const [isStreaming, setIsStreaming] = React.useState(false);
  const [conversationId, setConversationId] = React.useState<string | null>(null);
  const [eventSource, setEventSource] = React.useState<EventSource | null>(null);
  const messagesEndRef = React.useRef<HTMLDivElement>(null);

  const agentId = '01K8XF8C7E8VQVZJBYHK98KS5B';

  React.useEffect(() => {
    if (isOpen && !conversationId) {
      initializeConversation();
    }
  }, [isOpen]);

  React.useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const initializeConversation = async () => {
    try {
      const response = await axios.post(`/api/taskade/agents/${agentId}/public-conversations`);
      const convoId = response.data.conversationId;
      setConversationId(convoId);

      // Open SSE stream
      const es = new EventSource(`/api/taskade/agents/${agentId}/public-conversations/${convoId}/stream`);
      
      let currentMessageId = '';
      let currentContent = '';

      es.onmessage = (event) => {
        const data = JSON.parse(event.data);

        if (data.type === 'start') {
          currentMessageId = data.messageId;
          currentContent = '';
          setIsStreaming(true);
        } else if (data.type === 'text-delta') {
          currentContent += data.delta;
          setMessages(prev => {
            const existing = prev.find(m => m.id === currentMessageId);
            if (existing) {
              return prev.map(m => m.id === currentMessageId ? { ...m, content: currentContent } : m);
            } else {
              return [...prev, { id: currentMessageId, role: 'assistant', content: currentContent }];
            }
          });
        } else if (data.type === 'finish') {
          setIsStreaming(false);
        }
      };

      setEventSource(es);

      // Add greeting message
      setMessages([{
        id: 'greeting',
        role: 'assistant',
        content: 'Hi there 👋 This is Bioniq — your local connectivity partner. Ready to get connected quick-quick? I can help you check coverage, choose a plan, and get you online in under 90 seconds!'
      }]);
    } catch (error) {
      console.error('Failed to initialize conversation:', error);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || !conversationId || isStreaming) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: input
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');

    try {
      await axios.post(`/api/taskade/agents/${agentId}/public-conversations/${conversationId}/messages`, {
        text: input
      });
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Floating Button */}
      <motion.button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 w-14 h-14 bg-[#3B5998] hover:bg-[#3B5998]/80 text-white rounded-full shadow-lg shadow-black/40 flex items-center justify-center z-50 transition-all"
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6" />}
      </motion.button>

      {/* Chat Panel */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="fixed bottom-24 right-6 w-96 h-[500px] bg-white border-2 border-gray-200 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="p-4 border-b-2 border-gray-200 bg-[#3B5998]/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center p-1.5 overflow-hidden">
                  <img 
                    src="https://iili.io/Ksf7hdu.png" 
                    alt="Bioniq" 
                    className="w-full h-full object-contain"
                  />
                </div>
                <div>
                  <div className="text-[#525253] font-semibold">Bioniq Assistant</div>
                  <div className="text-[#52AD20] text-xs font-semibold">Online</div>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] px-4 py-2 rounded-lg ${
                      message.role === 'user'
                        ? 'bg-[#3B5998] text-white'
                        : 'bg-gray-100 text-[#525253] border-2 border-gray-200'
                    }`}
                  >
                    {message.content}
                  </div>
                </motion.div>
              ))}
              {isStreaming && (
                <div className="flex justify-start">
                  <div className="bg-gray-100 border-2 border-gray-200 px-4 py-2 rounded-lg">
                    <Loader2 className="w-4 h-4 animate-spin text-[#3B5998]" />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t-2 border-gray-200 bg-gray-50">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask about plans, coverage..."
                  disabled={isStreaming}
                  className="flex-1 px-4 py-2 bg-white border-2 border-gray-200 rounded-lg text-[#525253] placeholder:text-gray-400 focus:outline-none focus:border-[#3B5998] transition-colors disabled:opacity-50"
                />
                <button
                  onClick={sendMessage}
                  disabled={!input.trim() || isStreaming}
                  className="px-4 py-2 bg-[#3B5998] hover:bg-[#3B5998]/80 text-white rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default AgentChat;
