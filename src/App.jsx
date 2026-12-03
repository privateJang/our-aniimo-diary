import { useState, useCallback } from 'react';

import {
    BrowserRouter,
    Routes,
    Route,
    useLocation
} from 'react-router-dom';

import { useAuth } from './context/AuthContext';

import Sidebar from './components/layout/Sidebar';
import Home from './pages/Home';
import PhotoUploadModal from './components/gallery/PhotoUploadModal';
import Gallery from './pages/Gallery';
import ExploreMap from './pages/ExploreMap';
import Calendar from './pages/Calendar';
import Favorites from './pages/Favorites';
import Login from './pages/Login';
import PasswordSetup from './pages/PasswordSetup';

function AppLayout() {
    const { user, isDiaryMember, loading } = useAuth();
    const location = useLocation();

    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [photos, setPhotos] = useState([]);

    const handleAddPhoto = (newMemories) => {
        setPhotos((previous) => [
            ...newMemories.map((memory) => ({
                ...memory,
                id: crypto.randomUUID(),
                uploadedBy: 'You',
                isFavorite: false
            })),
            ...previous
        ]);

        setIsUploadOpen(false);
    };

    const handleToggleFavorite = (photoId) => {
        setPhotos((previous) =>
            previous.map((photo) =>
                photo.id === photoId
                    ? { ...photo, isFavorite: !photo.isFavorite }
                    : photo
            )
        );
    };

    const handleDeletePhoto = (photoId) => {
        setPhotos((previous) =>
            previous.filter((photo) => photo.id !== photoId)
        );
    };

    const handleEditPhoto = (updatedPhoto) => {
        setPhotos((previous) =>
            previous.map((photo) =>
                photo.id === updatedPhoto.id
                    ? updatedPhoto
                    : photo
            )
        );
    };

    const closeUploadModal = useCallback(() => {
        setIsUploadOpen(false);
    }, []);

    if (loading) {
        return (
            <div className="auth-loading">
                <p>Opening our little world ♡</p>
            </div>
        );
    }

    if (location.pathname === '/reset-password') {
        return <PasswordSetup />;
    }

    if (!user || !isDiaryMember) {
        return <Login />;
    }

    return (
        <div className="app-shell">
            <header className="app-header">
                <img
                    src="/assets/aniimo-banner.jpg"
                    alt=""
                    className="header-background"
                />

                <div className="header-overlay"></div>

                <div className="header-title">
                    <h1>Aniimo ♡</h1>
                    <p>Daily Photo Tracker ♡</p>
                </div>
            </header>

            <div className="app-container">
                <Sidebar
                    onAddMemory={() => setIsUploadOpen(true)}
                />

                <main className="main-content">
                    <Routes>
                        <Route
                            path="/"
                            element={
                                <Home
                                    photos={photos}
                                    onAddMemory={() => setIsUploadOpen(true)}
                                    onToggleFavorite={handleToggleFavorite}
                                />
                            }
                        />

                        <Route
                            path="/gallery"
                            element={
                                <Gallery
                                    photos={photos}
                                    onAddMemory={() => setIsUploadOpen(true)}
                                    onToggleFavorite={handleToggleFavorite}
                                    onDeletePhoto={handleDeletePhoto}
                                    onEditPhoto={handleEditPhoto}
                                />
                            }
                        />

                        <Route
                            path="/map"
                            element={<ExploreMap photos={photos} />}
                        />

                        <Route
                            path="/calendar"
                            element={<Calendar photos={photos} />}
                        />

                        <Route
                            path="/favorites"
                            element={
                                <Favorites
                                    photos={photos}
                                    onToggleFavorite={handleToggleFavorite}
                                />
                            }
                        />
                    </Routes>
                </main>
            </div>

            <PhotoUploadModal
                isOpen={isUploadOpen}
                onClose={closeUploadModal}
                onSave={handleAddPhoto}
            />
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <AppLayout />
        </BrowserRouter>
    );
}

export default App;
