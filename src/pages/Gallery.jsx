import { useMemo, useState } from 'react';

import {
  Search,
  Heart,
  MapPin,
  CalendarDays,
  SlidersHorizontal,
  Image as ImageIcon,
  X,
  Pencil,
  Trash2,
  ArrowUpDown
} from 'lucide-react';

import './Gallery.css';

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

function Gallery({
  photos,
  onToggleFavorite,
  onDeletePhoto,
  onEditPhoto
}) {
  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest');

  const [selectedPhoto, setSelectedPhoto] = useState(null);
  const [editingPhoto, setEditingPhoto] = useState(null);
  const [photoToDelete, setPhotoToDelete] = useState(null);

  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');

  const [showFilters, setShowFilters] = useState(false);

  const filteredPhotos = useMemo(() => {
    let result = [...photos];

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter(photo =>
        [
          photo.title,
          photo.map,
          photo.region,
          photo.location,
          photo.notes
        ].some(value =>
          value?.toLowerCase().includes(query)
        )
      );
    }

    const today = new Date();

    if (dateFilter === 'this-month') {
      result = result.filter(photo => {
        const date = new Date(photo.dateTaken + 'T00:00:00');

        return (
          date.getMonth() === today.getMonth() &&
          date.getFullYear() === today.getFullYear()
        );
      });
    }

    if (dateFilter === 'this-year') {
      result = result.filter(photo => {
        const date = new Date(photo.dateTaken + 'T00:00:00');

        return date.getFullYear() === today.getFullYear();
      });
    }

    if (dateFilter === 'favorites') {
      result = result.filter(photo => photo.isFavorite);
    }

    result.sort((a, b) => {
      const comparison =
        new Date(a.dateTaken) - new Date(b.dateTaken);

      return sortOrder === 'newest'
        ? -comparison
        : comparison;
    });

    return result;
  }, [photos, search, dateFilter, sortOrder]);

  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    return new Date(date + 'T00:00:00').toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }
    );
  };

  const getMapLabel = (map) => {
    if (map === 'Idyll') return '🌍 Idyll';
    if (map === 'Astra') return '🌌 Astra';

    return 'Map not assigned';
  };

  const resetFilters = () => {
    setSearch('');
    setDateFilter('all');
    setSortOrder('newest');
  };

  const handleEdit = (event) => {
    event.preventDefault();

    if (
      !editingPhoto.title.trim() ||
      !editingPhoto.map ||
      !editingPhoto.region
    ) {
      return;
    }

    onEditPhoto({
      ...editingPhoto,
      title: editingPhoto.title.trim(),
      location: (editingPhoto.location || '').trim(),
      notes: (editingPhoto.notes || '').trim()
    });

    setEditingPhoto(null);
  };

  const handleDelete = (photo) => {
    setPhotoToDelete(photo);
    setDeleteError('');
  };

  const confirmDelete = async () => {
    if (!photoToDelete || isDeleting) return;

    setIsDeleting(true);
    setDeleteError('');

    try {
      await onDeletePhoto(photoToDelete.id);

      if (selectedPhoto?.id === photoToDelete.id) {
        setSelectedPhoto(null);
      }

      setPhotoToDelete(null);
    } catch (error) {
      console.error('Delete error:', error);
      setDeleteError(
        'Something went wrong while deleting this memory. Please try again.'
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const closeDeleteModal = () => {
    if (isDeleting) return;

    setPhotoToDelete(null);
    setDeleteError('');
  };

  return (
    <div className="gallery-page">
      <header className="gallery-header">
        <div>
          <p className="greeting">
            OUR COLLECTION OF MEMORIES ♡
          </p>

          <h1 className="page-title">Our Gallery</h1>

          <p className="page-subtitle">
            All our favorite Aniimo adventures in one place.
          </p>
        </div>
      </header>

      <section className="gallery-summary">
        <div>
          <ImageIcon size={20} />

          <div>
            <strong>{photos.length}</strong>
            <span>Total Memories</span>
          </div>
        </div>

        <div>
          <MapPin size={20} />

          <div>
            <strong>
              {
                new Set(
                  photos.map(photo => photo.region).filter(Boolean)
                ).size
              }
            </strong>

            <span>Regions Explored</span>
          </div>
        </div>

        <div>
          <Heart size={20} />

          <div>
            <strong>
              {photos.filter(photo => photo.isFavorite).length}
            </strong>

            <span>Favorite Moments</span>
          </div>
        </div>
      </section>

      <section className="gallery-toolbar">
        <div className="gallery-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search by title, map, region, or location..."
            value={search}
            onChange={event => setSearch(event.target.value)}
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <button
          type="button"
          className={`filter-toggle ${showFilters ? 'active' : ''}`}
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal size={17} />
          Filters
        </button>
      </section>

      {showFilters && (
        <section className="gallery-filters">
          <div className="gallery-filter-field">
            <label>Date Added / Taken</label>

            <select
              value={dateFilter}
              onChange={event => setDateFilter(event.target.value)}
            >
              <option value="all">All Dates</option>
              <option value="this-month">This Month</option>
              <option value="this-year">This Year</option>
              <option value="favorites">Favorites Only</option>
            </select>
          </div>

          <div className="gallery-filter-field">
            <label>Sort By Date</label>

            <select
              value={sortOrder}
              onChange={event => setSortOrder(event.target.value)}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>

          <button
            type="button"
            className="reset-filters-button"
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        </section>
      )}

      <section className="gallery-collection">
        <div className="gallery-collection-header">
          <div>
            <h2>All Memories ♡</h2>

            <p>
              Showing {filteredPhotos.length}{' '}
              {filteredPhotos.length === 1 ? 'memory' : 'memories'}
            </p>
          </div>

          <div className="gallery-sort-label">
            <ArrowUpDown size={15} />

            {sortOrder === 'newest'
              ? 'Newest First'
              : 'Oldest First'}
          </div>
        </div>

        {filteredPhotos.length > 0 ? (
          <div className="gallery-grid">
            {filteredPhotos.map(photo => (
              <article className="gallery-card" key={photo.id}>
                <div
                  className="gallery-card-image"
                  onClick={() => setSelectedPhoto(photo)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={event => {
                    if (
                      event.key === 'Enter' ||
                      event.key === ' '
                    ) {
                      event.preventDefault();
                      setSelectedPhoto(photo);
                    }
                  }}
                >
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                  />

                  <span className="gallery-region-label">
                    <MapPin size={12} />
                    {photo.region || 'Region not set'}
                  </span>

                  <button
                    type="button"
                    className={`gallery-heart ${
                      photo.isFavorite ? 'favorited' : ''
                    }`}
                    onClick={event => {
                      event.stopPropagation();
                      onToggleFavorite(photo.id);
                    }}
                    aria-label="Toggle favorite"
                  >
                    <Heart
                      size={18}
                      fill={
                        photo.isFavorite
                          ? 'currentColor'
                          : 'none'
                      }
                    />
                  </button>

                  <div className="gallery-image-overlay">
                    <span>View Memory</span>
                  </div>
                </div>

                <div className="gallery-card-details">
                  <div className="gallery-card-title">
                    <h3>{photo.title}</h3>

                    <div className="gallery-card-actions">
                      <button
                        type="button"
                        title="Edit memory"
                        onClick={() =>
                          setEditingPhoto({ ...photo })
                        }
                      >
                        <Pencil size={15} />
                      </button>

                      <button
                        type="button"
                        title="Delete memory"
                        className="delete-photo-button"
                        onClick={() => handleDelete(photo)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>

                  <p>
                    <MapPin size={13} />
                    {photo.location ||
                      photo.region ||
                      'Location not set'}
                  </p>

                  <span className="gallery-map-label">
                    {getMapLabel(photo.map)}
                  </span>

                  <span className="gallery-date">
                    <CalendarDays size={12} />
                    {formatDate(photo.dateTaken)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="gallery-empty-state">
            <div className="gallery-empty-icon">
              <ImageIcon size={32} />
            </div>

            <h3>No memories found ♡</h3>

            <p>
              Try changing your search or filters.
            </p>

            <button
              type="button"
              onClick={resetFilters}
            >
              Clear All Filters
            </button>
          </div>
        )}
      </section>

      {selectedPhoto && (
        <div
          className="gallery-preview-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setSelectedPhoto(null);
            }
          }}
        >
          <div className="gallery-preview-modal">
            <button
              type="button"
              className="gallery-preview-close"
              onClick={() => setSelectedPhoto(null)}
              aria-label="Close preview"
            >
              <X size={21} />
            </button>

            <img
              src={selectedPhoto.imageUrl}
              alt={selectedPhoto.title}
            />

            <div className="gallery-preview-details">
              <h2>{selectedPhoto.title}</h2>

              <p>
                <MapPin size={15} />

                {getMapLabel(selectedPhoto.map)}

                {selectedPhoto.region
                  ? ` · ${selectedPhoto.region}`
                  : ''}

                {selectedPhoto.location
                  ? ` · ${selectedPhoto.location}`
                  : ''}
              </p>

              <span>
                <CalendarDays size={14} />
                {formatDate(selectedPhoto.dateTaken)}
              </span>

              {selectedPhoto.notes && (
                <p className="preview-notes">
                  {selectedPhoto.notes}
                </p>
              )}

              <div className="preview-actions">
                <button
                  type="button"
                  onClick={() => {
                    setEditingPhoto({ ...selectedPhoto });
                    setSelectedPhoto(null);
                  }}
                >
                  <Pencil size={15} />
                  Edit
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onToggleFavorite(selectedPhoto.id);

                    setSelectedPhoto(previous => ({
                      ...previous,
                      isFavorite: !previous.isFavorite
                    }));
                  }}
                >
                  <Heart
                    size={15}
                    fill={
                      selectedPhoto.isFavorite
                        ? 'currentColor'
                        : 'none'
                    }
                  />

                  {selectedPhoto.isFavorite
                    ? 'Unfavorite'
                    : 'Favorite'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {editingPhoto && (
        <div
          className="gallery-preview-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              setEditingPhoto(null);
            }
          }}
        >
          <form
            className="gallery-edit-modal"
            onSubmit={handleEdit}
          >
            <div className="gallery-edit-header">
              <div>
                <h2>Edit Memory ♡</h2>
                <p>Update your adventure details.</p>
              </div>

              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
                aria-label="Close edit modal"
              >
                <X size={20} />
              </button>
            </div>

            <div className="gallery-edit-fields">
              <label>
                Memory Title

                <input
                  value={editingPhoto.title}
                  maxLength={80}
                  onChange={event =>
                    setEditingPhoto({
                      ...editingPhoto,
                      title: event.target.value
                    })
                  }
                  required
                />
              </label>

              <label>
                Aniimo Map

                <select
                  value={editingPhoto.map || ''}
                  onChange={event =>
                    setEditingPhoto({
                      ...editingPhoto,
                      map: event.target.value,
                      region: ''
                    })
                  }
                  required
                >
                  <option value="" disabled>
                    Select a map
                  </option>

                  <option value="Idyll">
                    🌍 Idyll
                  </option>

                  <option value="Astra">
                    🌌 Astra
                  </option>
                </select>
              </label>

              <label>
                Region

                <select
                  value={editingPhoto.region || ''}
                  onChange={event =>
                    setEditingPhoto({
                      ...editingPhoto,
                      region: event.target.value
                    })
                  }
                  required
                  disabled={!editingPhoto.map}
                >
                  <option value="">
                    Select a region
                  </option>

                  {[
                    ...(mapRegions[editingPhoto.map] || []),

                    ...(editingPhoto.region &&
                      !mapRegions[editingPhoto.map]?.includes(
                        editingPhoto.region
                      )
                      ? [editingPhoto.region]
                      : [])
                  ].map(region => (
                    <option key={region} value={region}>
                      {region}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                Specific Location

                <input
                  value={editingPhoto.location || ''}
                  maxLength={100}
                  onChange={event =>
                    setEditingPhoto({
                      ...editingPhoto,
                      location: event.target.value
                    })
                  }
                />
              </label>

              <label>
                Date Taken

                <input
                  type="date"
                  value={editingPhoto.dateTaken}
                  onChange={event =>
                    setEditingPhoto({
                      ...editingPhoto,
                      dateTaken: event.target.value
                    })
                  }
                  required
                />
              </label>

              <label>
                Notes

                <textarea
                  rows={3}
                  maxLength={500}
                  value={editingPhoto.notes || ''}
                  onChange={event =>
                    setEditingPhoto({
                      ...editingPhoto,
                      notes: event.target.value
                    })
                  }
                />
              </label>
            </div>

            <div className="gallery-edit-footer">
              <button
                type="button"
                onClick={() => setEditingPhoto(null)}
              >
                Cancel
              </button>

              <button type="submit">
                Save Changes ♡
              </button>
            </div>
          </form>
        </div>
      )}

      {photoToDelete && (
        <div
          className="gallery-preview-overlay gallery-delete-overlay"
          onMouseDown={event => {
            if (event.target === event.currentTarget) {
              closeDeleteModal();
            }
          }}
        >
          <div
            className="gallery-delete-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-memory-title"
          >
            <button
              type="button"
              className="gallery-delete-close"
              onClick={closeDeleteModal}
              disabled={isDeleting}
              aria-label="Close confirmation"
            >
              <X size={20} />
            </button>

            <div className="gallery-delete-icon">
              <Trash2 size={27} />
            </div>

            <h2 id="delete-memory-title">
              Delete this memory?
            </h2>

            <p className="gallery-delete-message">
              Are you sure you want to remove{' '}
              <strong>"{photoToDelete.title}"</strong>{' '}
              from your diary?
            </p>

            <span className="gallery-delete-note">
              This memory will disappear from your gallery,
              but its record will be kept in the database.
            </span>

            {deleteError && (
              <p className="gallery-delete-error" role="alert">
                {deleteError}
              </p>
            )}

            <div className="gallery-delete-actions">
              <button
                type="button"
                className="gallery-delete-cancel"
                onClick={closeDeleteModal}
                disabled={isDeleting}
              >
                Keep Memory
              </button>

              <button
                type="button"
                className="gallery-delete-confirm"
                onClick={confirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Gallery;
