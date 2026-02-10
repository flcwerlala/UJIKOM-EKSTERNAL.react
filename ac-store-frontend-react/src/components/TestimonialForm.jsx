import React, { useReducer, useEffect } from 'react';


const initialState = {
    name: '',
    message: '',
    rating: 5,
    error: ''
};

function formReducer(state, action) {
    switch (action.type) {
        case 'SET_FIELD':
            return { ...state, [action.field]: action.value, error: '' };
        case 'SET_ERROR':
            return { ...state, error: action.value };
        case 'RESET_FORM':
            return initialState;
        case 'SET_FORM_DATA':
            return { ...state, ...action.value };
        default:
            return state;
    }
}

const TestimonialForm = ({ onSubmit, initialData, loading }) => {
    const [state, dispatch] = useReducer(formReducer, initialState);

    useEffect(() => {
        if (initialData) {
            dispatch({ type: 'SET_FORM_DATA', value: initialData });
        }
    }, [initialData]);

    const handleSubmit = (e) => {
        e.preventDefault();


        if (!state.name.trim() || !state.message.trim()) {
            dispatch({ type: 'SET_ERROR', value: 'Nama dan pesan tidak boleh kosong!' });
            return;
        }

        onSubmit(state);
        if (!initialData) dispatch({ type: 'RESET_FORM' });
    };

    return (
        <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
            <h3 className="text-xl font-bold text-gray-800 mb-6">
                {initialData ? '✍️ Edit Testimoni' : '📝 Tulis Testimoni'}
            </h3>

            {state.error && (
                <div className="bg-red-50 text-red-600 p-3 rounded-lg mb-4 text-sm font-medium border border-red-100">
                    ⚠️ {state.error}
                </div>
            )}

            <div className="space-y-4">
                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Nama Lengkap</label>
                    <input
                        type="text"
                        value={state.name}
                        onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'name', value: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                        placeholder="Contoh: Budi Santoso"
                    />
                </div>

                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Rating</label>
                    <select
                        value={state.rating}
                        onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'rating', value: parseInt(e.target.value) })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    >
                        {[5, 4, 3, 2, 1].map(num => (
                            <option key={num} value={num}>{num} Bintang</option>
                        ))}
                    </select>
                </div>

                <div>
                    <label className="block text-sm font-bold text-gray-700 mb-1">Pesan / Kesan</label>
                    <textarea
                        value={state.message}
                        onChange={(e) => dispatch({ type: 'SET_FIELD', field: 'message', value: e.target.value })}
                        className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none transition-all h-32"
                        placeholder="Berikan ulasan Anda tentang layanan kami..."
                    ></textarea>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    className={`w-full py-3 rounded-lg font-bold text-white transition-all ${loading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-200'
                        }`}
                >
                    {loading ? 'Memproses...' : (initialData ? 'Simpan Perubahan' : 'Kirim Testimoni')}
                </button>

                {initialData && (
                    <button
                        type="button"
                        onClick={() => dispatch({ type: 'RESET_FORM' })}
                        className="w-full py-2 text-gray-500 text-sm font-medium hover:text-gray-700"
                    >
                        Batal Edit
                    </button>
                )}
            </div>
        </form>
    );
};

export default TestimonialForm;
