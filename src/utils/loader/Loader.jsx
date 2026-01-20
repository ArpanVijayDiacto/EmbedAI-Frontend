const Loader = () => {
    return (
        <div 
            className="flex flex-col items-center justify-center overflow-hidden overflow-y-hidden overflow-x-hidden" 
            style={{ height: 'calc(80vh - 3rem)' }}
            role="status" 
            aria-label="Loading"
        >
            <div className="w-12 h-12 border-4 border-gray-200 border-t-blue-600 rounded-full animate-spin"></div>
            <span className="mt-4 text-lg font-medium text-gray-600">
                Loading, please wait
            </span>
        </div>
    );
};

export default Loader;