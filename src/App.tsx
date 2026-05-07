import React, { useState, useEffect, useMemo } from 'react';
import { 
  Bell, 
  MapPin, 
  TrendingUp, 
  ShieldCheck, 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Utensils, 
  ShoppingCart, 
  Laptop, 
  Pizza,
  Home,
  BarChart3,
  History,
  BrainCircuit,
  X,
  ArrowLeft,
  ChevronRight,
  Gavel,
  Lock,
  FileCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Transaction, MOCK_TRANSACTIONS } from './types.ts';

// --- Components ---

const GlassCard = ({ children, className = '', glow = false }: { children: React.ReactNode, className?: string, glow?: boolean }) => (
  <div className={`glass-panel p-6 ${glow ? 'neon-border' : ''} ${className}`}>
    {children}
  </div>
);

const Navbar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => {
  const tabs = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'insights', icon: BarChart3, label: 'Insights' },
    { id: 'history', icon: History, label: 'History' },
    { id: 'coach', icon: BrainCircuit, label: 'Coach' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 md:top-0 md:bottom-auto">
      <div className="bg-obsidian/80 backdrop-blur-2xl border-t md:border-t-0 md:border-b border-glass-border px-6 py-3">
        <div className="max-w-7xl mx-auto flex justify-around md:justify-end items-center md:gap-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col md:flex-row items-center gap-1 transition-all ${
                activeTab === tab.id ? 'text-electric-indigo font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <tab.icon size={20} className={activeTab === tab.id ? 'fill-electric-indigo/20' : ''} />
              <span className="text-[10px] md:text-sm font-label-caps uppercase tracking-wider">{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
};

const Header = () => (
  <header className="px-6 pt-8 pb-4 flex justify-between items-center max-w-7xl mx-auto w-full">
    <div className="flex items-center gap-4">
      <div className="w-12 h-12 rounded-full overflow-hidden border border-glass-border">
        <img 
          src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop" 
          alt="User" 
          className="w-full h-full object-cover"
        />
      </div>
      <div>
        <div className="flex items-center gap-1">
          <h1 className="text-xl font-bold tracking-tighter text-electric-indigo">1. AURAPAY</h1>
        </div>
        <div className="flex items-center gap-1 text-slate-500">
          <MapPin size={12} />
          <span className="text-[10px] font-bold uppercase tracking-widest">Mumbai, IN</span>
        </div>
      </div>
    </div>
    <button className="p-3 rounded-full hover:bg-glass-white transition-colors relative">
      <Bell size={20} className="text-electric-indigo" />
      <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-obsidian"></span>
    </button>
  </header>
);

const BurnRateRing = ({ percentage }: { percentage: number }) => {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="relative w-32 h-32 flex items-center justify-center">
      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={radius} fill="transparent" stroke="rgba(255,255,255,0.05)" strokeWidth="8" />
        <motion.circle
          cx="50" cy="50" r={radius} fill="transparent"
          stroke="currentColor" strokeWidth="8"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="text-electric-indigo"
          strokeLinecap="round"
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <span className="text-3xl font-bold">{percentage}%</span>
      </div>
    </div>
  );
};

const TransactionCard = ({ tx, onClick }: { tx: Transaction, onClick: () => void }) => {
  const getIcon = () => {
    switch (tx.icon) {
      case 'Utensils': return <Utensils size={18} />;
      case 'ShoppingCart': return <ShoppingCart size={18} />;
      case 'Laptop': return <Laptop size={18} />;
      case 'Pizza': return <Pizza size={18} />;
      default: return <Wallet size={18} />;
    }
  };

  return (
    <motion.div 
      layoutId={`tx-${tx.id}`}
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      className="flex items-center justify-between p-4 bg-white/5 hover:bg-white/10 rounded-xl transition-colors cursor-pointer group"
    >
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-obsidian-light flex items-center justify-center border border-glass-border group-hover:border-electric-indigo/30">
          {getIcon()}
        </div>
        <div>
          <h4 className="font-bold">{tx.merchant}</h4>
          <p className="text-[10px] text-slate-500 font-label-caps uppercase tracking-widest mt-0.5">
            {tx.date}, {tx.time} • REF: {tx.ref}
          </p>
        </div>
      </div>
      <div className="text-right">
        <span className={`font-display text-lg ${tx.type === 'credit' ? 'text-green-400' : ''}`}>
          {tx.type === 'debit' ? `-$${tx.amount.toLocaleString()}` : `+$${tx.amount.toLocaleString()}`}
        </span>
      </div>
    </motion.div>
  );
};

