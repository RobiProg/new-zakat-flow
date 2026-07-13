import { useState, useEffect, useCallback, useMemo } from 'react';
import api from '@/lib/api';

// Single source of truth for the dashboard's audit + payments data.
// Replaces the monolithic fetchData() in the old Dashboard.jsx and lets
// every child route page (Overview, History, Distributions) share the same
// fetch lifecycle and derived totals.
export function useAuditData() {
  const [history, setHistory] = useState([]);
  const [payments, setPayments] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [paymentsLoading, setPaymentsLoading] = useState(true);

  const refetch = useCallback(async () => {
    setHistoryLoading(true);
    setPaymentsLoading(true);
    try {
      const [histRes, payRes] = await Promise.all([
        api.get('/zakat/history'),
        api.get('/payments'),
      ]);
      setHistory(histRes.data || []);
      setPayments(payRes.data || []);
    } catch (err) {
      console.error('Failed to load audit data:', err);
    } finally {
      setHistoryLoading(false);
      setPaymentsLoading(false);
    }
  }, []);

  useEffect(() => {
    refetch();
  }, [refetch]);

  // Derived totals — memoised so child pages don't recompute on unrelated rerenders.
  const totals = useMemo(() => {
    const activeCalculation = history[0] || null;
    const totalZakatObligation = activeCalculation?.zakatDue || 0;
    const totalDistributed = payments.reduce((acc, p) => acc + (p.amount || 0), 0);
    const remainingObligation = Math.max(0, totalZakatObligation - totalDistributed);
    const progressPercent =
      totalZakatObligation > 0
        ? Math.min(100, (totalDistributed / totalZakatObligation) * 100)
        : 0;
    return {
      activeCalculation,
      totalZakatObligation,
      totalDistributed,
      remainingObligation,
      progressPercent,
    };
  }, [history, payments]);

  // Asnaf breakdown — totals per Quranic category.
  const asnafTotals = useMemo(() => {
    return payments.reduce((acc, p) => {
      acc[p.category] = (acc[p.category] || 0) + p.amount;
      return acc;
    }, {});
  }, [payments]);

  return {
    history,
    payments,
    historyLoading,
    paymentsLoading,
    totals,
    asnafTotals,
    refetch,
  };
}