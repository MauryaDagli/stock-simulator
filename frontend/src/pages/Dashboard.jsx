import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import { DollarSign, Percent, TrendingUp, Activity } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { io } from 'socket.io-client';

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const { data } = await API.get('/portfolio');
        setPortfolio(data);
      } catch (error) {
        console.error('Failed to fetch portfolio', error);
      } finally {
        setLoading(false);
      }
    };
    fetchPortfolio();

    const socket = io('http://localhost:5000');
    socket.on('marketUpdate', (data) => {
      if (!data.stocks) return;
      const stockMap = new Map(data.stocks.map(s => [s._id, s.currentPrice]));
      setPortfolio(prev => prev.map(p => {
        if (p.stock && stockMap.has(p.stock._id)) {
          return { ...p, stock: { ...p.stock, currentPrice: stockMap.get(p.stock._id) } };
        }
        return p;
      }));
    });

    return () => socket.disconnect();
  }, []);

  const totalInvested = portfolio.reduce((acc, p) => acc + (p.stock.currentPrice * p.quantity), 0);
  const netWorth = user.balance + totalInvested;

  // Mock chart data for aesthetic
  const chartData = [
    { name: 'Mon', value: netWorth * 0.95 },
    { name: 'Tue', value: netWorth * 0.98 },
    { name: 'Wed', value: netWorth * 0.93 },
    { name: 'Thu', value: netWorth * 1.02 },
    { name: 'Fri', value: netWorth * 1.01 },
    { name: 'Sat', value: netWorth * 0.99 },
    { name: 'Sun', value: netWorth },
  ];

  if (loading) return <div style={{padding: '2rem'}}>Loading dashboard...</div>;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <header style={styles.header}>
        <div>
          <h1 className="text-gradient">Welcome back, {user.username}</h1>
          <p style={{color: 'var(--text-secondary)'}}>Here is your portfolio overview</p>
        </div>
      </header>

      <div style={styles.statsGrid}>
        <div className="glass-card" style={styles.statCard}>
          <div style={styles.statIconWrapper}>
            <DollarSign color="var(--accent-primary)" size={24} />
          </div>
          <div>
            <p style={styles.statLabel}>Net Worth</p>
            <h3 style={styles.statValue}>${netWorth.toLocaleString(undefined, {minimumFractionDigits: 2})}</h3>
          </div>
        </div>

        <div className="glass-card" style={styles.statCard}>
          <div style={{...styles.statIconWrapper, background: 'rgba(16, 185, 129, 0.1)'}}>
            <Activity color="var(--success)" size={24} />
          </div>
          <div>
            <p style={styles.statLabel}>Purchasing Power</p>
            <h3 style={styles.statValue}>${user.balance.toLocaleString(undefined, {minimumFractionDigits: 2})}</h3>
          </div>
        </div>

        <div className="glass-card" style={styles.statCard}>
          <div style={{...styles.statIconWrapper, background: 'rgba(139, 92, 246, 0.1)'}}>
            <TrendingUp color="var(--accent-secondary)" size={24} />
          </div>
          <div>
            <p style={styles.statLabel}>Total Invested</p>
            <h3 style={styles.statValue}>${totalInvested.toLocaleString(undefined, {minimumFractionDigits: 2})}</h3>
          </div>
        </div>
      </div>

      <div style={styles.contentGrid}>
        <div className="glass-card" style={styles.chartSection}>
          <h3 style={{marginBottom: '1.5rem'}}>Net Worth History (Mock)</h3>
          <div style={{height: '300px', width: '100%'}}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--accent-primary)" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="var(--accent-primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" vertical={false} />
                <XAxis dataKey="name" stroke="var(--text-secondary)" tick={{fill: 'var(--text-secondary)'}} />
                <YAxis dataKey="value" stroke="var(--text-secondary)" tick={{fill: 'var(--text-secondary)'}} domain={['auto', 'auto']} tickFormatter={(value) => `$${value/1000}k`} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)', borderRadius: '8px' }}
                  itemStyle={{ color: 'white' }}
                />
                <Area type="monotone" dataKey="value" stroke="var(--accent-primary)" strokeWidth={3} fillOpacity={1} fill="url(#colorValue)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-card" style={styles.assetsSection}>
          <h3 style={{marginBottom: '1.5rem'}}>Top Holdings</h3>
          {portfolio.length === 0 ? (
            <p style={{color: 'var(--text-secondary)'}}>You don't own any stocks yet.</p>
          ) : (
            <div style={styles.holdingsList}>
              {portfolio.filter(p => p.stock).slice(0, 4).map((p) => (
                <div key={p.stock._id} style={styles.holdingItem}>
                  <div style={styles.holdingSymbolBlock}>
                    <div style={styles.symbolIcon}>{p.stock.symbol.substring(0,2)}</div>
                    <div>
                      <h4 style={{margin: 0}}>{p.stock.symbol}</h4>
                      <div style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>{p.quantity} shares</div>
                    </div>
                  </div>
                  <div style={{textAlign: 'right'}}>
                    <h4 style={{margin: 0}}>${(p.stock.currentPrice * p.quantity).toLocaleString(undefined, {minimumFractionDigits: 2})}</h4>
                    <div style={{fontSize: '0.8rem', color: 'var(--success)'}}>${p.stock.currentPrice}/sh</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  header: {
    marginBottom: '2rem',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '1.5rem',
    marginBottom: '2rem',
  },
  statCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '1.5rem',
  },
  statIconWrapper: {
    width: '56px',
    height: '56px',
    borderRadius: '16px',
    background: 'rgba(59, 130, 246, 0.1)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  statLabel: {
    color: 'var(--text-secondary)',
    fontSize: '0.875rem',
    fontWeight: 500,
    margin: '0 0 0.25rem 0',
  },
  statValue: {
    margin: 0,
    fontSize: '1.75rem',
  },
  contentGrid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '1.5rem',
  },
  chartSection: {
    padding: '1.5rem',
  },
  assetsSection: {
    padding: '1.5rem',
  },
  holdingsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  holdingItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '1rem',
    background: 'rgba(0,0,0,0.2)',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border-color)',
    transition: 'transform 0.2s',
  },
  holdingSymbolBlock: {
    display: 'flex',
    alignItems: 'center',
    gap: '1rem',
  },
  symbolIcon: {
    width: '40px',
    height: '40px',
    borderRadius: '8px',
    background: 'linear-gradient(135deg, #1e293b, #0f172a)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    border: '1px solid rgba(255,255,255,0.1)',
  }
};

export default Dashboard;
