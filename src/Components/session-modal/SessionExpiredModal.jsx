import { useNavigate } from "react-router-dom";

const SessionExpiredModal = ({setSessionExpired}) => {

    const navigate = useNavigate()

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-96 text-center">
        <h2 className="text-xl font-semibold mb-4">Session Expired</h2>
        <p className="mb-6">Your session has expired. Please log in again.</p>
        <div className="flex justify-center gap-4">
          <button
            onClick={() => {
                localStorage.removeItem('auth');
                setSessionExpired(false)
                navigate('/')
            }}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg"
          >
            Login Again
          </button>
          
        </div>
      </div>
    </div>
  );
};

export default SessionExpiredModal;
