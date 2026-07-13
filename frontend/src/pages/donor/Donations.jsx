import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Check, X, Search, Gift, ChevronLeft, ChevronRight, AlertCircle, Heart } from 'lucide-react';

const Donations = () => {
  const navigate = useNavigate();
  const { user, isAdmin, isDonor } = useAuth();

  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Pagination & Filtering state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [activeFilters, setActiveFilters] = useState({ search: '', status: '' });

  const fetchDonations = async () => {
    try {
      setLoading(true);
      setError('');
      
      let url = '/donations?';
      const params = new URLSearchParams({
        page: page.toString(),
        limit: '10',
      });

      if (isAdmin) {
        if (activeFilters.search) params.append('search', activeFilters.search);
        if (activeFilters.status) params.append('status', activeFilters.status);
      }

      url += params.toString();
      const res = await api.get(url);
      
      setDonations(res.data.docs || []);
      setTotalPages(res.data.pages || 1);
    } catch (err) {
      console.error('Failed to load donations list:', err);
      setError('Could not retrieve donations history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDonations();
  }, [page, activeFilters]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setPage(1);
    setActiveFilters({ search, status });
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setPage(1);
    setActiveFilters({ search: '', status: '' });
  };

  const handleConfirm = async (id) => {
    if (!window.confirm('Confirm receipt of this donation? This updates ledger records.')) return;
    try {
      setError('');
      setSuccessMsg('');
      await api.put(`/donations/${id}/confirm`);
      setSuccessMsg('Donation confirmed successfully.');
      fetchDonations();
    } catch (err) {
      console.error('Failed to confirm donation:', err);
      setError(err.response?.data?.message || 'Failed to confirm donation.');
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this contribution record?')) return;
    try {
      setError('');
      setSuccessMsg('');
      await api.put(`/donations/${id}/cancel`);
      setSuccessMsg('Donation cancelled successfully.');
      fetchDonations();
    } catch (err) {
      console.error('Failed to cancel donation:', err);
      setError(err.response?.data?.message || 'Failed to cancel donation.');
    }
  };

  const getStatusBadge = (s) => {
    switch (s) {
      case 'confirmed':
        return <span className="bg-mint-win/10 text-mint-win border border-mint-win/20 px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider">Confirmed</span>;
      case 'cancelled':
        return <span className="bg-coral-lost/10 text-coral-lost border border-coral-lost/20 px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider">Cancelled</span>;
      case 'pending':
      default:
        return <span className="bg-amber-500/10 text-amber-600 border border-amber-500/20 px-2 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wider">Pending</span>;
    }
  };

  const getPaymentMethodLabel = (m) => {
    switch (m) {
      case 'bank-transfer': return 'Bank';
      case 'mobile-banking': return 'Mobile (bKash/Nagad)';
      case 'card': return 'Card';
      case 'cash': return 'Cash';
      default: return 'Other';
    }
  };

  return (
    <div className="min-h-[85vh] bg-snow-canvas font-sans py-10 px-6">
      <div className="max-w-[1200px] mx-auto flex flex-col gap-6">
        
        {/* Title & Actions Block */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-[26px] font-semibold text-midnight-ink leading-tight tracking-tight flex items-center gap-2">
              <Gift className="w-6 h-6 text-royal-signal" /> {isAdmin ? 'All Donations' : 'My Donations History'}
            </h1>
            <p className="text-[14px] text-slate-caption mt-1">
              {isAdmin 
                ? 'Review and verify contributions received from public donors.' 
                : 'Track the status and history of your Zakat contributions.'}
            </p>
          </div>
          {isDonor && (
            <Button
              onClick={() => navigate('/donor/donate')}
              className="rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white font-semibold text-[13px] px-5 py-2.5 h-auto flex items-center gap-1.5 border border-royal-signal shrink-0"
            >
              <Heart className="w-4 h-4 fill-white" />
              Donate Now
            </Button>
          )}
        </div>

        {/* Alerts */}
        {error && (
          <div className="bg-coral-lost/10 border border-coral-lost/25 text-coral-lost text-[13px] rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="bg-mint-win/10 border border-mint-win/20 text-mint-win text-[13px] rounded-xl p-4 flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" /> {successMsg}
          </div>
        )}

        {/* Admin Filter Form */}
        {isAdmin && (
          <Card className="border-stone-divider shadow-md rounded-2xl bg-white">
            <CardHeader className="py-4 px-6 border-b border-stone-divider bg-lavender-wash/10">
              <CardTitle className="text-[14px] font-semibold text-midnight-ink">Administrative Query Filters</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <form onSubmit={handleApplyFilters} className="flex flex-col md:flex-row gap-6 items-end">
                <div className="flex-1 space-y-2 w-full">
                  <Label htmlFor="search" className="text-[12px] text-slate-caption font-semibold">Search reference or notes</Label>
                  <div className="relative">
                    <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-ash-helper" />
                    <Input
                      id="search"
                      type="text"
                      placeholder="e.g. TXN-123..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="pl-10 rounded-xl border-stone-divider"
                    />
                  </div>
                </div>

                <div className="w-full md:w-[220px] space-y-2">
                  <Label htmlFor="status" className="text-[12px] text-slate-caption font-semibold">Status filter</Label>
                  <select
                    id="status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="flex h-10 w-full rounded-xl border border-stone-divider bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-signal focus-visible:ring-offset-2"
                  >
                    <option value="">All Statuses</option>
                    <option value="pending">Pending</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="cancelled">Cancelled</option>
                  </select>
                </div>

                <div className="flex gap-3 w-full md:w-auto">
                  <Button type="button" variant="outline" className="rounded-xl flex-1 md:flex-none" onClick={handleResetFilters}>
                    Reset
                  </Button>
                  <Button type="submit" className="rounded-xl bg-royal-signal hover:bg-royal-signal/90 text-white flex-1 md:flex-none">
                    Apply Filter
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Table List Card */}
        <Card className="border-stone-divider shadow-xl rounded-2xl bg-white overflow-hidden">
          <CardContent className="p-0 overflow-x-auto">
            {loading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-4">
                <div className="w-8 h-8 border-4 border-lavender-wash border-t-royal-signal rounded-full animate-spin"></div>
                <span className="text-[13px] text-ash-helper">Loading donations...</span>
              </div>
            ) : donations.length === 0 ? (
              <div className="py-20 text-center flex flex-col items-center gap-2">
                <Gift className="w-10 h-10 text-ash-helper/40" />
                <p className="font-semibold text-midnight-ink text-[16px]">No Donations Found</p>
                <p className="text-[13px] text-slate-caption">No contribution history matches the current query.</p>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-lavender-wash/20 text-[11px] uppercase tracking-widest text-slate-caption font-bold border-b border-stone-divider">
                    {isAdmin && <th className="py-4 px-6">Donor Account</th>}
                    <th className="py-4 px-6">Date</th>
                    <th className="py-4 px-4 text-right">Amount</th>
                    <th className="py-4 px-4">Method</th>
                    <th className="py-4 px-4">Ref Number</th>
                    <th className="py-4 px-4">Notes</th>
                    <th className="py-4 px-4 text-center">Status</th>
                    <th className="py-4 px-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {donations.map((d) => (
                    <tr key={d._id} className="hover:bg-slate-50/50 transition-colors border-b border-stone-divider last:border-0">
                      {isAdmin && (
                        <td className="py-4 px-6">
                          <div className="min-w-0">
                            <p className="font-semibold text-midnight-ink text-[13px] truncate">{d.donor?.name || 'Unknown'}</p>
                            <p className="text-ash-helper text-[11px] truncate">{d.donor?.email || 'N/A'}</p>
                          </div>
                        </td>
                      )}
                      <td className="py-4 px-6 text-[13px] text-graphite-body">
                        {new Date(d.date).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td className="py-4 px-4 text-right font-bold font-mono text-[14px] text-midnight-ink">
                        ৳{d.amount.toLocaleString()}
                      </td>
                      <td className="py-4 px-4 text-[13px] text-graphite-body capitalize">
                        {getPaymentMethodLabel(d.paymentMethod)}
                      </td>
                      <td className="py-4 px-4 font-mono text-[12px] text-slate-caption">
                        {d.transactionReference || '—'}
                      </td>
                      <td className="py-4 px-4 text-[13px] text-slate-caption max-w-[200px] truncate" title={d.notes}>
                        {d.notes || '—'}
                      </td>
                      <td className="py-4 px-4 text-center">
                        {getStatusBadge(d.status)}
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-2">
                          {isAdmin && d.status === 'pending' && (
                            <Button
                              size="sm"
                              className="rounded-full size-8 p-0 bg-mint-win hover:bg-mint-win/90 text-white flex items-center justify-center shadow-md border border-mint-win"
                              onClick={() => handleConfirm(d._id)}
                              title="Confirm Receipt"
                            >
                              <Check className="size-4" />
                            </Button>
                          )}
                          {d.status === 'pending' && (
                            <Button
                              size="sm"
                              className="rounded-full size-8 p-0 bg-coral-lost hover:bg-coral-lost/90 text-white flex items-center justify-center shadow-md border border-coral-lost"
                              onClick={() => handleCancel(d._id)}
                              title="Cancel Record"
                            >
                              <X className="size-4" />
                            </Button>
                          )}
                          {d.status !== 'pending' && (
                            <span className="text-[12px] text-ash-helper italic">Locked</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </CardContent>
        </Card>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center bg-white px-6 py-3 border border-stone-divider rounded-2xl shadow-sm">
            <span className="text-[13px] text-slate-caption">
              Page <strong>{page}</strong> of {totalPages}
            </span>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                className="rounded-full h-8"
                onClick={() => setPage((prev) => Math.max(prev - 1, 1))}
                disabled={page === 1}
              >
                <ChevronLeft className="w-4 h-4 mr-1" /> Prev
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="rounded-full h-8"
                onClick={() => setPage((prev) => Math.min(prev + 1, totalPages))}
                disabled={page === totalPages}
              >
                Next <ChevronRight className="w-4 h-4 ml-1" />
              </Button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default Donations;
