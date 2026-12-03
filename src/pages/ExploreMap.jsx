import { useEffect, useRef, useState } from 'react';
import {
    MapPin,
    X,
    CalendarDays,
    Image as ImageIcon,
    ChevronDown
} from 'lucide-react';

import './ExploreMap.css';

function ExploreMap({ photos = [] }) {
    const [selectedMap, setSelectedMap] = useState('Idyll');
    const [selectedRegion, setSelectedRegion] = useState(null);
    const [showRegionMemories, setShowRegionMemories] = useState(false);

    const regionPhotosRef = useRef(null);
    useEffect(() => {
        if (showRegionMemories) {
            regionPhotosRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'start'
            });
        }
    }, [showRegionMemories]);

    const maps = {
        Idyll: {
            emoji: '🌍',
            image: '/maps/idyll-map.webp',
            description: 'Explore the beautiful regions of Idyll ♡',
            regions: [
                { name: 'Echoback Landing', x: 14, y: 20, level: 'Lv. 37–41' },
                { name: 'Bermline Vale', x: 33, y: 15, level: 'Lv. 41–48' },
                { name: 'Russet Highlands', x: 57, y: 16, level: 'Lv. 46–51' },
                { name: 'Zephyrus Landbridge', x: 78, y: 21, level: 'Lv. 48–58' },
                { name: 'Beast Fang Ridge', x: 29, y: 33, level: 'Lv. 31–36' },
                { name: 'Driftwise Meadow', x: 51, y: 36, level: 'Lv. 5–56' },
                { name: 'The Mistwoods', x: 38, y: 44, level: 'Lv. 36–38' },
                { name: 'Forest of Falling Stars', x: 15, y: 47, level: 'Lv. 21–26' },
                { name: 'Nimbus Fields', x: 28, y: 56, level: 'Lv. 6–16' },
                { name: 'Sea of Flowers', x: 55, y: 58, level: 'Lv. 20–29' },
                { name: 'Rosetower Woods', x: 79, y: 58, level: 'Lv. 44–51' },
                { name: 'The Argent Strait', x: 23, y: 77, level: 'Lv. 29–33' },
                { name: 'Blitzwood', x: 46, y: 79, level: 'Lv. 41–46' },
                { name: 'Tideblossom Coast', x: 72, y: 83, level: 'Lv. 54–61' }
            ]
        },

        Astra: {
            emoji: '🌌',
            image: '/maps/astra-map.webp',
            description: 'Explore the lively city of Astra ♡',
            regions: [
                { name: 'Northside', x: 38, y: 14 },
                { name: 'North of Horizon Square', x: 67, y: 22 },
                { name: 'Horizon Square', x: 68, y: 54 },
                { name: 'Chill Street', x: 47, y: 62 }
            ]
        }
    };

    const regionPhotos = photos.filter(
        photo =>
            photo.map === selectedMap &&
            photo.region === selectedRegion
    );

    const selectedRegionInfo = maps[selectedMap].regions.find(
        region => region.name === selectedRegion
    );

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

    const handleMapChange = (mapName) => {
        setSelectedMap(mapName);
        setSelectedRegion(null);
        setShowRegionMemories(false);
    };

    const handleViewMemories = () => {
        regionPhotosRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
    };

    return (
        <div className="explore-map-page">
            <div className="page-header">
                <p className="greeting">LET'S EXPLORE TOGETHER ♡</p>
                <h1>Explore Our World</h1>
                <p>Every little corner holds a memory.</p>
            </div>
            <section className="map-selector-section">
                <h2>Choose Your World ♡</h2>
                <p>Select a map to explore your memories.</p>

                <div className="map-selector-buttons">
                    {Object.keys(maps).map(mapName => (
                        <button
                            key={mapName}
                            type="button"
                            className={
                                selectedMap === mapName
                                    ? 'map-selector-btn active'
                                    : 'map-selector-btn'
                            }
                            onClick={() => handleMapChange(mapName)}
                        >
                            {maps[mapName].emoji} {mapName}
                            {selectedMap === mapName && ' ✓'}
                        </button>
                    ))}
                </div>
            </section>
            <section className="map-display-section">

                <div className="map-display-heading">
                    <div>
                        <h2>
                            {maps[selectedMap].emoji} {selectedMap} ♡
                        </h2>
                        <p>{maps[selectedMap].description}</p>
                    </div>
                </div>
                <div className="map-image-container">

                    <img
                        src={maps[selectedMap].image}
                        alt={`${selectedMap} Aniimo map`}
                        className="world-map-image"
                    />

                    <div className="map-marker-layer">

                        {maps[selectedMap].regions.map(region => {
                            const memoryCount = photos.filter(
                                photo =>
                                    photo.map === selectedMap &&
                                    photo.region === region.name
                            ).length;

                            const isSelected =
                                selectedRegion === region.name;

                            return (
                                <button
                                    key={region.name}
                                    type="button"
                                    className={`map-location-marker ${isSelected ? 'selected' : ''
                                        } ${memoryCount > 0 ? 'has-memories' : ''}`}
                                    style={{
                                        left: `${region.x}%`,
                                        top: `${region.y}%`
                                    }}
                                    onClick={() => {
                                        setSelectedRegion(isSelected ? null : region.name);
                                        setShowRegionMemories(false);
                                    }}
                                    title={`${region.name} · ${memoryCount} memories`}
                                    aria-label={`Select ${region.name}, ${memoryCount} memories`}
                                    aria-expanded={isSelected}
                                >
                                    <MapPin size={17} />
                                </button>
                            );
                        })}
                        {selectedRegion && selectedRegionInfo && (
                            <div
                                className={`region-marker-popup ${selectedRegionInfo.y >= 55 ? 'popup-above' : 'popup-below'
                                    }`}
                                style={{
                                    left: `${Math.min(
                                        Math.max(selectedRegionInfo.x, 23),
                                        77
                                    )}%`,
                                    top: `${selectedRegionInfo.y}%`
                                }}
                            >
                                <button
                                    type="button"
                                    className="region-popup-close"
                                    onClick={() => {
                                        setSelectedRegion(null);
                                        setShowRegionMemories(false);
                                    }}
                                    aria-label="Close region popup"
                                >
                                    <X size={15} />
                                </button>

                                <span className="region-popup-label">
                                    <MapPin size={12} />
                                    REGION DISCOVERED
                                </span>

                                <h3>{selectedRegion}</h3>

                                <p className="region-popup-level">
                                    {selectedRegionInfo.level ||
                                        'A beautiful place to collect memories ♡'}
                                </p>

                                <div className="region-popup-memory-count">
                                    <ImageIcon size={14} />
                                    <span>
                                        {regionPhotos.length}{' '}
                                        {regionPhotos.length === 1
                                            ? 'memory saved'
                                            : 'memories saved'}
                                    </span>
                                </div>

                                <button
                                    type="button"
                                    className="region-popup-view-button"
                                    onClick={() => setShowRegionMemories(true)}
                                >
                                    View Memories
                                    <ChevronDown size={15} />
                                </button>
                            </div>
                        )}

                    </div>
                </div>
                {selectedRegion && showRegionMemories && (
                    <div
                        className="region-photos-section"
                        ref={regionPhotosRef}
                    >
                        <div className="region-photos-heading">
                            <div>
                                <h2>
                                    Memories in {selectedRegion} ♡
                                </h2>

                                <p>
                                    {regionPhotos.length}{' '}
                                    {regionPhotos.length === 1
                                        ? 'memory saved'
                                        : 'memories saved'}
                                </p>
                            </div>
                        </div>

                        {regionPhotos.length > 0 ? (
                            <div className="region-photo-grid">
                                {regionPhotos.map(photo => (
                                    <article
                                        className="region-photo-card"
                                        key={photo.id}
                                    >
                                        <img
                                            src={photo.imageUrl}
                                            alt={photo.title}
                                        />

                                        <div className="region-photo-details">
                                            <h3>{photo.title}</h3>

                                            {photo.location && (
                                                <p>
                                                    <MapPin size={12} />
                                                    {photo.location}
                                                </p>
                                            )}

                                            <span>
                                                <CalendarDays size={12} />
                                                {formatDate(photo.dateTaken)}
                                            </span>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="no-region-photos">
                                <div className="empty-memory-icon">
                                    <ImageIcon size={32} strokeWidth={1.5} />
                                </div>
                                <h3>No memories just yet ♡</h3>
                                <p>
                                    This little corner is waiting for its first memory.
                                </p>
                                <span>Maybe your next adventure will be here!</span>
                            </div>
                        )}
                    </div>
                )}

            </section>
        </div>
    );
}

export default ExploreMap;
