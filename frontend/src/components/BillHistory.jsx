import { useState, useEffect } from 'react'
import axios from 'axios'

// SVG Icons
const Icons = {
  bill: (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
      <polyline points="10 9 9 9 8 9"/>
    </svg>
  ),
  calendar: (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
      <line x1="16" y1="2" x2="16" y2="6"/>
      <line x1="8" y1="2" x2="8" y2="6"/>
      <line x1="3" y1="10" x2="21" y2="10"/>
    </svg>
  ),
  user: (
    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
      <circle cx="12" cy="7" r="4"/>
    </svg>
  ),
  download: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="7 10 12 15 17 10"/>
      <line x1="12" y1="15" x2="12" y2="3"/>
    </svg>
  ),
  spinner: (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" strokeOpacity="0.25"/>
      <path d="M12 2a10 10 0 0 1 10 10" stroke="var(--primary)">
        <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="1s" repeatCount="indefinite"/>
      </path>
    </svg>
  ),
  empty: (
    <svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
      <polyline points="10 9 9 9 8 9"/>
    </svg>
  ),
  error: (
    <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10"/>
      <line x1="12" y1="8" x2="12" y2="12"/>
      <line x1="12" y1="16" x2="12.01" y2="16"/>
    </svg>
  ),
  receipt: (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14 2 14 8 20 8"/>
      <line x1="16" y1="13" x2="8" y2="13"/>
      <line x1="16" y1="17" x2="8" y2="17"/>
      <polyline points="10 9 9 9 8 9"/>
    </svg>
  ),
}

