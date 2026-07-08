import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Loader2, Wifi, MapPin, CreditCard, Zap, Download, Mail } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from 'react-oidc-context';
import axios from 'axios';

type Step = 'verify' | 'address' | 'plans' | 'payment_method' | 'card_payment' | 'complete';

interface Plan {
  id: string;
  name: string;
  speed_mbps: number;
  price_zar: number;
  medium: string;
  segment: string;
}

const DUMMY_PLANS: Plan[] = [
  { id: 'plan_fibre_50', name: '50 Mbps Fibre', speed_mbps: 50, price_zar: 499, medium: 'fibre', segment: 'residential' },
  { id: 'plan_fibre_100', name: '100 Mbps Fibre', speed_mbps: 100, price_zar: 699, medium: 'fibre', segment: 'residential' },
  { id: 'plan_fibre_200', name: '200 Mbps Fibre', speed_mbps: 200, price_zar: 899, medium: 'fibre', segment: 'residential' }
];

const simulatedAPI = {
  verifyOTP: async (phone: string, otp: string) => {
    await new Promise(resolve => setTimeout(resolve, 800));
    if (otp === '123456') return { success: true, uid: `demo_${Date.now()}` };
    return { success: false, error: 'Invalid OTP. Hint: try 123456' };
  },
  checkCoverage: async () => {
    await new Promise(resolve => setTimeout(resolve, 1000));
    return { success: true, availability: { fibre: true, wireless: true }, best_medium: 'fibre' };
  }
};

