import {
    useState,
    useCallback,
    useEffect
} from 'react';

import {
    BrowserRouter,
    Routes,
    Route,
    useLocation
} from 'react-router-dom';

import { useAuth } from './context/AuthContext';
import { supabase } from './lib/supabase';

import Sidebar from './components/layout/Sidebar';
import Home from './pages/Home';
import PhotoUploadModal from './components/gallery/PhotoUploadModal';
import Gallery from './pages/Gallery';
import ExploreMap from './pages/ExploreMap';
import Calendar from './pages/Calendar';
import Favorites from './pages/Favorites';
import Login from './pages/Login';
import PasswordSetup from './pages/PasswordSetup';

const STORAGE_BUCKET = 'aniimo-photos';
const SIGNED_URL_DURATION = 86400;

// GET IMAGE FILE EXTENSION

const getImageExtension = (file) => {
    const extension = file.name.split('.').pop()?.toLowerCase();

    if (extension && /^[a-z0-9]+$/.test(extension)) {
        return extension;
    }

    const mimeExtensions = {
        'image/jpeg': 'jpg',
        'image/png': 'png',
        'image/webp': 'webp',
        'image/gif': 'gif'
    };

    return mimeExtensions[file.type] || 'jpg';
};

// CONVERT SUPABASE MEMORY INTO APP PHOTO OBJECT

const createPhotoObject = async (memory, uploader = 'You') => {
    const { data, error } = await supabase.storage
        .from(STORAGE_BUCKET)
        .createSignedUrl(
            memory.image_path,
            SIGNED_URL_DURATION
        );

    if (error) {
        throw error;
    }

    return {
        id: memory.id,
        title: memory.title,
        map: memory.map,
        region: memory.region,
        location: memory.location || '',
        dateTaken: memory.date_taken,
        notes: memory.notes || '',
        imageUrl: data.signedUrl,
        imagePath: memory.image_path,
        uploadedBy: uploader,
        isFavorite: memory.is_favorite,
        createdAt: memory.created_at
    };
};