const DashboardView = ({ onSelectTransaction }: { onSelectTransaction: (tx: Transaction) => void }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 pb-24 md:pb-8">
    {/* Balance Card */}
    <GlassCard className="lg:col-span-8 flex flex-col justify-between min-h-[220px]">
      <div className="flex justify-between items-start">
        <div>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-1">Total Balance</p>
          <div className="flex items-center gap-1 text-[10px] bg-electric-indigo/10 border border-electric-indigo/20 text-electric-indigo px-2 py-0.5 rounded-full w-fit mb-4">
            <ShieldCheck size={10} />
            <span className="font-bold tracking-widest uppercase">Secure UPI Transaction</span>
            <Wallet size={10} className="ml-1" />
          </div>
        </div>
        <TrendingUp className="text-electric-indigo" />
      </div>
      <div className="mt-2">
        <h2 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tighter">
          <span className="text-electric-indigo mr-4 tracking-normal opacity-70">INR</span>
          ₹4,35,000
        </h2>
      </div>
      <div className="flex gap-4 mt-8">
        <button className="flex-1 bg-electric-indigo text-obsidian font-bold py-3 rounded-xl hover:brightness-110 active:scale-95 transition-all shadow-lg shadow-electric-indigo/20">
          Send
        </button>
        <button className="flex-1 border border-electric-indigo text-electric-indigo font-bold py-3 rounded-xl hover:bg-electric-indigo/10 active:scale-95 transition-all">
          Receive
        </button>
      </div>
    </GlassCard>

    {/* Monthly Burn Card */}
    <GlassCard className="lg:col-span-4 flex flex-col items-center justify-between text-center min-h-[220px]">
       <div className="w-full flex justify-between">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em]">Monthly Burn</p>
          <div className="w-2 h-2 rounded-full bg-orange-500 animate-pulse"></div>
       </div>
       <BurnRateRing percentage={65} />
       <div className="w-full h-1 bg-white/5 rounded-full mt-4">
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: '65%' }}
            transition={{ duration: 1, delay: 0.5 }}
            className="h-full bg-electric-indigo rounded-full shadow-[0_0_10px_#4cd7f6]"
          />
       </div>
    </GlassCard>

    {/* Insight Card */}
    <motion.div 
      whileHover={{ y: -4 }}
      className="lg:col-span-12 glass-panel-heavy p-6 relative group cursor-pointer"
    >
      <div className="flex gap-6 items-start">
        <div className="w-14 h-14 rounded-full bg-electric-indigo/10 border border-electric-indigo/20 flex items-center justify-center shrink-0">
          <BrainCircuit className="text-electric-indigo" size={28} />
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-bold">Aura Coach Insight</h3>
          <p className="text-slate-400 leading-relaxed max-w-2xl">
            Your <span className="text-electric-indigo font-bold">₹12,000</span> increase in dining out via Swiggy/Zomato could cover your phone EMI. Redirecting this saves you <span className="text-electric-indigo font-bold">₹72,000</span> by December.
          </p>
        </div>
        <div className="ml-auto hidden md:block">
          <ChevronRight className="text-slate-600 group-hover:text-electric-indigo transition-colors" />
        </div>
      </div>
    </motion.div>

    {/* Transactions */}
    <GlassCard className="lg:col-span-12">
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-xl font-bold">Recent Transactions</h3>
        <button className="text-[10px] font-bold text-electric-indigo border-b border-electric-indigo/0 hover:border-electric-indigo transition-all tracking-widest uppercase">View All</button>
      </div>
      <div className="space-y-2">
        {MOCK_TRANSACTIONS.slice(0, 3).map((tx) => (
          <TransactionCard key={tx.id} tx={tx} onClick={() => onSelectTransaction(tx)} />
        ))}
      </div>
    </GlassCard>
  </div>
);

