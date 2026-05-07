export interface Transaction {
  id: string;
  merchant: string;
  category: 'Dining' | 'Shopping' | 'Electronics' | 'Health'| 'Income' | 'Utilities';
  amount: number;
  date: string;
  ref: string;
  time: string;
  icon: string;
  type: 'debit' | 'credit';
  insight?: string;
}

export interface Insight {
  id: string;
  title: string;
  description: string;
  impact: string;
  type: 'saving' | 'investment' | 'alert';
}

export const MOCK_TRANSACTIONS: Transaction[] = [
  {
    id: '1',
    merchant: 'Zomato',
    category: 'Dining',
    amount: 550,
    date: 'Today',
    time: '8:42 AM',
    ref: '****6B2D',
    icon: 'Utensils',
    type: 'debit',
    insight: 'Your Zomato spend is up 15%. Directing this to a recurring deposit could save you ₹72,000 by year-end.'
  },
  {
    id: '2',
    merchant: 'Blinkit',
    category: 'Shopping',
    amount: 1240,
    date: 'Yesterday',
    time: '2:15 PM',
    ref: '****9A4F',
    icon: 'ShoppingCart',
    type: 'debit',
    insight: 'Bulk grocery shopping instead of quick deliveries could reduce service fees by ₹400/month.'
  },
  {
    id: '3',
    merchant: 'Tech Haven',
    category: 'Electronics',
    amount: 1299,
    date: '3 May',
    time: '10:20 AM',
    ref: '****4412',
    icon: 'Laptop',
    type: 'debit'
  },
  {
    id: '4',
    merchant: 'Salary Deposit',
    category: 'Income',
    amount: 142500,
    date: '1 May',
    time: '9:00 AM',
    ref: '****1100',
    icon: 'Wallet',
    type: 'credit'
  },
  {
    id: '5',
    merchant: 'Gourmet Bistro',
    category: 'Dining',
    amount: 85,
    date: 'Yesterday',
    time: '12:45 PM',
    ref: '****8291',
    icon: 'Pizza',
    type: 'debit'
  }
];
