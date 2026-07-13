// Shared Asnaf (Quranic Zakat categories) metadata. The dashboard form
// uses the `value` as the API payload key; the Overview breakdown uses
// the `label` for human-readable names.
export const ASNAF_CATEGORIES = [
  { value: 'poor', label: 'Al-Fuqara (The Poor)' },
  { value: 'needy', label: 'Al-Masakin (The Needy)' },
  { value: 'administrators', label: "Al-Amilina 'Alayha (Zakat Collectors)" },
  { value: 'reconciliation', label: "Al-Mu'allafah Qulubuhum (Reconciliation)" },
  { value: 'slaves', label: 'Fir-Riqab (Freeing Captives)' },
  { value: 'debtors', label: 'Al-Gharimin (Those in Debt)' },
  { value: 'cause-of-allah', label: 'Fi-Sabilillah (In the path of Allah)' },
  { value: 'wayfarer', label: 'Ibnus-Sabil (Stranded Travelers)' },
];

export const getAsnafLabel = (val) =>
  ASNAF_CATEGORIES.find((c) => c.value === val)?.label || val;