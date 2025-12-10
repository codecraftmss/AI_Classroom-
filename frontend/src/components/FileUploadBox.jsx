import { useState, useRef } from 'react';

const FileUploadBox = ({ onFileSelect, acceptedTypes, maxSize = 10485760 }) => {
    const [dragActive, setDragActive] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [error, setError] = useState('');
    const fileInputRef = useRef(null);

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === 'dragenter' || e.type === 'dragover') {
            setDragActive(true);
        } else if (e.type === 'dragleave') {
            setDragActive(false);
        }
    };

    const validateFile = (file) => {
        // Check file size
        if (file.size > maxSize) {
            setError(`File size must be less than ${(maxSize / 1048576).toFixed(0)}MB`);
            return false;
        }

        // Check file type if specified
        if (acceptedTypes && acceptedTypes.length > 0) {
            const fileExt = file.name.split('.').pop().toLowerCase();
            if (!acceptedTypes.includes(fileExt)) {
                setError(`File type .${fileExt} is not allowed. Accepted types: ${acceptedTypes.join(', ')}`);
                return false;
            }
        }

        setError('');
        return true;
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);

        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            const file = e.dataTransfer.files[0];
            if (validateFile(file)) {
                setSelectedFile(file);
                onFileSelect(file);
            }
        }
    };

    const handleChange = (e) => {
        e.preventDefault();
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (validateFile(file)) {
                setSelectedFile(file);
                onFileSelect(file);
            }
        }
    };

    const handleButtonClick = () => {
        fileInputRef.current?.click();
    };

    const formatFileSize = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
    };

    return (
        <div className="w-full">
            <div
                className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200 ${dragActive
                        ? 'border-primary-500 bg-primary-50'
                        : selectedFile
                            ? 'border-green-500 bg-green-50'
                            : error
                                ? 'border-red-500 bg-red-50'
                                : 'border-gray-300 bg-gray-50 hover:border-primary-400 hover:bg-primary-50'
                    }`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    onChange={handleChange}
                    accept={acceptedTypes ? acceptedTypes.map(t => `.${t}`).join(',') : undefined}
                />

                {!selectedFile ? (
                    <>
                        <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-primary-500 to-accent-500 rounded-2xl flex items-center justify-center text-white text-3xl">
                            📁
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                            {dragActive ? 'Drop your file here' : 'Upload Assignment File'}
                        </h3>
                        <p className="text-sm text-gray-600 mb-4">
                            Drag and drop your file here, or click to browse
                        </p>
                        <button
                            type="button"
                            onClick={handleButtonClick}
                            className="btn-primary"
                        >
                            Choose File
                        </button>
                        {acceptedTypes && (
                            <p className="text-xs text-gray-500 mt-4">
                                Accepted formats: {acceptedTypes.map(t => `.${t}`).join(', ')}
                            </p>
                        )}
                    </>
                ) : (
                    <>
                        <div className="w-16 h-16 mx-auto mb-4 bg-green-500 rounded-2xl flex items-center justify-center text-white text-3xl">
                            ✓
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">File Selected</h3>
                        <p className="text-sm text-gray-600 mb-1">{selectedFile.name}</p>
                        <p className="text-xs text-gray-500 mb-4">{formatFileSize(selectedFile.size)}</p>
                        <button
                            type="button"
                            onClick={() => {
                                setSelectedFile(null);
                                onFileSelect(null);
                            }}
                            className="btn-secondary"
                        >
                            Change File
                        </button>
                    </>
                )}
            </div>

            {error && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl">
                    <p className="text-sm text-red-600">⚠️ {error}</p>
                </div>
            )}
        </div>
    );
};

export default FileUploadBox;
