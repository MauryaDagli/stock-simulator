import { useState, useEffect } from 'react';
import API from '../services/api';
import { Settings, Plus, Edit2, Trash2, X } from 'lucide-react';

const AdminPanel = () => {
  const [stocks, setStocks] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [selectedStockId, setSelectedStockId] = useState(null);
  
  const [formData, setFormData] = useState({ symbol: '', name: '', currentPrice: '' });
  const [message, setMessage] = useState({ text: '', type: '' });

  useEffect(() => {
    fetchStocks();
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

  const handleOpenModal = (stock = null) => {
    if (stock) {
      setEditMode(true);
      setSelectedStockId(stock._id);
      setFormData({ symbol: stock.symbol, name: stock.name, currentPrice: stock.currentPrice });
    } else {
      setEditMode(false);
      setSelectedStockId(null);
      setFormData({ symbol: '', name: '', currentPrice: '' });
    }
    setMessage({ text: '', type: '' });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage({ text: '', type: '' });

    try {
      if (editMode) {
        await API.put(`/stocks/${selectedStockId}`, formData);
        setMessage({ text: 'Stock updated successfully!', type: 'success' });
      } else {
        await API.post('/stocks', formData);
        setMessage({ text: 'Stock added successfully!', type: 'success' });
      }
      fetchStocks();
      setTimeout(() => handleCloseModal(), 1500);
    } catch (error) {
      setMessage({ text: error.response?.data?.message || 'Action failed', type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this stock? This may break existing user transactions relating to this stock.')) {
      try {
        await API.delete(`/stocks/${id}`);
        fetchStocks();
      } catch (error) {
        console.error('Error deleting stock', error);
      }
    }
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '1200px', margin: '0 auto' }}>
      <header style={styles.header}>
        <div>
          <div style={{display: 'flex', alignItems: 'center', gap: '1rem'}}>
            <h1 className="text-gradient">Admin Settings</h1>
            <span style={styles.adminBadge}>Admin Area</span>
          </div>
          <p style={{color: 'var(--text-secondary)'}}>Manage platform stocks and configurations</p>
        </div>
        <button className="btn btn-primary" onClick={() => handleOpenModal()}>
          <Plus size={18} /> Add New Stock
        </button>
      </header>

      {loading ? (
        <p>Loading asset management...</p>
      ) : (
        <div className="glass-card" style={{padding: 0, overflow: 'hidden'}}>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>Symbol</th>
                <th style={styles.th}>Name</th>
                <th style={styles.th}>Current Price</th>
                <th style={{...styles.th, textAlign: 'right'}}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {stocks.map((stock) => (
                <tr key={stock._id} style={styles.tr}>
                  <td style={{...styles.td, fontWeight: 600}}>{stock.symbol}</td>
                  <td style={styles.td}>{stock.name}</td>
                  <td style={styles.td}>${stock.currentPrice.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                  <td style={{...styles.td, textAlign: 'right'}}>
                    <div style={{display: 'flex', justifyContent: 'flex-end', gap: '0.5rem'}}>
                      <button style={styles.iconBtn} onClick={() => handleOpenModal(stock)}>
                        <Edit2 size={16} color="var(--accent-primary)" />
                      </button>
                      <button style={styles.iconBtn} onClick={() => handleDelete(stock._id)}>
                        <Trash2 size={16} color="var(--danger)" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {stocks.length === 0 && (
            <div style={{padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)'}}>
              No stocks found. Add some to get started.
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {isModalOpen && (
        <div style={styles.modalOverlay}>
          <div className="glass-card" style={styles.modalContent}>
            <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem'}}>
              <h3 style={{margin: 0}}>{editMode ? 'Edit Stock' : 'Add New Stock'}</h3>
              <button 
                onClick={handleCloseModal} 
                style={{background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer'}}
              >
                <X size={24} />
              </button>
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

            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label className="input-label">Stock Symbol</label>
                <input 
                  type="text" 
                  name="symbol"
                  className="input-field" 
                  value={formData.symbol}
                  onChange={handleChange}
                  required
                  style={{textTransform: 'uppercase'}}
                />
              </div>
              <div className="input-group">
                <label className="input-label">Company Name</label>
                <input 
                  type="text" 
                  name="name"
                  className="input-field" 
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="input-group">
                <label className="input-label">Current Price ($)</label>
                <input 
                  type="number" 
                  name="currentPrice"
                  step="0.01"
                  min="0.01"
                  className="input-field" 
                  value={formData.currentPrice}
                  onChange={handleChange}
                  required
                />
              </div>
              
              <button type="submit" className="btn btn-primary" style={{width: '100%', marginTop: '1rem'}}>
                {editMode ? 'Update Stock' : 'Create Stock'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const styles = {
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
  },
  adminBadge: {
    background: 'rgba(245, 158, 11, 0.15)',
    color: 'var(--warning)',
    padding: '0.25rem 0.75rem',
    borderRadius: 'var(--radius-xl)',
    fontSize: '0.75rem',
    fontWeight: 600,
    border: '1px solid rgba(245, 158, 11, 0.3)',
    textTransform: 'uppercase',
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
  iconBtn: {
    background: 'rgba(0,0,0,0.2)',
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
    width: '36px',
    height: '36px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'all 0.2s'
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.7)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
  },
  modalContent: {
    width: '100%',
    maxWidth: '500px',
    background: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    transform: 'translateY(0)',
  }
};

export default AdminPanel;