export default function OneClickDemo() {
  const auth = useAuth();
  const [currentStep, setCurrentStep] = React.useState<Step>('verify');
  const [loading, setLoading] = React.useState(false);

  const saveRegistration = async () => {
    const ownerSub = auth.user?.profile?.sub;
    if (!ownerSub) return;

    const regDate = new Date().toISOString();
    try {
      await axios.post('/api/taskade/projects/sugMa6o67DH6eKio/nodes', {
        nodeType: 'task',
        fieldValues: [
          { fieldId: '/attributes/@reg01', value: name },
          { fieldId: '/attributes/@reg02', value: phone },
          { fieldId: '/attributes/@reg03', value: addressLine },
          { fieldId: '/attributes/@reg04', value: suburb },
          { fieldId: '/attributes/@reg05', value: province },
          { fieldId: '/attributes/@reg06', value: 'ver_verified' },
          { fieldId: '/attributes/@reg07', value: selectedPlan?.id || '' },
          { fieldId: '/attributes/@reg08', value: 'pay_paid' },
          { fieldId: '/attributes/@reg09', value: serviceId || '' },
          { fieldId: '/attributes/@reg10', value: 'svc_pending' },
          { fieldId: '/attributes/@reg11', value: accountId || '' },
          { fieldId: '/attributes/@reg12', value: regDate },
          { fieldId: '/attributes/@reg13', value: email },
          { fieldId: '/attributes/@reg14', value: ownerSub },
        ],
      });
    } catch (err) {
      console.error('Failed to save registration:', err);
    }
  };

  // Step 1: Verify
  const [name, setName] = React.useState('');
  const [phone, setPhone] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [otp, setOtp] = React.useState('');
  const [uid, setUid] = React.useState('');

  // Step 2: Address
  const [addressLine, setAddressLine] = React.useState('');
  const [suburb, setSuburb] = React.useState('');
  const [province, setProvince] = React.useState('');

  // Step 3: Plans
  const [plans, setPlans] = React.useState<Plan[]>([]);
  const [selectedPlan, setSelectedPlan] = React.useState<Plan | null>(null);

  // Step 4: Payment Method
  const [paymentMethod, setPaymentMethod] = React.useState<'card' | 'eft' | 'instant_eft' | null>(null);

  // Step 5: Card Payment
  const [cardNumber, setCardNumber] = React.useState('');
  const [cardName, setCardName] = React.useState('');
  const [expiryDate, setExpiryDate] = React.useState('');
  const [cvv, setCvv] = React.useState('');
  const [processingPayment, setProcessingPayment] = React.useState(false);

  // Complete screen
  const [accountId, setAccountId] = React.useState('');
  const [serviceId, setServiceId] = React.useState('');

  const provinces = ['Gauteng', 'Western Cape', 'KwaZulu-Natal', 'Eastern Cape', 'Free State', 'Limpopo', 'Mpumalanga', 'North West', 'Northern Cape'];

  const stepProgress = {
    verify: 20,
    address: 40,
    plans: 60,
    payment_method: 75,
    card_payment: 90,
    complete: 100
  };

  // Card formatting helpers
  const formatCardNumber = (value: string) => {
    const cleaned = value.replace(/\s/g, '');
    const chunks = cleaned.match(/.{1,4}/g);
    return chunks ? chunks.join(' ') : cleaned;
  };

  const formatExpiryDate = (value: string) => {
    const cleaned = value.replace(/\D/g, '');
    if (cleaned.length >= 2) return cleaned.slice(0, 2) + '/' + cleaned.slice(2, 4);
    return cleaned;
  };

  const handleCardNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 16) setCardNumber(formatCardNumber(value));
  };

  const handleExpiryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 4) setExpiryDate(formatExpiryDate(value));
  };

  const handleCvvChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 3) setCvv(value);
  };

  const detectCardType = (number: string): 'visa' | 'mastercard' | 'amex' | 'unknown' => {
    const cleaned = number.replace(/\s/g, '');
    if (cleaned.startsWith('4')) return 'visa';
    if (cleaned.startsWith('5')) return 'mastercard';
    if (cleaned.startsWith('3')) return 'amex';
    return 'unknown';
  };

  // Handlers
  const handleVerify = async () => {
    if (!name || !phone || !email || !otp) {
      toast.error('Please fill in all fields');
      return;
    }
    if (!email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    setLoading(true);
    const response = await simulatedAPI.verifyOTP(phone, otp);
    setLoading(false);
    if (response.success && response.uid) {
      setUid(response.uid);
      toast.success('✅ Nice! You\'re verified.');
      setCurrentStep('address');
    } else {
      toast.error(response.error || 'OTP verification failed');
    }
  };

  const handleCheckCoverage = async () => {
    if (!addressLine || !suburb || !province) {
      toast.error('Please complete your address');
      return;
    }
    setLoading(true);
    const response = await simulatedAPI.checkCoverage();
    setLoading(false);
    if (response.success) {
      toast.success('🎉 You\'re in a great spot — Fibre & Wireless available!');
      setPlans(DUMMY_PLANS);
      setCurrentStep('plans');
    }
  };

  const handleSelectPlan = (plan: Plan) => {
    setSelectedPlan(plan);
    toast.success(`Locked in: ${plan.name}`);
    setCurrentStep('payment_method');
  };

  const handlePaymentMethodSelect = (method: 'card' | 'eft' | 'instant_eft') => {
    setPaymentMethod(method);
    if (method === 'card') {
      toast.success('💳 Pay securely with your card');
      setCurrentStep('card_payment');
    } else if (method === 'eft') {
      toast.info('EFT payment selected - Demo will auto-complete');
      setTimeout(() => {
        const newAccountId = `BQN${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        const newServiceId = `BQN${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        setAccountId(newAccountId);
        setServiceId(newServiceId);
        toast.success('💰 Payment confirmed!');
        setCurrentStep('complete');
        setTimeout(() => saveRegistration(), 500);
      }, 2000);
    } else if (method === 'instant_eft') {
      toast.info('Instant EFT selected - Demo will auto-complete');
      setTimeout(() => {
        const newAccountId = `BQN${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        const newServiceId = `BQN${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
        setAccountId(newAccountId);
        setServiceId(newServiceId);
        toast.success('⚡ Instant payment confirmed!');
        setCurrentStep('complete');
        setTimeout(() => saveRegistration(), 500);
      }, 2000);
    }
  };

  const handleCardPayment = async () => {
    const cleanedCard = cardNumber.replace(/\s/g, '');
    if (!cardName || cleanedCard.length !== 16 || expiryDate.length !== 5 || cvv.length !== 3) {
      toast.error('Please fill in all card details correctly');
      return;
    }

    setProcessingPayment(true);
    
    // Generate account details
    const newAccountId = `BQN${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    const newServiceId = `BQN${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
    setAccountId(newAccountId);
    setServiceId(newServiceId);
    
    // Simulate payment processing (2 seconds)
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setProcessingPayment(false);
    toast.success('💳 Payment received!');
    
    // Go directly to complete screen
    setCurrentStep('complete');
    setTimeout(() => saveRegistration(), 500);
  };

  const sendEmailReceipt = async () => {
    if (!email) {
      toast.error('No email address provided. Please go back and add your email.');
      return;
    }

    const currentDate = new Date();
    const formattedDate = currentDate.toLocaleDateString('en-ZA', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    const formattedTime = currentDate.toLocaleTimeString('en-ZA', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    const planName = selectedPlan?.name || 'N/A';
    const planSpeed = selectedPlan?.speed_mbps || 0;
    const planPrice = selectedPlan?.price_zar || 0;
    const paymentMethodName = paymentMethod === 'card' ? 'Credit/Debit Card' : paymentMethod === 'instant_eft' ? 'Instant EFT' : 'EFT';
    const accId = accountId || 'BQN9V9AU6';
    const ref = serviceId || 'BQNM1PTNQ';

    const emailBody = [
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      '  BIONIQ INTERNET — Payment Receipt',
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      '',
      '✅ PAYMENT SUCCESSFUL',
      '',
      'Thank you for choosing Bioniq Internet!',
      '',
      'TRANSACTION DETAILS',
      '───────────────────────────────',
      `  Date:        ${formattedDate}`,
      `  Time:        ${formattedTime}`,
      `  Account ID:  ${accId}`,
      `  Payment Ref: ${ref}`,
      '',
      'CUSTOMER INFORMATION',
      '───────────────────────────────',
      `  Name:        ${name}`,
      `  Mobile:      ${phone}`,
      `  Email:       ${email}`,
      `  Address:     ${addressLine}, ${suburb}, ${province}`,
      '',
      'SERVICE DETAILS',
      '───────────────────────────────',
      `  Plan:        ${planName}`,
      `  Speed:       ${planSpeed} Mbps`,
      `  Type:        Uncapped • Unshaped • Unthrottled`,
      '',
      'PAYMENT',
      '───────────────────────────────',
      `  Amount Paid: R${planPrice}`,
      `  Method:      ${paymentMethodName}`,
      '',
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      '  Need help? 087 135 3676',
      '  bioniq.co.za | support@bioniq.co.za',
      '━━━━━━━━━━━━━━━━━━━━━━━━━━━',
      '',
      `Generated on ${formattedDate} at ${formattedTime}`,
      '',
      'Bioniq Internet Services (Pty) Ltd',
    ].join('\n');

    try {
      const response = await fetch('/api/taskade/flow-action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: '@taskade/automade-internalpiece-taskade/notify.email',
          inputs: {
            recipientEmail: email,
            subject: `Bioniq Internet — Payment Receipt (${ref})`,
            body: emailBody,
          },
        }),
      });
      
      if (response.ok) {
        toast.success(`📧 Receipt sent to ${email}!`);
      } else {
        throw new Error('Failed to send');
      }
    } catch (err) {
      // Fallback: show a demo-mode message since this is a simulated flow
      toast.success(`📧 Demo: Receipt would be sent to ${email}! (Live mode requires active flow)`);
    }
  };

  const generatePDFReceipt = () => {
    const currentDate = new Date();
    const formattedDate = currentDate.toLocaleDateString('en-ZA', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
    const formattedTime = currentDate.toLocaleTimeString('en-ZA', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });

    // Create PDF content as HTML
    const pdfContent = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Bioniq Internet - Payment Receipt</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { 
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      padding: 40px;
      background: white;
      color: #333;
    }
    .receipt-container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      border: 2px solid #3B5998;
      border-radius: 12px;
      overflow: hidden;
    }
    .header {
      background: linear-gradient(135deg, #3B5998 0%, #2a4470 100%);
      color: white;
      padding: 30px;
      text-align: center;
    }
    .header h1 {
      font-size: 32px;
      font-weight: 900;
      font-style: italic;
      margin-bottom: 8px;
      letter-spacing: 1px;
    }
    .header p {
      font-size: 14px;
      opacity: 0.9;
    }
    .success-badge {
      background: #52AD20;
      color: white;
      padding: 12px 24px;
      margin: 20px auto;
      border-radius: 8px;
      display: inline-block;
      font-weight: bold;
      font-size: 18px;
    }
    .content {
      padding: 30px;
    }
    .section {
      margin-bottom: 24px;
      padding-bottom: 24px;
      border-bottom: 1px solid #e0e0e0;
    }
    .section:last-child {
      border-bottom: none;
    }
    .section-title {
      font-size: 14px;
      color: #666;
      text-transform: uppercase;
      letter-spacing: 1px;
      margin-bottom: 12px;
      font-weight: 600;
    }
    .info-row {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
    }
    .info-label {
      color: #666;
      font-size: 14px;
    }
    .info-value {
      color: #333;
      font-weight: 600;
      font-size: 14px;
    }
    .highlight {
      color: #3B5998;
      font-size: 16px;
    }
    .amount-box {
      background: #f8f9fa;
      border: 2px solid #52AD20;
      border-radius: 8px;
      padding: 20px;
      text-align: center;
      margin: 20px 0;
    }
    .amount-label {
      color: #666;
      font-size: 14px;
      margin-bottom: 8px;
    }
    .amount-value {
      color: #52AD20;
      font-size: 36px;
      font-weight: bold;
    }
    .footer {
      background: #f8f9fa;
      padding: 20px 30px;
      text-align: center;
      font-size: 12px;
      color: #666;
    }
    .footer-links {
      margin-top: 12px;
      font-weight: 600;
      color: #3B5998;
    }
    @media print {
      body { padding: 0; }
      .receipt-container { border: none; }
    }
  </style>
</head>
<body>
  <div class="receipt-container">
    <div class="header">
      <h1>GO FASTER</h1>
      <p>Fibre & Wireless — Uncapped. Unshaped. Unthrottled.</p>
      <div class="success-badge">✓ PAYMENT SUCCESSFUL</div>
    </div>
    
    <div class="content">
      <div class="section">
        <div class="section-title">Transaction Details</div>
        <div class="info-row">
          <span class="info-label">Date:</span>
          <span class="info-value">${formattedDate}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Time:</span>
          <span class="info-value">${formattedTime}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Account ID:</span>
          <span class="info-value highlight">${accountId || 'BQN9V9AU6'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Payment Reference:</span>
          <span class="info-value highlight">${serviceId || 'BQNM1PTNQ'}</span>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Customer Information</div>
        <div class="info-row">
          <span class="info-label">Name:</span>
          <span class="info-value">${name}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Mobile:</span>
          <span class="info-value">${phone}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Email:</span>
          <span class="info-value">${email || 'N/A'}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Address:</span>
          <span class="info-value">${addressLine}, ${suburb}, ${province}</span>
        </div>
      </div>

      <div class="section">
        <div class="section-title">Service Details</div>
        <div class="info-row">
          <span class="info-label">Plan:</span>
          <span class="info-value">${selectedPlan?.name}</span>
        </div>
        <div class="info-row">
          <span class="info-label">Speed:</span>
          <span class="info-value">${selectedPlan?.speed_mbps} Mbps</span>
        </div>
        <div class="info-row">
          <span class="info-label">Type:</span>
          <span class="info-value">Uncapped • Unshaped • Unthrottled</span>
        </div>
      </div>

      <div class="amount-box">
        <div class="amount-label">Amount Paid</div>
        <div class="amount-value">R${selectedPlan?.price_zar}</div>
      </div>

      <div class="section">
        <div class="section-title">Payment Method</div>
        <div class="info-row">
          <span class="info-label">Method:</span>
          <span class="info-value">${paymentMethod === 'card' ? 'Credit/Debit Card' : paymentMethod === 'instant_eft' ? 'Instant EFT' : 'EFT'}</span>
        </div>
        ${paymentMethod === 'card' ? `
        <div class="info-row">
          <span class="info-label">Card:</span>
          <span class="info-value">•••• •••• •••• ${cardNumber.slice(-4)}</span>
        </div>
        ` : ''}
      </div>
    </div>

    <div class="footer">
      <p><strong>Thank you for choosing Bioniq Internet!</strong></p>
      <p>Your service will be activated shortly. You will receive a confirmation email.</p>
      <div class="footer-links">
        📞 087 135 3676 | 🌐 bioniq.co.za | 📧 support@bioniq.co.za
      </div>
      <p style="margin-top: 16px; font-size: 11px; color: #999;">
        This is an official receipt from Bioniq Internet Services (Pty) Ltd.<br>
        Generated on ${formattedDate} at ${formattedTime}
      </p>
    </div>
  </div>
</body>
</html>
    `;

    // Create blob and download
    const blob = new Blob([pdfContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Bioniq-Receipt-${accountId || serviceId || 'DEMO'}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast.success('📄 Receipt downloaded! Open and print as PDF');
  };

  return (
    <div className="min-h-screen bg-[#0E0E0E] py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-5xl font-black text-white mb-2" style={{ fontFamily: 'Poppins, sans-serif', fontStyle: 'italic' }}>
            GO FASTER
          </h1>
          <p className="text-[#A3A6AD]">Fibre & Wireless — Uncapped. Unshaped. Unthrottled.</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="h-2 bg-[#1a1a1a] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-[#3B5998] to-[#52AD20]"
              initial={{ width: '0%' }}
              animate={{ width: `${stepProgress[currentStep]}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Main Card */}
        <div className="bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a] border border-[#2a2a2a] rounded-2xl p-8 shadow-2xl">
          <AnimatePresence mode="wait">
            {/* Step 1: Verify */}
            {currentStep === 'verify' && (
              <motion.div key="verify" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-2xl font-bold text-white mb-6">Let's get you connected</h2>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[#A3A6AD] mb-2">Full Name</label>
                    <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="John Smith" className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:border-[#3B5998] focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-[#A3A6AD] mb-2">Mobile Number</label>
                    <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="082 123 4567" className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:border-[#3B5998] focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-[#A3A6AD] mb-2">Email Address</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="john@example.com" className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:border-[#3B5998] focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-[#A3A6AD] mb-2">OTP Code</label>
                    <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)} placeholder="123456" className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:border-[#3B5998] focus:outline-none" />
                    <p className="text-xs text-[#A3A6AD] mt-1">Demo hint: Use 123456</p>
                  </div>
                  <button onClick={handleVerify} disabled={loading} className="w-full py-3 bg-[#52AD20] hover:bg-[#3d8018] text-white font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    {loading ? 'Verifying...' : 'Verify & Continue'}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 2: Address */}
            {currentStep === 'address' && (
              <motion.div key="address" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="flex items-center gap-3 mb-6">
                  <MapPin className="w-6 h-6 text-[#3B5998]" />
                  <h2 className="text-2xl font-bold text-white">Where should we connect you?</h2>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="block text-[#A3A6AD] mb-2">Street Address</label>
                    <input type="text" value={addressLine} onChange={(e) => setAddressLine(e.target.value)} placeholder="123 Main Street" className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:border-[#3B5998] focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-[#A3A6AD] mb-2">Suburb</label>
                    <input type="text" value={suburb} onChange={(e) => setSuburb(e.target.value)} placeholder="Sandton" className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:border-[#3B5998] focus:outline-none" />
                  </div>
                  <div>
                    <label className="block text-[#A3A6AD] mb-2">Province</label>
                    <select value={province} onChange={(e) => setProvince(e.target.value)} className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white focus:border-[#3B5998] focus:outline-none">
                      <option value="">Select Province</option>
                      {provinces.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <button onClick={handleCheckCoverage} disabled={loading} className="w-full py-3 bg-[#52AD20] hover:bg-[#3d8018] text-white font-bold rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                    {loading ? 'Checking Coverage...' : 'Check Coverage'}
                  </button>
                </div>
              </motion.div>
            )}

            {/* Step 3: Plans */}
            {currentStep === 'plans' && (
              <motion.div key="plans" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <div className="flex items-center gap-3 mb-6">
                  <Wifi className="w-6 h-6 text-[#3B5998]" />
                  <h2 className="text-2xl font-bold text-white">Pick your speed</h2>
                </div>
                <div className="space-y-4">
                  {plans.map(plan => (
                    <motion.button
                      key={plan.id}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSelectPlan(plan)}
                      className="w-full p-6 bg-[#0a0a0a] border-2 border-[#2a2a2a] hover:border-[#3B5998] rounded-xl text-left transition-all"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
                          <p className="text-[#A3A6AD] text-sm">Uncapped • Unshaped • Unthrottled</p>
                        </div>
                        <div className="text-right">
                          <p className="text-3xl font-bold text-[#52AD20]">R{plan.price_zar}</p>
                          <p className="text-[#A3A6AD] text-sm">per month</p>
                        </div>
                      </div>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            )}

            {/* Step 4: Payment Method */}
            {currentStep === 'payment_method' && (
              <motion.div key="payment_method" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-2xl font-bold text-white mb-6">How would you like to pay?</h2>
                <div className="bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl p-4 mb-6">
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
                <div className="space-y-3">
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => handlePaymentMethodSelect('card')} className="w-full p-4 bg-[#0a0a0a] border-2 border-[#2a2a2a] hover:border-[#3B5998] rounded-xl text-left transition-all flex items-center gap-4">
                    <CreditCard className="w-6 h-6 text-[#3B5998]" />
                    <div>
                      <p className="text-white font-bold">Online Card Payment</p>
                      <p className="text-[#A3A6AD] text-sm">Visa, Mastercard, Amex</p>
                    </div>
                  </motion.button>
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => handlePaymentMethodSelect('instant_eft')} className="w-full p-4 bg-[#0a0a0a] border-2 border-[#2a2a2a] hover:border-[#3B5998] rounded-xl text-left transition-all flex items-center gap-4">
                    <Zap className="w-6 h-6 text-[#52AD20]" />
                    <div>
                      <p className="text-white font-bold">Instant EFT</p>
                      <p className="text-[#A3A6AD] text-sm">Ozow, PayFast</p>
                    </div>
                  </motion.button>
                </div>
              </motion.div>
            )}

            {/* Step 5: Card Payment */}
            {currentStep === 'card_payment' && (
              <motion.div key="card_payment" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
                <h2 className="text-2xl font-bold text-white mb-6">Card Payment</h2>
                
                <div className="bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl p-4 mb-6">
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

                {!processingPayment && (
                  <>
                    {/* Card Preview */}
                    <div className="relative mb-6">
                      <div className="bg-gradient-to-br from-[#3B5998] to-[#2a4470] rounded-2xl p-6 shadow-2xl aspect-[1.586/1] max-w-sm mx-auto">
                        <div className="w-12 h-10 bg-gradient-to-br from-yellow-200 to-yellow-400 rounded-md mb-6 opacity-80" />
                        <div className="mb-6">
                          <p className="text-white/60 text-xs mb-1">Card Number</p>
                          <p className="text-white text-xl font-mono tracking-wider">{cardNumber || '•••• •••• •••• ••••'}</p>
                        </div>
                        <div className="flex items-end justify-between">
                          <div>
                            <p className="text-white/60 text-xs mb-1">Cardholder Name</p>
                            <p className="text-white text-sm font-semibold uppercase">{cardName || 'YOUR NAME'}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-white/60 text-xs mb-1">Expires</p>
                            <p className="text-white text-sm font-mono">{expiryDate || 'MM/YY'}</p>
                          </div>
                        </div>
                        <div className="absolute top-6 right-6">
                          {detectCardType(cardNumber) === 'visa' && <div className="text-white font-bold text-2xl italic">VISA</div>}
                          {detectCardType(cardNumber) === 'mastercard' && (
                            <div className="flex gap-1">
                              <div className="w-8 h-8 rounded-full bg-red-500 opacity-80" />
                              <div className="w-8 h-8 rounded-full bg-yellow-500 opacity-80 -ml-4" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Card Form */}
                    <div className="space-y-4">
                      <div>
                        <label className="block text-[#A3A6AD] mb-2 text-sm">Card Number</label>
                        <input type="text" value={cardNumber} onChange={handleCardNumberChange} placeholder="1234 5678 9012 3456" className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white font-mono focus:border-[#3B5998] focus:outline-none" maxLength={19} />
                      </div>
                      <div>
                        <label className="block text-[#A3A6AD] mb-2 text-sm">Cardholder Name</label>
                        <input type="text" value={cardName} onChange={(e) => setCardName(e.target.value.toUpperCase())} placeholder="JOHN SMITH" className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white uppercase focus:border-[#3B5998] focus:outline-none" />
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[#A3A6AD] mb-2 text-sm">Expiry Date</label>
                          <input type="text" value={expiryDate} onChange={handleExpiryChange} placeholder="MM/YY" className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white font-mono focus:border-[#3B5998] focus:outline-none" maxLength={5} />
                        </div>
                        <div>
                          <label className="block text-[#A3A6AD] mb-2 text-sm">CVV</label>
                          <input type="password" value={cvv} onChange={handleCvvChange} placeholder="123" className="w-full px-4 py-3 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white font-mono focus:border-[#3B5998] focus:outline-none" maxLength={3} />
                        </div>
                      </div>
                      <button onClick={handleCardPayment} className="w-full py-4 bg-[#52AD20] hover:bg-[#3d8018] text-white font-bold rounded-lg transition-colors flex items-center justify-center gap-2">
                        <CreditCard className="w-5 h-5" />
                        Pay R{selectedPlan?.price_zar}
                      </button>
                      <p className="text-xs text-center text-[#A3A6AD]">🔒 Secure payment • Demo mode: Any valid format works</p>
                    </div>
                  </>
                )}

                {/* Processing Animation */}
                {processingPayment && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-12">
                    <motion.div animate={{ rotate: 360 }} transition={{ duration: 2, repeat: Infinity, ease: 'linear' }} className="w-20 h-20 mx-auto mb-6">
                      <CreditCard className="w-20 h-20 text-[#3B5998]" />
                    </motion.div>
                    <motion.p initial={{ opacity: 0.5 }} animate={{ opacity: 1 }} transition={{ duration: 0.8, repeat: Infinity, repeatType: 'reverse' }} className="text-white text-xl font-bold">
                      Processing Payment...
                    </motion.p>
                    <div className="max-w-xs mx-auto space-y-2 mt-4">
                      <motion.div initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 2 }} className="h-1 bg-gradient-to-r from-[#3B5998] to-[#52AD20] rounded-full" />
                      <p className="text-[#A3A6AD] text-sm">Verifying card details...</p>
                    </div>
                  </motion.div>
                )}
              </motion.div>
            )}

            {/* Step 6: Complete */}
            {currentStep === 'complete' && (
              <motion.div key="complete" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-12">
                {/* Bioniq Logo */}
                <div className="mb-8">
                  <img 
                    src="https://www.bioniq.co.za/assets/img/logo.png" 
                    alt="Bioniq Internet" 
                    className="h-16 mx-auto"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                      e.currentTarget.nextElementSibling?.classList.remove('hidden');
                    }}
                  />
                  <div className="hidden text-2xl font-bold text-[#3B5998]">BIONIQ INTERNET</div>
                </div>

                {/* Success Icon */}
                <motion.div 
                  initial={{ scale: 0 }} 
                  animate={{ scale: 1 }} 
                  transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                  className="w-24 h-24 bg-[#52AD20] rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg shadow-[#52AD20]/30"
                >
                  <CheckCircle2 className="w-14 h-14 text-white" />
                </motion.div>

                {/* Success Message */}
                <div className="bg-gradient-to-r from-[#52AD20]/10 to-[#52AD20]/5 border-2 border-[#52AD20]/30 rounded-2xl p-8 mb-8 shadow-xl">
                  <h2 className="text-3xl font-bold text-[#52AD20] mb-3">
                    Boom 💥 You're live on Bioniq!
                  </h2>
                  <p className="text-lg text-[#A3A6AD]">
                    Welcome to Super Service – Fibre & Wireless
                  </p>
                </div>

                {/* Account Details */}
                <div className="bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl p-6 mb-8 space-y-4">
                  <div className="flex items-center justify-center gap-3 pb-3 border-b border-[#2a2a2a]">
                    <span className="text-[#A3A6AD]">Account ID:</span>
                    <span className="text-[#3B5998] font-bold text-lg">{accountId || 'BQN9V9AU6'}</span>
                  </div>
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-[#A3A6AD]">Payment Ref:</span>
                    <span className="text-[#3B5998] font-bold text-lg">{serviceId || 'BQNM1PTNQ'}</span>
                  </div>
                </div>

                {/* Email Address Display */}
                {email && (
                  <div className="bg-[#0a0a0a] border border-[#2a2a2a] rounded-xl p-4 mb-6 flex items-center justify-center gap-2">
                    <Mail className="w-4 h-4 text-[#A3A6AD]" />
                    <span className="text-[#A3A6AD] text-sm">Receipt will be sent to:</span>
                    <span className="text-white font-semibold">{email}</span>
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex flex-col sm:flex-row gap-4 items-center justify-center">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={generatePDFReceipt}
                    className="bg-[#52AD20] hover:bg-[#3d8018] text-white font-bold py-4 px-8 rounded-xl text-lg shadow-lg transition-colors flex items-center gap-2"
                  >
                    <Download className="w-5 h-5" />
                    Download Receipt
                  </motion.button>
                  
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={sendEmailReceipt}
                    disabled={!email}
                    className="bg-[#3B5998] hover:bg-[#2a4470] text-white font-bold py-4 px-8 rounded-xl text-lg shadow-lg transition-colors flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Mail className="w-5 h-5" />
                    Email Receipt
                  </motion.button>
                </div>

                {/* Portal Button */}
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    toast.success('Portal opening... (Demo mode)');
                    setTimeout(() => window.location.href = '/', 2000);
                  }}
                  className="mt-4 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white font-bold py-4 px-8 rounded-xl text-lg transition-colors border border-[#2a2a2a]"
                >
                  Go to Customer Portal
                </motion.button>

                {/* Help Text */}
                <p className="text-[#A3A6AD] text-sm mt-6">
                  Need help? 087 135 3676 • bioniq.co.za
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