function BillHistory({ user, apiBase }) {
  const isAdmin = user.role === 'ADMIN'
  const [activeTab, setActiveTab] = useState('all')
  const [bills, setBills] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [downloading, setDownloading] = useState(null)
  const [students, setStudents] = useState([])
  const [selectedStudentId, setSelectedStudentId] = useState('')

  // Admin can inspect any student's bills; normal users are pinned to their own.
  useEffect(() => {
    if (!isAdmin) return
    axios.get(`${apiBase}/admin/students`, { withCredentials: true })
      .then((response) => setStudents(response.data))
      .catch(() => { /* the bills view still works without the picker */ })
  }, [apiBase, isAdmin])

  useEffect(() => {
    fetchBills()
  }, [activeTab, selectedStudentId])

  const requestOptions = { withCredentials: true }

  const fetchBills = async () => {
    setLoading(true)
    setError('')
    try {
      // Admin without a selection sees the system-wide overview.
      if (isAdmin && !selectedStudentId) {
        const response = await axios.get(`${apiBase}/admin/bills`, requestOptions)
        const all = response.data
        setBills(activeTab === 'due' ? all.filter((b) => b.status === 'DUE')
          : activeTab === 'paid' ? all.filter((b) => b.status !== 'DUE')
          : all)
        return
      }

      const suffix = activeTab === 'due' ? '/due' : activeTab === 'paid' ? '/paid' : ''
      const query = selectedStudentId ? `?studentId=${encodeURIComponent(selectedStudentId)}` : ''
      const response = await axios.get(`${apiBase}/bills/me${suffix}${query}`, requestOptions)
      setBills(response.data)
    } catch (err) {
      const status = err.response?.status
      if (status === 401) {
        setError('Your session has expired. Please sign in again.')
      } else {
        setError(err.response?.data?.message || 'Failed to load bills. Please try again.')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleDownloadReceipt = async (billId) => {
    setDownloading(billId)
    try {
      const response = await axios.get(`${apiBase}/bills/${billId}/receipt`, {
        ...requestOptions,
        responseType: 'blob',
      })
      const url = window.URL.createObjectURL(new Blob([response.data], { type: 'application/pdf' }))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `receipt_${billId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to download receipt.')
    } finally {
      setDownloading(null)
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })
  }

  const formatDateTime = (dateStr) => {
    if (!dateStr) return '-'
    return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) + ' ' +
           new Date(dateStr).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  }

  const formatAmount = (amount) => {
    if (!amount) return '₹0.00'
    return '₹' + Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  }

  const getStatusClass = (status) => {
    switch (status) {
      case 'DUE': return 'due'
      case 'PARTIALLY_PAID': return 'partially-paid'
      case 'PAID': return 'paid'
      default: return ''
    }
  }

  const StatusBadge = ({ status }) => (
    <span className={`status-badge ${getStatusClass(status)}`}>
      {status.replace('_', ' ')}
    </span>
  )

  const MetaItem = ({ icon, children }) => (
    <span style={{ display: 'flex', alignItems: 'center', gap: '0.375rem' }}>
      <span style={{ color: 'var(--text-muted)', opacity: 0.7 }}>{icon}</span>
      {children}
    </span>
  )

  if (loading) {
    return (
      <div className="bill-history">
        <div className="loading-state">
          <Icons.spinner />
          <p>Loading bills...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="bill-history">
      <div className="page-header">
        <h2>Bill History</h2>
      </div>
      {isAdmin && (
        <div className="admin-picker">
          <label htmlFor="student-select">View bills for:</label>
          <select
            id="student-select"
            value={selectedStudentId}
            onChange={(e) => setSelectedStudentId(e.target.value)}
          >
            <option value="">All students (admin overview)</option>
            {students.map((s) => (
              <option key={s.studentId} value={s.studentId}>
                {s.name} ({s.studentId})
              </option>
            ))}
          </select>
        </div>
      )}

      {error && (
        <div className="error-state" role="alert">
          {Icons.error}
          <h3>Unable to load bills</h3>
          <p>{error}</p>
          <button
            className="btn-receipt"
            onClick={fetchBills}
            style={{ marginTop: '1rem', background: 'var(--primary)', width: 'auto' }}
          >
            Try Again
          </button>
        </div>
      )}

      <div className="tabs" role="tablist" aria-label="Bill status filters">
        <button
          className={`tab-btn ${activeTab === 'all' ? 'active' : ''}`}
          onClick={() => setActiveTab('all')}
          role="tab"
          aria-selected={activeTab === 'all'}
        >
          All Bills
        </button>
        <button
          className={`tab-btn ${activeTab === 'due' ? 'active' : ''}`}
          onClick={() => setActiveTab('due')}
          role="tab"
          aria-selected={activeTab === 'due'}
        >
          Due Bills
        </button>
        <button
          className={`tab-btn ${activeTab === 'paid' ? 'active' : ''}`}
          onClick={() => setActiveTab('paid')}
          role="tab"
          aria-selected={activeTab === 'paid'}
        >
          Paid Bills
        </button>
      </div>

      {bills.length === 0 ? (
        <div className="empty-state">
          {Icons.empty}
          <p>No bills found.</p>
          <p>
            {activeTab === 'due' ? 'No due bills at this time.' :
             activeTab === 'paid' ? 'No paid bills yet.' :
             'No bills recorded.'}
          </p>
        </div>
      ) : (
        <div className="bill-list">
          {bills.map((bill) => (
            <article key={bill.id + (bill.studentId || '')} className="bill-card">
              <header className="bill-card-header">
                <div className="bill-info">
                  <h3>{bill.description}</h3>
                  <div className="bill-meta">
                    <MetaItem icon={Icons.bill}>Bill ID: {bill.id}</MetaItem>
                    {isAdmin && bill.studentId && (
                      <MetaItem icon={Icons.user}>Student: {bill.studentId}</MetaItem>
                    )}
                    <MetaItem icon={Icons.calendar}>Due: {formatDate(bill.dueDate)}</MetaItem>
                  </div>
                </div>
                <div className="bill-status">
                  <StatusBadge status={bill.status} />
                  <div className="amount-summary">
                    <div className="amount-row total">
                      <span className="label">Total:</span>
                      <span className="value">{formatAmount(bill.totalAmount)}</span>
                    </div>
                    <div className="amount-row paid">
                      <span className="label">Paid:</span>
                      <span className="value">{formatAmount(bill.paidAmount)}</span>
                    </div>
                    <div className="amount-row due">
                      <span className="label">Due:</span>
                      <span className="value">{formatAmount(bill.dueAmount)}</span>
                    </div>
                  </div>
                </div>
              </header>

              {(bill.payments && bill.payments.length > 0) && (
                <div className="bill-card-body">
                  <div className="payments-section">
                    <h4>Payment Installments</h4>
                    <div className="table-wrapper">
                      <table className="payment-table">
                        <thead>
                          <tr>
                            <th>Receipt No.</th>
                            <th>Date</th>
                            <th>Amount</th>
                            <th>Mode</th>
                            <th>Transaction ID</th>
                          </tr>
                        </thead>
                        <tbody>
                          {bill.payments.map((payment) => (
                            <tr key={payment.id}>
                              <td className="receipt-number">{payment.receiptNumber}</td>
                              <td>{formatDateTime(payment.paymentDate)}</td>
                              <td className="amount">{formatAmount(payment.amount)}</td>
                              <td>{payment.paymentMode}</td>
                              <td>{payment.transactionId}</td>
                            </tr>
                          ))}
                          <tr className="total-row">
                            <td colSpan="2"><strong>Total Paid</strong></td>
                            <td className="amount"><strong>{formatAmount(bill.paidAmount)}</strong></td>
                            <td colSpan="2"></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {(bill.status !== 'DUE' || bill.paidAmount > 0) && (
                <div className="bill-card-body" style={{ paddingTop: bill.payments?.length ? '0.5rem' : '1rem' }}>
                  <button
                    className="btn-receipt"
                    onClick={() => handleDownloadReceipt(bill.id)}
                    disabled={downloading === bill.id}
                    aria-label={`Download receipt for ${bill.description}`}
                  >
                    {Icons.download}
                    {downloading === bill.id ? 'Downloading...' : 'Download Receipt'}
                  </button>
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}

export default BillHistory