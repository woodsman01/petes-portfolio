import { useState, useEffect, useRef } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';
import { Line, Doughnut } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const initialHoldings = [
  { ticker: 'BHP.AX', name: 'BHP Group', shares: 15, price: 62.20, avgCost: 63.61, note: '' },
  { ticker: 'LYC.AX', name: 'Lynas Rare Earths', shares: 91, price: 16.62, avgCost: 16.54, note: '' },
  { ticker: 'VAS.AX', name: 'Vanguard Australian Shares', shares: 13, price: 112.47, avgCost: 111.69, note: '' },
  { ticker: 'IOZ.AX', name: 'iShares Core S&P/ASX 200', shares: 47, price: 36.36, avgCost: 36.46, note: '' },
  { ticker: 'MCP.AX', name: "McPherson's", shares: 6550, price: 0.15, avgCost: 0.15, note: '' },
  { ticker: 'ARU.AX', name: 'Arafura Rare Earths', shares: 2462, price: 0.215, avgCost: 0.21, note: '' },
];

const watchlist = [
  { ticker: 'CBA.AX', name: 'Commonwealth Bank', price: 165.00, change: -1.2 },
  { ticker: 'FMG.AX', name: 'Fortescue', price: 17.75, change: 0.8 },
  { ticker: 'PLS.AX', name: 'Pilbara Minerals', price: 5.09, change: 3.1 },
  { ticker: 'ARL.AX', name: 'Ardea Resources', price: 0.48, change: -0.5 },
  { ticker: 'BHP.AX', name: 'BHP Group', price: 62.20, change: 0.4 },
  { ticker: 'LYC.AX', name: 'Lynas Rare Earths', price: 16.62, change: 1.1 },
];

const defaultGoals = [
  { label: 'VAS.AX', target: 4500 },
  { label: 'IOZ.AX', target: 4500 },
  { label: 'LYC.AX', target: 2000 },
  { label: 'Cash Buffer', target: 3000, isCash: true },
];

const initialTransactions = [
  { date: '14/08/2026', type: 'BUY', ticker: 'VAS.AX', shares: 8, price: 113.37 },
  { date: '13/08/2026', type: 'BUY', ticker: 'IOZ.AX', shares: 27, price: 36.81 },
  { date: '12/08/2026', type: 'BUY', ticker: 'BHP.AX', shares: 15, price: 63.61 },
  { date: '11/08/2026', type: 'BUY', ticker: 'LYC.AX', shares: 59, price: 16.85 },
  { date: '10/08/2026', type: 'BUY', ticker: 'ARU.AX', shares: 2462, price: 0.21 },
  { date: '10/08/2026', type: 'BUY', ticker: 'MCP.AX', shares: 1765, price: 0.16 },
  { date: '10/08/2026', type: 'BUY', ticker: 'MCP.AX', shares: 1143, price: 0.155 },
  { date: '31/07/2026', type: 'BUY', ticker: 'IOZ.AX', shares: 20, price: 35.99 },
  { date: '21/07/2026', type: 'BUY', ticker: 'VAS.AX', shares: 5, price: 108.99 },
  { date: '21/07/2026', type: 'BUY', ticker: 'LYC.AX', shares: 32, price: 15.96 },
  { date: '24/06/2026', type: 'BUY', ticker: 'MCP.AX', shares: 3642, price: 0.14 },
];

const fullPriceHistory = {
  'BHP.AX': [52, 54, 55, 57, 58, 59, 60, 61, 63.5, 61.8, 62.2],
  'LYC.AX': [12.8, 13.2, 13.9, 14.2, 14.5, 15.1, 15.8, 16.2, 16.9, 16.4, 16.62],
  'VAS.AX': [102, 104, 106, 107, 108, 109, 110, 111.5, 113, 112.1, 112.47],
  'IOZ.AX': [33.5, 34.0, 34.4, 34.8, 35.2, 35.5, 35.8, 36.1, 36.5, 36.2, 36.36],
  'MCP.AX': [0.12, 0.13, 0.135, 0.14, 0.145, 0.15, 0.16, 0.155, 0.152, 0.15, 0.15],
  'ARU.AX': [0.17, 0.18, 0.185, 0.19, 0.195, 0.20, 0.21, 0.215, 0.22, 0.218, 0.215],
};

const fullLabels = ['May', 'Jun', 'Jun', 'Jul', 'Jul', 'Jul', 'Aug', 'Aug', 'Aug', 'Aug', 'Aug 17'];

const WILLIAM_SHARES = 20;
const WILLIAM_INVESTED = 719.80;

function Backdrop({ children, onClose }) {
  return (
    <div className="fixed inset-0 bg-black/70 flex items-end sm:items-center justify-center z-50 p-3" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()}>{children}</div>
    </div>
  );
}

