import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import StatusTimeline from '@/components/beneficiary/StatusTimeline';
import PriorityBadge from '@/components/beneficiary/PriorityBadge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertCircle,
  Eye,
  Edit2,
  Trash2,
  Search,
  Plus,
  ChevronLeft,
  ChevronRight,
  Filter,
  User,
  Activity,
  Calendar,
  ShieldAlert,
} from 'lucide-react';

const BeneficiaryList = () => {
  const { user, isAdmin } = useAuth();
  const navigate = useNavigate();

  // Filter & pagination states
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [location, setLocation] = useState('');
  const [page, setPage] = useState(1);
  const [limit] = useState(10);

  // Active filters sent to API
  const [activeFilters, setActiveFilters] = useState({
    search: '',
    status: '',
    priority: '',
    location: '',
  });

  // Data states
  const [beneficiaries, setBeneficiaries] = useState([]);
  const [totalDocs, setTotalDocs] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Details modal state
  const [selectedBeneficiary, setSelectedBeneficiary] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Fetch data on active filter or page changes
  const fetchBeneficiaries = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/beneficiaries', {
        params: {
          page,
          limit,
          search: activeFilters.search,
          status: activeFilters.status,
          priority: activeFilters.priority,
          location: activeFilters.location,
        },
      });
      setBeneficiaries(res.data.docs || []);
      setTotalDocs(res.data.total || 0);
      setTotalPages(res.data.pages || 1);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch beneficiaries list');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBeneficiaries();
  }, [page, activeFilters]);

  const handleApplyFilters = (e) => {
    e.preventDefault();
    setPage(1);
    setActiveFilters({ search, status, priority, location });
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatus('');
    setPriority('');
    setLocation('');
    setPage(1);
    setActiveFilters({ search: '', status: '', priority: '', location: '' });
  };

  const handleViewDetails = (beneficiary) => {
    setSelectedBeneficiary(beneficiary);
    setDetailsOpen(true);
  };

  const handleArchive = async (id, name) => {
    if (!window.confirm(`Are you sure you want to archive the beneficiary profile for "${name}"?`)) {
      return;
    }
    try {
      await api.delete(`/beneficiaries/${id}`);
      fetchBeneficiaries();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to archive beneficiary');
    }
  };



  const getStatusBadgeClass = (s) => {
    switch (s) {
      case 'approved':
        return 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20';
      case 'verified':
        return 'bg-royal-signal/10 text-royal-signal border border-royal-signal/20';
      case 'rejected':
        return 'bg-coral-lost/10 text-coral-lost border border-coral-lost/20';
      case 'archived':
        return 'bg-amber-500/10 text-amber-600 border border-amber-500/20';
      case 'pending':
      default:
        return 'bg-slate-400/10 text-slate-500 border border-slate-400/20';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 font-sans max-w-6xl">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-midnight-ink">Beneficiaries</h1>
          <p className="text-slate-caption text-[14px] mt-1">
            Register and manage family profiles, review eligibility scores, and monitor approval statuses.
          </p>
        </div>
        <Link to="/dashboard/beneficiaries/new">
          <Button className="rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white gap-2 px-5 py-2.5 h-auto">
            <Plus className="w-4 h-4" /> Register Beneficiary
          </Button>
        </Link>
      </div>

      {error && (
        <div className="bg-coral-lost/10 border border-coral-lost/25 text-coral-lost rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Filter panel */}
      <Card className="border-stone-divider shadow-sm rounded-2xl bg-white mb-6 overflow-hidden">
        <CardHeader className="bg-gradient-to-b from-lavender-wash/20 to-transparent pb-3">
          <div className="flex items-center gap-2 text-midnight-ink">
            <Filter className="w-4 h-4 text-royal-signal" />
            <span className="text-[14px] font-semibold">Filter Beneficiaries</span>
          </div>
        </CardHeader>
        <CardContent className="pt-2">
          <form onSubmit={handleApplyFilters} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-1">
              <Label htmlFor="search" className="text-[12px] text-slate-caption font-medium">Search Keyword</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-ash-helper" />
                <Input
                  id="search"
                  placeholder="Name, NID, or Phone..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="rounded-xl border-stone-divider pl-9"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="status" className="text-[12px] text-slate-caption font-medium">Status</Label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="flex h-10 w-full rounded-xl border border-stone-divider bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-signal focus-visible:ring-offset-2"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="archived">Archived</option>
              </select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="priority" className="text-[12px] text-slate-caption font-medium">Priority</Label>
              <select
                id="priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="flex h-10 w-full rounded-xl border border-stone-divider bg-white px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-royal-signal focus-visible:ring-offset-2"
              >
                <option value="">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="location" className="text-[12px] text-slate-caption font-medium">District / Area</Label>
              <Input
                id="location"
                placeholder="e.g. Dhaka, Rangpur"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="rounded-xl border-stone-divider"
              />
            </div>

            <div className="sm:col-span-2 lg:col-span-4 flex justify-end gap-3 mt-2">
              <Button type="button" variant="outline" onClick={handleResetFilters} className="rounded-full">
                Reset
              </Button>
              <Button type="submit" className="rounded-full bg-royal-signal hover:bg-royal-signal/90 text-white px-6">
                Apply Filters
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Table list */}
      <Card className="border-stone-divider shadow-md rounded-2xl bg-white overflow-hidden">
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-lavender-wash/20 border-b border-stone-divider text-[13px] text-slate-caption font-semibold">
                  <th className="py-4 px-6">Name</th>
                  <th className="py-4 px-4">National ID</th>
                  <th className="py-4 px-4">Contact Phone</th>
                  <th className="py-4 px-4">Location</th>
                  <th className="py-4 px-4 text-center">Score</th>
                  <th className="py-4 px-4 text-center">Priority</th>
                  <th className="py-4 px-4 text-center">Status</th>
                  <th className="py-4 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-divider text-[14px]">
                {loading ? (
                  <tr>
                    <td colSpan="8" className="py-12 text-center">
                      <div className="w-8 h-8 border-4 border-lavender-wash border-t-royal-signal rounded-full animate-spin mx-auto mb-2" />
                      <span className="text-ash-helper text-[13px]">Loading records...</span>
                    </td>
                  </tr>
                ) : beneficiaries.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="py-12 text-center text-ash-helper">
                      <div className="text-center max-w-[280px] mx-auto">
                        <AlertCircle className="w-8 h-8 text-ash-helper mx-auto mb-3 opacity-60" />
                        <p className="font-semibold text-midnight-ink text-[15px]">No records found</p>
                        <p className="text-[13px] text-slate-caption mt-1">
                          Try adjusting search keywords or filters to locate registered profiles.
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  beneficiaries.map((b) => (
                    <tr key={b._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="py-4 px-6 font-medium text-midnight-ink">{b.name}</td>
                      <td className="py-4 px-4 font-mono text-[13px] text-graphite-body">{b.nid}</td>
                      <td className="py-4 px-4 text-graphite-body">{b.phone}</td>
                      <td className="py-4 px-4 text-graphite-body capitalize">{b.location}</td>
                      <td className="py-4 px-4 text-center font-bold text-midnight-ink">
                        {b.eligibilityScore}/100
                      </td>
                      <td className="py-4 px-4 text-center">
                        <PriorityBadge level={b.priority} />
                      </td>
                      <td className="py-4 px-4 text-center">
                        <span className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full capitalize ${getStatusBadgeClass(b.status)}`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-right">
                        <div className="flex justify-end gap-1.5">
                          <Button
                            size="icon"
                            variant="ghost"
                            onClick={() => handleViewDetails(b)}
                            title="View Profile Details"
                            className="size-8 rounded-full text-slate-caption hover:text-royal-signal hover:bg-royal-signal/5"
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          {b.status !== 'archived' && (
                            <Link to={`/dashboard/beneficiaries/edit/${b._id}`}>
                              <Button
                                size="icon"
                                variant="ghost"
                                title="Edit Profile"
                                className="size-8 rounded-full text-slate-caption hover:text-royal-signal hover:bg-royal-signal/5"
                              >
                                <Edit2 className="w-4 h-4" />
                              </Button>
                            </Link>
                          )}
                          {isAdmin && b.status !== 'archived' && (
                            <Button
                              size="icon"
                              variant="ghost"
                              onClick={() => handleArchive(b._id, b.name)}
                              title="Archive Profile"
                              className="size-8 rounded-full text-slate-caption hover:text-coral-lost hover:bg-coral-lost/5"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && beneficiaries.length > 0 && (
            <div className="flex justify-between items-center px-6 py-4 border-t border-stone-divider text-[13px] text-slate-caption">
              <div>
                Showing page <span className="font-semibold text-midnight-ink">{page}</span> of{' '}
                <span className="font-semibold text-midnight-ink">{totalPages}</span> ({totalDocs} total records)
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="size-8 rounded-xl border-stone-divider"
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                >
                  <ChevronLeft className="w-4 h-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="size-8 rounded-xl border-stone-divider"
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                >
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Details Dialog */}
      <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
        <DialogContent className="rounded-2xl border-stone-divider bg-white max-w-[620px] font-sans">
          <DialogHeader>
            <DialogTitle className="text-[18px] font-semibold text-midnight-ink flex items-center gap-2">
              <User className="w-5 h-5 text-royal-signal" /> Beneficiary Detail Profile
            </DialogTitle>
            <DialogDescription className="text-[13px] text-slate-caption">
              Detailed socioeconomic attributes and scoring logs
            </DialogDescription>
          </DialogHeader>

          {selectedBeneficiary && (
            <div className="space-y-5 mt-2 overflow-y-auto max-h-[70vh] pr-1">
              {/* Highlight summary card */}
              <div className="bg-lavender-wash/40 p-4 rounded-xl border border-stone-divider flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <span className="text-ash-helper text-[10px] uppercase tracking-wider font-bold">Eligibility Score</span>
                  <div className="flex items-baseline gap-1.5 mt-0.5">
                    <p className="font-bold text-royal-signal text-[22px] leading-none">
                      {selectedBeneficiary.eligibilityScore}/100
                    </p>
                    <PriorityBadge level={selectedBeneficiary.priority} className="text-[10px]" />
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-ash-helper text-[10px] uppercase tracking-wider font-bold">Workflow Status</span>
                  <div className="mt-0.5">
                    <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full capitalize ${getStatusBadgeClass(selectedBeneficiary.status)}`}>
                      {selectedBeneficiary.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Grid content */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4 text-[13px]">
                {/* Panel 1: Identity & Socio-Economic */}
                <div>
                  <h4 className="text-[12px] uppercase tracking-wider text-royal-signal font-semibold border-b border-stone-divider pb-1 mb-2 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" /> Identity & Socio-Economic
                  </h4>
                  <div className="space-y-2">
                    <DialogRow label="Full Name" value={selectedBeneficiary.name} />
                    <DialogRow label="National ID (NID)" value={selectedBeneficiary.nid} />
                    <DialogRow label="Contact Phone" value={selectedBeneficiary.phone} />
                    <DialogRow label="Monthly Income" value={`${(selectedBeneficiary.income || 0).toLocaleString()} BDT`} />
                    <DialogRow label="Family Size" value={selectedBeneficiary.familySize} />
                    <DialogRow label="Employment Status" value={selectedBeneficiary.employment} className="capitalize" />
                  </div>
                </div>

                {/* Panel 2: Geography & Health */}
                <div>
                  <h4 className="text-[12px] uppercase tracking-wider text-royal-signal font-semibold border-b border-stone-divider pb-1 mb-2 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" /> Health & Geography
                  </h4>
                  <div className="space-y-2">
                    <DialogRow label="Disability Status" value={selectedBeneficiary.disability ? 'Has Disability' : 'No Disability'} />
                    <DialogRow label="Medical Condition" value={selectedBeneficiary.medicalCondition || 'none'} />
                    <DialogRow label="Vulnerability Status" value={selectedBeneficiary.vulnerability || 'none'} />
                    <DialogRow label="Location / Area" value={selectedBeneficiary.location} className="capitalize" />
                    <DialogRow label="Housing Status" value={selectedBeneficiary.housing} className="capitalize" />
                  </div>
                </div>
              </div>

              {/* Address details */}
              <div className="border-t border-stone-divider pt-3">
                <span className="text-[11px] uppercase tracking-wider font-bold text-slate-caption block mb-1">Full Address Details</span>
                <p className="text-[13px] bg-slate-50 p-2.5 rounded-lg border border-stone-divider text-graphite-body italic leading-relaxed">
                  {selectedBeneficiary.address}
                </p>
              </div>

              {/* Workflow Status Timeline */}
              <div className="border-t border-stone-divider pt-4">
                <StatusTimeline beneficiary={selectedBeneficiary} />
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

// Row helper inside details dialog
function DialogRow({ label, value, className = '' }) {
  return (
    <div className="flex justify-between py-0.5">
      <span className="text-slate-caption font-medium">{label}:</span>
      <span className={`text-midnight-ink font-semibold text-right ${className}`}>{value}</span>
    </div>
  );
}

export default BeneficiaryList;
