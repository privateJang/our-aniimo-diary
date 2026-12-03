import { useState } from 'react';
import {
    Heart,
    MapPin,
    CalendarDays,
    X,
    ChevronLeft,
    ChevronRight
} from 'lucide-react';

import './Favorites.css';

function Favorites({ photos = [], onToggleFavorite }) {
    const [selectedPhoto, setSelectedPhoto] = useState(null);

    const favoritePhotos = photos.filter(
        (photo) => photo.isFavorite
    );

    const formatDate = (dateString) => {
        if (!dateString) return 'Date not available';

        return new Date(`${dateString}T00:00:00`).toLocaleDateString(
            'default',
            {
                month: 'long',
                day: 'numeric',
                year: 'numeric'
            }
        );
    };

    const currentIndex = favoritePhotos.findIndex(
        (photo) => photo.id === selectedPhoto?.id
    );

    const showPreviousPhoto = () => {
        if (currentIndex > 0) {
            setSelectedPhoto(favoritePhotos[currentIndex - 1]);
        }
    };

    const showNextPhoto = () => {
        if (currentIndex < favoritePhotos.length - 1) {
            setSelectedPhoto(favoritePhotos[currentIndex + 1]);
        }
    };

    const handleUnfavorite = (photoId) => {
        onToggleFavorite(photoId);

        if (selectedPhoto?.id === photoId) {
            setSelectedPhoto(null);
        }
    };

    return (
        <div className="favorites-page">
            <div className="favorites-page-header">
                <p className="greeting">OUR MOST LOVED MOMENTS ♡</p>
                <h1>Favorite Memories</h1>
                <p>
                    A little collection of the moments closest to our hearts.
                </p>
            </div>
            <div className="favorites-summary">
                <div className="favorites-summary-icon">
                    <Heart size={23} fill="currentColor" />
                </div>

                <div>
                    <h2>
                        {favoritePhotos.length}{' '}
                        {favoritePhotos.length === 1 ? 'Memory' : 'Memories'}
                    </h2>
                    <p>Saved with love ♡</p>
                </div>
            </div>
            {favoritePhotos.length > 0 ? (
                <div className="favorites-grid">

                    {favoritePhotos.map((photo) => (
                        <div className="favorite-photo-card" key={photo.id}>

                            <div
                                className="favorite-photo-image"
                                onClick={() => setSelectedPhoto(photo)}
                                role="button"
                                tabIndex={0}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        setSelectedPhoto(photo);
                                    }
                                }}
                                aria-label={`View ${photo.title}`}
                            >
                                <img
                                    src={photo.imageUrl}
                                    alt={photo.title}
                                />

                                <div className="favorite-image-overlay">
                                    View memory
                                </div>

                                <button
                                    className="favorite-heart-button"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleUnfavorite(photo.id);
                                    }}
                                    aria-label="Remove from favorites"
                                    title="Remove from favorites"
                                >
                                    <Heart size={19} fill="currentColor" />
                                </button>
                            </div>

                            <div className="favorite-photo-details">

                                <h3>{photo.title || 'Untitled Memory'}</h3>

                                <div className="favorite-photo-meta">
                                    <span>
                                        <CalendarDays size={14} />
                                        {formatDate(photo.dateTaken)}
                                    </span>

                                    {photo.region && (
                                        <span>
                                            <MapPin size={14} />
                                            {photo.region}
                                        </span>
                                    )}
                                </div>

                                {photo.map && (
                                    <span className="favorite-map-label">
                                        {photo.map === 'Idyll' ? '🌍' : '🌌'}
                                        {' '}
                                        {photo.map}
                                    </span>
                                )}

                                {photo.location && (
                                    <p className="favorite-photo-location">
                                        {photo.location}
                                    </p>
                                )}

                            </div>

                        </div>
                    ))}

                </div>
            ) : (
                <div className="favorites-empty-state">

                    <div className="favorites-empty-icon">
                        <Heart size={38} />
                    </div>

                    <h2>No favorites yet ♡</h2>

                    <p>
                        Your most treasured moments will appear here.
                        Visit your Gallery and tap the heart on a photo
                        to save it!
                    </p>

                    <div className="favorites-empty-decoration">
                        ♡　🌷　♡
                    </div>

                </div>
            )}
            {selectedPhoto && (
                <div
                    className="favorite-preview-overlay"
                    onClick={() => setSelectedPhoto(null)}
                >
                    <div
                        className="favorite-preview-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            className="favorite-preview-close"
                            onClick={() => setSelectedPhoto(null)}
                            aria-label="Close preview"
                        >
                            <X size={21} />
                        </button>

                        <div className="favorite-preview-image">
                            <img
                                src={selectedPhoto.imageUrl}
                                alt={selectedPhoto.title}
                            />

                            {currentIndex > 0 && (
                                <button
                                    className="favorite-preview-arrow previous"
                                    onClick={showPreviousPhoto}
                                    aria-label="Previous photo"
                                >
                                    <ChevronLeft size={24} />
                                </button>
                            )}

                            {currentIndex < favoritePhotos.length - 1 && (
                                <button
                                    className="favorite-preview-arrow next"
                                    onClick={showNextPhoto}
                                    aria-label="Next photo"
                                >
                                    <ChevronRight size={24} />
                                </button>
                            )}
                        </div>

                        <div className="favorite-preview-details">
                            <div>
                                <h2>
                                    {selectedPhoto.title || 'Untitled Memory'}
                                </h2>

                                <p>
                                    <CalendarDays size={14} />
                                    {formatDate(selectedPhoto.dateTaken)}
                                </p>

                                {(selectedPhoto.map || selectedPhoto.region) && (
                                    <p>
                                        <MapPin size={14} />
                                        {selectedPhoto.map || 'Unknown map'}
                                        {selectedPhoto.region
                                            ? ` · ${selectedPhoto.region}`
                                            : ''}
                                    </p>
                                )}

                                {selectedPhoto.location && (
                                    <p className="preview-location">
                                        {selectedPhoto.location}
                                    </p>
                                )}

                                {selectedPhoto.notes && (
                                    <p className="preview-notes">
                                        {selectedPhoto.notes}
                                    </p>
                                )}
                            </div>

                            <button
                                className="favorite-preview-heart"
                                onClick={() => handleUnfavorite(selectedPhoto.id)}
                                aria-label="Remove from favorites"
                            >
                                <Heart size={20} fill="currentColor" />
                                Remove favorite
                            </button>
                        </div>

                        <div className="favorite-preview-counter">
                            {currentIndex + 1} of {favoritePhotos.length}
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default Favorites;