function AppLayout() {
    const { user, isDiaryMember, loading } = useAuth();
    const location = useLocation();

    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [photos, setPhotos] = useState([]);

    // LOAD MEMORIES FROM SUPABASE

    useEffect(() => {
        if (!user || !isDiaryMember) {
            setPhotos([]);
            return;
        }

        let isMounted = true;

        const loadMemories = async () => {
            const { data, error } = await supabase
                .from('memories')
                .select('*')
                .is('deleted_at', null)
                .order('date_taken', { ascending: false })
                .order('created_at', { ascending: false });

            if (error) {
                console.error(
                    'Error loading memories:',
                    error.message
                );
                return;
            }

            try {
                const loadedPhotos = await Promise.all(
                    (data || []).map((memory) =>
                        createPhotoObject(memory)
                    )
                );

                if (isMounted) {
                    setPhotos(loadedPhotos);
                }
            } catch (imageError) {
                console.error(
                    'Error creating image URLs:',
                    imageError.message
                );
            }
        };

        loadMemories();

        return () => {
            isMounted = false;
        };
    }, [user, isDiaryMember]);

    // UPLOAD PHOTOS AND SAVE MEMORY DETAILS

    const handleAddPhoto = async (newMemories) => {
        if (!user || !isDiaryMember) {
            throw new Error(
                'You must be a diary member to upload memories.'
            );
        }

        if (!Array.isArray(newMemories) || newMemories.length === 0) {
            throw new Error('Please select at least one photo.');
        }

        const uploadedPaths = [];

        try {
            const memoryRecords = [];

            for (const memory of newMemories) {
                const file = memory.imageFile;

                if (!file) {
                    throw new Error(
                        'A selected image file is missing.'
                    );
                }

                const extension = getImageExtension(file);

                const imagePath =
                    `${user.id}/${crypto.randomUUID()}.${extension}`;

                const { error: uploadError } = await supabase.storage
                    .from(STORAGE_BUCKET)
                    .upload(imagePath, file, {
                        contentType: file.type,
                        cacheControl: '3600',
                        upsert: false
                    });

                if (uploadError) {
                    throw uploadError;
                }

                uploadedPaths.push(imagePath);

                memoryRecords.push({
                    title: memory.title,
                    map: memory.map,
                    region: memory.region,
                    location: memory.location || null,
                    date_taken: memory.dateTaken,
                    notes: memory.notes || null,
                    image_path: imagePath,
                    uploaded_by: user.id
                });
            }

            const { data, error: insertError } = await supabase
                .from('memories')
                .insert(memoryRecords)
                .select();

            if (insertError) {
                throw insertError;
            }

            const savedPhotos = await Promise.all(
                (data || []).map((memory) =>
                    createPhotoObject(memory)
                )
            );

            setPhotos((previous) => [
                ...savedPhotos,
                ...previous
            ]);

            setIsUploadOpen(false);

        } catch (error) {
            console.error('Memory upload failed:', error);

            if (uploadedPaths.length > 0) {
                console.warn(
                    'Some images may have uploaded to Storage without matching memory records:',
                    uploadedPaths
                );
            }

            throw error;
        }
    };

    // UPDATE FAVORITE STATUS

    const handleToggleFavorite = async (photoId) => {
        const photo = photos.find(
            (item) => item.id === photoId
        );

        if (!photo) return;

        const newFavoriteStatus = !photo.isFavorite;

        const { error } = await supabase
            .from('memories')
            .update({
                is_favorite: newFavoriteStatus
            })
            .eq('id', photoId)
            .is('deleted_at', null);

        if (error) {
            console.error(
                'Error updating favorite:',
                error.message
            );
            return;
        }

        setPhotos((previous) =>
            previous.map((item) =>
                item.id === photoId
                    ? {
                        ...item,
                        isFavorite: newFavoriteStatus
                    }
                    : item
            )
        );
    };

    // SOFT DELETE MEMORY

    const handleDeletePhoto = async (photoId) => {
        const { error } = await supabase
            .from('memories')
            .update({
                deleted_at: new Date().toISOString()
            })
            .eq('id', photoId)
            .is('deleted_at', null);

        if (error) {
            console.error(
                'Error deleting memory:',
                error.message
            );
            return;
        }

        setPhotos((previous) =>
            previous.filter(
                (photo) => photo.id !== photoId
            )
        );
    };

    // UPDATE MEMORY DETAILS

    const handleEditPhoto = async (updatedPhoto) => {
        const { error } = await supabase
            .from('memories')
            .update({
                title: updatedPhoto.title,
                map: updatedPhoto.map,
                region: updatedPhoto.region,
                location: updatedPhoto.location || null,
                date_taken: updatedPhoto.dateTaken,
                notes: updatedPhoto.notes || null
            })
            .eq('id', updatedPhoto.id)
            .is('deleted_at', null);

        if (error) {
            console.error(
                'Error editing memory:',
                error.message
            );
            return;
        }

        setPhotos((previous) =>
            previous.map((photo) =>
                photo.id === updatedPhoto.id
                    ? {
                        ...photo,
                        ...updatedPhoto
                    }
                    : photo
            )
        );
    };

    // CLOSE UPLOAD MODAL

    const closeUploadModal = useCallback(() => {
        setIsUploadOpen(false);
    }, []);

    // AUTHENTICATION LOADING

    if (loading) {
        return (
            <div className="auth-loading">
                <p>Opening our little world ♡</p>
            </div>
        );
    }

    // PASSWORD RESET PAGE

    if (location.pathname === '/reset-password') {
        return <PasswordSetup />;
    }

    // LOGIN PAGE

    if (!user || !isDiaryMember) {
        return <Login />;
    }

    // MAIN APP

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
                            element={
                                <ExploreMap
                                    photos={photos}
                                />
                            }
                        />

                        <Route
                            path="/calendar"
                            element={
                                <Calendar
                                    photos={photos}
                                />
                            }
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
