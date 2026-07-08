import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Loader2, Sparkles, Wifi, MapPin, CreditCard, Zap, Truck, Calendar, Package, Phone } from 'lucide-react';
import { toast } from 'sonner';

// 🎯 TASKADE PROTOTYPE - Simulated Backend (No Firebase needed!)
// All API calls are mocked with realistic delays and dummy data

type Step = 'verify' | 'address' | 'plans' | 'payment' | 'activation' | 'line_active' | 'technician_booked' | 'router_delivery' | 'complete';

interface Plan {
  id: string;
  name: string;
  speed_mbps: number;
  price_zar: number;
  medium: string;
  segment: string;
}

// 🎨 DUMMY DATA - Realistic demo plans
const DUMMY_PLANS: Plan[] = [
  {
    id: 'plan_fibre_50',
    name: '50 Mbps Fibre',
    speed_mbps: 50,
    price_zar: 499,
    medium: 'fibre',
    segment: 'residential'
  },
  {
    id: 'plan_fibre_100',
    name: '100 Mbps Fibre',
    speed_mbps: 100,
    price_zar: 699,
    medium: 'fibre',
    segment: 'residential'
  },
  {
    id: 'plan_fibre_200',
    name: '200 Mbps Fibre',
    speed_mbps: 200,
    price_zar: 899,
    medium: 'fibre',
    segment: 'residential'
  }
];

// 🔧 SIMULATED API - Mock backend responses with realistic delays
const simulatedAPI = {
  // Simulate OTP verification (always succeeds with 123456)
  verifyOTP: async (phone: string, otp: string): Promise<{ success: boolean; uid?: string; error?: string }> => {
    await new Promise(resolve => setTimeout(resolve, 800)); // Realistic delay
    if (otp === '123456') {
      return { success: true, uid: `demo_${Date.now()}` };
    }
    return { success: false, error: 'Invalid OTP. Hint: try 123456' };
  },

  // Simulate coverage check (always available)
  checkCoverage: async (address: string, suburb: string, province: string) => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return {
      success: true,
      availability: { fibre: true, wireless: true },
      best_medium: 'fibre'
    };
  },

  // Simulate payment creation
  createPayment: async (planId: string, amount: number) => {
    await new Promise(resolve => setTimeout(resolve, 600));
    return {
      success: true,
      payment_ref: `BQN${Math.random().toString(36).substring(2, 12).toUpperCase()}`,
      pay_url: '#demo-payment',
      amount_zar: amount
    };
  },

  // Simulate payment status (auto-completes after 5 seconds)
  checkPaymentStatus: async (paymentRef: string, elapsedTime: number): Promise<'pending' | 'paid' | 'failed'> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    // Auto-complete after 5 seconds
    return elapsedTime >= 5000 ? 'paid' : 'pending';
  },

  // Simulate service activation
  activateService: async () => {
    await new Promise(resolve => setTimeout(resolve, 2000));
    return {
      success: true,
      account_id: `BQN${Math.random().toString(36).substring(2, 8).toUpperCase()}`,
      service_id: `SRV${Math.random().toString(36).substring(2, 8).toUpperCase()}`
    };
  },

  // Simulate line activation
  activateLine: async () => {
    await new Promise(resolve => setTimeout(resolve, 2500));
    const now = new Date();
    return {
      success: true,
      line_status: 'active',
      activation_time: now.toISOString(),
      ip_address: `41.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`
    };
  },

  // Simulate technician booking
  bookTechnician: async () => {
    await new Promise(resolve => setTimeout(resolve, 1500));
    const appointmentDate = new Date();
    appointmentDate.setDate(appointmentDate.getDate() + 2); // 2 days from now
    return {
      success: true,
      technician_name: ['Thabo Mthembu', 'Sarah Nkosi', 'John van der Merwe'][Math.floor(Math.random() * 3)],
      appointment_date: appointmentDate.toISOString(),
      time_slot: '10:00 - 14:00',
      contact_number: '+27 82 555 0123'
    };
  },

  // Simulate router delivery
  scheduleRouterDelivery: async () => {
    await new Promise(resolve => setTimeout(resolve, 1200));
    const deliveryDate = new Date();
    deliveryDate.setDate(deliveryDate.getDate() + 1); // Tomorrow
    return {
      success: true,
      tracking_number: `TRK${Math.random().toString(36).substring(2, 12).toUpperCase()}`,
      courier: 'The Courier Guy',
      estimated_delivery: deliveryDate.toISOString(),
      router_model: 'Bioniq Pro Router AC1900'
    };
  }
};

