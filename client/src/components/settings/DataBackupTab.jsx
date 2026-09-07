import React, { useState, useEffect } from 'react';
import { useGoogleLogin } from '@react-oauth/google';
import { Cloud, Download, Upload, HardDrive, ShieldCheck, Database, RefreshCw, AlertTriangle, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function DataBackupTab() {
  const [accessToken, setAccessToken] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isRestoring, setIsRestoring] = useState(false);
  const [lastBackupDate, setLastBackupDate] = useState(null);
  const [localModifiedDate, setLocalModifiedDate] = useState(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);

  // Use the Implicit Flow to get an access token directly
  const login = useGoogleLogin({
    onSuccess: (tokenResponse) => {
      setAccessToken(tokenResponse.access_token);
      toast.success('Google Drive linked successfully!');
    },
    onError: (error) => {
      console.error('Login Failed', error);
      toast.error('Failed to link Google Drive');
    },
    scope: 'https://www.googleapis.com/auth/drive.file',
  });

  const handleManualExport = () => {
    window.location.href = `http://${window.location.hostname}:3001/api/backup/export`;
  };

  const handleManualImport = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!window.confirm("Are you sure? This will replace your current database and restart the server.")) {
      return;
    }

    const formData = new FormData();
    formData.append('database', file);

    try {
      toast.loading("Uploading database...", { id: 'db-upload' });
      const res = await fetch(`http://${window.location.hostname}:3001/api/backup/import`, {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (res.ok) {
        toast.success("Database restored! Reloading application...", { id: 'db-upload' });
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        toast.error(data.error || "Failed to restore database", { id: 'db-upload' });
      }
    } catch (err) {
      toast.error("Failed to connect to server", { id: 'db-upload' });
    }
    
    // Clear input
    e.target.value = '';
  };

  const findBackupFile = async (token) => {
    const res = await fetch("https://www.googleapis.com/drive/v3/files?q=name='ignis_backup.db' and trashed=false&fields=files(id, name, modifiedTime)", {
      headers: { Authorization: `Bearer ${token}` }
    });
    const data = await res.json();
    return data.files && data.files.length > 0 ? data.files[0] : null;
  };

  const checkBackupStatus = async (token) => {
    if (!token) return;
    setIsCheckingStatus(true);
    try {
      // 1. Get Google Drive backup status
      const backupFile = await findBackupFile(token);
      if (backupFile && backupFile.modifiedTime) {
        setLastBackupDate(new Date(backupFile.modifiedTime));
      }

      // 2. Get local DB status
      const res = await fetch(`http://${window.location.hostname}:3001/api/backup/status`);
      if (res.ok) {
        const data = await res.json();
        if (data.lastModified) {
          setLocalModifiedDate(new Date(data.lastModified));
        }
      }
    } catch (err) {
      console.error("Failed to check backup status", err);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  useEffect(() => {
    if (accessToken) {
      checkBackupStatus(accessToken);
    }
  }, [accessToken]);

  const handleCloudBackup = async () => {
    if (!accessToken) return toast.error("Please link Google Drive first.");
    
    setIsUploading(true);
    const toastId = toast.loading("Fetching local database...");
    
    try {
      // 1. Fetch DB from local server
      const dbRes = await fetch(`http://${window.location.hostname}:3001/api/backup/export`);
      if (!dbRes.ok) throw new Error("Failed to export local database");
      const dbBlob = await dbRes.blob();

      // 2. Check if a backup already exists in Google Drive
      toast.loading("Uploading to Google Drive...", { id: toastId });
      const existingFile = await findBackupFile(accessToken);
      const existingFileId = existingFile ? existingFile.id : null;

      // 3. Upload to Google Drive (create or update)
      const metadata = {
        name: 'ignis_backup.db',
        mimeType: 'application/octet-stream'
      };

      const form = new FormData();
      form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
      form.append('file', dbBlob);

      let uploadUrl = 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart';
      let method = 'POST';

      if (existingFileId) {
        uploadUrl = `https://www.googleapis.com/upload/drive/v3/files/${existingFileId}?uploadType=multipart`;
        method = 'PATCH';
      }

      const uploadRes = await fetch(uploadUrl, {
        method,
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
        body: form
      });

      if (uploadRes.ok) {
        toast.success("Successfully backed up to Google Drive!", { id: toastId });
        checkBackupStatus(accessToken); // Refresh status
      } else {
        throw new Error("Failed to upload to Google Drive");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "Cloud backup failed", { id: toastId });
    } finally {
      setIsUploading(false);
    }
  };

  const handleCloudRestore = async () => {
    if (!accessToken) return toast.error("Please link Google Drive first.");
    
    if (!window.confirm("Are you sure you want to restore from Google Drive? This will overwrite your current local data.")) {
      return;
    }

    setIsRestoring(true);
    const toastId = toast.loading("Finding backup in Google Drive...");

    try {
      // 1. Find file
      const backupFile = await findBackupFile(accessToken);
      if (!backupFile) throw new Error("No backup found in Google Drive ('ignis_backup.db')");
      const fileId = backupFile.id;

      // 2. Download from Google Drive
      toast.loading("Downloading backup...", { id: toastId });
      const downloadRes = await fetch(`https://www.googleapis.com/drive/v3/files/${fileId}?alt=media`, {
        headers: { Authorization: `Bearer ${accessToken}` }
      });
      if (!downloadRes.ok) throw new Error("Failed to download from Google Drive");
      const dbBlob = await downloadRes.blob();

      // 3. Upload to local server
      toast.loading("Restoring local database...", { id: toastId });
      const form = new FormData();
      form.append('database', dbBlob, 'ignis_backup.db');

      const restoreRes = await fetch(`http://${window.location.hostname}:3001/api/backup/import`, {
        method: 'POST',
        body: form
      });

      if (restoreRes.ok) {
        toast.success("Database restored! Reloading application...", { id: toastId });
        setTimeout(() => {
          window.location.reload();
        }, 2000);
      } else {
        throw new Error("Failed to restore local database");
      }

    } catch (err) {
      console.error(err);
      toast.error(err.message || "Cloud restore failed", { id: toastId });
    } finally {
      setIsRestoring(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Manual Backup Section */}
      <div className="glass-panel p-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
          <HardDrive className="text-accent-blue" />
          <h2 className="text-xl font-heading font-semibold text-white">Local Backup</h2>
        </div>
        
        <p className="text-sm text-gray-400">
          Manually export your entire database to a local file, or restore from a previously exported file.
        </p>

        <div className="flex flex-wrap gap-4">
          <button onClick={handleManualExport} className="btn-secondary flex items-center gap-2">
            <Upload size={18} /> Export Backup
          </button>
          
          <div className="relative">
            <input 
              type="file" 
              accept=".db,.sqlite" 
              onChange={handleManualImport} 
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <button className="btn-secondary flex items-center gap-2 border-orange-500/30 hover:bg-orange-500/10 text-orange-400">
              <Download size={18} /> Restore Backup
            </button>
          </div>
        </div>
      </div>

      {/* Cloud Backup Section */}
      <div className="glass-panel p-8 space-y-6">
        <div className="flex items-center gap-3 border-b border-white/5 pb-4">
          <Cloud className="text-purple-400" />
          <h2 className="text-xl font-heading font-semibold text-white">Google Drive Sync</h2>
        </div>
        
        <div className="bg-purple-500/10 border border-purple-500/20 p-4 rounded-xl flex items-start gap-3">
          <ShieldCheck className="text-purple-400 shrink-0 mt-0.5" />
          <div className="text-sm text-purple-200/80">
            <p className="font-semibold text-purple-300 mb-1">Client-Side Secure Sync</p>
            <p>Your database is backed up directly from your browser to your personal Google Drive. The server does not store or process your Google credentials.</p>
          </div>
        </div>

        {!accessToken ? (
          <div className="flex flex-col items-start gap-4">
            <p className="text-sm text-gray-400">Link your Google account to enable 1-click cloud backups.</p>
            <button onClick={() => login()} className="flex items-center gap-2 px-6 py-3 bg-white text-black font-semibold rounded-xl hover:bg-gray-100 transition-colors">
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
              </svg>
              Link Google Drive
            </button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-emerald-400 font-medium">
              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.8)]"></div>
              Google Drive Linked
            </div>

            <div className="flex flex-wrap gap-4">
              <button 
                onClick={handleCloudBackup} 
                disabled={isUploading || isRestoring || (lastBackupDate && localModifiedDate && lastBackupDate >= localModifiedDate)}
                className={`btn-primary flex items-center gap-2 ${(lastBackupDate && localModifiedDate && lastBackupDate >= localModifiedDate) ? 'bg-emerald-600/50 border-emerald-500/50 cursor-not-allowed opacity-80' : 'bg-purple-600 hover:bg-purple-700 border-purple-500'}`}
              >
                {isUploading ? <RefreshCw className="animate-spin" size={18} /> : 
                 (lastBackupDate && localModifiedDate && lastBackupDate >= localModifiedDate) ? <CheckCircle2 size={18} /> : 
                 <Cloud size={18} />}
                {(lastBackupDate && localModifiedDate && lastBackupDate >= localModifiedDate) ? 'Up to date' : 'Backup to Drive'}
              </button>
              
              <button 
                onClick={handleCloudRestore} 
                disabled={isUploading || isRestoring}
                className="btn-secondary flex items-center gap-2 border-orange-500/30 hover:bg-orange-500/10 text-orange-400"
              >
                {isRestoring ? <RefreshCw className="animate-spin" size={18} /> : <Database size={18} />}
                Restore from Drive
              </button>
            </div>
            
            {lastBackupDate && (
              <div className="text-sm text-gray-400">
                Last backed up: <span className="text-white font-medium">{lastBackupDate.toLocaleString()}</span>
              </div>
            )}
            
            <div className="bg-black/20 p-4 rounded-lg flex gap-3 border border-white/5">
              <AlertTriangle className="text-yellow-500 shrink-0 mt-0.5" size={18} />
              <p className="text-xs text-gray-400 leading-relaxed">
                Restoring from Google Drive will completely overwrite your local database with the downloaded version. 
                This action cannot be undone. Ensure you have backed up any recent local changes before restoring.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
