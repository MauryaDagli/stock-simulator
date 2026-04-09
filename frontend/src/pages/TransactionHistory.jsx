import { useState, useEffect } from 'react';
import API from '../services/api';
import { History, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

const TransactionHistory = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const { data } = await API.get('/portfolio/transactions');
      setTransactions(data);
    } catch (error) {
      console.error('Failed to fetch transactions', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <header style={styles.header}>
        <div>
          <h1 className="text-gradient">Transaction History</h1>
          <p style={{color: 'var(--text-secondary)'}}>Review your past trading activity</p>
        </div>
      </header>

      {loading ? (
        <p>Loading transactions...</p>
      ) : transactions.length === 0 ? (
        <div className="glass-card" style={{textAlign: 'center', padding: '4rem'}}>
          <History size={48} style={{opacity: 0.5, marginBottom: '1rem'}} />
          <h3>No transactions yet</h3>
          <p style={{color: 'var(--text-secondary)'}}>Your trading history will appear here once you make your first trade.</p>
        </div>
      ) : (
        <div className="glass-card" style={{padding: 0, overflow: 'hidden'}}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Type</th>
                <th style={styles.th}>Asset</th>
                <th style={styles.th}>Date & Time</th>
                <th style={{...styles.th, textAlign: 'right'}}>Quantity</th>
                <th style={{...styles.th, textAlign: 'right'}}>Price Executed</th>
                <th style={{...styles.th, textAlign: 'right'}}>Total Amount</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((tx) => {
                const isBuy = tx.type === 'buy';
                const total = tx.quantity * tx.priceAtTransaction;
                
                return (
                  <tr key={tx._id} style={styles.tr}>
                    <td style={styles.td}>
                      <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: isBuy ? 'rgba(59, 130, 246, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                        color: isBuy ? 'var(--accent-primary)' : 'var(--danger)',
                        padding: '0.25rem 0.75rem',
                        borderRadius: 'var(--radius-xl)',
                        fontSize: '0.875rem',
                        fontWeight: 500,
                        textTransform: 'uppercase'
                      }}>
                        {isBuy ? <ArrowDownLeft size={16}/> : <ArrowUpRight size={16}/>}
                        {tx.type}
                      </div>
                    </td>
                    <td style={styles.td}>
                      <div style={{fontWeight: 600}}>{tx.stock?.symbol || 'Unknown'}</div>
                      <div style={{fontSize: '0.8rem', color: 'var(--text-secondary)'}}>{tx.stock?.name || 'Unknown'}</div>
                    </td>
                    <td style={{...styles.td, color: 'var(--text-secondary)'}}>{formatDate(tx.createdAt)}</td>
                    <td style={{...styles.td, textAlign: 'right'}}>{tx.quantity}</td>
                    <td style={{...styles.td, textAlign: 'right'}}>${tx.priceAtTransaction.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                    <td style={{...styles.td, textAlign: 'right', fontWeight: 600}}>
                      {isBuy ? '-' : '+'}${total.toLocaleString(undefined, {minimumFractionDigits: 2})}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

const styles = {
  header: {
    marginBottom: '2rem',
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
  }
};

export default TransactionHistory;
