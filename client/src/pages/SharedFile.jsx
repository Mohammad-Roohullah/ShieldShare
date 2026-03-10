import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api/axios';
import toast from 'react-hot-toast';

const SharedFile = () => {
  const { id } = useParams();
  const [fileInfo, setFileInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [password, setPassword] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchFileInfo();
  }, [id]);

  const fetchFileInfo = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/files/share/${id}`);
      setFileInfo(response.data.data);
      
      if (!response.data.data.isProtected) {
        setVerified(true);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'File not found');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyPassword = async (e) => {
    e.preventDefault();
    
    if (!password) {
      toast.error('Please enter the password');
      return;
    }
    
    try {
      setVerifying(true);
      setError('');
      await api.post(`/files/share/${id}/verify`, { password });
      setVerified(true);
      toast.success('Password verified!');
    } catch (error) {
      setError(error.response?.data?.message || 'Invalid password');
      toast.error(error.response?.data?.message || 'Invalid password');
    } finally {
      setVerifying(false);
    }
  };

  const handleDownload = () => {
    window.open(`/api/files/download/${id}?verified=${verified}`, '_blank');
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (mimeType) => {
    if (mimeType === 'application/pdf') {
      return (
        <svg className="h-16 w-16 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
        </svg>
      );
    }
    if (mimeType === 'application/zip') {
      return (
        <svg className="h-16 w-16 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
        </svg>
      );
    }
    if (mimeType.startsWith('image/')) {
      return (
        <svg className="h-16 w-16 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      );
    }
    return (
      <svg className="h-16 w-16 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5.586a1 1 0 0 1 0.293 0.707l5.414 5.414a1 1 0 0 1 0.293 0.707V19a2 2 0 0 1-2 2z" />
      </svg>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="spinner" style={{ width: 40, height: 40 }}></div>
      </div>
    );
  }

  if (error && !fileInfo) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <svg className="mx-auto h-12 w-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <h2 className="mt-4 text-xl font-medium text-gray-900">{error}</h2>
          <Link to="/login" className="mt-4 inline-block text-blue-600 hover:text-blue-500">
            Go to Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full bg-white rounded-lg shadow-lg p-8">
        <div className="text-center">
          {getFileIcon(fileInfo?.mimeType)}
          
          <h2 className="mt-4 text-2xl font-bold text-gray-900">
            {fileInfo?.originalName}
          </h2>
          
          <div className="mt-4 space-y-2 text-sm text-gray-600">
            <p><span className="font-medium">Size:</span> {formatFileSize(fileInfo?.size)}</p>
            <p><span className="font-medium">Uploaded by:</span> {fileInfo?.owner}</p>
            <p><span className="font-medium">Date:</span> {new Date(fileInfo?.createdAt).toLocaleDateString()}</p>
          </div>
          
          {fileInfo?.isProtected && !verified ? (
            <form onSubmit={handleVerifyPassword} className="mt-6">
              <div className="space-y-4">
                <div>
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 text-left">
                    Password Required
                  </label>
                  <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                    placeholder="Enter password"
                  />
                </div>
                
                {error && (
                  <p className="text-sm text-red-500">{error}</p>
                )}
                
                <button
                  type="submit"
                  disabled={verifying}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                >
                  {verifying ? 'Verifying...' : 'Access File'}
                </button>
              </div>
            </form>
          ) : (
            <div className="mt-6">
              {fileInfo?.isProtected && verified && (
                <p className="text-sm text-green-600 mb-4">Password verified!</p>
              )}
              
              <button
                onClick={handleDownload}
                className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <svg className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
                Download File
              </button>
            </div>
          )}
          
          <div className="mt-6">
            <Link to="/login" className="text-sm text-blue-600 hover:text-blue-500">
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SharedFile;
