import { useState, useRef, useEffect } from 'react';
import {
    X,
    UploadCloud,
    ImagePlus,
    CalendarDays,
    Trash2
} from 'lucide-react';

import './PhotoUploadModal.css';

const getToday = () => {
    const today = new Date();

    return (
        today.getFullYear() + '-' +
        String(today.getMonth() + 1).padStart(2, '0') + '-' +
        String(today.getDate()).padStart(2, '0')
    );
};

const initialForm = {
    title: '',
    map: 'Idyll',
    region: '',
    location: '',
    dateTaken: getToday(),
    notes: ''
};

const mapRegions = {
    Idyll: [
        'Echoback Landing',
        'Bermline Vale',
        'Russet Highlands',
        'Zephyrus Landbridge',
        'Beast Fang Ridge',
        'Driftwise Meadow',
        'The Mistwoods',
        'Forest of Falling Stars',
        'Nimbus Fields',
        'Sea of Flowers',
        'Rosetower Woods',
        'The Argent Strait',
        'Blitzwood',
        'Tideblossom Coast'
    ],

    Astra: [
        'Northside',
        'North of Horizon Square',
        'Horizon Square',
        'Chill Street'
    ]
};

function PhotoUploadModal({ isOpen, onClose, onSave }) {
    const [form, setForm] = useState(initialForm);
    const [images, setImages] = useState([]);
    const [error, setError] = useState('');
    const [isSaving, setIsSaving] = useState(false);

    const fileInputRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;

        function handleEscape(event) {
            if (event.key === 'Escape' && !isSaving) {
                handleClose();
            }
        }

        document.addEventListener('keydown', handleEscape);

        return () => {
            document.removeEventListener('keydown', handleEscape);
        };
    }, [isOpen, isSaving]);

    if (!isOpen) return null;

    const handleChange = (event) => {
        const { name, value } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
            ...(name === 'map' ? { region: '' } : {})
        }));

        setError('');
    };

    const handleImageChange = (event) => {
        const selectedFiles = Array.from(event.target.files || []);

        if (!selectedFiles.length) return;

        const validImages = [];
        const errors = [];

        selectedFiles.forEach((file) => {
            if (!file.type.startsWith('image/')) {
                errors.push(`${file.name} is not a valid image.`);
                return;
            }

            if (file.size > 10 * 1024 * 1024) {
                errors.push(`${file.name} exceeds the 10 MB limit.`);
                return;
            }

            const alreadySelected = images.some(
                (image) =>
                    image.file.name === file.name &&
                    image.file.size === file.size &&
                    image.file.lastModified === file.lastModified
            );

            const alreadyInBatch = validImages.some(
                (image) =>
                    image.file.name === file.name &&
                    image.file.size === file.size &&
                    image.file.lastModified === file.lastModified
            );

            if (!alreadySelected && !alreadyInBatch) {
                validImages.push({
                    id: crypto.randomUUID(),
                    file,
                    preview: URL.createObjectURL(file)
                });
            }
        });

        if (validImages.length) {
            setImages((previous) => [...previous, ...validImages]);
        }

        setError(errors.length ? errors.join(' ') : '');

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const removeImage = (imageId) => {
        const imageToRemove = images.find(
            (image) => image.id === imageId
        );

        if (imageToRemove) {
            URL.revokeObjectURL(imageToRemove.preview);
        }

        setImages((previous) =>
            previous.filter((image) => image.id !== imageId)
        );

        setError('');
    };

    const resetForm = () => {
        images.forEach((image) => {
            URL.revokeObjectURL(image.preview);
        });

        setForm({
            ...initialForm,
            dateTaken: getToday()
        });

        setImages([]);
        setError('');

        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    const handleClose = () => {
        if (isSaving) return;

        resetForm();
        onClose();
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (isSaving) return;

        if (images.length === 0) {
            setError('Please select at least one screenshot.');
            return;
        }

        if (!form.title.trim()) {
            setError('Please enter a memory title.');
            return;
        }

        if (!form.region) {
            setError('Please select a region.');
            return;
        }

        setError('');
        setIsSaving(true);

        const sharedDetails = {
            ...form,
            title: form.title.trim(),
            location: form.location.trim(),
            notes: form.notes.trim(),
            createdAt: new Date().toISOString()
        };

        const newMemories = images.map((image) => ({
            ...sharedDetails,
            imageUrl: image.preview,
            imageFile: image.file
        }));

        try {
            await onSave(newMemories);
            resetForm();
        } catch (uploadError) {
            console.error('Memory upload error:', uploadError);

            setError(
                uploadError.message ||
                'Something went wrong while saving your memories.'
            );
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div
            className="upload-overlay"
            onMouseDown={(event) => {
                if (
                    event.target === event.currentTarget &&
                    !isSaving
                ) {
                    handleClose();
                }
            }}
        >
            <div className="upload-modal">

                <div className="upload-modal-header">
                    <div>
                        <span className="upload-eyebrow">
                            <ImagePlus size={14} /> OUR SHARED DIARY
                        </span>

                        <h2>Add Memories ♡</h2>

                        <p>
                            Save all your beautiful Aniimo moments together.
                        </p>
                    </div>

                    <button
                        type="button"
                        className="modal-close"
                        onClick={handleClose}
                        disabled={isSaving}
                        aria-label="Close upload modal"
                    >
                        <X size={20} />
                    </button>
                </div>

                <form onSubmit={handleSubmit}>

                    <div className="upload-form-body">

                        {/* MULTIPLE PHOTO UPLOAD */}

                        <div className="upload-field">
                            <label>
                                Screenshots <span>*</span>
                            </label>

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                multiple
                                hidden
                                disabled={isSaving}
                                onChange={handleImageChange}
                            />

                            <button
                                type="button"
                                className="upload-dropzone"
                                disabled={isSaving}
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <div className="upload-cloud-icon">
                                    <UploadCloud size={27} />
                                </div>

                                <strong>
                                    Choose your screenshots
                                </strong>

                                <span>
                                    Select multiple photos from your device
                                </span>

                                <small>
                                    JPG, PNG or WEBP · Maximum 10 MB per image
                                </small>
                            </button>

                            {images.length > 0 && (
                                <div className="selected-images-section">
                                    <div className="selected-images-heading">
                                        <strong>
                                            Selected Photos
                                        </strong>

                                        <span>
                                            {images.length} {images.length === 1 ? 'photo' : 'photos'}
                                        </span>
                                    </div>

                                    <div className="selected-images-grid">
                                        {images.map((image, index) => (
                                            <div
                                                className="selected-image-card"
                                                key={image.id}
                                            >
                                                <img
                                                    src={image.preview}
                                                    alt={`Selected screenshot ${index + 1}`}
                                                />

                                                <span className="selected-image-number">
                                                    {index + 1}
                                                </span>

                                                <button
                                                    type="button"
                                                    className="remove-image-button"
                                                    disabled={isSaving}
                                                    onClick={() => removeImage(image.id)}
                                                    aria-label={`Remove ${image.file.name}`}
                                                >
                                                    <Trash2 size={15} />
                                                </button>

                                                <span className="selected-image-name">
                                                    {image.file.name}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    <button
                                        type="button"
                                        className="add-more-photos-button"
                                        disabled={isSaving}
                                        onClick={() => fileInputRef.current?.click()}
                                    >
                                        <ImagePlus size={15} />
                                        Add More Photos
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* SHARED MEMORY DETAILS */}

                        <div className="upload-shared-notice">
                            <ImagePlus size={16} />
                            <span>
                                The details below will be shared by all selected photos.
                            </span>
                        </div>

                        <div className="upload-field">
                            <label htmlFor="memory-title">
                                Memory Title <span>*</span>
                            </label>

                            <input
                                id="memory-title"
                                name="title"
                                value={form.title}
                                onChange={handleChange}
                                placeholder="Our beautiful adventure..."
                                maxLength={80}
                                disabled={isSaving}
                            />
                        </div>

                        <div className="upload-field">
                            <label htmlFor="memory-map">
                                Aniimo Map <span>*</span>
                            </label>

                            <select
                                id="memory-map"
                                name="map"
                                value={form.map}
                                onChange={handleChange}
                                disabled={isSaving}
                            >
                                <option value="Idyll">🌍 Idyll</option>
                                <option value="Astra">🌌 Astra</option>
                            </select>
                        </div>

                        <div className="upload-form-row">

                            <div className="upload-field">
                                <label htmlFor="memory-region">
                                    Region <span>*</span>
                                </label>

                                <select
                                    id="memory-region"
                                    name="region"
                                    value={form.region}
                                    onChange={handleChange}
                                    disabled={isSaving}
                                >
                                    <option value="">
                                        Select {form.map} region
                                    </option>

                                    {mapRegions[form.map].map((region) => (
                                        <option key={region} value={region}>
                                            {region}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="upload-field">
                                <label htmlFor="memory-location">
                                    Specific Location
                                </label>

                                <input
                                    id="memory-location"
                                    name="location"
                                    value={form.location}
                                    onChange={handleChange}
                                    placeholder="Enter location"
                                    maxLength={100}
                                    disabled={isSaving}
                                />
                            </div>

                        </div>

                        <div className="upload-field">
                            <label htmlFor="memory-date">
                                Date Taken <span>*</span>
                            </label>

                            <div className="date-input-wrapper">
                                <CalendarDays size={17} />

                                <input
                                    id="memory-date"
                                    type="date"
                                    name="dateTaken"
                                    value={form.dateTaken}
                                    onChange={handleChange}
                                    disabled={isSaving}
                                />
                            </div>
                        </div>

                        <div className="upload-field">
                            <label htmlFor="memory-notes">
                                Notes <span className="optional">(Optional)</span>
                            </label>

                            <textarea
                                id="memory-notes"
                                name="notes"
                                value={form.notes}
                                onChange={handleChange}
                                placeholder="Write something about this memory..."
                                rows={3}
                                maxLength={500}
                                disabled={isSaving}
                            />
                        </div>

                        {error && (
                            <p className="upload-error">{error}</p>
                        )}

                    </div>

                    <div className="upload-modal-footer">

                        <button
                            type="button"
                            className="cancel-upload-button"
                            onClick={handleClose}
                            disabled={isSaving}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="save-memory-button"
                            disabled={isSaving}
                        >
                            <ImagePlus size={17} />

                            {isSaving
                                ? 'Uploading Memories...'
                                : `Save ${images.length > 0 ? `${images.length} Memories` : 'Memories'} ♡`}
                        </button>

                    </div>

                </form>
            </div>
        </div>
    );
}

export default PhotoUploadModal;
