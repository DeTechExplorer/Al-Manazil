const LOCAL_NAMES = {
    Dubai: { utilities: 'DEWA (electricity & water)', registration: 'Ejari registration fee' },
    'Abu Dhabi': { utilities: 'Electricity & water', registration: 'Tawtheeq registration fee' },
    Sharjah: { utilities: 'SEWA (electricity, water & gas)', registration: 'Tenancy contract attestation fee' },
};

const DEFAULT_NAMES = { utilities: 'Electricity & water', registration: 'Tenancy contract registration fee' };

export const termLabels = (emirate) => ({
    cooling: 'Chiller / AC',
    ...(LOCAL_NAMES[emirate] || DEFAULT_NAMES),
});

export const leaseTermsFromApi = (lease) => ({
    noticePeriod: Number(lease.notice_period_days) || 90,
    latePenalty: Number(lease.late_payment_penalty_percent) || 0,
    specialTerms: lease.special_terms || '',
    responsibilities: {
        utilities: lease.utilities_paid_by || 'tenant',
        cooling: lease.cooling_paid_by || 'tenant',
        registration: lease.registration_fee_paid_by || 'shared',
    },
});

export const leaseEndDate = (startDate, months) => {
    const [y, m, d] = String(startDate).slice(0, 10).split('-').map(Number);
    const lastDay = new Date(Date.UTC(y, m - 1 + months + 1, 0)).getUTCDate();
    const end = d > lastDay
        ? new Date(Date.UTC(y, m - 1 + months, lastDay))
        : new Date(Date.UTC(y, m - 1 + months, d - 1));
    return end.toISOString().slice(0, 10);
};
