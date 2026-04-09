import { useState, useEffect } from 'react';
import API from '../services/api';
import { AuthContext } from '../context/AuthContext';
import { io } from 'socket.io-client';

const OptionChain = ({ stock }) => {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!stock) return;

    const fetchOptions = async () => {
      try {
        const { data } = await API.get(`/stocks/${stock._id}/options`);
        setOptions(data);
      } catch (error) {
        console.error('Failed to fetch options chain', error);
      } finally {
        setLoading(false);
      }
    };
    
    fetchOptions();

    const socket = io('http://localhost:5000');
    socket.on('marketUpdate', (data) => {
      if (!data.options) return;
      const optMap = new Map(data.options.map(o => [o._id, o.currentPrice]));
      setOptions(prev => prev.map(opt => optMap.has(opt._id) ? { ...opt, currentPrice: optMap.get(opt._id) } : opt));
    });

    return () => socket.disconnect();
  }, [stock]);

  if (!stock || stock.type !== 'Index') {
    return null; // For simplicity, only show options for Indices
  }

  if (loading) return <p>Loading Option Chain...</p>;

  // Group by strike price
  const chainData = {};
  options.forEach(opt => {
    if (!chainData[opt.strike]) chainData[opt.strike] = {};
    chainData[opt.strike][opt.type] = opt;
  });

  const strikes = Object.keys(chainData).map(Number).sort((a,b) => a - b);

  return (
    <div className="glass-card" style={{marginTop: '2rem'}}>
      <h3 style={{marginBottom: '1rem'}}>Option Chain ({stock.symbol})</h3>
      <div style={{overflowX: 'auto'}}>
        <table style={{width: '100%', textAlign: 'center', borderCollapse: 'collapse'}}>
          <thead>
            <tr style={{borderBottom: '1px solid var(--border-color)'}}>
              <th style={{padding: '0.5rem', color: 'var(--success)'}}>CE Price (Calls)</th>
              <th style={{padding: '0.5rem', background: 'rgba(0,0,0,0.2)'}}>Strike Price</th>
              <th style={{padding: '0.5rem', color: 'var(--danger)'}}>PE Price (Puts)</th>
            </tr>
          </thead>
          <tbody>
            {strikes.map(strike => {
              const ce = chainData[strike]['CE'];
              const pe = chainData[strike]['PE'];
              const isITM_CE = strike < stock.currentPrice;
              const isITM_PE = strike > stock.currentPrice;

              return (
                <tr key={strike} style={{borderBottom: '1px solid rgba(255,255,255,0.05)'}}>
                  <td style={{
                    padding: '0.5rem', 
                    background: isITM_CE ? 'rgba(16, 185, 129, 0.1)' : 'transparent'
                  }}>
                    {ce ? `$${ce.currentPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}` : '-'}
                  </td>
                  <td style={{padding: '0.5rem', background: 'rgba(0,0,0,0.2)', fontWeight: 'bold'}}>
                    {strike}
                  </td>
                  <td style={{
                    padding: '0.5rem', 
                    background: isITM_PE ? 'rgba(239, 68, 68, 0.1)' : 'transparent'
                  }}>
                    {pe ? `$${pe.currentPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}` : '-'}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default OptionChain;