const TransactionDetailView = ({ transaction, onBack }: { transaction: Transaction, onBack: () => void }) => {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed inset-0 z-[60] bg-obsidian md:relative md:z-10 md:bg-transparent overflow-y-auto px-6 pt-12 pb-32"
    >
      <div className="max-w-3xl mx-auto">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors mb-8 group"
        >
          <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-label-caps uppercase tracking-widest text-xs font-bold">Back to Dashboard</span>
        </button>

        <motion.div layoutId={`tx-${transaction.id}`} className="mb-12">
          <div className="flex flex-col items-center text-center">
            <div className="w-24 h-24 rounded-full bg-electric-indigo/10 flex items-center justify-center border border-electric-indigo/20 mb-6">
               <Utensils size={40} className="text-electric-indigo" />
            </div>
            <h2 className="text-3xl font-bold mb-2">{transaction.merchant}</h2>
            <p className="text-slate-500 font-label-caps tracking-widest uppercase text-xs mb-4">{transaction.category} • {transaction.date}</p>
            <div className="text-5xl font-bold mb-2">₹{transaction.amount.toLocaleString()}</div>
            <div className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${transaction.type === 'debit' ? 'bg-red-500/10 text-red-400 border border-red-500/20' : 'bg-green-500/10 text-green-400 border border-green-500/20'}`}>
              {transaction.type === 'debit' ? 'Transaction Debit' : 'Transaction Credit'}
            </div>
          </div>
        </motion.div>

        {transaction.insight && (
          <GlassCard glow className="mb-8 p-8 relative overflow-hidden group">
            <div className="absolute -top-12 -right-12 w-32 h-32 bg-electric-indigo/10 blur-3xl rounded-full" />
            <div className="flex gap-4 items-start relative z-10">
              <BrainCircuit className="text-electric-indigo shrink-0" size={24} />
              <div>
                <h3 className="font-bold text-electric-indigo text-lg mb-2">Aura Coach Insight</h3>
                <p className="text-slate-300 leading-relaxed text-lg">
                  {transaction.insight}
                </p>
                <div className="flex gap-4 mt-6">
                  <button className="bg-electric-indigo text-obsidian px-6 py-2 rounded-lg font-bold text-sm">Apply Optimization</button>
                  <button className="text-slate-400 font-bold text-sm hover:text-white transition-colors">Dismiss</button>
                </div>
              </div>
            </div>
          </GlassCard>
        )}

        <div className="space-y-4">
          <h4 className="font-label-caps uppercase tracking-widest text-[10px] text-slate-500">Transaction Details</h4>
          <div className="grid grid-cols-2 gap-4">
            <GlassCard className="p-4 flex flex-col gap-1">
              <span className="text-[10px] text-slate-500 uppercase">Status</span>
              <span className="font-bold text-green-400 flex items-center gap-1"><ShieldCheck size={14} /> Completed</span>
            </GlassCard>
            <GlassCard className="p-4 flex flex-col gap-1">
              <span className="text-[10px] text-slate-500 uppercase">Method</span>
              <span className="font-bold">UPI / GPay</span>
            </GlassCard>
            <GlassCard className="p-4 flex flex-col gap-1 col-span-2">
              <span className="text-[10px] text-slate-500 uppercase">Transaction ID</span>
              <span className="font-mono text-sm break-all">{transaction.ref}0982347120934871239487</span>
            </GlassCard>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const CoachView = () => (
  <div className="max-w-4xl mx-auto space-y-8 pb-32">
    <div className="text-center space-y-4 mb-12">
      <div className="w-20 h-20 bg-electric-indigo/10 border border-electric-indigo/20 rounded-full flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(76,215,246,0.1)]">
        <BrainCircuit size={40} className="text-electric-indigo" />
      </div>
      <h2 className="text-4xl font-bold tracking-tight">Coach Aura</h2>
      <p className="text-slate-400 max-w-md mx-auto">Your AI architect for precision wealth management. Optimized nudges for this cycle.</p>
    </div>

    <GlassCard glow className="p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-red-500/10 rounded-lg text-red-500 border border-red-500/20">
             <ArrowUpRight size={20} />
          </div>
          <span className="text-[10px] font-bold text-red-500 uppercase tracking-widest">Action Required</span>
        </div>
        <div className="text-3xl font-bold text-red-500">₹2,000</div>
      </div>
      <div className="space-y-4">
        <h3 className="text-2xl font-bold">Optimize Subscriptions</h3>
        <p className="text-slate-400 text-lg max-w-2xl">
          We detected a 40% overlap in your streaming service features. Cutting redundant platforms saves you ₹2,000 this month.
        </p>
        <div className="flex gap-4 pt-4">
          <button className="bg-electric-indigo text-obsidian px-8 py-3 rounded-xl font-bold hover:scale-105 active:scale-95 transition-all">Review Overlap</button>
          <button className="border border-glass-border px-8 py-3 rounded-xl font-bold hover:bg-glass-white transition-all text-slate-300">Dismiss</button>
        </div>
      </div>
    </GlassCard>

    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <GlassCard className="p-8 border-t-electric-indigo/30">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-electric-indigo/10 rounded-lg text-electric-indigo border border-electric-indigo/20">
             <TrendingUp size={20} />
          </div>
          <span className="text-[10px] font-bold text-electric-indigo uppercase tracking-widest">Wealth Builder</span>
        </div>
        <p className="text-slate-400 mb-2">Redirecting saved ₹2,000 monthly into PPF adds</p>
        <div className="text-4xl font-bold mb-2">₹24,000</div>
        <p className="text-[10px] text-slate-500 uppercase tracking-widest">To your tax-free corpus this year</p>
        <button className="w-full mt-8 border border-glass-border py-4 rounded-xl font-bold hover:border-electric-indigo/50 hover:text-electric-indigo transition-all">Automate Transfer</button>
      </GlassCard>

      <GlassCard className="p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-green-500/10 rounded-lg text-green-500 border border-green-500/20">
             <ShieldCheck size={20} />
          </div>
          <span className="text-[10px] font-bold text-green-500 uppercase tracking-widest">80C Optimization</span>
        </div>
        <h4 className="text-xl font-bold mb-2">ELSS Tax Saving</h4>
        <p className="text-slate-400 text-sm mb-6">You have ₹50,000 remaining in 80C. Investing this saves you up to ₹15,600 in taxes.</p>
        <button className="w-full bg-electric-indigo text-obsidian py-4 rounded-xl font-bold hover:brightness-110 shadow-lg shadow-electric-indigo/20">Explore Funds</button>
      </GlassCard>
    </div>
  </div>
);

const Footer = () => (
  <footer className="max-w-7xl mx-auto px-6 py-12 border-t border-glass-border">
    <div className="flex flex-wrap justify-center items-center gap-6 text-slate-600 mb-8">
      <div className="flex items-center gap-2 group">
        <Lock size={14} className="group-hover:text-electric-indigo transition-colors" />
        <span className="text-[10px] font-bold uppercase tracking-widest">AES-256 Bit Encryption</span>
      </div>
      <div className="w-1 h-1 bg-slate-800 rounded-full" />
      <div className="flex items-center gap-2 group">
        <Gavel size={14} className="group-hover:text-electric-indigo transition-colors" />
        <span className="text-[10px] font-bold uppercase tracking-widest">RBI Compliant Architecture</span>
      </div>
      <div className="w-1 h-1 bg-slate-800 rounded-full" />
      <div className="flex items-center gap-2 group">
        <FileCheck size={14} className="group-hover:text-electric-indigo transition-colors" />
        <span className="text-[10px] font-bold uppercase tracking-widest">PCI-DSS Certified</span>
      </div>
    </div>
    <div className="text-center opacity-30">
      <p className="text-[8px] font-bold uppercase tracking-[0.4em]">© 2026 AuraPay Technologies. All rights reserved.</p>
    </div>
  </footer>
);

// --- Main App ---

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);

  // Auto-switch to history if detail view is open and we change tab (reset)
  useEffect(() => {
    if (activeTab !== 'home' && activeTab !== 'history') {
      setSelectedTransaction(null);
    }
  }, [activeTab]);

  return (
    <div className="min-h-screen pb-24 md:pb-0 md:pt-16">
      <Header />
      
      <main className="px-6 py-8 max-w-7xl mx-auto w-full min-h-[calc(100vh-160px)]">
        <AnimatePresence mode="wait">
          {selectedTransaction ? (
            <TransactionDetailView 
              key="detail"
              transaction={selectedTransaction} 
              onBack={() => setSelectedTransaction(null)} 
            />
          ) : (
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'home' && <DashboardView onSelectTransaction={setSelectedTransaction} />}
              {activeTab === 'insights' && (
                <div className="text-center py-24">
                  <BarChart3 className="mx-auto text-electric-indigo mb-4" size={48} />
                  <h2 className="text-2xl font-bold">Insights coming soon</h2>
                  <p className="text-slate-500">We are generating your personalized financial report.</p>
                </div>
              )}
              {activeTab === 'history' && (
                <div className="space-y-4">
                  <h2 className="text-2xl font-bold mb-8">Transaction History</h2>
                  {MOCK_TRANSACTIONS.map((tx) => (
                    <TransactionCard key={tx.id} tx={tx} onClick={() => setSelectedTransaction(tx)} />
                  ))}
                </div>
              )}
              {activeTab === 'coach' && <CoachView />}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <Footer />
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
    </div>
  );
}
