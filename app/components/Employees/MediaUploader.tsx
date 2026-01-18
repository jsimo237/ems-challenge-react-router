import { useState } from 'react';

interface MediaUrls {
  photo?: string;
  cv?: string;
  id?: string;
}

interface MediaUploaderProps {
  employeeId?: number;
  medias?: MediaUrls;
  onMediaUpdate?: (medias: MediaUrls) => void;
  isLoading?: boolean;
}

export default function MediaUploader({
  employeeId,
  medias = {},
  onMediaUpdate,
  isLoading = false
}: MediaUploaderProps) {
  const [uploading, setUploading] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadedMedias, setUploadedMedias] = useState<MediaUrls>(medias || {});

  const mediaTypes = [
    { key: 'photo' as const, label: 'Employee Photo', accepts: 'image/jpeg,image/png,image/webp' },
    { key: 'cv' as const, label: 'CV/Resume', accepts: '.pdf,.doc,.docx' },
    { key: 'id' as const, label: 'ID Document', accepts: 'image/jpeg,image/png,image/webp,.pdf' }
  ];

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>, mediaType: 'photo' | 'cv' | 'id') {
    const file = e.target.files?.[0];
    if (!file || !employeeId) return;

    setUploadError(null);
    setUploading(mediaType);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('mediaType', mediaType);
      formData.append('oldFileUrl', uploadedMedias[mediaType] || '');

      const response = await fetch(`/api/upload/${employeeId}`, {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Upload failed');
      }

      const data = await response.json();
      const updatedMedias = { ...uploadedMedias, [mediaType]: data.fileUrl };
      setUploadedMedias(updatedMedias);
      onMediaUpdate?.(updatedMedias);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Upload failed';
      setUploadError(message);
      console.error('Upload error:', error);
    } finally {
      setUploading(null);
    }
  }

  function handleRemoveFile(mediaType: 'photo' | 'cv' | 'id') {
    const updatedMedias = { ...uploadedMedias };
    delete updatedMedias[mediaType];
    setUploadedMedias(updatedMedias);
    onMediaUpdate?.(updatedMedias);
  }

  if (!employeeId) {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-700">Save the employee first to upload media files.</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-lg border border-gray-300">
      <h3 className="text-lg font-medium text-gray-900 mb-4">
        3. Media & Documents
      </h3>

      {uploadError && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700">{uploadError}</p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {mediaTypes.map((media) => (
          <div key={media.key} className="border border-gray-200 rounded-lg p-4">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              {media.label}
            </label>

            {uploadedMedias[media.key] ? (
              <div className="space-y-2">
                <div className="relative group">
                  {media.key === 'photo' ? (
                    <img
                      src={uploadedMedias[media.key]}
                      alt={media.label}
                      className="w-full h-40 object-cover rounded-lg border border-gray-200"
                    />
                  ) : (
                    <div className="w-full h-40 bg-gray-100 rounded-lg border border-gray-200 flex items-center justify-center">
                      <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                    </div>
                  )}
                  <a
                    href={uploadedMedias[media.key]}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg"
                  >
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </a>
                </div>

                <button
                  type="button"
                  onClick={() => handleRemoveFile(media.key)}
                  disabled={uploading === media.key || isLoading}
                  className="w-full px-3 py-2 text-sm text-red-600 hover:bg-red-50 rounded-lg border border-red-200 disabled:opacity-50"
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="relative">
                <label className="flex flex-col items-center justify-center w-full h-40 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <svg className="w-8 h-8 text-gray-400 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    <p className="text-xs text-gray-600 text-center">
                      {uploading === media.key ? 'Uploading...' : 'Click to upload'}
                    </p>
                  </div>
                  <input
                    type="file"
                    accept={media.accepts}
                    onChange={(e) => handleFileUpload(e, media.key)}
                    disabled={uploading !== null || isLoading}
                    className="hidden"
                  />
                </label>
                {uploading === media.key && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/80 rounded-lg">
                    <svg className="animate-spin h-6 w-6 text-blue-600" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
