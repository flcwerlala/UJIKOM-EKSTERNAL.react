import React from 'react';

const Loading = ({ message = 'Sedang memuat data...' }) => {
    return (
        <div className="flex flex-col justify-center items-center py-10">
            <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
            <p className="mt-4 text-gray-600 font-medium">{message}</p>
        </div>
    );
};

export default Loading;
