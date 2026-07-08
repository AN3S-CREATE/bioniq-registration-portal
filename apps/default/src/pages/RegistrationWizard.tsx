import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import { Wifi, CheckCircle2, Loader2, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BioniqSupportChat from '../components/BioniqSupportChat';
import axios from 'axios';

type Step = 'verify' | 'address' | 'plans' | 'payment' | 'activation' | 'complete';

interface Plan {
  id: string;
  name: string;
  speed: number;
  price: number;
  medium: string;
  features: string;
}

const RegistrationWizard: React.FC = () => {
  const navigate = useNavigate();
  const [step, setStep] = React.useState<Step>('verify');
  const [loading, setLoading] = React.useState(false);
  
  // Form data
  const [fullName, setFullName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [addressLine, setAddressLine] = React.useState('');
  const [suburb, setSuburb] = React.useState('');
  const [province, setProvince] = React.useState('');
  const [selectedPlan, setSelectedPlan] = React.useState<Plan | null>(null);
  const [plans, setPlans] = React.useState<Plan[]>([]);
  const [paymentRef, setPaymentRef] = React.useState('');
  const [accountId, setAccountId] = React.useState('');

  const provinces = [
    'Gauteng', 'Western Cape', 'KwaZulu-Natal', 'Mpumalanga',
    'Free State', 'Limpopo', 'North West', 'Northern Cape', 'Eastern Cape'
  ];

  const handleVerify = async () => {
    if (!fullName || !phone || !otp) {
      toast.error('Please fill all fields');
      return;
    }
    
    setLoading(true);
    // Simulate OTP verification (in production, call real API)
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    const isOtpValid = otp === '123456';
    if (isOtpValid) {
      toast.success('Verified ✓');
      setStep('address');
    } else {
      toast.error('Invalid OTP. Hint: try 123456');
    }
    setLoading(false);
  };

  const handleCoverageCheck = async () => {
    if (!addressLine || !suburb || !province) {
      toast.error('Please complete your address');
      return;
    }

    setLoading(true);
    try {
      // Fetch available plans from API
      const response = await axios.get('/api/taskade/projects/DTgAxYbBbt1eKVru/nodes');
      const nodes = response.data.payload.nodes;
      
      const availablePlans: Plan[] = nodes
        .filter((node: any) => node.fieldValues['/attributes/@pln06'] === 'act_yes')
        .map((node: any) => ({
          id: node.id,
          name: node.fieldValues['/text'] || 'Unnamed Plan',
          speed: node.fieldValues['/attributes/@pln01'] || 0,
          price: node.fieldValues['/attributes/@pln02'] || 0,
          medium: node.fieldValues['/attributes/@pln03'] === 'med_fibre' ? 'Fibre' : 'Wireless',
          features: node.fieldValues['/attributes/@pln07'] || 'Uncapped'
        }));

      setPlans(availablePlans);
      toast.success('Great news — Fibre & Wireless available');
      setStep('plans');
    } catch (error) {
      toast.error('Coverage check failed');
    }
    setLoading(false);
  };

  const handlePlanSelect = async (plan: Plan) => {
    setSelectedPlan(plan);
    setLoading(true);

    try {
      // Generate payment reference
      const ref = `BQN${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
      setPaymentRef(ref);

      // Call registration webhook
      await axios.post('/api/taskade/webhooks/01K8XF8ZJB1EGQCF7A1F6PFNV4/run', {
        full_name: fullName,
        phone_number: phone,
        address_line: addressLine,
        suburb: suburb,
        province: province,
        plan_id: plan.id,
        payment_ref: ref,
        otp_verified: 'yes'
      });

      toast.success(`Selected ${plan.name}`);
      setStep('payment');
      
      // Simulate payment processing
      setTimeout(async () => {
        const accId = `BQN${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
        setAccountId(accId);
        
        // Call payment confirmation webhook
        await axios.post('/api/taskade/webhooks/01K8XFAF125170YS6AS585ASGA/run', {
          payment_ref: ref,
          status: 'paid',
          account_id: accId
        });

        setStep('activation');
        
        setTimeout(() => {
          setStep('complete');
          toast.success('Boom 💥 You\'re live on Bioniq!');
        }, 2000);
      }, 3000);
    } catch (error) {
      toast.error('Registration failed');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#f5f5f7] to-white flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="bg-white border-2 border-gray-200 rounded-2xl p-8 shadow-xl"
          >
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-2">
                <img 
                  src="https://iili.io/Ksf7hdu.png" 
                  alt="Bioniq Logo" 
                  className="h-12 w-auto"
                />
                <div>
                  <h1 className="text-4xl font-bold italic text-[#3B5998]">GO FASTER</h1>
                  <p className="text-[#525253] text-sm">Fibre & Wireless — Uncapped. Unshaped. Unthrottled.</p>
                </div>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden mb-8">
              <motion.div
                className="h-full bg-gradient-to-r from-[#3B5998] to-[#52AD20]"
                initial={{ width: '0%' }}
                animate={{
                  width: step === 'verify' ? '16%' :
                         step === 'address' ? '33%' :
                         step === 'plans' ? '50%' :
                         step === 'payment' ? '66%' :
                         step === 'activation' ? '83%' : '100%'
                }}
                transition={{ duration: 0.5 }}
              />
            </div>

            {/* Step: Verify */}
            {step === 'verify' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#525253] text-sm mb-2 font-medium">Your Name</label>
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Sarah Nkosi"
                      className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg text-[#525253] placeholder:text-gray-400 focus:outline-none focus:border-[#3B5998] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[#525253] text-sm mb-2 font-medium">Mobile Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+27 82 123 4567"
                      className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg text-[#525253] placeholder:text-gray-400 focus:outline-none focus:border-[#3B5998] transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[#525253] text-sm mb-2 font-medium">OTP Code (hint: 123456 works in demo)</label>
                  <input
                    type="text"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="123456"
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg text-[#525253] placeholder:text-gray-400 focus:outline-none focus:border-[#3B5998] transition-colors"
                  />
                </div>
                <button
                  onClick={handleVerify}
                  disabled={loading}
                  className="w-full px-6 py-3 bg-[#3B5998] hover:bg-[#3B5998]/80 text-white font-semibold rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Verify & Continue'}
                </button>
              </div>
            )}

            {/* Step: Address */}
            {step === 'address' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[#525253] text-sm mb-2 font-medium">Address Line</label>
                    <input
                      type="text"
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      placeholder="25 Robertson St"
                      className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg text-[#525253] placeholder:text-gray-400 focus:outline-none focus:border-[#3B5998] transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-[#525253] text-sm mb-2 font-medium">Suburb</label>
                    <input
                      type="text"
                      value={suburb}
                      onChange={(e) => setSuburb(e.target.value)}
                      placeholder="Clubville"
                      className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg text-[#525253] placeholder:text-gray-400 focus:outline-none focus:border-[#3B5998] transition-colors"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[#525253] text-sm mb-2 font-medium">Province</label>
                  <select
                    value={province}
                    onChange={(e) => setProvince(e.target.value)}
                    className="w-full px-4 py-3 bg-white border-2 border-gray-200 rounded-lg text-[#525253] focus:outline-none focus:border-[#3B5998] transition-colors"
                  >
                    <option value="">Select Province</option>
                    {provinces.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                </div>
                <button
                  onClick={handleCoverageCheck}
                  disabled={loading}
                  className="w-full px-6 py-3 bg-[#3B5998] hover:bg-[#3B5998]/80 text-white font-semibold rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Check Coverage'}
                </button>
              </div>
            )}

            {/* Step: Plans */}
            {step === 'plans' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {plans.map(plan => (
                    <motion.div
                      key={plan.id}
                      whileHover={{ scale: 1.02 }}
                      className="p-6 bg-white border-2 border-gray-200 rounded-xl cursor-pointer hover:border-[#3B5998] hover:shadow-lg transition-all"
                      onClick={() => handlePlanSelect(plan)}
                    >
                      <div className="text-[#525253] font-bold text-lg mb-2">{plan.name}</div>
                      <div className="text-3xl font-bold text-[#3B5998] mb-1">R {plan.price}</div>
                      <div className="text-[#525253] text-sm mb-3">{plan.features}</div>
                      <div className="text-[#52AD20] text-xs font-semibold">{plan.medium} • {plan.speed} Mbps</div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Step: Payment */}
            {step === 'payment' && (
              <div className="text-center space-y-6">
                <Loader2 className="w-16 h-16 animate-spin text-[#3B5998] mx-auto" />
                <div>
                  <p className="text-[#525253] text-lg mb-2 font-semibold">Processing payment...</p>
                  <p className="text-[#525253] text-sm">Secure checkout for {selectedPlan?.name}</p>
                </div>
              </div>
            )}

            {/* Step: Activation */}
            {step === 'activation' && (
              <div className="text-center space-y-6">
                <Sparkles className="w-16 h-16 text-[#52AD20] mx-auto animate-pulse" />
                <div>
                  <p className="text-[#525253] text-lg mb-2 font-semibold">Activating your service...</p>
                  <p className="text-[#525253] text-sm">Almost there!</p>
                </div>
              </div>
            )}

            {/* Step: Complete */}
            {step === 'complete' && (
              <div className="text-center space-y-6">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', duration: 0.6 }}
                  className="flex flex-col items-center gap-4"
                >
                  <img 
                    src="https://iili.io/Ksf7hdu.png" 
                    alt="Bioniq Logo" 
                    className="h-16 w-auto"
                  />
                  <CheckCircle2 className="w-20 h-20 text-[#52AD20]" />
                </motion.div>
                <div className="p-6 bg-[#52AD20]/10 border-2 border-[#52AD20]/30 rounded-xl">
                  <p className="text-[#525253] text-xl font-bold mb-2">Boom 💥 You're live on Bioniq!</p>
                  <p className="text-[#525253]">Welcome to Super Service – Fibre & Wireless</p>
                </div>
                <div className="space-y-2 text-sm text-[#525253]">
                  <p>Account ID: <span className="text-[#3B5998] font-mono font-bold">{accountId}</span></p>
                  <p>Payment Ref: <span className="text-[#3B5998] font-mono font-bold">{paymentRef}</span></p>
                </div>
                <button
                  onClick={() => navigate('/portal')}
                  className="px-6 py-3 bg-[#3B5998] hover:bg-[#3B5998]/80 text-white font-semibold rounded-lg transition-all"
                >
                  Go to Customer Portal
                </button>
                <div className="text-xs text-[#525253]">
                  Need help? 087 135 3676 • bioniq.co.za
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Floating Support Chat */}
      <BioniqSupportChat />
    </div>
  );
};

export default RegistrationWizard;
