import React, { createContext, useContext, useState } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
    const [globalError, setGlobalError] = useState(null);

    const showError = (message) => {
        setGlobalError(message);
        // Auto hide after 5 seconds
        setTimeout(() => setGlobalError(null), 5000);
    };

    const clearError = () => setGlobalError(null);

    return (
        <AppContext.Provider value={{ globalError, showError, clearError }}>
            {children}
            {/* Global Error Banner */}
            {globalError && (
                <div className="fixed bottom-5 right-5 z-[9999] bg-red-600 text-white px-6 py-4 rounded-xl shadow-2xl animate-bounce border-2 border-red-400">
                    <div className="flex items-center gap-3">
                        <span className="text-2xl">🚨</span>
                        <div>
                            <p className="font-bold">Error!</p>
                            <p className="text-sm opacity-90">{globalError}</p>
                        </div>
                        <button onClick={clearError} className="ml-4 hover:scale-125 transition-transform">✕</button>
                    </div>
                </div>
            )}
        </AppContext.Provider>
    );
};

export const useApp = () => {
    const context = useContext(AppContext);
    if (!context) {
        throw new Error('useApp must be used within an AppProvider');
    }
    return context;
};
