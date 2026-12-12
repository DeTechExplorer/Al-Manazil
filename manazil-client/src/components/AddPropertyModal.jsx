import React, { useState, useRef, useEffect } from 'react';
import {
    X, Upload, Image, MapPin, Home, Bed, Bath, Square,
    DollarSign, FileText, Plus, Trash2, ChevronDown, Check, Sparkles
} from 'lucide-react';
import '../components/AddPropertyModal.css';
import api from '../api/axiosClient.js';

export default function AddPropertyModal({ isOpen, onClose, onSave, editData }) {
    const fileInputRef = useRef(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [images, setImages] = useState([]);
    const [removedImageIds, setRemovedImageIds] = useState([]);
    const isEdit = Boolean(editData);
    const [dragActive, setDragActive] = useState(false);

    const [formData, setFormData] = useState({
        title: '',
        type: '',
        bedrooms: '',
        bathrooms: '',
        area: '',
        rent: '',
        emirate: '',
        neighbourhood: '',
        address: '',
        description: '',
        amenities: [],
        furnished: '',
        parking: '',
        availableFrom: ''
    });

    const [errors, setErrors] = useState({});
    const [prediction, setPrediction] = useState(null);
    const [isPredicting, setIsPredicting] = useState(false);
    const [predictionError, setPredictionError] = useState('');

    const canPredict = () =>
        formData.bedrooms && formData.bathrooms && formData.area &&
        formData.emirate && formData.neighbourhood && formData.type;

    const handlePredictRent = async () => {
        if (!canPredict()) return;
        setIsPredicting(true);
        setPrediction(null);
        setPredictionError('');
        const coords = CITY_COORDS[formData.emirate] || { lat: 25.2, lng: 55.27 };

        try {
            const response = await api.post('/properties/predict-rent', {
                beds: parseInt(formData.type === 'Studio' ? 0 : formData.bedrooms),
                baths: parseInt(formData.bathrooms),
                area_sqft: parseFloat(formData.area),
                city: formData.emirate,
                location: formData.neighbourhood,
                property_type: formData.type,
                furnishing: formData.furnished || 'unfurnished',
                latitude: coords.lat,
                longitude: coords.lng,
            });
            if (response.data.success) setPrediction(response.data.prediction);
        } catch (err) {
            setPredictionError(err.response?.data?.message || 'Could not get prediction. Please try again.');
        } finally {
            setIsPredicting(false);
        }
    };

    const formatAED = (val) => new Intl.NumberFormat('en-AE').format(val);



    const propertyTypes = [
        'Apartment', 'Villa', 'Studio', 'Townhouse', 'Penthouse', 'Duplex'
    ];

    const emirates = [
        'Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah', 'Umm Al Quwain'
    ];

    const NEIGHBOURHOODS = {
        Dubai: ['Jumeirah Village Circle (JVC)', 'Downtown Dubai', 'Dubai Marina', 'Business Bay', 'Dubai Creek Harbour', 'Palm Jumeirah', 'Meydan City', 'Dubai Hills Estate', 'Jumeirah Beach Residence (JBR)', 'Mohammed Bin Rashid City'],
        'Abu Dhabi': ['Al Reem Island', 'Khalifa City', 'Mohammed Bin Zayed City', 'Al Raha Beach', 'Yas Island', 'Al Khalidiyah', 'Madinat Al Riyadh', 'Saadiyat Island', 'Corniche Area', 'Al Shamkha'],
        Sharjah: ['Muwailih Commercial', 'Muwaileh', 'Al Nahda (Sharjah)', 'Al Taawun', 'Aljada', 'Al Majaz', 'Al Khan', 'Al Qasimia', 'Abu Shagara', 'Al Tai'],
        Ajman: ['Al Nuaimiya', 'Al Rawda', 'Al Yasmeen', 'Al Mowaihat', 'Al Jurf', 'Al Rashidiya', 'Al Zahya', 'Al Hamidiyah', 'Al Sawan', 'Corniche Ajman'],
        'Ras Al Khaimah': ['Al Hamra Village', 'Al Marjan Island', 'Mina Al Arab', 'Al Seer', 'Al Dhait', 'Al Mairid', 'Khuzam', 'Yasmin Village', 'Aljazeera Al Hamra', 'Al Nakheel'],
        Fujairah: ['Al Faseel Area', 'Hamad Bin Abdullah Road', 'Fujairah Tower', 'Merashid Area', 'Fujairah Freezone', 'Al Dana Island', 'Gurfah Area', 'Mina Al Fajer', 'Dibba'],
        'Umm Al Quwain': ['Al Maqtaa', 'Al Salamah', 'King Faisal Street', 'Al Ramlah', 'Al Rass', 'Umm Al Quwain Marina', 'Al Qarayen', 'Al Salam City'],
    };

    const CITY_COORDS = {
        Dubai:            { lat: 25.1155, lng: 55.2434 },
        'Abu Dhabi':      { lat: 24.4420, lng: 54.5533 },
        Sharjah:          { lat: 25.3463, lng: 55.4209 },
        Ajman:            { lat: 25.3943, lng: 55.4853 },
        'Ras Al Khaimah': { lat: 25.7284, lng: 55.8453 },
        Fujairah:         { lat: 25.3127, lng: 56.3149 },
        'Umm Al Quwain':  { lat: 25.5136, lng: 55.5787 },
    };


    const amenitiesList = [
        'Air Conditioning', 'Balcony', 'Built-in Wardrobes', 'Central A/C',
        'Covered Parking', 'Gym', 'Kitchen Appliances', 'Maid Room',
        'Pet Allowed', 'Pool', 'Security', 'Shared Gym', 'Shared Pool'
    ];

    const toInputDate = (value) => {
        if (!value) return '';
        if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
        const d = new Date(value);
        if (Number.isNaN(d.getTime())) return '';
        const pad = (n) => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    };

    useEffect(() => {
        if (!isOpen || !editData?.id) return;
        let cancelled = false;
        api.get(`/properties/${editData.id}`).then(({ data }) => {
            if (cancelled) return;
            const p = data.property;
            const inList = (NEIGHBOURHOODS[p.emirate] || []).includes(p.location);
            const yearly = Number(p.yearly_rate) || Number(p.monthly_rate) * 12 || 0;
            setFormData({
                title: p.title || '',
                type: propertyTypes.find(t => t.toLowerCase() === (p.property_type || '').toLowerCase()) || '',
                bedrooms: p.bedrooms != null ? String(p.bedrooms) : '',
                bathrooms: p.bathrooms != null ? String(p.bathrooms) : '',
                area: p.area_sqft ? String(p.area_sqft) : '',
                rent: yearly ? String(Math.round(yearly)) : '',
                emirate: p.emirate || '',
                neighbourhood: inList ? p.location : '',
                address: p.address || (inList ? '' : p.location || ''),
                description: p.description || '',
                amenities: (data.amenities || []).map(a => a.amenity_name),
                furnished: p.furnishing_status || '',
                parking: '',
                availableFrom: toInputDate(p.available_from)
            });
            const existing = [...(data.images || [])]
                .sort((a, b) => (b.is_primary - a.is_primary) || (a.image_id - b.image_id))
                .map(img => ({ id: `saved-${img.image_id}`, imageId: img.image_id, preview: img.image_url, name: 'Photo' }));
            setImages(existing);
            setRemovedImageIds([]);
        }).catch(() => {
            if (!cancelled) setErrors({ submit: 'Could not load this property. Please close and try again.' });
        });
        return () => { cancelled = true; };
    }, [isOpen, editData?.id]);

    const updateFormData = (field, value) => {
        setFormData( prev => {
            const updated = { ...prev, [field]: value };
            if (field === 'emirate') updated.neighbourhood = '';
            return updated;
        });
        if (errors[field]) setErrors(prev => ({ ...prev, [field]: '' }));
            setPrediction(null);
    };

    const toggleAmenity = (amenity) => {
        setFormData(prev => ({
            ...prev,
            amenities: prev.amenities.includes(amenity)
                ? prev.amenities.filter(a => a !== amenity)
                : [...prev.amenities, amenity]
        }));
    };

    // Image handling
    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        const files = [...e.dataTransfer.files];
        handleFiles(files);
    };

    const handleFileInput = (e) => {
        const files = [...e.target.files];
        handleFiles(files);
    };

    const handleFiles = (files) => {
        const imageFiles = files.filter(file => file.type.startsWith('image/'));

        imageFiles.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                setImages(prev => [...prev, {
                    id: Date.now() + Math.random(),
                    file: file,
                    preview: e.target.result,
                    name: file.name
                }]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeImage = (id) => {
        const image = images.find(img => img.id === id);
        if (image?.imageId) setRemovedImageIds(prev => [...prev, image.imageId]);
        setImages(prev => prev.filter(img => img.id !== id));
    };

    const setMainImage = (id) => {
        setImages(prev => {
            const mainImage = prev.find(img => img.id === id);
            const others = prev.filter(img => img.id !== id);
            return [mainImage, ...others];
        });
    };

    const validateForm = () => {
        const newErrors = {};

        if (!formData.title.trim()) newErrors.title = 'Property title is required';
        if (!formData.type) newErrors.type = 'Property type is required';
        if (!formData.bedrooms) newErrors.bedrooms = 'Number of bedrooms is required';
        if (!formData.bathrooms) newErrors.bathrooms = 'Number of bathrooms is required';
        if (!formData.area) newErrors.area = 'Area is required';
        if (!formData.rent) newErrors.rent = 'Rent amount is required';
        if (!formData.emirate) newErrors.emirate = 'Emirate is required';
        if (!formData.address.trim()) newErrors.address = 'Address is required';
        if (images.length === 0) newErrors.images = 'At least one image is required';

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;
        setIsSubmitting(true);
        try {
            const propertyData = {
                ...formData,
                images: images.filter(img => img.file).map(img => img.file),
                imageItems: images,
                removedImageIds
            };
            if (onSave) {
                await onSave(propertyData);
                resetForm();
            }
        } catch (error) {
            console.error('Error saving property:', error);
            setErrors({ submit: error.response?.data?.message || 'Failed to save property. Please try again.' });
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setFormData({
            title: '',
            type: '',
            bedrooms: '',
            bathrooms: '',
            area: '',
            rent: '',
            emirate: '',
            neighbourhood: '',
            address: '',
            description: '',
            amenities: [],
            furnished: '',
            parking: '',
            availableFrom: ''
        });
        setImages([]);
        setRemovedImageIds([]);
        setErrors({});
    };

    const handleClose = () => {
        resetForm();
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="modal-overlay" onClick={handleClose}>
            <div className="modal-container" onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-title">
                        <div className="title-icon">
                            <Plus size={20} />
                        </div>
                        <div>
                            <h2>{isEdit ? 'Edit Property' : 'Add New Property'}</h2>
                            <p>{isEdit ? 'Update the details of your listing' : 'Fill in the details to list your property'}</p>
                        </div>
                    </div>
                    <button className="close-btn" onClick={handleClose}>
                        <X size={20} />
                    </button>
                </div>

                <div className="modal-body">

                    <div className="form-section">
                        <h3 className="section-title">
                            <Image size={18} />
                            Property Images
                        </h3>

                        <div
                            className={`upload-zone ${dragActive ? 'drag-active' : ''} ${errors.images ? 'error' : ''}`}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                        >
                            <input
                                ref={fileInputRef}
                                type="file"
                                multiple
                                accept="image/*"
                                onChange={handleFileInput}
                                style={{ display: 'none' }}
                            />
                            <div className="upload-content">
                                <div className="upload-icon">
                                    <Upload size={24} />
                                </div>
                                <p className="upload-text">Drag & drop images here</p>
                                <p className="upload-hint">or click to browse</p>
                                <span className="upload-formats">PNG, JPG up to 10MB each</span>
                            </div>
                        </div>
                        {errors.images && <span className="field-error">{errors.images}</span>}


                        {images.length > 0 && (
                            <div className="image-previews">
                                {images.map((image, index) => (
                                    <div key={image.id} className={`preview-item ${index === 0 ? 'main' : ''}`}>
                                        <img src={image.preview} alt={image.name} />
                                        <div className="preview-overlay">
                                            {index === 0 && <span className="main-badge">Main</span>}
                                            <div className="preview-actions">
                                                {index !== 0 && (
                                                    <button
                                                        className="preview-btn"
                                                        onClick={() => setMainImage(image.id)}
                                                        title="Set as main"
                                                    >
                                                        <Check size={14} />
                                                    </button>
                                                )}
                                                <button
                                                    className="preview-btn delete"
                                                    onClick={() => removeImage(image.id)}
                                                    title="Remove"
                                                >
                                                    <Trash2 size={14} />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>


                    <div className="form-section">
                        <h3 className="section-title">
                            <Home size={18} />
                            Basic Information
                        </h3>

                        <div className="form-field">
                            <label>Property Title <span className="req">*</span></label>
                            <input
                                type="text"
                                value={formData.title}
                                onChange={(e) => updateFormData('title', e.target.value)}
                                placeholder="e.g., Luxury Marina Apartment with Sea View"
                                className={errors.title ? 'error' : ''}
                            />
                            {errors.title && <span className="field-error">{errors.title}</span>}
                        </div>

                        <div className="form-row">
                            <div className="form-field">
                                <label>Property Type <span className="req">*</span></label>
                                <div className="select-wrapper">
                                    <select
                                        value={formData.type}
                                        onChange={(e) => updateFormData('type', e.target.value)}
                                        className={errors.type ? 'error' : ''}
                                    >
                                        <option value="">Select type</option>
                                        {propertyTypes.map(type => (
                                            <option key={type} value={type}>{type}</option>
                                        ))}
                                    </select>
                                    <ChevronDown size={18} className="select-icon" />
                                </div>
                                {errors.type && <span className="field-error">{errors.type}</span>}
                            </div>

                            <div className="form-field">
                                <label>Emirate <span className="req">*</span></label>
                                <div className="select-wrapper">
                                    <select
                                        value={formData.emirate}
                                        onChange={(e) => updateFormData('emirate', e.target.value)}
                                        className={errors.emirate ? 'error' : ''}
                                    >
                                        <option value="">Select emirate</option>
                                        {emirates.map(emirate => (
                                            <option key={emirate} value={emirate}>{emirate}</option>
                                        ))}
                                    </select>
                                    <ChevronDown size={18} className="select-icon" />
                                </div>
                                {errors.emirate && <span className="field-error">{errors.emirate}</span>}
                            </div>
                        </div>

                        <div className="form-field">
                            <label>Neighbourhood <span className="req">*</span></label>
                            <div className="select-wrapper">
                                <select
                                    value={formData.neighbourhood}
                                    onChange={(e) => updateFormData('neighbourhood', e.target.value)}
                                    className={errors.neighbourhood ? 'error' : ''}
                                    disabled={!formData.emirate}
                                >
                                    <option value="">
                                        {formData.emirate ? 'Select neighbourhood' : 'Select emirate first'}
                                    </option>
                                    {(NEIGHBOURHOODS[formData.emirate] || []).map(n => (
                                        <option key={n} value={n}>{n}</option>
                                    ))}
                                </select>
                                <ChevronDown size={18} className="select-icon" />
                            </div>
                            {errors.neighbourhood && <span className="field-error">{errors.neighbourhood}</span>}
                        </div>


                        <div className="form-field">
                            <label>Full Address <span className="req">*</span></label>
                            <div className="input-with-icon">
                                <MapPin size={18} />
                                <input
                                    type="text"
                                    value={formData.address}
                                    onChange={(e) => updateFormData('address', e.target.value)}
                                    placeholder="Building name, Street, Area"
                                    className={errors.address ? 'error' : ''}
                                />
                            </div>
                            {errors.address && <span className="field-error">{errors.address}</span>}
                        </div>
                    </div>


                    <div className="form-section">
                        <h3 className="section-title">
                            <FileText size={18} />
                            Property Details
                        </h3>

                        <div className="form-row four-cols">
                            <div className="form-field">
                                <label>Bedrooms <span className="req">*</span></label>
                                <div className="input-with-icon">
                                    <Bed size={18} />
                                    <input
                                        type="number"
                                        min="0"
                                        value={formData.bedrooms}
                                        onChange={(e) => updateFormData('bedrooms', e.target.value)}
                                        placeholder="0"
                                        className={errors.bedrooms ? 'error' : ''}
                                    />
                                </div>
                                {errors.bedrooms && <span className="field-error">{errors.bedrooms}</span>}
                            </div>

                            <div className="form-field">
                                <label>Bathrooms <span className="req">*</span></label>
                                <div className="input-with-icon">
                                    <Bath size={18} />
                                    <input
                                        type="number"
                                        min="0"
                                        value={formData.bathrooms}
                                        onChange={(e) => updateFormData('bathrooms', e.target.value)}
                                        placeholder="0"
                                        className={errors.bathrooms ? 'error' : ''}
                                    />
                                </div>
                                {errors.bathrooms && <span className="field-error">{errors.bathrooms}</span>}
                            </div>

                            <div className="form-field">
                                <label>Area (sq.ft) <span className="req">*</span></label>
                                <div className="input-with-icon">
                                    <Square size={18} />
                                    <input
                                        type="number"
                                        min="0"
                                        value={formData.area}
                                        onChange={(e) => updateFormData('area', e.target.value)}
                                        placeholder="0"
                                        className={errors.area ? 'error' : ''}
                                    />
                                </div>
                                {errors.area && <span className="field-error">{errors.area}</span>}
                            </div>

                            <div className="form-field">
                                <label>Rent (AED/year) <span className="req">*</span></label>
                                <div className="input-with-icon">
                                    <DollarSign size={18} />
                                    <input
                                        type="number"
                                        min="0"
                                        value={formData.rent}
                                        onChange={(e) => updateFormData('rent', e.target.value)}
                                        placeholder="0"
                                        className={errors.rent ? 'error' : ''}
                                    />
                                </div>
                                {errors.rent && <span className="field-error">{errors.rent}</span>}
                            </div>
                        </div>

                        <div className="form-row three-cols">
                            <div className="form-field">
                                <label>Furnished Status</label>
                                <div className="select-wrapper">
                                    <select
                                        value={formData.furnished}
                                        onChange={(e) => updateFormData('furnished', e.target.value)}
                                    >
                                        <option value="">Select</option>
                                        <option value="furnished">Furnished</option>
                                        <option value="unfurnished">Unfurnished</option>
                                        <option value="semi-furnished">Semi-Furnished</option>
                                    </select>
                                    <ChevronDown size={18} className="select-icon" />
                                </div>
                            </div>

                            <div className="form-field">
                                <label>Parking</label>
                                <div className="select-wrapper">
                                    <select
                                        value={formData.parking}
                                        onChange={(e) => updateFormData('parking', e.target.value)}
                                    >
                                        <option value="">Select</option>
                                        <option value="1">1 Parking</option>
                                        <option value="2">2 Parkings</option>
                                        <option value="3+">3+ Parkings</option>
                                        <option value="none">No Parking</option>
                                    </select>
                                    <ChevronDown size={18} className="select-icon" />
                                </div>
                            </div>

                            <div className="form-field">
                                <label>Available From</label>
                                <input
                                    type="date"
                                    value={formData.availableFrom}
                                    onChange={(e) => updateFormData('availableFrom', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="form-field">
                            <label>Description</label>
                            <textarea
                                value={formData.description}
                                onChange={(e) => updateFormData('description', e.target.value)}
                                placeholder="Describe your property features, nearby attractions, and any special amenities..."
                                rows={4}
                            />
                        </div>
                        <div className="ai-rent-section">
                            <button
                                type="button"
                                className={`ai-predict-btn ${!canPredict() ? 'disabled' : ''}`}
                                onClick={handlePredictRent}
                                disabled={!canPredict() || isPredicting}
                            >
                                <Sparkles size={16} />
                                {isPredicting ? 'Calculating...' : 'Get AI Rent Suggestion'}
                            </button>
                            {!canPredict() && (
                                <p className="ai-predict-hint">Fill in bedrooms, bathrooms, area, emirate, neighbourhood and type first</p>
                            )}
                            {predictionError && <p className="ai-predict-error">{predictionError}</p>}
                            {prediction && (
                                <div className="ai-suggestion-banner">
                                    <div className="ai-suggestion-header">
                                        <Sparkles size={14} />
                                        <span>AI suggested range</span>
                                        <button className="ai-dismiss" onClick={() => setPrediction(null)}><X size={14} /></button>
                                    </div>
                                    <div className="ai-suggestion-range">
                                        AED {formatAED(prediction.predicted_min)} – {formatAED(prediction.predicted_max)}
                                        <span className="ai-suggestion-period">/year</span>
                                    </div>
                                    <p className="ai-suggestion-note">
                                        {prediction.confidence === 'lower'
                                            ? `Lower confidence: we have few listings in ${formData.neighbourhood}, so the range is wider. You set the final price.`
                                            : `Based on similar properties in ${formData.neighbourhood}. You set the final price.`}
                                    </p>
                                    <button
                                        className="ai-use-btn"
                                        onClick={() => { updateFormData('rent', prediction.predicted_mid); setPrediction(null); }}
                                    >
                                        Use suggested price (AED {formatAED(prediction.predicted_mid)})
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>


                    <div className="form-section">
                        <h3 className="section-title">
                            <Check size={18} />
                            Amenities
                        </h3>

                        <div className="amenities-grid">
                            {amenitiesList.map(amenity => (
                                <button
                                    key={amenity}
                                    type="button"
                                    className={`amenity-btn ${formData.amenities.includes(amenity) ? 'selected' : ''}`}
                                    onClick={() => toggleAmenity(amenity)}
                                >
                                    {formData.amenities.includes(amenity) && <Check size={14} />}
                                    {amenity}
                                </button>
                            ))}
                        </div>
                    </div>

                    {errors.submit && (
                        <div className="submit-error">
                            <X size={18} />
                            <span>{errors.submit}</span>
                        </div>
                    )}
                </div>


                <div className="modal-footer">
                    <button className="btn-cancel" onClick={handleClose} disabled={isSubmitting}>
                        Cancel
                    </button>
                    <button className="btn-save" onClick={handleSubmit} disabled={isSubmitting}>
                        {isSubmitting ? (
                            <>
                                <span className="spinner"></span>
                                Saving...
                            </>
                        ) : (
                            <>
                                <Check size={18} />
                                {isEdit ? 'Save Changes' : 'Save Property'}
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
}