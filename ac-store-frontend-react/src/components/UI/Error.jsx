import React from 'react';

const ErrorMessage = ({ message, onRetry }) => {
    return (
        <div className="bg-red-50 border-l-4 border-red-500 p-6 my-4 rounded-r-lg shadow-sm">
            <div className="flex items-center mb-2">
                <span className="text-2xl mr-3">⚠️</span>
                <h3 className="text-red-800 font-bold">Terjadi Kesalahan</h3>
            </div>
            <p className="text-red-700 mb-4">{message || 'Maaf, terjadi kesalahan saat memproses permintaan Anda.'}</p>
            {onRetry && (
                <button
                    onClick={onRetry}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-md text-sm font-bold transition-colors"
                >
                    Coba Lagi
                </button>
            )}
        </div>
    );
};

export default ErrorMessage;
