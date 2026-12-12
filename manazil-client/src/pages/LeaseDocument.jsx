import React, { useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { Printer } from 'lucide-react';
import api from '../api/axiosClient.js';
import { termLabels, leaseTermsFromApi } from '../utils/leaseTerms.js';
import '../css/LeaseDocument.css';

const formatDate = (value) => {
    if (!value) return '—';
    const [y, m, d] = String(value).slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
};

const formatTimestamp = (value) => (value
    ? new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : null);

const formatAed = (value) => `AED ${Number(value || 0).toLocaleString('en-AE', { maximumFractionDigits: 2 })}`;

const capitalise = (value) => (value ? value.charAt(0).toUpperCase() + value.slice(1) : '—');

const payerLabel = (payer) => (payer === 'shared' ? 'Shared equally' : capitalise(payer));

const RENT_PERIOD = { year: 'per year', month: 'per month', day: 'per day' };

export default function LeaseDocument() {
    const { leaseId } = useParams();
    const location = useLocation();
    const [lease, setLease] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await api.get(`/leases/${leaseId}/document`);
                setLease(data.lease);
            } catch (err) {
                setError(err.response?.data?.message || 'Could not load this lease.');
            }
        };
        load();
    }, [leaseId]);

    useEffect(() => {
        if (!lease) return;
        document.title = `Lease ${lease.lease_id} - ${lease.property_title}`;
        if (new URLSearchParams(location.search).get('print') === '1') {
            const timer = setTimeout(() => window.print(), 400);
            return () => clearTimeout(timer);
        }
        return undefined;
    }, [lease, location.search]);

    if (error) return <div className="ld-message">{error}</div>;
    if (!lease) return <div className="ld-message">Loading lease...</div>;

    const terms = leaseTermsFromApi(lease);
    const labels = termLabels(lease.emirate);
    const signed = lease.lease_status === 'active' || lease.lease_status === 'expired';

    return (
        <div className="ld-page">
            <div className="ld-toolbar">
                <span>Use “Save as PDF” in the print window to download a copy.</span>
                <button onClick={() => window.print()}>
                    <Printer size={16} /> Print / Save as PDF
                </button>
            </div>

            <article className="ld-document">
                <header className="ld-header">
                    <div>
                        <div className="ld-brand">Manazil <span>منازل</span></div>
                        <h1>Residential Lease Agreement</h1>
                    </div>
                    <div className="ld-ref">
                        <span>Lease No. {lease.lease_id}</span>
                        <span className={`ld-status ld-status--${lease.lease_status}`}>
                            {signed ? 'Signed' : 'Awaiting tenant signature'}
                        </span>
                    </div>
                </header>

                <section className="ld-section ld-parties">
                    <div>
                        <h2>Landlord</h2>
                        <p className="ld-strong">{lease.landlord_name || '—'}</p>
                        {lease.landlord_email && <p>{lease.landlord_email}</p>}
                        {lease.landlord_phone && <p>{lease.landlord_phone}</p>}
                    </div>
                    <div>
                        <h2>Tenant</h2>
                        <p className="ld-strong">{lease.tenant_name || '—'}</p>
                        {lease.tenant_email && <p>{lease.tenant_email}</p>}
                        {lease.tenant_phone && <p>{lease.tenant_phone}</p>}
                    </div>
                </section>

                <section className="ld-section">
                    <h2>Property</h2>
                    <table className="ld-table">
                        <tbody>
                            <tr><th>Property</th><td>{lease.property_title}</td></tr>
                            <tr><th>Address</th><td>{[lease.property_address, lease.property_location, lease.emirate].filter(Boolean).join(', ')}</td></tr>
                            <tr><th>Type</th><td>{capitalise(lease.property_type)}</td></tr>
                            <tr>
                                <th>Size</th>
                                <td>
                                    {Number(lease.bedrooms) === 0 ? 'Studio' : `${lease.bedrooms} bedroom${Number(lease.bedrooms) === 1 ? '' : 's'}`}
                                    {` · ${lease.bathrooms} bathroom${Number(lease.bathrooms) === 1 ? '' : 's'}`}
                                    {lease.area_sqft ? ` · ${Number(lease.area_sqft).toLocaleString()} sq ft` : ''}
                                </td>
                            </tr>
                            <tr><th>Furnishing</th><td>{capitalise(lease.furnishing_status)}</td></tr>
                        </tbody>
                    </table>
                </section>

                <section className="ld-section">
                    <h2>Term and Rent</h2>
                    <table className="ld-table">
                        <tbody>
                            <tr><th>Start date</th><td>{formatDate(lease.start_date)}</td></tr>
                            <tr><th>End date</th><td>{formatDate(lease.end_date)}</td></tr>
                            <tr><th>Rent</th><td>{formatAed(lease.rent_amount)} {RENT_PERIOD[lease.rent_period] || ''}</td></tr>
                            <tr><th>Security deposit</th><td>{formatAed(lease.security_deposit)}</td></tr>
                            <tr><th>Notice period</th><td>{terms.noticePeriod} days</td></tr>
                            <tr><th>Late payment penalty</th><td>{terms.latePenalty ? `${terms.latePenalty}% of the late amount` : 'None'}</td></tr>
                        </tbody>
                    </table>
                </section>

                {lease.payments.length > 0 && (
                    <section className="ld-section">
                        <h2>Payment Schedule</h2>
                        <table className="ld-table ld-table--grid">
                            <thead>
                                <tr><th>#</th><th>Due date</th><th>Amount</th><th>Status</th></tr>
                            </thead>
                            <tbody>
                                {lease.payments.map((payment, index) => (
                                    <tr key={index}>
                                        <td>{index + 1}</td>
                                        <td>{formatDate(payment.due_date)}</td>
                                        <td>{formatAed(payment.amount)}</td>
                                        <td>{payment.payment_status === 'paid' ? `Paid ${formatDate(payment.paid_date)}` : capitalise(payment.payment_status)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                )}

                <section className="ld-section">
                    <h2>Responsibilities</h2>
                    <table className="ld-table">
                        <tbody>
                            {['utilities', 'cooling', 'registration'].map(key => (
                                <tr key={key}><th>{labels[key]}</th><td>Paid by {payerLabel(terms.responsibilities[key]).toLowerCase()}</td></tr>
                            ))}
                        </tbody>
                    </table>
                </section>

                {terms.specialTerms && (
                    <section className="ld-section">
                        <h2>Special Terms</h2>
                        <p className="ld-special">{terms.specialTerms}</p>
                    </section>
                )}

                <section className="ld-section ld-signatures">
                    <div>
                        <h2>Landlord signature</h2>
                        <p className="ld-signature">{lease.landlord_signature ? lease.landlord_name : '—'}</p>
                        <p>{formatTimestamp(lease.landlord_signature_date) ? `Signed on ${formatTimestamp(lease.landlord_signature_date)}` : 'Not signed'}</p>
                    </div>
                    <div>
                        <h2>Tenant signature</h2>
                        <p className="ld-signature">{lease.tenant_signature || '—'}</p>
                        <p>{formatTimestamp(lease.tenant_signature_date) ? `Signed on ${formatTimestamp(lease.tenant_signature_date)}` : 'Not signed yet'}</p>
                    </div>
                </section>

                <footer className="ld-footer">
                    Generated from Manazil on {formatTimestamp(new Date())}.
                    {signed ? ' Signed electronically by both parties on Manazil.' : ' This lease has not been signed by the tenant yet.'}
                    {' '}Registering the contract with the relevant authority is done separately.
                </footer>
            </article>
        </div>
    );
}
