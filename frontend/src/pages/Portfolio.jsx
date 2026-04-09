import { useState, useEffect } from 'react';
import API from '../services/api';
import { PieChart as PieChartIcon, ArrowRightLeft } from 'lucide-react';

const Portfolio = () => {
  const [portfolio, setPortfolio] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPortfolio();
  }, []);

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

  const totalValue = portfolio.reduce((acc, p) => acc + (p.stock.currentPrice * p.quantity), 0);
  const totalInvested = portfolio.reduce((acc, p) => acc + p.totalInvested, 0);
  const totalProfitLossPct = totalInvested === 0 ? 0 : ((totalValue - totalInvested) / totalInvested) * 100;
  const isProfit = totalValue >= totalInvested;

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <header style={styles.header}>
        <div>
          <h1 className="text-gradient">My Portfolio</h1>
          <p style={{color: 'var(--text-secondary)'}}>Detailed view of your holdings</p>
        </div>
      </header>

      {loading ? (
        <p>Loading your assets...</p>
      ) : (
        <>
          <div className="glass-card" style={styles.summaryCard}>
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Total Asset Value</span>
              <h2 style={{margin: 0}}>${totalValue.toLocaleString(undefined, {minimumFractionDigits: 2})}</h2>
            </div>
            <div style={styles.divider} />
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Total Invested Base</span>
              <h2 style={{margin: 0}}>${totalInvested.toLocaleString(undefined, {minimumFractionDigits: 2})}</h2>
            </div>
            <div style={styles.divider} />
            <div style={styles.summaryItem}>
              <span style={styles.summaryLabel}>Overall Return</span>
              <h2 style={{margin: 0, color: isProfit ? 'var(--success)' : 'var(--danger)'}}>
                {isProfit ? '+' : ''}{totalProfitLossPct.toFixed(2)}%
              </h2>
            </div>
          </div>

          <h3 style={{marginBottom: '1rem'}}>Holdings</h3>
          {portfolio.length === 0 ? (
            <div className="glass-card" style={{textAlign: 'center', padding: '4rem'}}>
              <PieChartIcon size={48} style={{opacity: 0.5, marginBottom: '1rem'}} />
              <h3>Your portfolio is empty</h3>
              <p style={{color: 'var(--text-secondary)'}}>Head over to the Stock Market to start trading.</p>
            </div>
          ) : (
            <div style={styles.tableCard} className="glass-card">
              <table style={styles.table}>
                <thead>
                  <tr>
                    <th style={styles.th}>Asset</th>
                    <th style={styles.th}>Quantity</th>
                    <th style={styles.th}>Avg Cost</th>
                    <th style={styles.th}>Current Price</th>
                    <th style={styles.th}>Total Value</th>
                    <th style={styles.th}>Return</th>
                  </tr>
                </thead>
                <tbody>
                  {portfolio.map((p) => {
                    const avgCost = p.totalInvested / p.quantity;
                    const currentValue = p.stock.currentPrice * p.quantity;
                    const returnPct = ((p.stock.currentPrice - avgCost) / avgCost) * 100;
                    const isPositive = returnPct >= 0;

                    return (
                      <tr key={p.stock._id} style={styles.tr}>
                        <td style={styles.td}>
                          <div style={{display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
                            <div style={styles.symbolIcon}>{p.stock.symbol.substring(0,2)}</div>
                            <div>
                              <div style={{fontWeight: 600}}>{p.stock.symbol}</div>
                              <div style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>{p.stock.name}</div>
                            </div>
                          </div>
                        </td>
                        <td style={styles.td}>{p.quantity}</td>
                        <td style={styles.td}>${avgCost.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                        <td style={styles.td}>${p.stock.currentPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                        <td style={styles.td}>${currentValue.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                        <td style={{...styles.td, color: isPositive ? 'var(--success)' : 'var(--danger)', fontWeight: 600}}>
                          {isPositive ? '+' : ''}{returnPct.toFixed(2)}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

const styles = {
  header: {
    marginBottom: '2rem',
  },
  summaryCard: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '2rem',
    marginBottom: '2rem',
    background: 'linear-gradient(135deg, rgba(26, 29, 36, 0.9), rgba(15, 23, 42, 0.9))',
  },
  summaryItem: {
    flex: 1,
    textAlign: 'center',
  },
  summaryLabel: {
    color: 'var(--text-secondary)',
    fontSize: '0.875rem',
    display: 'block',
    marginBottom: '0.5rem',
  },
  divider: {
    width: '1px',
    height: '60px',
    background: 'var(--border-color)',
  },
  tableCard: {
    padding: 0,
    overflow: 'hidden',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
  },
  th: {
    textAlign: 'left',
    padding: '1.25rem 1.5rem',
    borderBottom: '1px solid var(--border-color)',
    color: 'var(--text-secondary)',
    fontWeight: 500,
    fontSize: '0.875rem',
    background: 'rgba(0,0,0,0.2)',
  },
  td: {
    padding: '1.25rem 1.5rem',
    borderBottom: '1px solid rgba(255,255,255,0.05)',
  },
  tr: {
    transition: 'background 0.2s',
  },
  symbolIcon: {
    width: '36px',
    height: '36px',
    borderRadius: '8px',
    background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    fontSize: '0.875rem',
  }
};

export default Portfolio;