const OneClickRegistration: React.FC = () => {
  const [currentStep, setCurrentStep] = React.useState<Step>('verify');
  const [loading, setLoading] = React.useState(false);

  // Form state
  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [uid, setUid] = React.useState('');

  const [addressLine, setAddressLine] = React.useState('');
  const [suburb, setSuburb] = React.useState('');
  const [province, setProvince] = React.useState('');

  const [plans, setPlans] = React.useState<Plan[]>([]);
  const [selectedPlan, setSelectedPlan] = React.useState<Plan | null>(null);

  const [paymentRef, setPaymentRef] = React.useState('');
  const [payUrl, setPayUrl] = React.useState('');
  const [paymentStatus, setPaymentStatus] = React.useState<'pending' | 'paid' | 'failed'>('pending');

  // Card payment form state
  const [cardNumber, setCardNumber] = React.useState('');
  const [cardName, setCardName] = React.useState('');
  const [expiryDate, setExpiryDate] = React.useState('');
  const [cvv, setCvv] = React.useState('');
  const [processingPayment, setProcessingPayment] = React.useState(false);

  const [accountId, setAccountId] = React.useState('');
  const [serviceId, setServiceId] = React.useState('');

  // Extended flow state
  const [lineStatus, setLineStatus] = React.useState('');
  const [ipAddress, setIpAddress] = React.useState('');
  const [technicianName, setTechnicianName] = React.useState('');
  const [appointmentDate, setAppointmentDate] = React.useState('');
  const [timeSlot, setTimeSlot] = React.useState('');
  const [techContact, setTechContact] = React.useState('');
  const [trackingNumber, setTrackingNumber] = React.useState('');
  const [courier, setCourier] = React.useState('');
  const [deliveryDate, setDeliveryDate] = React.useState('');
  const [routerModel, setRouterModel] = React.useState('');

  const provinces = [
    'Gauteng',
    'Western Cape',
    'KwaZulu-Natal',
    'Eastern Cape',
    'Free State',
    'Limpopo',
    'Mpumalanga',
    'North West',
    'Northern Cape'
  ];

  // Card formatting helpers
  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    const chunks = cleaned.match(/.{1,4}/g);
    return chunks ? chunks.join(' ') : cleaned;
  };

  const formatExpiryDate = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length >= 2) {
      return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
    }
    return cleaned;
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 16) {
      setCardNumber(formatCardNumber(value));
    }
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 4) {
      setExpiryDate(formatExpiryDate(value));
    }
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 3) {
      setCvv(value);
    }
  };

  const detectCardType = (number: string): 'visa' | 'mastercard' | 'amex' | 'unknown' => {
    const cleaned = number.replace(/\s/g, '');
    if (cleaned.startsWith('4')) return 'visa';
    if (cleaned.startsWith('5')) return 'mastercard';
    if (cleaned.startsWith('3')) return 'amex';
    return 'unknown';
  };

  // Step 1: Verify OTP (Simulated)
  const handleVerify = async () => {
    if (!name || !phone || !otp) {
      toast.error('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      const response = await simulatedAPI.verifyOTP(phone, otp);
      if (response.success && response.uid) {
        setUid(response.uid);
        toast.success('✅ Nice! You\'re verified.');
        setCurrentStep('address');
      } else {
        toast.error(response.error || 'OTP verification failed');
      }
    } catch (error) {
      toast.error('Verification failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Check Coverage (Simulated)
  const handleCheckCoverage = async () => {
    if (!addressLine || !suburb || !province) {
      toast.error('Please complete your address');
      return;
    }

    setLoading(true);
    try {
      const response = await simulatedAPI.checkCoverage(addressLine, suburb, province);

      if (response.success) {
        const { availability } = response;
        
        if (availability.fibre && availability.wireless) {
          toast.success('🎉 You\'re in a great spot — Fibre & Wireless available!');
        } else if (availability.wireless) {
          toast.success('📡 Wireless is ready now!');
        }

        // Use dummy plans
        setPlans(DUMMY_PLANS);
        setCurrentStep('plans');
      }
    } catch (error) {
      toast.error('Coverage check failed');
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Select Plan and Create Payment (Simulated)
  const handleSelectPlan = async (plan: Plan) => {
    setSelectedPlan(plan);
    setLoading(true);

    try {
      const response = await simulatedAPI.createPayment(plan.id, plan.price_zar);

      if (response.success) {
        setPaymentRef(response.payment_ref);
        setPayUrl(response.pay_url);
        toast.success(`Locked in: ${plan.name}. Continue?`);
        setCurrentStep('payment');
        // Don't auto-poll - wait for card submission
      }
    } catch (error) {
      toast.error('Payment link creation failed');
    } finally {
      setLoading(false);
    }
  };

  // Process Card Payment
  const handleCardPayment = async () => {
    // Validate card details
    const cleanedCard = cardNumber.replace(/\s/g, '');
    
    if (!cardName || cleanedCard.length !== 16 || expiryDate.length !== 5 || cvv.length !== 3) {
      toast.error('Please fill in all card details correctly');
      return;
    }

    setProcessingPayment(true);
    
    try {
      // Simulate card processing (3 seconds)
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Simulate success
      setPaymentStatus('paid');
      toast.success('💳 Payment received!');
      
      // Continue to activation
      setTimeout(() => {
        handleActivation();
      }, 1000);
      
    } catch (error) {
      toast.error('Payment processing failed');
      setProcessingPayment(false);
    }
  };

  // Step 4: Poll Payment Status (Simulated - auto-completes after 5s)
  const startPaymentPolling = (ref: string) => {
    const startTime = Date.now();
    
    const interval = setInterval(async () => {
      try {
        const elapsedTime = Date.now() - startTime;
        const status = await simulatedAPI.checkPaymentStatus(ref, elapsedTime);
        setPaymentStatus(status);

        if (status === 'paid') {
          clearInterval(interval);
          toast.success('💳 Payment received. Activating your service...');
          handleActivation();
        } else if (status === 'failed') {
          clearInterval(interval);
          toast.error('Payment didn\'t go through. Try again?');
        }
      } catch (error) {
        console.error('Payment status check failed', error);
      }
    }, 2000);

    // Stop polling after 2 minutes
    setTimeout(() => clearInterval(interval), 120000);
  };

  // Step 5: Activate Service (Simulated)
  const handleActivation = async () => {
    setCurrentStep('activation');
    
    try {
      const response = await simulatedAPI.activateService();

      if (response.success) {
        setAccountId(response.account_id);
        setServiceId(response.service_id);
        toast.success('✅ Service activated!');
        
        // Continue to line activation
        handleLineActivation();
      }
    } catch (error) {
      toast.error('Activation failed');
    }
  };

  // Step 6: Activate Line (NEW - Extended Flow)
  const handleLineActivation = async () => {
    setCurrentStep('line_active');
    
    try {
      const response = await simulatedAPI.activateLine();

      if (response.success) {
        setLineStatus(response.line_status);
        setIpAddress(response.ip_address);
        toast.success('🌐 Line activated! You\'re online.');
        
        // Continue to technician booking
        handleTechnicianBooking();
      }
    } catch (error) {
      toast.error('Line activation failed');
    }
  };

  // Step 7: Book Technician (NEW - Extended Flow)
  const handleTechnicianBooking = async () => {
    setCurrentStep('technician_booked');
    
    try {
      const response = await simulatedAPI.bookTechnician();

      if (response.success) {
        setTechnicianName(response.technician_name);
        setAppointmentDate(response.appointment_date);
        setTimeSlot(response.time_slot);
        setTechContact(response.contact_number);
        toast.success('📅 Technician booked for installation!');
        
        // Continue to router delivery
        handleRouterDelivery();
      }
    } catch (error) {
      toast.error('Technician booking failed');
    }
  };

  // Step 8: Schedule Router Delivery (NEW - Extended Flow)
  const handleRouterDelivery = async () => {
    setCurrentStep('router_delivery');
    
    try {
      const response = await simulatedAPI.scheduleRouterDelivery();

      if (response.success) {
        setTrackingNumber(response.tracking_number);
        setCourier(response.courier);
        setDeliveryDate(response.estimated_delivery);
        setRouterModel(response.router_model);
        toast.success('📦 Router is on the way!');
        
        // Final step - complete
        setTimeout(() => {
          setCurrentStep('complete');
          toast.success('🎊 Boom! You\'re live on Bioniq!');
        }, 2000);
      }
    } catch (error) {
      toast.error('Router delivery scheduling failed');
    }
  };

  const stepProgress = {
    verify: 12,
    address: 25,
    plans: 37,
    payment: 50,
    activation: 62,
    line_active: 75,
    technician_booked: 87,
    router_delivery: 94,
    complete: 100
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0E0E0E] via-[#1a1a1a] to-[#0E0E0E] py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#3B5998] to-[#52AD20] mb-2">
            GO FASTER
          </h1>
          <p className="text-[#A3A6AD] text-lg">
            Fibre & Wireless — Uncapped. Unshaped. Unthrottled.
          </p>
        </motion.div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[#3B5998] to-[#52AD20]"
              initial={{ width: 0 }}
              animate={{ width: `${stepProgress[currentStep]}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Main Card */}
        <motion.div
          layout
          className="bg-[#121212] border border-[#1E1E1E] rounded-2xl p-8 shadow-2xl"
        >
          <AnimatePresence mode="wait">
            {/* Step 1: Verify */}
            {currentStep === 'verify' && (
              <motion.div
                key="verify"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <Wifi className="w-6 h-6 text-[#3B5998]" />
                  <h2 className="text-2xl font-bold text-white">Let's Get You Connected</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[#A3A6AD] mb-2">Your Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Sarah Nkosi"
                      className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:border-[#3B5998] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[#A3A6AD] mb-2">Mobile Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+27 82 123 4567"
                      className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:border-[#3B5998] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[#A3A6AD] mb-2">
                      OTP Code <span className="text-xs">(hint: 123456 works in demo)</span>
                    </label>
                    <input
                      type="text"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      placeholder="123456"
                      maxLength={6}
                      className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:border-[#3B5998] focus:outline-none"
                    />
                  </div>

                  <button
                    onClick={handleVerify}
                    disabled={loading}
                    className="w-full py-4 bg-[#3B5998] hover:bg-[#2a4470] text-white font-bold rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        Verify & Continue
                        <Sparkles className="w-5 h-5" />
                      </>
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Address */}
            {currentStep === 'address' && (
              <motion.div
                key="address"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <MapPin className="w-6 h-6 text-[#52AD20]" />
                  <h2 className="text-2xl font-bold text-white">Where Should We Connect You?</h2>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-[#A3A6AD] mb-2">Address Line</label>
                    <input
                      type="text"
                      value={addressLine}
                      onChange={(e) => setAddressLine(e.target.value)}
                      placeholder="25 Robertson St"
                      className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:border-[#52AD20] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[#A3A6AD] mb-2">Suburb</label>
                    <input
                      type="text"
                      value={suburb}
                      onChange={(e) => setSuburb(e.target.value)}
                      placeholder="Clubville"
                      className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:border-[#52AD20] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[#A3A6AD] mb-2">Province</label>
                    <select
                      value={province}
                      onChange={(e) => setProvince(e.target.value)}
                      className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:border-[#52AD20] focus:outline-none"
                    >
                      <option value="">Select Province</option>
                      {provinces.map((p) => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>

                  <button
                    onClick={handleCheckCoverage}
                    disabled={loading}
                    className="w-full py-4 bg-[#52AD20] hover:bg-[#3d8018] text-white font-bold rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Checking Coverage...
                      </>
                    ) : (
                      'Check Coverage'
                    )}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Plans */}
            {currentStep === 'plans' && (
              <motion.div
                key="plans"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <Zap className="w-6 h-6 text-[#3B5998]" />
                  <h2 className="text-2xl font-bold text-white">Choose Your Speed</h2>
                </div>

                <div className="grid gap-4">
                  {plans.map((plan) => (
                    <motion.button
                      key={plan.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSelectPlan(plan)}
                      disabled={loading}
                      className="p-6 bg-[#0a0a0a] border-2 border-[#2a2a2a] hover:border-[#3B5998] rounded-xl text-left transition-all disabled:opacity-50"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
                          <p className="text-[#A3A6AD] text-sm">Month-to-month • Uncapped • Unshaped</p>
                        </div>
                        <div className="text-right">
                          <div className="text-3xl font-bold text-[#52AD20]">R{plan.price_zar}</div>
                          <div className="text-[#A3A6AD] text-sm">per month</div>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 4: Payment - Card Form */}
            {currentStep === 'payment' && (
              <motion.div
                key="payment"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
              >
                <div className="flex items-center gap-3 mb-6">
                  <CreditCard className="w-6 h-6 text-[#52AD20]" />
                  <h2 className="text-2xl font-bold text-white">Secure Checkout</h2>
                </div>

                {/* Order Summary */}
                <div className="bg-gradient-to-r from-[#3B5998]/10 to-[#52AD20]/10 border border-[#3B5998]/20 rounded-xl p-4 mb-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-[#A3A6AD] text-sm">Selected Plan</p>
                      <p className="text-white font-bold text-lg">{selectedPlan?.name}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[#A3A6AD] text-sm">Total Due</p>
                      <p className="text-[#52AD20] font-bold text-2xl">R{selectedPlan?.price_zar}</p>
                    </div>
                  </div>
                </div>

                {!processingPayment && paymentStatus === 'pending' && (
                  <>
                    {/* Card Preview */}
                    <motion.div
                      initial={{ rotateY: 0 }}
                      animate={{ rotateY: 0 }}
                      className="relative mb-6"
                    >
                      <div className="bg-gradient-to-br from-[#3B5998] to-[#2a4470] rounded-2xl p-6 shadow-2xl aspect-[1.586/1] max-w-sm mx-auto">
                        {/* Card Chip */}
                        <div className="w-12 h-10 bg-gradient-to-br from-yellow-200 to-yellow-400 rounded-md mb-6 opacity-80" />
                        
                        {/* Card Number */}
                        <div className="mb-6">
                          <p className="text-white/60 text-xs mb-1">Card Number</p>
                          <p className="text-white text-xl font-mono tracking-wider">
                            {cardNumber || '•••• •••• •••• ••••'}
                          </p>
                        </div>

                        {/* Card Details */}
                        <div className="flex items-end justify-between">
                          <div>
                            <p className="text-white/60 text-xs mb-1">Cardholder Name</p>
                            <p className="text-white text-sm font-semibold uppercase">
                              {cardName || 'YOUR NAME'}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-white/60 text-xs mb-1">Expires</p>
                            <p className="text-white text-sm font-mono">
                              {expiryDate || 'MM/YY'}
                            </p>
                          </div>
                        </div>

                        {/* Card Type Logo */}
                        <div className="absolute top-6 right-6">
                          {detectCardType(cardNumber) === 'visa' && (
                            <div className="text-white font-bold text-2xl italic">VISA</div>
                          )}
                          {detectCardType(cardNumber) === 'mastercard' && (
                            <div className="flex gap-1">
                              <div className="w-8 h-8 rounded-full bg-red-500 opacity-80" />
                              <div className="w-8 h-8 rounded-full bg-yellow-500 opacity-80 -ml-4" />
                            </div>
                          )}
                        </div>
                      </div>
                    </motion.div>

                    {/* Card Form */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[#A3A6AD] mb-2 text-sm">Card Number</label>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={handleCardNumberChange}
                          placeholder="1234 5678 9012 3456"
                          className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white font-mono focus:border-[#3B5998] focus:outline-none"
                          maxLength={19}
                        />
                      </div>

                      <div>
                        <label className="block text-[#A3A6AD] mb-2 text-sm">Cardholder Name</label>
                        <input
                          type="text"
                          value={cardName}
                          onChange={(e) => setCardName(e.target.value.toUpperCase())}
                          placeholder="JOHN SMITH"
                          className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white uppercase focus:border-[#3B5998] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[#A3A6AD] mb-2 text-sm">Expiry Date</label>
                          <input
                            type="text"
                            value={expiryDate}
                            onChange={handleExpiryChange}
                            placeholder="MM/YY"
                            className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white font-mono focus:border-[#3B5998] focus:outline-none"
                            maxLength={5}
                          />
                        </div>
                        <div>
                          <label className="block text-[#A3A6AD] mb-2 text-sm">CVV</label>
                          <input
                            type="password"
                            value={cvv}
                            onChange={handleCvvChange}
                            placeholder="123"
                            className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white font-mono focus:border-[#3B5998] focus:outline-none"
                            maxLength={3}
                          />
                        </div>
                      </div>

                      <button
                        onClick={handleCardPayment}
                        disabled={processingPayment}
                        className="w-full py-4 bg-[#52AD20] hover:bg-[#3d8018] text-white font-bold rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        <CreditCard className="w-5 h-5" />
                        Pay R{selectedPlan?.price_zar}
                      </button>

                      <p className="text-xs text-center text-[#A3A6AD]">
                        🔒 Secure payment • Demo mode: Any valid format works
                      </p>
                    </div>
                  </>
                )}

                {/* Processing Animation */}
                {processingPayment && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-12"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                      className="w-20 h-20 mx-auto mb-6"
                    >
                      <CreditCard className="w-20 h-20 text-[#3B5998]" />
                    </motion.div>
                    
                    <div className="space-y-3">
                      <motion.p
                        initial={{ opacity: 0.5 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse' }}
                        className="text-white text-xl font-bold"
                      >
                        Processing Payment...
                      </motion.p>
                      
                      <div className="max-w-xs mx-auto space-y-2">
                        <motion.div
                          initial={{ width: '0%' }}
                          animate={{ width: '100%' }}
                          transition={{ duration: 3 }}
                          className="h-1 bg-gradient-to-r from-[#3B5998] to-[#52AD20] rounded-full"
                        />
                        <p className="text-[#A3A6AD] text-sm">Verifying card details...</p>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* Payment Success */}
                {paymentStatus === 'paid' && !processingPayment && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="text-center py-12"
                  >
                    <div className="w-20 h-20 bg-[#52AD20] rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle2 className="w-12 h-12 text-white" />
                    </div>
                    <p className="text-white text-xl font-bold">Payment Successful!</p>
                    <p className="text-[#A3A6AD] mt-2">Activating your service...</p>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Step 5: Activation */}
            {currentStep === 'activation' && (
              <motion.div
                key="activation"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="text-center py-12"
              >
                <Loader2 className="w-16 h-16 animate-spin text-[#52AD20] mx-auto mb-4" />
                <p className="text-white text-xl">Activating your service...</p>
                <p className="text-[#A3A6AD] mt-2">Setting up your account quick-quick.</p>
              </motion.div>
            )}

            {/* Step 6: Line Activation */}
            {currentStep === 'line_active' && (
              <motion.div
                key="line_active"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="text-center py-12"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.2 }}
                  className="w-24 h-24 bg-gradient-to-br from-[#3B5998] to-[#52AD20] rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <Wifi className="w-14 h-14 text-white" />
                </motion.div>
                <h2 className="text-3xl font-bold text-white mb-4">Line Activated! 🌐</h2>
                <p className="text-[#A3A6AD] mb-6">Your internet connection is now live.</p>
                
                <div className="bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl p-6 max-w-md mx-auto">
                  <div className="space-y-3 text-left">
                    <div className="flex justify-between">
                      <span className="text-[#A3A6AD]">Status:</span>
                      <span className="text-[#52AD20] font-bold">● ACTIVE</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A3A6AD]">IP Address:</span>
                      <span className="text-white font-mono">{ipAddress}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A3A6AD]">Speed:</span>
                      <span className="text-white font-bold">{selectedPlan?.speed_mbps} Mbps</span>
                    </div>
                  </div>
                </div>

                <Loader2 className="w-8 h-8 animate-spin text-[#3B5998] mx-auto mt-6" />
                <p className="text-[#A3A6AD] text-sm mt-2">Booking your installation technician...</p>
              </motion.div>
            )}

            {/* Step 7: Technician Booked */}
            {currentStep === 'technician_booked' && (
              <motion.div
                key="technician_booked"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="text-center py-12"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.2 }}
                  className="w-24 h-24 bg-[#3B5998] rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <Calendar className="w-14 h-14 text-white" />
                </motion.div>
                <h2 className="text-3xl font-bold text-white mb-4">Technician Booked! 📅</h2>
                <p className="text-[#A3A6AD] mb-6">Your installation is scheduled.</p>
                
                <div className="bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl p-6 max-w-md mx-auto">
                  <div className="space-y-4 text-left">
                    <div>
                      <p className="text-[#A3A6AD] text-sm">Technician</p>
                      <p className="text-white font-bold text-lg">{technicianName}</p>
                    </div>
                    <div>
                      <p className="text-[#A3A6AD] text-sm">Appointment Date</p>
                      <p className="text-white font-bold">
                        {new Date(appointmentDate).toLocaleDateString('en-ZA', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-[#A3A6AD] text-sm">Time Slot</p>
                      <p className="text-white font-bold">{timeSlot}</p>
                    </div>
                    <div className="pt-3 border-t border-[#2a2a2a]">
                      <p className="text-[#A3A6AD] text-sm">Contact Number</p>
                      <p className="text-[#52AD20] font-bold flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        {techContact}
                      </p>
                    </div>
                  </div>
                </div>

                <Loader2 className="w-8 h-8 animate-spin text-[#3B5998] mx-auto mt-6" />
                <p className="text-[#A3A6AD] text-sm mt-2">Arranging router delivery...</p>
              </motion.div>
            )}

            {/* Step 8: Router Delivery */}
            {currentStep === 'router_delivery' && (
              <motion.div
                key="router_delivery"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="text-center py-12"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', delay: 0.2 }}
                  className="w-24 h-24 bg-[#52AD20] rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <Package className="w-14 h-14 text-white" />
                </motion.div>
                <h2 className="text-3xl font-bold text-white mb-4">Router On The Way! 📦</h2>
                <p className="text-[#A3A6AD] mb-6">Your equipment is being delivered.</p>
                
                <div className="bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl p-6 max-w-md mx-auto">
                  <div className="space-y-4 text-left">
                    <div>
                      <p className="text-[#A3A6AD] text-sm">Router Model</p>
                      <p className="text-white font-bold text-lg">{routerModel}</p>
                    </div>
                    <div>
                      <p className="text-[#A3A6AD] text-sm">Tracking Number</p>
                      <p className="text-white font-mono">{trackingNumber}</p>
                    </div>
                    <div>
                      <p className="text-[#A3A6AD] text-sm">Courier</p>
                      <p className="text-white font-bold flex items-center gap-2">
                        <Truck className="w-4 h-4" />
                        {courier}
                      </p>
                    </div>
                    <div className="pt-3 border-t border-[#2a2a2a]">
                      <p className="text-[#A3A6AD] text-sm">Estimated Delivery</p>
                      <p className="text-[#52AD20] font-bold">
                        {new Date(deliveryDate).toLocaleDateString('en-ZA', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })}
                      </p>
                    </div>
                  </div>
                </div>

                <Loader2 className="w-8 h-8 animate-spin text-[#52AD20] mx-auto mt-6" />
                <p className="text-[#A3A6AD] text-sm mt-2">Finalizing your setup...</p>
              </motion.div>
            )}

            {/* Step 9: Complete - Full Summary */}
            {currentStep === 'complete' && (
              <motion.div
                key="complete"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-8"
              >
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, type: 'spring' }}
                  className="w-24 h-24 bg-gradient-to-br from-[#52AD20] to-[#3B5998] rounded-full flex items-center justify-center mx-auto mb-6"
                >
                  <Sparkles className="w-16 h-16 text-white" />
                </motion.div>

                <h2 className="text-4xl font-black text-white mb-2 text-center">
                  Boom! 💥 You're Live on Bioniq!
                </h2>
                <p className="text-xl text-[#A3A6AD] mb-8 text-center">
                  Welcome to Super Service – Fibre & Wireless
                </p>

                {/* Account Details */}
                <div className="bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl p-6 mb-4">
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-[#52AD20]" />
                    Account Details
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-left">
                    <div>
                      <p className="text-[#A3A6AD] text-sm">Account ID</p>
                      <p className="text-white font-bold">{accountId}</p>
                    </div>
                    <div>
                      <p className="text-[#A3A6AD] text-sm">Service ID</p>
                      <p className="text-white font-bold">{serviceId}</p>
                    </div>
                    <div>
                      <p className="text-[#A3A6AD] text-sm">Plan</p>
                      <p className="text-white font-bold">{selectedPlan?.name}</p>
                    </div>
                    <div>
                      <p className="text-[#A3A6AD] text-sm">Monthly Fee</p>
                      <p className="text-[#52AD20] font-bold">R{selectedPlan?.price_zar}</p>
                    </div>
                  </div>
                </div>

                {/* Line Status */}
                <div className="bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl p-6 mb-4">
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <Wifi className="w-5 h-5 text-[#52AD20]" />
                    Connection Status
                  </h3>
                  <div className="grid grid-cols-2 gap-4 text-left">
                    <div>
                      <p className="text-[#A3A6AD] text-sm">Status</p>
                      <p className="text-[#52AD20] font-bold">● ACTIVE</p>
                    </div>
                    <div>
                      <p className="text-[#A3A6AD] text-sm">IP Address</p>
                      <p className="text-white font-mono text-sm">{ipAddress}</p>
                    </div>
                  </div>
                </div>

                {/* Installation Appointment */}
                <div className="bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl p-6 mb-4">
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-[#3B5998]" />
                    Installation Appointment
                  </h3>
                  <div className="space-y-3 text-left">
                    <div className="flex justify-between">
                      <span className="text-[#A3A6AD] text-sm">Technician:</span>
                      <span className="text-white font-bold">{technicianName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A3A6AD] text-sm">Date:</span>
                      <span className="text-white font-bold">
                        {new Date(appointmentDate).toLocaleDateString('en-ZA', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A3A6AD] text-sm">Time:</span>
                      <span className="text-white font-bold">{timeSlot}</span>
                    </div>
                  </div>
                </div>

                {/* Router Delivery */}
                <div className="bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl p-6 mb-6">
                  <h3 className="text-white font-bold mb-4 flex items-center gap-2">
                    <Package className="w-5 h-5 text-[#52AD20]" />
                    Router Delivery
                  </h3>
                  <div className="space-y-3 text-left">
                    <div className="flex justify-between">
                      <span className="text-[#A3A6AD] text-sm">Model:</span>
                      <span className="text-white font-bold">{routerModel}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A3A6AD] text-sm">Courier:</span>
                      <span className="text-white font-bold">{courier}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A3A6AD] text-sm">Tracking:</span>
                      <span className="text-white font-mono text-xs">{trackingNumber}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#A3A6AD] text-sm">Delivery:</span>
                      <span className="text-[#52AD20] font-bold">
                        {new Date(deliveryDate).toLocaleDateString('en-ZA', { month: 'short', day: 'numeric' })}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Support Info */}
                <div className="text-center bg-gradient-to-r from-[#3B5998]/10 to-[#52AD20]/10 border border-[#3B5998]/20 rounded-xl p-6">
                  <p className="text-white font-bold mb-2">24/7 Support Available</p>
                  <p className="text-[#A3A6AD] text-sm mb-3">
                    Need help? We're here for you quick-quick!
                  </p>
                  <div className="flex items-center justify-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-[#52AD20]" />
                      <span className="text-white">087 135 3676</span>
                    </div>
                    <div className="text-[#A3A6AD]">•</div>
                    <div className="text-white">bioniq.co.za</div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
};

export default OneClickRegistration;
