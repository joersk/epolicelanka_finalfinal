import { useNavigate } from "react-router-dom";

const AuthModal = ({ onClose, intendedPath }) => {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full text-center">
        <h2 className="text-xl font-bold text-blue-800 mb-4">
          Please Log In
        </h2>
        <p className="mb-4">You must log in or sign up to continue.</p>
        <div className="flex justify-center gap-4">
          <button
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            onClick={() => {
              onClose();
              navigate("/login", {
                state: { from: { pathname: intendedPath || "/" } },
              });
            }}
          >
            Login
          </button>
          <button
            className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            onClick={() => {
              onClose();
              navigate("/signup", {
                state: { from: { pathname: intendedPath || "/" } },
              });
            }}
          >
            Sign Up
          </button>
        </div>
        <button
          onClick={onClose}
          className="mt-4 text-gray-500 text-sm hover:underline"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};

export default AuthModal;
