import { useState, useEffect, useContext } from 'react';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { Search, ShoppingCart, TrendingUp } from 'lucide-react';
import { io } from 'socket.io-client';
import { AreaChart, Area, ResponsiveContainer, YAxis } from 'recharts';
import OptionChain from '../components/OptionChain';

const StockMarket = () => {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  const [selectedStock, setSelectedStock] = useState(null);
  const [tradeType, setTradeType] = useState('buy');
  const [segment, setSegment] = useState('Delivery'); // NEW
  const [quantity, setQuantity] = useState(1);
  const [tradeLoading, setTradeLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', type: '' });

  const { updateBalance, user } = useContext(AuthContext);

  useEffect(() => {
    fetchStocks();
    
    // Setup Socket connection
    const socket = io('http://localhost:5000');
    socket.on('marketUpdate', (data) => {
      if (!data.stocks) return;
      const stockMap = new Map(data.stocks.map(s => [s._id, s]));
      
      setStocks(prev => prev.map(s => stockMap.has(s._id) ? { ...s, currentPrice: stockMap.get(s._id).currentPrice } : s));
      
      setSelectedStock(prev => {
        if (prev && stockMap.has(prev._id)) {
          const updated = stockMap.get(prev._id);
          return { 
            ...prev, 
            currentPrice: updated.currentPrice,
            historyData: updated.historyData || []
          };
        }
        return prev;
      });
    });

    return () => socket.disconnect();
  }, []);

  const fetchStocks = async () => {
    try {
      const { data } = await API.get('/stocks');
      setStocks(data);
    } catch (error) {
      console.error('Failed to fetch stocks', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTrade = async (e) => {
    e.preventDefault();
    setTradeLoading(true);
    setMessage({ text: '', type: '' });

    try {
      const endpoint = tradeType === 'buy' ? '/trade/buy' : '/trade/sell';
      const { data } = await API.post(endpoint, {
        stockId: selectedStock._id,
        quantity: Number(quantity),
        segment
      });
      
      updateBalance(data.newBalance, data.marginAvailable);
      setMessage({ text: `Successfully ${tradeType === 'buy' ? 'bought' : 'sold'} ${quantity} shares of ${selectedStock.symbol} (${segment})`, type: 'success' });
      setQuantity(1);
    } catch (error) {
      setMessage({ text: error.response?.data?.message || 'Trade failed', type: 'error' });
    } finally {
      setTradeLoading(false);
    }
  };

  const filteredStocks = stocks.filter(s => 
    s.symbol.toLowerCase().includes(search.toLowerCase()) || 
    s.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <header style={styles.header}>
        <div>
          <h1 className="text-gradient">Stock Market</h1>
          <p style={{color: 'var(--text-secondary)'}}>Explore and trade available companies</p>
        </div>
        
        <div style={styles.searchBox}>
          <Search size={20} color="var(--text-secondary)" />
          <input 
            type="text" 
            placeholder="Search symbols or names..." 
            style={styles.searchInput}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </header>

      <div style={styles.layout}>
        <div style={styles.stockList}>
          {loading ? (
            <p>Loading market data...</p>
          ) : filteredStocks.map(stock => (
            <div 
              key={stock._id} 
              className="glass-card" 
              style={{
                ...styles.stockCard, 
                borderColor: selectedStock?._id === stock._id ? 'var(--accent-primary)' : 'var(--border-color)',
                transform: selectedStock?._id === stock._id ? 'translateX(5px)' : 'none'
              }}
              onClick={() => { setSelectedStock(stock); setMessage({text:'', type:''}); }}
            >
              <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
                <div style={styles.stockIcon}>
                  <TrendingUp size={20} color="var(--accent-primary)" />
                </div>
                <div>
                  <h3 style={{margin: 0}}>{stock.symbol}</h3>
                  <p style={{color: 'var(--text-secondary)', margin: 0, fontSize: '0.875rem'}}>{stock.name}</p>
                </div>
              </div>
              <div style={{textAlign: 'right'}}>
                <h3 style={{margin: 0}}>${stock.currentPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}</h3>
              </div>
            </div>
          ))}
        </div>

        <div style={styles.tradePanel}>
          {selectedStock ? (
            <div className="glass-card" style={{position: 'sticky', top: '2rem'}}>
              <h2 style={{marginBottom: '0.5rem'}}>{selectedStock.symbol}</h2>
              <p style={{color: 'var(--text-secondary)', marginBottom: '1.5rem'}}>{selectedStock.name}</p>
              
              {selectedStock.historyData && selectedStock.historyData.length > 0 && (
                <div style={{height: '100px', width: '100%', marginBottom: '1rem'}}>
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={selectedStock.historyData}>
                      <defs>
                        <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <YAxis domain={['dataMin', 'dataMax']} hide={true} />
                      <Area type="monotone" dataKey="price" stroke="var(--accent-primary)" strokeWidth={2} fillOpacity={1} fill="url(#colorPrice)" isAnimationActive={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              )}
              
              <div style={styles.priceDisplay}>
                <span style={{fontSize: '2rem', fontWeight: 'bold'}}>${selectedStock.currentPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                <span style={{color: 'var(--text-secondary)'}}>per share</span>
              </div>

              <div style={styles.tradeTabs}>
                <button 
                  style={{...styles.tabBtn, background: tradeType === 'buy' ? 'rgba(59, 130, 246, 0.2)' : 'transparent', color: tradeType === 'buy' ? 'var(--accent-primary)' : 'white'}}
                  onClick={() => setTradeType('buy')}
                  type="button"
                >
                  Buy
                </button>
                <button 
                  style={{...styles.tabBtn, background: tradeType === 'sell' ? 'rgba(239, 68, 68, 0.2)' : 'transparent', color: tradeType === 'sell' ? 'var(--danger)' : 'white'}}
                  onClick={() => setTradeType('sell')}
                  type="button"
                >
                  Sell
                </button>
              </div>

              <form onSubmit={handleTrade} style={{marginTop: '1.5rem'}}>
                <div className="input-group" style={{marginBottom: '1rem'}}>
                  <label className="input-label">Segment</label>
                  <div style={{display: 'flex', gap: '0.5rem'}}>
                    <button 
                      type="button"
                      style={{...styles.tabBtn, flex: 1, padding: '0.5rem', background: segment === 'Delivery' ? 'rgba(255,255,255,0.1)' : 'transparent', border: segment === 'Delivery' ? '1px solid var(--border-color)' : '1px solid transparent'}}
                      onClick={() => setSegment('Delivery')}
                    >Delivery (CNC)</button>
                    <button 
                      type="button"
                      style={{...styles.tabBtn, flex: 1, padding: '0.5rem', background: segment === 'Intraday' ? 'rgba(255,255,255,0.1)' : 'transparent', border: segment === 'Intraday' ? '1px solid var(--border-color)' : '1px solid transparent'}}
                      onClick={() => setSegment('Intraday')}
                    >Intraday (MIS 5x)</button>
                  </div>
                </div>

                <div className="input-group">
                  <label className="input-label">Quantity</label>
                  <input 
                    type="number" 
                    min="1" 
                    className="input-field" 
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    required
                  />
                </div>

                <div style={styles.summaryBox}>
                  <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem'}}>
                    <span>Estimated Cost:</span>
                    <strong>${(selectedStock.currentPrice * quantity).toLocaleString(undefined, {minimumFractionDigits: 2})}</strong>
                  </div>
                  <div style={{display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem', color: 'var(--accent-primary)'}}>
                    <span>Margin Required:</span>
                    <strong>${(segment === 'Intraday' ? (selectedStock.currentPrice * quantity) / 5 : selectedStock.currentPrice * quantity).toLocaleString(undefined, {minimumFractionDigits: 2})}</strong>
                  </div>
                  <div style={{display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', fontSize: '0.875rem'}}>
                    <span>Available Margin:</span>
                    <span>${(user.marginAvailable ?? user.balance).toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                  </div>
                </div>

                {message.text && (
                  <div style={{
                    padding: '0.75rem', 
                    borderRadius: 'var(--radius-md)', 
                    marginBottom: '1rem',
                    fontSize: '0.875rem',
                    background: message.type === 'success' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                    color: message.type === 'success' ? 'var(--success)' : 'var(--danger)',
                    border: `1px solid ${message.type === 'success' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)'}`
                  }}>
                    {message.text}
                  </div>
                )}

                <button 
                  type="submit" 
                  className={`btn ${tradeType === 'buy' ? 'btn-primary' : 'btn-danger'}`} 
                  style={{width: '100%'}}
                  disabled={tradeLoading}
                >
                  <ShoppingCart size={18} /> {tradeLoading ? 'Processing...' : `Confirm ${tradeType.toUpperCase()}`}
                </button>
              </form>

              {/* Render Option Chain if the stock is an Index */}
              {selectedStock.type === 'Index' && <OptionChain stock={selectedStock} />}

            </div>
          ) : (
            <div className="glass-card" style={{textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-secondary)'}}>
              <TrendingUp size={48} style={{opacity: 0.5, marginBottom: '1rem'}} />
              <h3>Select a Stock</h3>
              <p>Choose a stock from the list to view details and execute trades.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
    flexWrap: 'wrap',
    gap: '1rem',
  },
  searchBox: {
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(0,0,0,0.2)',
    border: '1px solid var(--border-color)',
    padding: '0.5rem 1rem',
    borderRadius: 'var(--radius-xl)',
    gap: '0.75rem',
    width: '300px',
  },
  searchInput: {
    background: 'transparent',
    border: 'none',
    color: 'white',
    outline: 'none',
    width: '100%',
  },
  layout: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '2rem',
  },
  stockList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  stockCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
    padding: '1.25rem 1.5rem',
  },
  stockIcon: {
    width: '48px',
    height: '48px',
    borderRadius: '12px',
    background: 'rgba(59, 130, 246, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tradePanel: {
    
  },
  priceDisplay: {
    display: 'flex',
    alignItems: 'baseline',
    gap: '0.5rem',
    marginBottom: '2rem',
    paddingBottom: '1.5rem',
    borderBottom: '1px solid var(--border-color)',
  },
  tradeTabs: {
    display: 'flex',
    background: 'rgba(0,0,0,0.2)',
    borderRadius: 'var(--radius-md)',
    padding: '0.25rem',
    marginBottom: '1.5rem',
  },
  tabBtn: {
    flex: 1,
    padding: '0.75rem',
    border: 'none',
    borderRadius: 'var(--radius-sm)',
    cursor: 'pointer',
    fontWeight: 600,
    transition: 'all 0.2s',
  },
  summaryBox: {
    background: 'rgba(0,0,0,0.2)',
    padding: '1rem',
    borderRadius: 'var(--radius-md)',
    marginBottom: '1.5rem',
    border: '1px solid var(--border-color)',
  }
};

export default StockMarket;
