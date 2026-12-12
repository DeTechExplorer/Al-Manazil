import api from './axiosClient.js';

export const toPropertyPayload = (data) => ({
    title: data.title,
    description: data.description || '',
    location: data.neighbourhood || data.address,
    address: data.address || null,
    emirate: data.emirate,
    bedrooms: parseInt(data.bedrooms) || 0,
    bathrooms: parseInt(data.bathrooms) || 0,
    area_sqft: parseInt(data.area) || null,
    yearly_rate: parseFloat(data.rent) || null,
    monthly_rate: data.rent ? parseFloat(data.rent) / 12 : null,
    rental_types: ['yearly', 'monthly'],
    property_type: data.type?.toLowerCase() || 'apartment',
    furnishing_status: data.furnished?.toLowerCase() || 'unfurnished',
    available_from: data.availableFrom || null,
    payment_terms: [1, 2, 4],
    amenities: data.amenities || [],
});

export const shrinkImage = (file, maxSide = 1600, quality = 0.85) => new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', quality));
    };
    img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error(`Could not read ${file.name}`));
    };
    img.src = url;
});

export const uploadPropertyImages = async (propertyId, files, { firstIsMain = true } = {}) => {
    let failed = 0;
    for (let i = 0; i < files.length; i++) {
        try {
            const image_url = await shrinkImage(files[i]);
            await api.post(`/properties/${propertyId}/images`, { image_url, is_primary: firstIsMain && i === 0 });
        } catch (err) {
            console.error('image upload failed:', err);
            failed++;
        }
    }
    return failed;
};

export const photoFailureMessage = (failed) =>
    `The property was saved, but ${failed} photo${failed === 1 ? '' : 's'} couldn't be uploaded. ` +
    'You can add them again with Edit.';
