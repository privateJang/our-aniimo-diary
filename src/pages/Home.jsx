import {
  Images,
  MapPin,
  Heart,
  ArrowRight
} from 'lucide-react';

import { Link } from 'react-router-dom';
import './Home.css';

function Home({ photos, onToggleFavorite }) {
  const totalMemories = photos.length;

  const exploredRegions = new Set(
    photos.map((photo) => photo.region).filter(Boolean)
  ).size;

  const favoriteCount = photos.filter(
    (photo) => photo.isFavorite
  ).length;

  const statistics = [
    {
      label: 'Total Memories',
      value: totalMemories,
      icon: Images,
      color: 'pink'
    },
    {
      label: 'Regions Explored',
      value: exploredRegions,
      icon: MapPin,
      color: 'lavender'
    },
    {
      label: 'Favorite Moments',
      value: favoriteCount,
      icon: Heart,
      color: 'blue'
    }
  ];

  const recentMemories = [...photos]
    .sort((a, b) =>
      new Date(b.dateTaken) - new Date(a.dateTaken)
    )
    .slice(0, 3);

  const formatDate = (date) => {
    if (!date) return 'Date unavailable';

    return new Date(date + 'T00:00:00').toLocaleDateString(
      'en-US',
      {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      }
    );
  };

  return (
    <div className="home-page">
      <section className="welcome-banner">

        <div className="banner-content">
          <p className="greeting">
            WELCOME BACK, lauravel and Percy! ♡
          </p>

          <h1>
            Our little world of <span>memories.</span>
            <br />
            <span className="banner-subtitle">
              ♡｡ﾟ.( *♡´‿` 人´‿` ♡* )ﾟ♡ °
            </span>
          </h1>
        </div>

        <div className="banner-characters">
          <img
            src="/assets/aniimo-character.webp"
            alt="Favorite Aniimo character"
            className="banner-character character-one"
          />

          <img
            src="/assets/inferlupa.webp"
            alt="Inferlupa"
            className="banner-character character-two"
          />
        </div>

      </section>

      <section className="statistics-grid">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="stat-card" key={stat.label}>
              <div className={`stat-icon ${stat.color}`}>
                <Icon size={22} />
              </div>

              <div>
                <p>{stat.label}</p>
                <h2>{stat.value}</h2>
              </div>
            </div>
          );
        })}
      </section>

      <section className="memories-section">

        <div className="section-heading">
          <div>
            <h2>Recent Memories ♡</h2>
          </div>

          <Link to="/gallery" className="view-all-button">
            View Gallery <ArrowRight size={16} />
          </Link>
        </div>

        {recentMemories.length > 0 ? (
          <div className="memory-grid">

            {recentMemories.map((memory) => (
              <article className="memory-card" key={memory.id}>

                <div className="memory-image">
                  <img
                    src={memory.imageUrl}
                    alt={memory.title}
                  />

                  <button
                    className={`memory-favorite ${
                      memory.isFavorite ? 'favorited' : ''
                    }`}
                    onClick={() => onToggleFavorite(memory.id)}
                    aria-label={
                      memory.isFavorite
                        ? 'Remove from favorites'
                        : 'Add to favorites'
                    }
                  >
                    <Heart
                      size={17}
                      fill={
                        memory.isFavorite
                          ? 'currentColor'
                          : 'none'
                      }
                    />
                  </button>
                </div>

                <div className="memory-details">
                  <h3>{memory.title}</h3>

                  <p>
                    <MapPin size={13} />
                    {memory.location || memory.region}
                  </p>

                  <span>{formatDate(memory.dateTaken)}</span>
                </div>

              </article>
            ))}

          </div>
        ) : (
          <div className="home-empty-state">
            <div className="empty-icon">
              <Images size={30} />
            </div>

            <h3>No memories yet ♡</h3>

            <p>
              Your adventures are waiting to be documented.
            </p>
          </div>
        )}

      </section>

    </div>
  );
}

export default Home;
