import { useState } from 'react';
import '../css/Avatar.css';

const initialsOf = (name) => (name || '')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(word => word[0].toUpperCase())
    .join('') || '?';

export default function Avatar({ src, name, size = 36 }) {
    const [failed, setFailed] = useState(false);

    if (src && !failed) {
        return <img src={src} alt={name || ''} onError={() => setFailed(true)} />;
    }
    return (
        <span
            className="avatar-initials"
            style={{ width: size, height: size, fontSize: Math.round(size * 0.4) }}
            role="img"
            aria-label={name || 'Landlord'}
        >
            {initialsOf(name)}
        </span>
    );
}
