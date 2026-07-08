import * as React from 'react';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, CheckCircle2, AlertCircle, Star, ArrowLeft, Search, Filter, ChevronUp, ChevronDown, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import BioniqSupportChat from '../components/BioniqSupportChat';
import { toast } from 'sonner';
import axios from 'axios';

interface Registration {
  id: string;
  name: string;
  phone: string;
  email: string;
  suburb: string;
  province: string;
  planId: string;
  paymentStatus: string;
  paymentRef: string;
  serviceStatus: string;
  accountId: string;
  regDate: string;
}

interface Ticket {
  id: string;
  customerName: string;
  priority: string;
  status: string;
  rating: number;
}

type SortField = 'name' | 'regDate' | 'province' | 'serviceStatus' | 'paymentStatus';
type SortDir = 'asc' | 'desc';

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  svc_active: { label: 'Active', color: 'bg-[#52AD20]/20 text-[#52AD20]' },
  svc_pending: { label: 'Pending', color: 'bg-yellow-500/20 text-yellow-400' },
  svc_failed: { label: 'Failed', color: 'bg-red-500/20 text-red-400' },
  pay_paid: { label: 'Paid', color: 'bg-[#52AD20]/20 text-[#52AD20]' },
  pay_pending: { label: 'Unpaid', color: 'bg-yellow-500/20 text-yellow-400' },
  pay_failed: { label: 'Failed', color: 'bg-red-500/20 text-red-400' },
  ver_verified: { label: 'Verified', color: 'bg-[#52AD20]/20 text-[#52AD20]' },
  ver_pending: { label: 'OTP Pending', color: 'bg-yellow-500/20 text-yellow-400' },
  ver_failed: { label: 'Failed', color: 'bg-red-500/20 text-red-400' },
};

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const [registrations, setRegistrations] = React.useState<Registration[]>([]);
  const [tickets, setTickets] = React.useState<Ticket[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [statusFilter, setStatusFilter] = React.useState<string>('all');
  const [paymentFilter, setPaymentFilter] = React.useState<string>('all');
  const [sortField, setSortField] = React.useState<SortField>('regDate');
  const [sortDir, setSortDir] = React.useState<SortDir>('desc');
  const [showFilters, setShowFilters] = React.useState(false);

  React.useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const regResponse = await axios.get('/api/taskade/projects/sugMa6o67DH6eKio/nodes');
      const regNodes = regResponse.data.payload.nodes;
      
      const regs: Registration[] = regNodes.map((node: any) => ({
        id: node.id,
        name: node.fieldValues['/attributes/@reg01'] || 'Unknown',
        phone: node.fieldValues['/attributes/@reg02'] || 'N/A',
        email: node.fieldValues['/attributes/@reg13'] || 'N/A',
        suburb: node.fieldValues['/attributes/@reg04'] || 'N/A',
        province: node.fieldValues['/attributes/@reg05'] || 'N/A',
        planId: node.fieldValues['/attributes/@reg07'] || 'N/A',
        paymentStatus: node.fieldValues['/attributes/@reg08'] || 'pay_pending',
        paymentRef: node.fieldValues['/attributes/@reg09'] || 'N/A',
        serviceStatus: node.fieldValues['/attributes/@reg10'] || 'svc_pending',
        accountId: node.fieldValues['/attributes/@reg11'] || 'N/A',
        regDate: node.fieldValues['/attributes/@reg12'] || '',
      }));

      setRegistrations(regs);

      const ticketResponse = await axios.get('/api/taskade/projects/XojRvryg8Va4jZQS/nodes');
      const ticketNodes = ticketResponse.data.payload.nodes;
      
      const tix: Ticket[] = ticketNodes.map((node: any) => ({
        id: node.id,
        customerName: node.fieldValues['/attributes/@tkt01'] || 'Unknown',
        priority: node.fieldValues['/attributes/@tkt04'] || 'pri_low',
        status: node.fieldValues['/attributes/@tkt05'] || 'sta_new',
        rating: node.fieldValues['/attributes/@tkt06'] || 0
      }));

      setTickets(tix);
      setLoading(false);
    } catch (error) {
      console.error('Failed to fetch data:', error);
      setLoading(false);
    }
  };

  const activeCount = registrations.filter(r => r.serviceStatus === 'svc_active').length;
  const pendingCount = registrations.filter(r => r.serviceStatus === 'svc_pending').length;
  const hasAvgRating = tickets.length > 0;
  const avgRating = hasAvgRating
    ? (tickets.reduce((sum, t) => sum + t.rating, 0) / tickets.length).toFixed(1)
    : '0.0';

  const chartData = [
    { name: 'Active', value: activeCount },
    { name: 'Pending', value: pendingCount },
    { name: 'Tickets', value: tickets.length },
  ];

  const statusBadge = (key: string) => {
    const s = STATUS_MAP[key];
    if (!s) return <span className="px-2 py-0.5 rounded-full text-xs bg-gray-500/20 text-gray-400">{key}</span>;
    return <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${s.color}`}>{s.label}</span>;
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir(sortDir === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDir('asc');
    }
  };

  const SortIcon = ({ field }: { field: SortField }) => {
    const isActive = sortField === field;
    return (
      <span className="inline-flex flex-col ml-1">
        <ChevronUp className={`w-3 h-3 -mb-0.5 ${isActive && sortDir === 'asc' ? 'text-white' : 'text-[#555]'}`} />
        <ChevronDown className={`w-3 h-3 ${isActive && sortDir === 'desc' ? 'text-white' : 'text-[#555]'}`} />
      </span>
    );
  };

  const filteredRegs = registrations
    .filter(r => {
      const q = searchQuery.toLowerCase();
      const matchesSearch = !q || r.name.toLowerCase().includes(q) || r.phone.includes(q) || r.email.toLowerCase().includes(q) || r.accountId.toLowerCase().includes(q);
      const matchesStatus = statusFilter === 'all' || r.serviceStatus === statusFilter;
      const matchesPayment = paymentFilter === 'all' || r.paymentStatus === paymentFilter;
      return matchesSearch && matchesStatus && matchesPayment;
    })
    .sort((a, b) => {
      const dir = sortDir === 'asc' ? 1 : -1;
      const aVal = (a[sortField] || '').toString().toLowerCase();
      const bVal = (b[sortField] || '').toString().toLowerCase();
      return aVal > bVal ? dir : aVal < bVal ? -dir : 0;
    });

  const hasFilters = searchQuery || statusFilter !== 'all' || paymentFilter !== 'all';

  return (
    <div className="min-h-screen bg-[#0E0E0E] p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-[#A3A6AD] hover:text-white transition-colors mb-4"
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
              <h1 className="text-4xl font-bold italic text-[#3B5998]">Admin Dashboard</h1>
              <p className="text-[#A3A6AD] text-sm mt-1">Monitor registrations and service metrics</p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {([
            { icon: Users, label: 'Total Registrations', value: registrations.length, color: 'text-[#3B5998]' },
            { icon: CheckCircle2, label: 'Active Services', value: activeCount, color: 'text-[#52AD20]' },
            { icon: AlertCircle, label: 'Pending Activation', value: pendingCount, color: 'text-yellow-400' },
            { icon: Star, label: 'Avg CSAT Rating', value: avgRating, color: 'text-[#52AD20]' },
          ]).map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-6"
            >
              <div className="flex items-center gap-3 mb-2">
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
                <div className="text-[#A3A6AD] text-sm">{stat.label}</div>
              </div>
              <div className="text-white font-bold text-3xl">{stat.value}</div>
            </motion.div>
          ))}
        </div>

        {/* Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-8 mb-8"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Overview</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#ffffff10" />
              <XAxis dataKey="name" stroke="#A3A6AD" />
              <YAxis stroke="#A3A6AD" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#1a1b1e',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px'
                }}
              />
              <Bar dataKey="value" fill="#3B5998" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* User Data Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-8 mb-8"
        >
          <div className="flex items-center justify-between mb-6 flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-bold text-white">User Registrations</h2>
              <span className="text-[#A3A6AD] text-sm">({filteredRegs.length} of {registrations.length})</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A3A6AD]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, phone, email..."
                  className="pl-10 pr-4 py-2 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white text-sm focus:border-[#3B5998] focus:outline-none w-64"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-[#A3A6AD] hover:text-white">
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${showFilters || hasFilters ? 'bg-[#3B5998] text-white' : 'bg-[#0a0a0a] text-[#A3A6AD] border border-[#2a2a2a]'}`}
              >
                <Filter className="w-4 h-4" />
                Filters
                {hasFilters && <span className="w-2 h-2 bg-[#52AD20] rounded-full" />}
              </button>
            </div>
          </div>

          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              className="flex items-center gap-4 mb-6 p-4 bg-black/20 border border-white/5 rounded-xl flex-wrap"
            >
              <div>
                <label className="block text-[#A3A6AD] text-xs mb-1">Service Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-1.5 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white text-sm focus:border-[#3B5998] focus:outline-none"
                >
                  <option value="all">All</option>
                  <option value="svc_active">Active</option>
                  <option value="svc_pending">Pending</option>
                  <option value="svc_failed">Failed</option>
                </select>
              </div>
              <div>
                <label className="block text-[#A3A6AD] text-xs mb-1">Payment Status</label>
                <select
                  value={paymentFilter}
                  onChange={(e) => setPaymentFilter(e.target.value)}
                  className="px-3 py-1.5 bg-[#0a0a0a] border border-[#2a2a2a] rounded-lg text-white text-sm focus:border-[#3B5998] focus:outline-none"
                >
                  <option value="all">All</option>
                  <option value="pay_paid">Paid</option>
                  <option value="pay_pending">Unpaid</option>
                  <option value="pay_failed">Failed</option>
                </select>
              </div>
              {hasFilters && (
                <button
                  onClick={() => { setStatusFilter('all'); setPaymentFilter('all'); setSearchQuery(''); }}
                  className="mt-auto px-3 py-1.5 text-xs text-[#A3A6AD] hover:text-white transition-colors"
                >
                  Clear all
                </button>
              )}
            </motion.div>
          )}

          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="animate-pulse h-14 bg-white/5 rounded-xl" />
              ))}
            </div>
          ) : filteredRegs.length === 0 ? (
            <div className="text-center py-12 text-[#A3A6AD]">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="text-lg">No registrations found</p>
              <p className="text-sm">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-white/10">
                    {([
                      { field: 'name' as const, label: 'Name', className: 'text-left' },
                      { field: 'province' as const, label: 'Province', className: 'text-left hidden md:table-cell' },
                      { field: 'regDate' as const, label: 'Date', className: 'text-left hidden lg:table-cell' },
                      { field: 'serviceStatus' as const, label: 'Service', className: 'text-center' },
                      { field: 'paymentStatus' as const, label: 'Payment', className: 'text-center' },
                    ]).map(col => (
                      <th
                        key={col.field}
                        className={`${col.className} py-3 px-3 text-[#A3A6AD] font-medium cursor-pointer hover:text-white transition-colors select-none`}
                        onClick={() => handleSort(col.field)}
                      >
                        <span className="inline-flex items-center">
                          {col.label}
                          <SortIcon field={col.field} />
                        </span>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredRegs.map((reg) => (
                    <tr
                      key={reg.id}
                      className="border-b border-white/5 hover:bg-white/5 transition-colors group cursor-pointer"
                      onClick={() => {
                        toast.info(`User: ${reg.name}\nPhone: ${reg.phone}\nEmail: ${reg.email}\nAccount: ${reg.accountId}`);
                      }}
                      title="Click for full details"
                    >
                      <td className="py-3 px-3">
                        <div className="text-white font-medium">{reg.name}</div>
                        <div className="text-[#A3A6AD] text-xs">{reg.phone}</div>
                        {reg.email !== 'N/A' && (
                          <div className="text-[#3B5998] text-xs">{reg.email}</div>
                        )}
                      </td>
                      <td className="py-3 px-3 text-[#A3A6AD] hidden md:table-cell">
                        <div>{reg.province}</div>
                        {reg.suburb !== 'N/A' && <div className="text-xs text-[#555]">{reg.suburb}</div>}
                      </td>
                      <td className="py-3 px-3 text-[#A3A6AD] hidden lg:table-cell">
                        {reg.regDate ? new Date(reg.regDate).toLocaleDateString('en-ZA', { month: 'short', day: 'numeric' }) : 'N/A'}
                      </td>
                      <td className="py-3 px-3 text-center">{statusBadge(reg.serviceStatus)}</td>
                      <td className="py-3 px-3 text-center">{statusBadge(reg.paymentStatus)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>

        {/* Support Tickets */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="backdrop-blur-lg bg-white/5 border border-white/10 rounded-2xl p-8"
        >
          <h2 className="text-2xl font-bold text-white mb-6">Support Tickets</h2>
          <div className="space-y-3">
            {tickets.slice(0, 5).map((ticket) => (
              <div
                key={ticket.id}
                className="flex items-center justify-between p-4 bg-black/20 border border-white/10 rounded-xl"
              >
                <div>
                  <div className="text-white font-semibold">{ticket.customerName}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <Star className="w-4 h-4 text-[#52AD20]" />
                    <span className="text-[#A3A6AD] text-sm">{ticket.rating} stars</span>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      ticket.priority === 'pri_high'
                        ? 'bg-[#E5020A]/20 text-[#E5020A]'
                        : ticket.priority === 'pri_med'
                        ? 'bg-[#A3A6AD]/20 text-[#A3A6AD]'
                        : 'bg-[#52AD20]/20 text-[#52AD20]'
                    }`}
                  >
                    {ticket.priority === 'pri_high' ? 'High' : ticket.priority === 'pri_med' ? 'Medium' : 'Low'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <BioniqSupportChat />
    </div>
  );
};

export default AdminDashboard;
