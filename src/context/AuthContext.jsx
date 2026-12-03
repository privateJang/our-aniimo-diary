import {
    createContext,
    useContext,
    useEffect,
    useState
} from 'react';

import { supabase } from '../lib/supabase';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [isDiaryMember, setIsDiaryMember] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let isMounted = true;

        const checkMembership = async (currentUser) => {
            if (!currentUser) {
                if (isMounted) {
                    setUser(null);
                    setIsDiaryMember(false);
                    setLoading(false);
                }
                return;
            }

            const { data, error } = await supabase
                .from('diary_members')
                .select('user_id')
                .eq('user_id', currentUser.id)
                .maybeSingle();

            if (!isMounted) return;

            if (error) {
                console.error('Membership check error:', error.message);
                setUser(currentUser);
                setIsDiaryMember(false);
                setLoading(false);
                return;
            }

            setUser(currentUser);
            setIsDiaryMember(Boolean(data));
            setLoading(false);
        };

        const {
            data: { subscription }
        } = supabase.auth.onAuthStateChange(
            (_event, session) => {
                setLoading(true);
                checkMembership(session?.user ?? null);
            }
        );

        const initializeAuth = async () => {
            const {
                data: { session },
                error
            } = await supabase.auth.getSession();

            if (error) {
                console.error('Session error:', error.message);
            }

            await checkMembership(session?.user ?? null);
        };

        initializeAuth();

        return () => {
            isMounted = false;
            subscription.unsubscribe();
        };
    }, []);

    const login = async (email, password) => {
        return await supabase.auth.signInWithPassword({
            email,
            password
        });
    };

    const logout = async () => {
        return await supabase.auth.signOut();
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                isDiaryMember,
                loading,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const context = useContext(AuthContext);

    if (!context) {
        throw new Error(
            'useAuth must be used within an AuthProvider'
        );
    }

    return context;
}