function App() {
  const [holdings, setHoldings] = useState(() => {
    const saved = localStorage.getItem('react-holdings');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.map(h => ({ note: '', ...h }));
    }
    return initialHoldings;
  });

  const [cash, setCash] = useState(() => {
    const saved = localStorage.getItem('react-cash');
    return saved ? Number(saved) : 187.93;
  });

  const [totalDividends, setTotalDividends] = useState(() => {
    const saved = localStorage.getItem('react-dividends');
    return saved ? Number(saved) : 0;
  });

  const [realizedPL, setRealizedPL] = useState(() => {
    const saved = localStorage.getItem('react-realizedPL');
    return saved ? Number(saved) : 0;
  });

  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem('react-transactions');
    return saved ? JSON.parse(saved) : initialTransactions;
  });

  const [goals, setGoals] = useState(() => {
    const saved = localStorage.getItem('react-goals');
    return saved ? JSON.parse(saved) : defaultGoals;
  });

  const [lastUpdated, setLastUpdated] = useState(() => {
    const saved = localStorage.getItem('react-lastUpdated');
    return saved || new Date().toLocaleString();
  });

  const [selected, setSelected] = useState(() => localStorage.getItem('react-selected') || 'LYC.AX');
  const [range, setRange] = useState(() => localStorage.getItem('react-range') || '3M');
  const [holdingsSort, setHoldingsSort] = useState(() => localStorage.getItem('react-holdingsSort') || 'value');
  const [holdingsSortDir, setHoldingsSortDir] = useState(() => localStorage.getItem('react-holdingsSortDir') || 'desc');
  const [holdingsSearch, setHoldingsSearch] = useState('');
  const [holdingsLayout, setHoldingsLayout] = useState(() => localStorage.getItem('react-holdingsLayout') || 'comfortable');
  const [watchlistFilter, setWatchlistFilter] = useState(() => localStorage.getItem('react-watchlistFilter') || 'all');
  const [activeHolding, setActiveHolding] = useState(null);
  const [showTransactions, setShowTransactions] = useState(false);
  const [txnFilter, setTxnFilter] = useState('ALL');
  const [txnTickerFilter, setTxnTickerFilter] = useState('ALL');
  const [txnSearch, setTxnSearch] = useState('');
  const [showPriceModal, setShowPriceModal] = useState(false);
  const [showBuyModal, setShowBuyModal] = useState(false);
  const [showSellModal, setShowSellModal] = useState(false);
  const [showDividendModal, setShowDividendModal] = useState(false);
  const [showNameModal, setShowNameModal] = useState(false);
  const [showNoteModal, setShowNoteModal] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCashModal, setShowCashModal] = useState(false);
  const [showDividendsModal, setShowDividendsModal] = useState(false);
  const [showRealizedModal, setShowRealizedModal] = useState(false);
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [showAddGoalModal, setShowAddGoalModal] = useState(false);
  const [showBulkPriceModal, setShowBulkPriceModal] = useState(false);
  const [bulkPrices, setBulkPrices] = useState({});
  const [showMenu, setShowMenu] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [goalTarget, setGoalTarget] = useState('');
  const [newGoalLabel, setNewGoalLabel] = useState('');
  const [newGoalTarget, setNewGoalTarget] = useState('');
  const [newGoalIsCash, setNewGoalIsCash] = useState(false);

  const [newPrice, setNewPrice] = useState('');
  const [buyShares, setBuyShares] = useState('');
  const [buyPrice, setBuyPrice] = useState('');
  const [sellShares, setSellShares] = useState('');
  const [sellPrice, setSellPrice] = useState('');
  const [dividendAmount, setDividendAmount] = useState('');
  const [editName, setEditName] = useState('');
  const [editNote, setEditNote] = useState('');
  const [cashInput, setCashInput] = useState('');
  const [cashAdjust, setCashAdjust] = useState('');
  const [dividendsInput, setDividendsInput] = useState('');
  const [realizedInput, setRealizedInput] = useState('');

  const [newTicker, setNewTicker] = useState('');
  const [newName, setNewName] = useState('');
  const [newShares, setNewShares] = useState('');
  const [newStockPrice, setNewStockPrice] = useState('');

  const [message, setMessage] = useState('');
  const fileInputRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('react-holdings', JSON.stringify(holdings));
    localStorage.setItem('react-cash', cash);
    localStorage.setItem('react-dividends', totalDividends);
    localStorage.setItem('react-realizedPL', realizedPL);
    localStorage.setItem('react-transactions', JSON.stringify(transactions));
    localStorage.setItem('react-goals', JSON.stringify(goals));
    localStorage.setItem('react-lastUpdated', lastUpdated);
    localStorage.setItem('react-holdingsLayout', holdingsLayout);
    localStorage.setItem('react-selected', selected);
    localStorage.setItem('react-range', range);
    localStorage.setItem('react-holdingsSort', holdingsSort);
    localStorage.setItem('react-holdingsSortDir', holdingsSortDir);
    localStorage.setItem('react-watchlistFilter', watchlistFilter);
  }, [holdings, cash, totalDividends, realizedPL, transactions, goals, lastUpdated, holdingsLayout, selected, range, holdingsSort, holdingsSortDir, watchlistFilter]);

  useEffect(() => {
    if (holdings.length === 0) return;
    if (!holdings.some(h => h.ticker === selected)) {
      setSelected(holdings[0].ticker);
    }
  }, [holdings, selected]);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 400);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const closeAllOverlays = () => {
    setActiveHolding(null);
    setShowTransactions(false);
    setShowPriceModal(false);
    setShowBuyModal(false);
    setShowSellModal(false);
    setShowDividendModal(false);
    setShowNameModal(false);
    setShowNoteModal(false);
    setShowAddModal(false);
    setShowCashModal(false);
    setShowDividendsModal(false);
    setShowRealizedModal(false);
    setShowGoalModal(false);
    setShowAddGoalModal(false);
    setShowBulkPriceModal(false);
    setShowMenu(false);
    setEditingGoal(null);
  };

  useEffect(() => {
    const onKeyDown = (e) => { if (e.key === 'Escape') closeAllOverlays(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (!showMenu) return;
    const onDocClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [showMenu]);

  const touchUpdated = () => setLastUpdated(new Date().toLocaleString());
  const scrollToTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const searchLower = holdingsSearch.trim().toLowerCase();
  const filteredBySearch = searchLower
    ? holdings.filter(h =>
        h.ticker.toLowerCase().includes(searchLower) ||
        (h.name || '').toLowerCase().includes(searchLower) ||
        (h.note || '').toLowerCase().includes(searchLower)
      )
    : holdings;

  const sortedHoldings = [...filteredBySearch].sort((a, b) => {
    let result = 0;

    if (holdingsSort === 'ticker') {
      result = a.ticker.localeCompare(b.ticker);
    } else if (holdingsSort === 'pl') {
      const plA = a.avgCost > 0 ? (a.price - a.avgCost) / a.avgCost : 0;
      const plB = b.avgCost > 0 ? (b.price - b.avgCost) / b.avgCost : 0;
      result = plB - plA;
    } else if (holdingsSort === 'weight') {
      const weightA = a.shares * a.price;
      const weightB = b.shares * b.price;
      result = weightB - weightA;
    } else if (holdingsSort === 'shares') {
      result = b.shares - a.shares;
    } else {
      result = (b.shares * b.price) - (a.shares * a.price);
    }

    return holdingsSortDir === 'asc' ? -result : result;
  });

  const allocationHoldings = [...holdings].sort((a, b) => (b.shares * b.price) - (a.shares * a.price));
  const heldTickers = new Set(holdings.map(h => h.ticker));

  const filteredWatchlist = watchlist.filter(w => {
    if (watchlistFilter === 'held') return heldTickers.has(w.ticker);
    if (watchlistFilter === 'notheld') return !heldTickers.has(w.ticker);
    return true;
  });

  const iozHolding = holdings.find(h => h.ticker === 'IOZ.AX');
  const iozPrice = iozHolding ? iozHolding.price : 36.36;
  const williamValue = WILLIAM_SHARES * iozPrice;
  const williamPL = williamValue - WILLIAM_INVESTED;
  const williamPLPercent = (williamPL / WILLIAM_INVESTED) * 100;

  const holdingsValue = holdings.reduce((sum, h) => sum + (h.shares * h.price), 0);
  const totalCost = holdings.reduce((sum, h) => sum + (h.shares * h.avgCost), 0);
  const unrealizedPL = holdingsValue - totalCost;
  const totalValue = holdingsValue + cash;
  const unrealizedPct = totalCost > 0 ? (unrealizedPL / totalCost) * 100 : 0;

  const totalReturn = unrealizedPL + realizedPL + totalDividends;
  const totalReturnPct = totalCost > 0 ? (totalReturn / totalCost) * 100 : 0;

  const goalCurrent = (g) => {
    if (g.isCash) return cash;
    const h = holdings.find(x => x.ticker === g.label);
    return h ? h.shares * h.price : 0;
  };

  const sortedGoals = [...goals].sort((a, b) => {
    const pctA = a.target > 0 ? goalCurrent(a) / a.target : 0;
    const pctB = b.target > 0 ? goalCurrent(b) / b.target : 0;
    return pctB - pctA;
  });

  const hasChartData = !!fullPriceHistory[selected];
  const txnTickers = [...new Set(transactions.map(t => t.ticker).filter(Boolean))].sort();

  const txnSearchLower = txnSearch.trim().toLowerCase();
  const filteredTransactions = transactions.filter(t => {
    const typeOk = txnFilter === 'ALL' || t.type === txnFilter;
    const tickerOk = txnTickerFilter === 'ALL' || t.ticker === txnTickerFilter;
    if (!typeOk || !tickerOk) return false;
    if (!txnSearchLower) return true;
    const hay = `${t.date} ${t.type} ${t.ticker || ''} ${t.shares} ${t.price}`.toLowerCase();
    return hay.includes(txnSearchLower);
  });

  const txnFiltersActive =
    txnFilter !== 'ALL' ||
    txnTickerFilter !== 'ALL' ||
    txnSearch.trim() !== '';

  const clearTxnFilters = () => {
    setTxnFilter('ALL');
    setTxnTickerFilter('ALL');
    setTxnSearch('');
  };

  const getChartSlice = () => {
    const fullData = fullPriceHistory[selected] || [];
    if (range === '1M') return { data: fullData.slice(-4), labels: fullLabels.slice(-4) };
    if (range === '3M') return { data: fullData.slice(-7), labels: fullLabels.slice(-7) };
    if (range === '6M') return { data: fullData.slice(-9), labels: fullLabels.slice(-9) };
    return { data: fullData, labels: fullLabels };
  };

  const chartSlice = getChartSlice();
  const chartData = {
    labels: chartSlice.labels,
    datasets: [{
      label: selected,
      data: chartSlice.data,
      borderColor: '#10b981',
      backgroundColor: 'rgba(16, 185, 129, 0.15)',
      borderWidth: 2.5,
      pointRadius: 3,
      pointHoverRadius: 5,
      fill: true,
      tension: 0.3,
    }],
  };

  const allocationItems = [
    ...allocationHoldings.map(h => ({ label: h.ticker, value: h.shares * h.price, isCash: false })),
    { label: 'Cash', value: cash, isCash: true }
  ];

  const allocationData = {
    labels: allocationItems.map(i => i.label),
    datasets: [{
      data: allocationItems.map(i => i.value),
      backgroundColor: ['#10b981', '#22d3ee', '#a78bfa', '#f59e0b', '#f43f5e', '#64748b', '#94a3b8'],
      borderColor: '#18181b',
      borderWidth: 2,
    }],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#a1a1aa' } },
      y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: '#a1a1aa' } },
    },
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '65%',
    plugins: { legend: { display: false } },
  };

  const showToast = (text) => {
    setMessage(text);
    setTimeout(() => setMessage(''), 2500);
  };

  const getToday = () => {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
  };

  const weightPct = (value) => {
    if (totalValue <= 0) return 0;
    return Math.round((value / totalValue) * 100);
  };

  const isCashTxn = (type) => type === 'DEPOSIT' || type === 'WITHDRAW' || type === 'DIV';

  const exportHoldingsCSV = () => {
    if (holdings.length === 0) {
      showToast('No holdings to export');
      return;
    }
    const header = 'Ticker,Name,Shares,Price,AvgCost,Value,Cost,PL_Dollars,PL_Percent,Weight_Percent,Note';
    const lines = holdings.map(h => {
      const value = h.shares * h.price;
      const cost = h.shares * h.avgCost;
      const plDollars = value - cost;
      const plPct = h.avgCost > 0 ? ((h.price - h.avgCost) / h.avgCost * 100) : 0;
      const weight = weightPct(value);
      const note = (h.note || '').replace(/"/g, '""');
      const name = (h.name || '').replace(/"/g, '""');
      return `${h.ticker},"${name}",${h.shares},${h.price},${h.avgCost},${value.toFixed(2)},${cost.toFixed(2)},${plDollars.toFixed(2)},${plPct.toFixed(2)},${weight},"${note}"`;
    });
    const csv = [header, ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `petes-holdings-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Exported ${holdings.length} holding${holdings.length === 1 ? '' : 's'}`);
  };

  const openBulkPriceModal = () => {
    const prices = {};
    holdings.forEach(h => { prices[h.ticker] = h.price.toString(); });
    setBulkPrices(prices);
    setShowBulkPriceModal(true);
  };

  const saveBulkPrices = () => {
    let updated = 0;
    setHoldings(prev =>
      prev.map(h => {
        const raw = bulkPrices[h.ticker];
        if (raw === undefined || raw === '') return h;
        const price = parseFloat(raw);
        if (isNaN(price) || price <= 0 || price === h.price) return h;
        updated += 1;
        return { ...h, price };
      })
    );
    touchUpdated();
    showToast(updated > 0 ? `Updated ${updated} price${updated === 1 ? '' : 's'}` : 'No prices changed');
    setShowBulkPriceModal(false);
  };

  const exportTransactionsCSV = () => {
    const rows = filteredTransactions.length > 0 ? filteredTransactions : transactions;
    if (rows.length === 0) {
      showToast('No transactions to export');
      return;
    }
    const header = 'Date,Type,Ticker,Shares,Price,Amount';
    const lines = rows.map(t => {
      const shares = isCashTxn(t.type) ? '' : t.shares;
      const amount = isCashTxn(t.type) ? t.price : (t.shares * t.price);
      return `${t.date},${t.type},${t.ticker || ''},${shares},${t.price},${amount}`;
    });
    const csv = [header, ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `petes-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Exported ${rows.length} transaction${rows.length === 1 ? '' : 's'}`);
  };

  const downloadBackup = () => {
    setShowMenu(false);
    const backup = { exportedAt: new Date().toISOString(), holdings, cash, totalDividends, realizedPL, transactions, goals, lastUpdated };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `petes-portfolio-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Backup downloaded');
  };

  const triggerImport = () => {
    setShowMenu(false);
    fileInputRef.current?.click();
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        if (!data.holdings || !Array.isArray(data.holdings)) {
          showToast('Invalid backup file');
          return;
        }
        if (!window.confirm('Import this backup? Current data will be replaced.')) {
          e.target.value = '';
          return;
        }
        setHoldings((data.holdings || []).map(h => ({ note: '', ...h })));
        setCash(typeof data.cash === 'number' ? data.cash : 0);
        setTotalDividends(typeof data.totalDividends === 'number' ? data.totalDividends : 0);
        setRealizedPL(typeof data.realizedPL === 'number' ? data.realizedPL : 0);
        setTransactions(Array.isArray(data.transactions) ? data.transactions : []);
        setGoals(Array.isArray(data.goals) ? data.goals : defaultGoals);
        setLastUpdated(data.lastUpdated || new Date().toLocaleString());
        setSelected(data.holdings[0]?.ticker || 'LYC.AX');
        showToast('Backup imported successfully');
      } catch {
        showToast('Could not read backup file');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  };

  const resetPortfolio = () => {
    setShowMenu(false);
    if (!window.confirm('Reset everything back to your real starting data?')) return;
    setHoldings(initialHoldings);
    setCash(187.93);
    setTotalDividends(0);
    setRealizedPL(0);
    setTransactions(initialTransactions);
    setGoals(defaultGoals);
    setSelected('LYC.AX');
    setRange('3M');
    setHoldingsSort('value');
    setHoldingsSortDir('desc');
    setWatchlistFilter('all');
    touchUpdated();
    ['react-holdings','react-cash','react-dividends','react-realizedPL','react-transactions','react-goals','react-lastUpdated','react-selected','react-range','react-holdingsSort','react-holdingsSortDir','react-watchlistFilter'].forEach(k => localStorage.removeItem(k));
    showToast('Portfolio reset to your real data');
  };

  const clearTransactions = () => {
    if (!window.confirm('Clear all transactions?')) return;
    setTransactions([]);
    clearTxnFilters();
    showToast('Transactions cleared');
  };

  const deleteTransaction = (indexInFullList) => {
    if (!window.confirm('Delete this transaction?')) return;
    setTransactions(prev => prev.filter((_, i) => i !== indexInFullList));
    showToast('Transaction deleted');
  };

  const openGoalModal = (g) => {
    setEditingGoal(g);
    setGoalTarget(g.target.toString());
    setShowGoalModal(true);
  };

  const saveGoal = () => {
    const target = parseFloat(goalTarget);
    if (isNaN(target) || target <= 0) {
      showToast('Please enter a valid target');
      return;
    }
    setGoals(prev => prev.map(g => g.label === editingGoal.label ? { ...g, target } : g));
    showToast(`Goal updated for ${editingGoal.label}`);
    setShowGoalModal(false);
    setEditingGoal(null);
  };

  const deleteGoal = () => {
    if (!editingGoal) return;
    if (!window.confirm(`Delete goal "${editingGoal.label}"?`)) return;
    setGoals(prev => prev.filter(g => g.label !== editingGoal.label));
    showToast(`Goal "${editingGoal.label}" deleted`);
    setShowGoalModal(false);
    setEditingGoal(null);
  };

  const openAddGoalModal = () => {
    setNewGoalLabel('');
    setNewGoalTarget('');
    setNewGoalIsCash(false);
    setShowAddGoalModal(true);
  };

  const saveNewGoal = () => {
    const label = newGoalLabel.trim().toUpperCase() || (newGoalIsCash ? 'Cash Buffer' : '');
    const target = parseFloat(newGoalTarget);
    if (!label) { showToast('Please enter a label (e.g. BHP.AX)'); return; }
    if (isNaN(target) || target <= 0) { showToast('Please enter a valid target amount'); return; }
    if (goals.some(g => g.label.toUpperCase() === label.toUpperCase())) { showToast('That goal already exists'); return; }
    setGoals(prev => [...prev, { label, target, isCash: newGoalIsCash }]);
    showToast(`Goal added for ${label}`);
    setShowAddGoalModal(false);
  };

  const openAddFromWatchlist = (w) => {
    if (heldTickers.has(w.ticker)) {
      const existing = holdings.find(h => h.ticker === w.ticker);
      setNewTicker(w.ticker);
      setNewName(existing?.name || w.name);
      setNewShares('');
      setNewStockPrice((existing?.price ?? w.price).toString());
      setShowAddModal(true);
      showToast(`${w.ticker} is already held — enter shares to buy more`);
      return;
    }
    setNewTicker(w.ticker);
    setNewName(w.name);
    setNewShares('');
    setNewStockPrice(w.price.toString());
    setShowAddModal(true);
  };

  const openUpdatePrice = () => { setNewPrice(activeHolding.price.toString()); setShowPriceModal(true); };

  const saveNewPrice = () => {
    const price = parseFloat(newPrice);
    if (isNaN(price) || price <= 0) { showToast('Please enter a valid price'); return; }
    setHoldings(prev => prev.map(h => h.ticker === activeHolding.ticker ? { ...h, price } : h));
    touchUpdated();
    showToast(`Price updated for ${activeHolding.ticker}`);
    setShowPriceModal(false);
    setActiveHolding(null);
  };

  const openEditName = () => { setEditName(activeHolding.name || ''); setShowNameModal(true); };

  const saveEditName = () => {
    const name = editName.trim() || activeHolding.ticker;
    setHoldings(prev => prev.map(h => h.ticker === activeHolding.ticker ? { ...h, name } : h));
    touchUpdated();
    showToast(`Name updated for ${activeHolding.ticker}`);
    setShowNameModal(false);
    setActiveHolding(null);
  };

  const openEditNote = () => { setEditNote(activeHolding.note || ''); setShowNoteModal(true); };

  const saveEditNote = () => {
    setHoldings(prev => prev.map(h => h.ticker === activeHolding.ticker ? { ...h, note: editNote.trim() } : h));
    touchUpdated();
    showToast(`Note saved for ${activeHolding.ticker}`);
    setShowNoteModal(false);
    setActiveHolding(null);
  };

  const openBuyMore = () => { setBuyShares(''); setBuyPrice(activeHolding.price.toString()); setShowBuyModal(true); };

  const saveBuyMore = () => {
    const shares = parseFloat(buyShares);
    const price = parseFloat(buyPrice);
    if (isNaN(shares) || shares <= 0 || isNaN(price) || price <= 0) { showToast('Please enter valid numbers'); return; }
    setHoldings(prev =>
      prev.map(h => {
        if (h.ticker !== activeHolding.ticker) return h;
        const totalShares = h.shares + shares;
        const totalCost = (h.shares * h.avgCost) + (shares * price);
        return { ...h, shares: totalShares, avgCost: Number((totalCost / totalShares).toFixed(4)), price };
      })
    );
    setTransactions(prev => [{ date: getToday(), type: 'BUY', ticker: activeHolding.ticker, shares, price }, ...prev]);
    setCash(prev => prev - (shares * price));
    touchUpdated();
    showToast(`Bought ${shares} more ${activeHolding.ticker}`);
    setShowBuyModal(false);
    setActiveHolding(null);
  };

  const openSell = () => { setSellShares(''); setSellPrice(activeHolding.price.toString()); setShowSellModal(true); };

  const saveSell = () => {
    const shares = parseFloat(sellShares);
    const price = parseFloat(sellPrice);
    if (isNaN(shares) || shares <= 0 || isNaN(price) || price <= 0) { showToast('Please enter valid numbers'); return; }
    if (shares > activeHolding.shares) { showToast(`You only have ${activeHolding.shares} shares`); return; }
    const costBasis = shares * activeHolding.avgCost;
    const saleValue = shares * price;
    const profit = saleValue - costBasis;
    setHoldings(prev =>
      prev.map(h => {
        if (h.ticker !== activeHolding.ticker) return h;
        const remaining = h.shares - shares;
        if (remaining <= 0.0001) return null;
        return { ...h, shares: remaining, price };
      }).filter(Boolean)
    );
    setTransactions(prev => [{ date: getToday(), type: 'SELL', ticker: activeHolding.ticker, shares, price }, ...prev]);
    setCash(prev => prev + saleValue);
    setRealizedPL(prev => prev + profit);
    touchUpdated();
    showToast(`Sold ${shares} ${activeHolding.ticker} • P&L: A$${profit.toFixed(2)}`);
    setShowSellModal(false);
    setActiveHolding(null);
  };

  const openDividend = () => { setDividendAmount(''); setShowDividendModal(true); };

  const saveDividend = () => {
    const amount = parseFloat(dividendAmount);
    if (isNaN(amount) || amount <= 0) { showToast('Please enter a valid amount'); return; }
    setCash(prev => prev + amount);
    setTotalDividends(prev => prev + amount);
    setTransactions(prev => [{ date: getToday(), type: 'DIV', ticker: activeHolding.ticker, shares: 0, price: amount }, ...prev]);
    touchUpdated();
    showToast(`Dividend of A$${amount.toFixed(2)} recorded`);
    setShowDividendModal(false);
    setActiveHolding(null);
  };

  const openCashModal = () => {
    setCashInput(cash.toString());
    setCashAdjust('');
    setShowCashModal(true);
  };

  const saveCash = () => {
    const amount = parseFloat(cashInput);
    if (isNaN(amount) || amount < 0) { showToast('Please enter a valid amount'); return; }
    setCash(amount);
    touchUpdated();
    showToast('Cash set to A$' + amount.toFixed(2));
    setShowCashModal(false);
  };

  const depositCash = () => {
    const amount = parseFloat(cashAdjust);
    if (isNaN(amount) || amount <= 0) {
      showToast('Enter a valid deposit amount');
      return;
    }
    setCash(prev => prev + amount);
    setTransactions(prev => [{ date: getToday(), type: 'DEPOSIT', ticker: 'CASH', shares: 0, price: amount }, ...prev]);
    touchUpdated();
    showToast(`Deposited A$${amount.toFixed(2)}`);
    setCashAdjust('');
    setShowCashModal(false);
  };

  const withdrawCash = () => {
    const amount = parseFloat(cashAdjust);
    if (isNaN(amount) || amount <= 0) {
      showToast('Enter a valid withdraw amount');
      return;
    }
    if (amount > cash) {
      showToast('Not enough cash');
      return;
    }
    setCash(prev => prev - amount);
    setTransactions(prev => [{ date: getToday(), type: 'WITHDRAW', ticker: 'CASH', shares: 0, price: amount }, ...prev]);
    touchUpdated();
    showToast(`Withdrew A$${amount.toFixed(2)}`);
    setCashAdjust('');
    setShowCashModal(false);
  };

  const openDividendsModal = () => { setDividendsInput(totalDividends.toString()); setShowDividendsModal(true); };
  const saveDividendsTotal = () => {
    const amount = parseFloat(dividendsInput);
    if (isNaN(amount) || amount < 0) { showToast('Please enter a valid amount'); return; }
    setTotalDividends(amount); touchUpdated(); showToast('Dividends total updated'); setShowDividendsModal(false);
  };

  const openRealizedModal = () => { setRealizedInput(realizedPL.toString()); setShowRealizedModal(true); };
  const saveRealizedPL = () => {
    const amount = parseFloat(realizedInput);
    if (isNaN(amount)) { showToast('Please enter a valid number'); return; }
    setRealizedPL(amount); touchUpdated(); showToast('Realized P&L updated'); setShowRealizedModal(false);
  };

  const saveNewStock = () => {
    const ticker = newTicker.trim().toUpperCase();
    const name = newName.trim() || ticker;
    const shares = parseFloat(newShares);
    const price = parseFloat(newStockPrice);
    if (!ticker || isNaN(shares) || shares <= 0 || isNaN(price) || price <= 0) {
      showToast('Please fill in all fields correctly');
      return;
    }
    const existing = holdings.find(h => h.ticker === ticker);
    if (existing) {
      setHoldings(prev =>
        prev.map(h => {
          if (h.ticker !== ticker) return h;
          const totalShares = h.shares + shares;
          const totalCost = (h.shares * h.avgCost) + (shares * price);
          return { ...h, shares: totalShares, avgCost: Number((totalCost / totalShares).toFixed(4)), price };
        })
      );
      setTransactions(prev => [{ date: getToday(), type: 'BUY', ticker, shares, price }, ...prev]);
      setCash(prev => prev - (shares * price));
      setSelected(ticker);
      touchUpdated();
      showToast(`Bought ${shares} more ${ticker}`);
      setShowAddModal(false);
      setNewTicker(''); setNewName(''); setNewShares(''); setNewStockPrice('');
      return;
    }
    setHoldings(prev => [...prev, { ticker, name, shares, price, avgCost: price, note: '' }]);
    setTransactions(prev => [{ date: getToday(), type: 'BUY', ticker, shares, price }, ...prev]);
    setCash(prev => prev - (shares * price));
    setSelected(ticker);
    touchUpdated();
    showToast(`Added ${ticker} to portfolio`);
    setShowAddModal(false);
    setNewTicker(''); setNewName(''); setNewShares(''); setNewStockPrice('');
  };

  const handleAction = (action) => {
    if (!activeHolding) return;
    if (action === 'Update Price') { openUpdatePrice(); return; }
    if (action === 'Edit Name') { openEditName(); return; }
    if (action === 'Edit Note') { openEditNote(); return; }
    if (action === 'Buy More Shares') { openBuyMore(); return; }
    if (action === 'Sell Shares') { openSell(); return; }
    if (action === 'Record Dividend') { openDividend(); return; }
    if (action === 'Remove Holding') {
      if (!window.confirm(`Remove ${activeHolding.ticker} from your portfolio?`)) return;
      setHoldings(prev => prev.filter(h => h.ticker !== activeHolding.ticker));
      touchUpdated();
      showToast(`${activeHolding.ticker} removed`);
      setActiveHolding(null);
    }
  };

  const typeColor = (type) => {
    if (type === 'BUY' || type === 'DEPOSIT') return 'text-emerald-400';
    if (type === 'SELL' || type === 'WITHDRAW') return 'text-orange-400';
    if (type === 'DIV') return 'text-sky-400';
    return 'text-zinc-300';
  };

  const anyModalOpen = showPriceModal || showBuyModal || showSellModal || showDividendModal || showNameModal || showNoteModal;
  const isCompact = holdingsLayout === 'compact';

  const openTransactions = () => {
    setShowTransactions(true);
    clearTxnFilters();
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <header className="border-b border-zinc-800 bg-zinc-900/95 backdrop-blur sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-3 py-3">
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-emerald-400 truncate">Pete's ASX Portfolio</h1>
              <p className="text-[10px] sm:text-xs text-zinc-500 truncate">Last updated: {lastUpdated}</p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button onClick={() => setShowAddModal(true)} className="bg-emerald-700 hover:bg-emerald-600 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm">+ Add</button>
              <button onClick={openTransactions} className="bg-zinc-800 hover:bg-zinc-700 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm">
                Txns{transactions.length > 0 ? ` (${transactions.length})` : ''}
              </button>
              <div className="hidden sm:flex gap-1.5">
                <button onClick={downloadBackup} className="bg-zinc-800 hover:bg-zinc-700 px-2.5 py-1.5 rounded-lg text-sm">Save</button>
                <button onClick={triggerImport} className="bg-zinc-800 hover:bg-zinc-700 px-2.5 py-1.5 rounded-lg text-sm">Import</button>
                <button onClick={resetPortfolio} className="bg-red-900/60 hover:bg-red-900/80 px-2.5 py-1.5 rounded-lg text-sm text-red-200">Reset</button>
              </div>
              <div className="relative sm:hidden" ref={menuRef}>
                <button onClick={() => setShowMenu(v => !v)} className="bg-zinc-800 hover:bg-zinc-700 px-2.5 py-1.5 rounded-lg text-sm leading-none" aria-label="More">⋮</button>
                {showMenu && (
                  <div className="absolute right-0 top-full mt-1.5 w-36 bg-zinc-900 border border-zinc-700 rounded-xl shadow-xl overflow-hidden z-50">
                    <button onClick={downloadBackup} className="w-full text-left px-4 py-2.5 text-sm hover:bg-zinc-800">Save backup</button>
                    <button onClick={triggerImport} className="w-full text-left px-4 py-2.5 text-sm hover:bg-zinc-800">Import</button>
                    <button onClick={resetPortfolio} className="w-full text-left px-4 py-2.5 text-sm text-red-300 hover:bg-zinc-800">Reset</button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      <input ref={fileInputRef} type="file" accept=".json,application/json" className="hidden" onChange={handleImportFile} />

      <main className="max-w-7xl mx-auto px-3 py-4">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 mb-5">
          <div className="bg-zinc-900 rounded-xl p-3 border border-zinc-800">
            <p className="text-[10px] sm:text-xs text-zinc-400">Personal Value</p>
            <p className="text-lg sm:text-xl font-bold mt-0.5">A${Math.round(totalValue).toLocaleString()}</p>
            <p className="text-[10px] text-zinc-500 mt-0.5">Cost basis A${Math.round(totalCost).toLocaleString()}</p>
            <p className={`text-[10px] mt-0.5 ${unrealizedPL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              Unrealized {unrealizedPL >= 0 ? '▲' : '▼'} A${Math.abs(Math.round(unrealizedPL)).toLocaleString()}
              {totalCost > 0 && <span className="text-zinc-500"> · {unrealizedPct >= 0 ? '+' : ''}{unrealizedPct.toFixed(1)}%</span>}
            </p>
          </div>

          <div className="bg-zinc-900 rounded-xl p-3 border border-zinc-800">
            <p className="text-[10px] sm:text-xs text-zinc-400">Total Return</p>
            <p className={`text-lg sm:text-xl font-bold mt-0.5 ${totalReturn >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {totalReturn >= 0 ? '▲' : '▼'} A${Math.abs(Math.round(totalReturn)).toLocaleString()}
            </p>
            <p className="text-[10px] text-zinc-500 mt-0.5">
              {totalCost > 0 ? `${totalReturnPct >= 0 ? '+' : ''}${totalReturnPct.toFixed(1)}%` : '—'}
            </p>
            <p className="text-[10px] text-zinc-500">Unreal + Real + Divs</p>
          </div>

          <div onClick={openCashModal} className="bg-zinc-900 rounded-xl p-3 border border-zinc-800 cursor-pointer hover:border-zinc-600 active:scale-[0.98] transition">
            <p className="text-[10px] sm:text-xs text-zinc-400">Cash (tap)</p>
            <p className="text-lg sm:text-xl font-bold mt-0.5">A${Math.round(cash).toLocaleString()}</p>
          </div>

          <div onClick={openRealizedModal} className="bg-zinc-900 rounded-xl p-3 border border-zinc-800 cursor-pointer hover:border-zinc-600 active:scale-[0.98] transition">
            <p className="text-[10px] sm:text-xs text-zinc-400">Realized P&L (tap)</p>
            <p className={`text-lg sm:text-xl font-bold mt-0.5 ${realizedPL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              A${Math.round(realizedPL).toLocaleString()}
            </p>
          </div>

          <div onClick={openDividendsModal} className="bg-zinc-900 rounded-xl p-3 border border-zinc-800 cursor-pointer hover:border-zinc-600 active:scale-[0.98] transition">
            <p className="text-[10px] sm:text-xs text-zinc-400">Dividends (tap)</p>
            <p className="text-lg sm:text-xl font-bold mt-0.5">A${Math.round(totalDividends).toLocaleString()}</p>
          </div>

          <div className="bg-sky-950/50 rounded-xl p-3 border border-sky-700/50 col-span-2 sm:col-span-1">
            <p className="text-[10px] sm:text-xs text-sky-400">William</p>
            <p className={`text-lg sm:text-xl font-bold mt-0.5 ${williamPL >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
              {williamPL >= 0 ? '▲' : '▼'} A${Math.abs(williamPL).toFixed(0)}
            </p>
            <p className="text-[10px] text-zinc-400">{williamPLPercent.toFixed(1)}%</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base sm:text-lg font-semibold">
                  Holdings ({holdings.length})
                  {searchLower && sortedHoldings.length !== holdings.length && (
                    <span className="text-zinc-500 font-normal text-sm"> · {sortedHoldings.length} shown</span>
                  )}
                </h2>
                <div className="flex gap-1 flex-wrap justify-end">
                  {holdings.length > 0 && (
                    <>
                      <button onClick={exportHoldingsCSV} className="px-2 py-1 rounded-md text-[11px] bg-zinc-800 text-zinc-300 hover:bg-zinc-700">Export</button>
                      <button onClick={openBulkPriceModal} className="px-2 py-1 rounded-md text-[11px] bg-zinc-800 text-zinc-300 hover:bg-zinc-700">Update prices</button>
                    </>
                  )}
                  {[
                    { id: 'value', label: 'Value' },
                    { id: 'ticker', label: 'Ticker' },
                    { id: 'pl', label: 'P&L %' },
                    { id: 'weight', label: 'Weight %' },
                    { id: 'shares', label: 'Shares' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setHoldingsSort(s.id)}
                      className={`px-2 py-1 rounded-md text-[11px] ${holdingsSort === s.id ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'}`}
                    >
                      {s.label}
                    </button>
                  ))}

                  <button
                    onClick={() => setHoldingsSortDir(prev => prev === 'desc' ? 'asc' : 'desc')}
                    className="px-2 py-1 rounded-md text-[11px] bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
                    title={holdingsSortDir === 'desc' ? 'Currently highest first' : 'Currently lowest first'}
                  >
                    {holdingsSortDir === 'desc' ? '↓ Desc' : '↑ Asc'}
                  </button>
                </div>
              </div>

              <div className="flex gap-1">
                {[
                  { id: 'comfortable', label: 'Comfortable' },
                  { id: 'compact', label: 'Compact' },
                ].map((l) => (
                  <button
                    key={l.id}
                    onClick={() => setHoldingsLayout(l.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] ${
                      holdingsLayout === l.id ? 'bg-sky-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                    }`}
                  >
                    {l.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <input
                  type="text"
                  value={holdingsSearch}
                  onChange={(e) => setHoldingsSearch(e.target.value)}
                  placeholder="Search ticker, name or note..."
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-zinc-600"
                />
                {holdingsSearch && (
                  <button
                    onClick={() => setHoldingsSearch('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white text-lg leading-none"
                    title="Clear search"
                  >
                    ×
                  </button>
                )}
              </div>
              <p className="text-[11px] text-zinc-500 -mt-0.5">tap = chart · ⋯ = actions</p>

              {holdings.length === 0 ? (
                <div className="bg-zinc-900 border border-zinc-800 border-dashed rounded-xl p-8 text-center">
                  <p className="text-zinc-400 text-sm mb-3">No holdings yet</p>
                  <button onClick={() => setShowAddModal(true)} className="bg-emerald-700 hover:bg-emerald-600 px-4 py-2 rounded-lg text-sm">+ Add your first stock</button>
                </div>
              ) : sortedHoldings.length === 0 ? (
                <div className="bg-zinc-900 border border-zinc-800 border-dashed rounded-xl p-6 text-center">
                  <p className="text-zinc-400 text-sm">No holdings match “{holdingsSearch}”</p>
                  <button onClick={() => setHoldingsSearch('')} className="mt-2 text-xs text-emerald-400 hover:text-emerald-300">Clear search</button>
                </div>
              ) : (
                sortedHoldings.map((h) => {
                  const value = h.shares * h.price;
                  const cost = h.shares * h.avgCost;
                  const plDollars = value - cost;
                  const pl = h.avgCost > 0 ? ((h.price - h.avgCost) / h.avgCost * 100) : 0;
                  const pct = weightPct(value);

                  if (isCompact) {
                    return (
                      <div
                        key={h.ticker}
                        onClick={() => setSelected(h.ticker)}
                        className={`bg-zinc-900 px-3 py-2.5 rounded-xl border cursor-pointer transition active:scale-[0.98] flex items-center justify-between gap-2 ${selected === h.ticker ? 'border-emerald-500' : 'border-zinc-800'}`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-sm">{h.ticker}</p>
                            <p className="text-[10px] text-zinc-500 truncate hidden sm:block">{h.name}</p>
                          </div>
                          <p className="text-[10px] text-zinc-500">
                            {h.shares.toLocaleString()} × ${h.price}
                            {h.note ? ' · 📝' : ''}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-semibold text-sm">A${Math.round(value).toLocaleString()}</p>
                          <p className={`text-[10px] ${plDollars >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {plDollars >= 0 ? '▲' : '▼'} {Math.abs(pl).toFixed(1)}% · {pct}%
                          </p>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); setSelected(h.ticker); setActiveHolding(h); }}
                          className="text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 rounded-lg px-2 py-1 text-sm leading-none shrink-0"
                          title="Actions"
                        >
                          ⋯
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div
                      key={h.ticker}
                      onClick={() => setSelected(h.ticker)}
                      className={`bg-zinc-900 p-3.5 rounded-xl border cursor-pointer transition active:scale-[0.98] ${selected === h.ticker ? 'border-emerald-500' : 'border-zinc-800'}`}
                    >
                      <div className="flex justify-between items-start mb-2.5">
                        <div className="min-w-0">
                          <p className="font-semibold text-sm sm:text-base">{h.ticker}</p>
                          <p className="text-[11px] text-zinc-400 truncate max-w-[140px]">{h.name}</p>
                        </div>
                        <div className="flex items-start gap-2">
                          <div className="text-right">
                            <p className="font-semibold text-sm sm:text-base">A${Math.round(value).toLocaleString()}</p>
                            <p className={`text-[11px] ${plDollars >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                              {plDollars >= 0 ? '▲' : '▼'} A${Math.abs(Math.round(plDollars)).toLocaleString()} · {Math.abs(pl).toFixed(1)}% · {pct}%
                            </p>
                          </div>
                          <button
                            onClick={(e) => { e.stopPropagation(); setSelected(h.ticker); setActiveHolding(h); }}
                            className="text-zinc-400 hover:text-white bg-zinc-800 hover:bg-zinc-700 rounded-lg px-2 py-1 text-sm leading-none"
                            title="Actions"
                          >
                            ⋯
                          </button>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5 text-[11px]">
                        <div className="bg-zinc-950 rounded-lg p-1.5 text-center">
                          <p className="text-zinc-500">Shares</p>
                          <p className="font-medium">{h.shares.toLocaleString()}</p>
                        </div>
                        <div className="bg-zinc-950 rounded-lg p-1.5 text-center">
                          <p className="text-zinc-500">Price</p>
                          <p className="font-medium">${h.price}</p>
                        </div>
                        <div className="bg-zinc-950 rounded-lg p-1.5 text-center">
                          <p className="text-zinc-500">Avg</p>
                          <p className="font-medium">${h.avgCost}</p>
                        </div>
                      </div>
                      {h.note && <p className="mt-2 text-[11px] text-zinc-400 italic truncate">📝 {h.note}</p>}
                    </div>
                  );
                })
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <h2 className="text-base sm:text-lg font-semibold">
                  Goals <span className="text-xs text-zinc-500 font-normal">(closest first · tap to edit)</span>
                </h2>
                <button onClick={openAddGoalModal} className="text-xs bg-zinc-800 hover:bg-zinc-700 px-2.5 py-1 rounded-lg">+ Goal</button>
              </div>
              <div className="space-y-2.5">
                {goals.length === 0 ? (
                  <div className="bg-zinc-900 border border-zinc-800 border-dashed rounded-xl p-6 text-center">
                    <p className="text-zinc-400 text-sm mb-2">No goals yet</p>
                    <button onClick={openAddGoalModal} className="text-xs bg-emerald-700 hover:bg-emerald-600 px-3 py-1.5 rounded-lg">+ Add a goal</button>
                  </div>
                ) : (
                  sortedGoals.map((g) => {
                    const current = goalCurrent(g);
                    const percent = Math.min(100, Math.round((current / g.target) * 100));
                    const needed = Math.max(0, g.target - current);
                    return (
                      <div key={g.label} onClick={() => openGoalModal(g)} className="bg-zinc-900 p-3.5 rounded-xl border border-zinc-800 cursor-pointer hover:border-zinc-600 active:scale-[0.98] transition">
                        <div className="flex justify-between items-center mb-1">
                          <p className="font-medium text-sm">{g.label}</p>
                          <p className="text-sm font-semibold">A${Math.round(current).toLocaleString()}</p>
                        </div>
                        <p className="text-[11px] text-zinc-400 mb-1.5">Target: A${g.target.toLocaleString()} · {percent}%</p>
                        <div className="h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-500 rounded-full" style={{ width: `${percent}%` }}></div>
                        </div>
                        <p className="text-[11px] mt-1 text-amber-400">{needed > 0 ? `A$${Math.round(needed).toLocaleString()} needed` : '🎉 Done'}</p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <h3 className="font-semibold text-sm sm:text-base">{selected} Performance</h3>
                <div className="flex gap-1">
                  {['1M', '3M', '6M', '1Y'].map((r) => (
                    <button key={r} onClick={() => setRange(r)} className={`px-2.5 py-1 rounded-md text-[11px] ${range === r ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300'}`}>{r}</button>
                  ))}
                </div>
              </div>
              {hasChartData ? (
                <div className="h-56 sm:h-64"><Line data={chartData} options={chartOptions} /></div>
              ) : (
                <div className="h-56 sm:h-64 flex items-center justify-center border border-zinc-800 border-dashed rounded-xl">
                  <div className="text-center px-4">
                    <p className="text-zinc-400 text-sm">No chart history for {selected}</p>
                    <p className="text-zinc-500 text-xs mt-1">Demo charts only exist for the original stocks</p>
                  </div>
                </div>
              )}
            </div>

            <div className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800">
              <h3 className="font-semibold text-sm sm:text-base mb-1">Allocation</h3>
              <p className="text-[11px] text-zinc-500 mb-3">Tap a stock to show its chart</p>
              <div className="flex flex-col sm:flex-row gap-5 items-center">
                <div className="w-36 h-36 sm:w-40 sm:h-40"><Doughnut data={allocationData} options={doughnutOptions} /></div>
                <div className="flex-1 space-y-1.5 text-sm w-full">
                  {allocationItems.map((item, i) => (
                    <div
                      key={item.label}
                      onClick={() => { if (!item.isCash) setSelected(item.label); }}
                      className={`flex justify-between items-center rounded-lg px-2 py-1.5 transition ${item.isCash ? '' : 'cursor-pointer hover:bg-zinc-800 active:scale-[0.99]'} ${!item.isCash && selected === item.label ? 'bg-zinc-800 ring-1 ring-emerald-500/50' : ''}`}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: allocationData.datasets[0].backgroundColor[i] }}></div>
                        <span className="text-xs sm:text-sm">{item.label}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-medium text-xs sm:text-sm">A${Math.round(item.value).toLocaleString()}</span>
                        <span className="text-zinc-500 text-[11px] ml-2">{weightPct(item.value)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <h2 className="text-base sm:text-lg font-semibold">Watchlist <span className="text-xs text-zinc-500 font-normal">(tap to add / buy more)</span></h2>
                <div className="flex gap-1">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'notheld', label: 'Not held' },
                    { id: 'held', label: 'Held' },
                  ].map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setWatchlistFilter(f.id)}
                      className={`px-2 py-1 rounded-md text-[11px] ${
                        watchlistFilter === f.id ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredWatchlist.length === 0 ? (
                  <div className="col-span-full bg-zinc-900 border border-zinc-800 border-dashed rounded-xl p-6 text-center">
                    <p className="text-zinc-400 text-sm">No stocks in this filter</p>
                  </div>
                ) : (
                  filteredWatchlist.map((w) => {
                    const isHeld = heldTickers.has(w.ticker);
                    return (
                      <div
                        key={w.ticker}
                        onClick={() => openAddFromWatchlist(w)}
                        className={`bg-zinc-900 p-3 rounded-xl border flex justify-between items-center cursor-pointer hover:border-zinc-600 active:scale-[0.98] transition ${isHeld ? 'border-emerald-700/60' : 'border-zinc-800'}`}
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <p className="font-medium text-sm">{w.ticker}</p>
                            {isHeld && <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-900/60 text-emerald-300 font-medium">Held</span>}
                          </div>
                          <p className="text-[11px] text-zinc-400">{w.name}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-sm">A${w.price}</p>
                          <p className={`text-[11px] ${w.change >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                            {w.change >= 0 ? '▲' : '▼'} {Math.abs(w.change)}%
                          </p>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>
      </main>

      {showScrollTop && (
        <button
          onClick={scrollToTop}
          className="fixed bottom-20 right-4 z-40 w-11 h-11 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg flex items-center justify-center text-lg font-bold active:scale-95 transition"
          aria-label="Back to top"
        >
          ↑
        </button>
      )}

      {activeHolding && !anyModalOpen && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-md p-5 border border-zinc-700">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">{activeHolding.ticker}</h2>
              <button onClick={closeAllOverlays} className="text-2xl text-zinc-400 hover:text-white">×</button>
            </div>
            <div className="space-y-2">
              <button onClick={() => handleAction('Update Price')} className="w-full bg-zinc-800 hover:bg-zinc-700 py-3 rounded-xl text-sm font-medium text-left px-4">Update Price</button>
              <button onClick={() => handleAction('Edit Name')} className="w-full bg-zinc-800 hover:bg-zinc-700 py-3 rounded-xl text-sm font-medium text-left px-4">Edit Name</button>
              <button onClick={() => handleAction('Edit Note')} className="w-full bg-zinc-800 hover:bg-zinc-700 py-3 rounded-xl text-sm font-medium text-left px-4">Edit Note</button>
              <button onClick={() => handleAction('Buy More Shares')} className="w-full bg-zinc-800 hover:bg-zinc-700 py-3 rounded-xl text-sm font-medium text-left px-4">Buy More Shares</button>
              <button onClick={() => handleAction('Sell Shares')} className="w-full bg-zinc-800 hover:bg-zinc-700 py-3 rounded-xl text-sm font-medium text-left px-4">Sell Shares</button>
              <button onClick={() => handleAction('Record Dividend')} className="w-full bg-zinc-800 hover:bg-zinc-700 py-3 rounded-xl text-sm font-medium text-left px-4">Record Dividend</button>
              <button onClick={() => handleAction('Remove Holding')} className="w-full bg-red-900/40 hover:bg-red-900/60 py-3 rounded-xl text-sm font-medium text-left px-4 text-red-300">Remove Holding</button>
            </div>
          </div>
        </Backdrop>
      )}

      {showBulkPriceModal && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-md p-5 border border-zinc-700 max-h-[85vh] flex flex-col">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Update Prices</h2>
              <button onClick={closeAllOverlays} className="text-2xl text-zinc-400 hover:text-white">×</button>
            </div>
            <p className="text-xs text-zinc-400 mb-3">Enter today’s price for each stock. Leave blank to skip.</p>
            <div className="overflow-auto flex-1 space-y-2.5 mb-4">
              {[...holdings].sort((a, b) => a.ticker.localeCompare(b.ticker)).map((h) => (
                <div key={h.ticker} className="flex items-center gap-3">
                  <div className="w-24 shrink-0">
                    <p className="text-sm font-medium">{h.ticker}</p>
                    <p className="text-[10px] text-zinc-500">was ${h.price}</p>
                  </div>
                  <input
                    type="number"
                    step="0.001"
                    value={bulkPrices[h.ticker] ?? ''}
                    onChange={(e) => setBulkPrices(prev => ({ ...prev, [h.ticker]: e.target.value }))}
                    className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={closeAllOverlays} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-2.5 rounded-xl">Cancel</button>
              <button onClick={saveBulkPrices} className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 rounded-xl">Save prices</button>
            </div>
          </div>
        </Backdrop>
      )}

      {showNameModal && activeHolding && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-sm p-5 border border-zinc-700">
            <h2 className="text-lg font-semibold mb-4">Edit Name – {activeHolding.ticker}</h2>
            <label className="block text-sm text-zinc-400 mb-1">Company Name</label>
            <input type="text" value={editName} onChange={(e) => setEditName(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-5 focus:outline-none focus:ring-2 focus:ring-emerald-500" autoFocus />
            <div className="flex gap-3">
              <button onClick={closeAllOverlays} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-2.5 rounded-xl">Cancel</button>
              <button onClick={saveEditName} className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 rounded-xl">Save</button>
            </div>
          </div>
        </Backdrop>
      )}

      {showNoteModal && activeHolding && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-sm p-5 border border-zinc-700">
            <h2 className="text-lg font-semibold mb-4">Edit Note – {activeHolding.ticker}</h2>
            <label className="block text-sm text-zinc-400 mb-1">Note (optional)</label>
            <textarea value={editNote} onChange={(e) => setEditNote(e.target.value)} rows={4} placeholder="e.g. Bought on dip, long-term hold..." className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-5 focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none text-sm" autoFocus />
            <div className="flex gap-3">
              <button onClick={closeAllOverlays} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-2.5 rounded-xl">Cancel</button>
              <button onClick={saveEditNote} className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 rounded-xl">Save</button>
            </div>
          </div>
        </Backdrop>
      )}

      {showGoalModal && editingGoal && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-sm p-5 border border-zinc-700">
            <h2 className="text-lg font-semibold mb-4">Edit Goal – {editingGoal.label}</h2>
            <label className="block text-sm text-zinc-400 mb-1">Target Amount (AUD)</label>
            <input type="number" step="100" value={goalTarget} onChange={(e) => setGoalTarget(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-5 focus:outline-none focus:ring-2 focus:ring-emerald-500" autoFocus />
            <div className="flex flex-col gap-2">
              <div className="flex gap-3">
                <button onClick={closeAllOverlays} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-2.5 rounded-xl">Cancel</button>
                <button onClick={saveGoal} className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 rounded-xl">Save</button>
              </div>
              <button onClick={deleteGoal} className="w-full bg-red-900/40 hover:bg-red-900/60 py-2.5 rounded-xl text-red-300 text-sm">Delete Goal</button>
            </div>
          </div>
        </Backdrop>
      )}

      {showAddGoalModal && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-sm p-5 border border-zinc-700">
            <h2 className="text-lg font-semibold mb-4">Add New Goal</h2>
            <label className="block text-sm text-zinc-400 mb-1">Label (e.g. BHP.AX or Cash Buffer)</label>
            <input type="text" value={newGoalLabel} onChange={(e) => setNewGoalLabel(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" autoFocus />
            <label className="block text-sm text-zinc-400 mb-1">Target Amount (AUD)</label>
            <input type="number" step="100" value={newGoalTarget} onChange={(e) => setNewGoalTarget(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <label className="flex items-center gap-2 text-sm text-zinc-300 mb-5 cursor-pointer">
              <input type="checkbox" checked={newGoalIsCash} onChange={(e) => setNewGoalIsCash(e.target.checked)} className="rounded" />
              This is a Cash goal
            </label>
            <div className="flex gap-3">
              <button onClick={closeAllOverlays} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-2.5 rounded-xl">Cancel</button>
              <button onClick={saveNewGoal} className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 rounded-xl">Add Goal</button>
            </div>
          </div>
        </Backdrop>
      )}

      {showCashModal && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-sm p-5 border border-zinc-700">
            <h2 className="text-lg font-semibold mb-1">Cash</h2>
            <p className="text-sm text-zinc-400 mb-4">Current: <span className="text-white font-medium">A${cash.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span></p>

            <label className="block text-sm text-zinc-400 mb-1">Deposit or withdraw amount</label>
            <input
              type="number"
              step="0.01"
              value={cashAdjust}
              onChange={(e) => setCashAdjust(e.target.value)}
              placeholder="e.g. 500"
              className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              autoFocus
            />
            <div className="flex gap-2 mb-5">
              <button onClick={depositCash} className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 rounded-xl text-sm font-medium">Deposit</button>
              <button onClick={withdrawCash} className="flex-1 bg-orange-600 hover:bg-orange-500 py-2.5 rounded-xl text-sm font-medium">Withdraw</button>
            </div>

            <div className="border-t border-zinc-700 pt-4">
              <label className="block text-sm text-zinc-400 mb-1">Or set exact total</label>
              <input
                type="number"
                step="0.01"
                value={cashInput}
                onChange={(e) => setCashInput(e.target.value)}
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              <div className="flex gap-3">
                <button onClick={closeAllOverlays} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-2.5 rounded-xl">Cancel</button>
                <button onClick={saveCash} className="flex-1 bg-zinc-700 hover:bg-zinc-600 py-2.5 rounded-xl">Set total</button>
              </div>
            </div>
          </div>
        </Backdrop>
      )}

      {showDividendsModal && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-sm p-5 border border-zinc-700">
            <h2 className="text-lg font-semibold mb-4">Edit Dividends Total</h2>
            <label className="block text-sm text-zinc-400 mb-1">Total Dividends (AUD)</label>
            <input type="number" step="0.01" value={dividendsInput} onChange={(e) => setDividendsInput(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-5 focus:outline-none focus:ring-2 focus:ring-emerald-500" autoFocus />
            <div className="flex gap-3">
              <button onClick={closeAllOverlays} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-2.5 rounded-xl">Cancel</button>
              <button onClick={saveDividendsTotal} className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 rounded-xl">Save</button>
            </div>
          </div>
        </Backdrop>
      )}

      {showRealizedModal && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-sm p-5 border border-zinc-700">
            <h2 className="text-lg font-semibold mb-4">Edit Realized P&L</h2>
            <label className="block text-sm text-zinc-400 mb-1">Realized Profit / Loss (AUD)</label>
            <input type="number" step="0.01" value={realizedInput} onChange={(e) => setRealizedInput(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-5 focus:outline-none focus:ring-2 focus:ring-emerald-500" autoFocus />
            <div className="flex gap-3">
              <button onClick={closeAllOverlays} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-2.5 rounded-xl">Cancel</button>
              <button onClick={saveRealizedPL} className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 rounded-xl">Save</button>
            </div>
          </div>
        </Backdrop>
      )}

      {showPriceModal && activeHolding && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-sm p-5 border border-zinc-700">
            <h2 className="text-lg font-semibold mb-4">Update Price – {activeHolding.ticker}</h2>
            <label className="block text-sm text-zinc-400 mb-1">New Price (AUD)</label>
            <input type="number" step="0.001" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-5 focus:outline-none focus:ring-2 focus:ring-emerald-500" autoFocus />
            <div className="flex gap-3">
              <button onClick={closeAllOverlays} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-2.5 rounded-xl">Cancel</button>
              <button onClick={saveNewPrice} className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 rounded-xl">Save</button>
            </div>
          </div>
        </Backdrop>
      )}

      {showBuyModal && activeHolding && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-sm p-5 border border-zinc-700">
            <h2 className="text-lg font-semibold mb-4">Buy More – {activeHolding.ticker}</h2>
            <label className="block text-sm text-zinc-400 mb-1">Number of Shares</label>
            <input type="number" step="1" value={buyShares} onChange={(e) => setBuyShares(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" autoFocus />
            <label className="block text-sm text-zinc-400 mb-1">Price Paid (AUD)</label>
            <input type="number" step="0.001" value={buyPrice} onChange={(e) => setBuyPrice(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-5 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <div className="flex gap-3">
              <button onClick={closeAllOverlays} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-2.5 rounded-xl">Cancel</button>
              <button onClick={saveBuyMore} className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 rounded-xl">Buy</button>
            </div>
          </div>
        </Backdrop>
      )}

      {showSellModal && activeHolding && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-sm p-5 border border-zinc-700">
            <h2 className="text-lg font-semibold mb-4">Sell – {activeHolding.ticker}</h2>
            <p className="text-sm text-zinc-400 mb-3">You have {activeHolding.shares.toLocaleString()} shares</p>
            <label className="block text-sm text-zinc-400 mb-1">Shares to Sell</label>
            <input type="number" step="1" value={sellShares} onChange={(e) => setSellShares(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" autoFocus />
            <label className="block text-sm text-zinc-400 mb-1">Sell Price (AUD)</label>
            <input type="number" step="0.001" value={sellPrice} onChange={(e) => setSellPrice(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-5 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <div className="flex gap-3">
              <button onClick={closeAllOverlays} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-2.5 rounded-xl">Cancel</button>
              <button onClick={saveSell} className="flex-1 bg-orange-600 hover:bg-orange-500 py-2.5 rounded-xl">Sell</button>
            </div>
          </div>
        </Backdrop>
      )}

      {showDividendModal && activeHolding && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-sm p-5 border border-zinc-700">
            <h2 className="text-lg font-semibold mb-4">Record Dividend – {activeHolding.ticker}</h2>
            <label className="block text-sm text-zinc-400 mb-1">Dividend Amount (AUD)</label>
            <input type="number" step="0.01" value={dividendAmount} onChange={(e) => setDividendAmount(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-5 focus:outline-none focus:ring-2 focus:ring-emerald-500" autoFocus />
            <div className="flex gap-3">
              <button onClick={closeAllOverlays} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-2.5 rounded-xl">Cancel</button>
              <button onClick={saveDividend} className="flex-1 bg-blue-600 hover:bg-blue-500 py-2.5 rounded-xl">Record</button>
            </div>
          </div>
        </Backdrop>
      )}

      {showAddModal && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-sm p-5 border border-zinc-700">
            <h2 className="text-lg font-semibold mb-4">{heldTickers.has(newTicker.trim().toUpperCase()) ? 'Buy More' : 'Add New Stock'}</h2>
            <label className="block text-sm text-zinc-400 mb-1">Ticker (e.g. CBA.AX)</label>
            <input type="text" value={newTicker} onChange={(e) => setNewTicker(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" autoFocus />
            <label className="block text-sm text-zinc-400 mb-1">Company Name (optional)</label>
            <input type="text" value={newName} onChange={(e) => setNewName(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <label className="block text-sm text-zinc-400 mb-1">Number of Shares</label>
            <input type="number" step="1" value={newShares} onChange={(e) => setNewShares(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-3 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <label className="block text-sm text-zinc-400 mb-1">Price Paid (AUD)</label>
            <input type="number" step="0.001" value={newStockPrice} onChange={(e) => setNewStockPrice(e.target.value)} className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2.5 mb-5 focus:outline-none focus:ring-2 focus:ring-emerald-500" />
            <div className="flex gap-3">
              <button onClick={closeAllOverlays} className="flex-1 bg-zinc-800 hover:bg-zinc-700 py-2.5 rounded-xl">Cancel</button>
              <button onClick={saveNewStock} className="flex-1 bg-emerald-600 hover:bg-emerald-500 py-2.5 rounded-xl">{heldTickers.has(newTicker.trim().toUpperCase()) ? 'Buy' : 'Add'}</button>
            </div>
          </div>
        </Backdrop>
      )}

      {showTransactions && (
        <Backdrop onClose={closeAllOverlays}>
          <div className="bg-zinc-900 rounded-2xl w-full max-w-3xl p-5 border border-zinc-700 max-h-[85vh] flex flex-col">
            <div className="flex justify-between items-start mb-2 gap-2">
              <div>
                <h2 className="text-lg font-semibold">Transactions</h2>
                <p className="text-[11px] text-zinc-500">
                  {txnFiltersActive
                    ? `Showing ${filteredTransactions.length} of ${transactions.length}`
                    : `${transactions.length} total`}
                </p>
              </div>
              <div className="flex items-center gap-2 sm:gap-3 flex-wrap justify-end">
                {txnFiltersActive && (
                  <button onClick={clearTxnFilters} className="text-xs text-amber-400 hover:text-amber-300">Clear filters</button>
                )}
                <button onClick={exportTransactionsCSV} className="text-xs text-emerald-400 hover:text-emerald-300">Export CSV</button>
                <button onClick={clearTransactions} className="text-xs text-red-400 hover:text-red-300">Clear All</button>
                <button onClick={closeAllOverlays} className="text-2xl text-zinc-400 hover:text-white">×</button>
              </div>
            </div>

            <div className="relative mb-3">
              <input
                type="text"
                value={txnSearch}
                onChange={(e) => setTxnSearch(e.target.value)}
                placeholder="Search date, type, ticker..."
                className="w-full bg-zinc-800 border border-zinc-700 rounded-xl px-3 py-2 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 placeholder:text-zinc-600"
              />
              {txnSearch && (
                <button
                  onClick={() => setTxnSearch('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white text-lg leading-none"
                  title="Clear search"
                >
                  ×
                </button>
              )}
            </div>

            <div className="flex gap-1.5 mb-2 flex-wrap">
              {['ALL', 'BUY', 'SELL', 'DIV', 'DEPOSIT', 'WITHDRAW'].map((f) => (
                <button key={f} onClick={() => setTxnFilter(f)} className={`px-3 py-1 rounded-lg text-xs font-medium ${txnFilter === f ? 'bg-emerald-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'}`}>{f}</button>
              ))}
            </div>
            {txnTickers.length > 0 && (
              <div className="flex gap-1.5 mb-4 flex-wrap">
                <button onClick={() => setTxnTickerFilter('ALL')} className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${txnTickerFilter === 'ALL' ? 'bg-sky-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'}`}>All tickers</button>
                {txnTickers.map((t) => (
                  <button key={t} onClick={() => setTxnTickerFilter(t)} className={`px-2.5 py-1 rounded-lg text-[11px] font-medium ${txnTickerFilter === t ? 'bg-sky-600 text-white' : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'}`}>{t}</button>
                ))}
              </div>
            )}
            <div className="overflow-auto flex-1">
              {filteredTransactions.length === 0 ? (
                <p className="text-center text-zinc-500 py-10">No matching transactions</p>
              ) : (
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-zinc-400 border-b border-zinc-700">
                      <th className="py-2 pr-2">Date</th>
                      <th className="py-2 pr-2">Type</th>
                      <th className="py-2 pr-2">Ticker</th>
                      <th className="py-2 pr-2 text-right">Shares</th>
                      <th className="py-2 pr-2 text-right">Amount</th>
                      <th className="py-2 w-8"></th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredTransactions.map((t) => {
                      const realIndex = transactions.findIndex(
                        (orig) => orig.date === t.date && orig.type === t.type && orig.ticker === t.ticker && orig.shares === t.shares && orig.price === t.price
                      );
                      return (
                        <tr key={`${t.date}-${t.type}-${t.ticker}-${t.shares}-${t.price}-${realIndex}`} className="border-b border-zinc-800">
                          <td className="py-2 pr-2 text-xs">{t.date}</td>
                          <td className={`py-2 pr-2 font-medium text-xs ${typeColor(t.type)}`}>{t.type}</td>
                          <td className="py-2 pr-2 text-xs">{t.ticker || '—'}</td>
                          <td className="py-2 pr-2 text-right text-xs">{isCashTxn(t.type) ? '—' : t.shares.toLocaleString()}</td>
                          <td className="py-2 pr-2 text-right text-xs">
                            {isCashTxn(t.type) ? `A$${Number(t.price).toFixed(2)}` : `A$${t.price}`}
                          </td>
                          <td className="py-2 text-right">
                            <button onClick={() => deleteTransaction(realIndex)} className="text-zinc-500 hover:text-red-400 text-sm px-1" title="Delete transaction">×</button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </Backdrop>
      )}

      {message && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 bg-emerald-600 text-white px-5 py-2.5 rounded-xl shadow-lg z-50 text-sm">
          {message}
        </div>
      )}
    </div>
  );
}

export default App;