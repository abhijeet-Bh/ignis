import React, { useRef, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Image as ImageIcon, Upload, Library } from 'lucide-react';

export default function LogoPickerModal({ isOpen, onClose, onSelectLogo, currentLogoPreview }) {
  const fileInputRef = useRef(null);
  const [activeTab, setActiveTab] = useState('library');
  const [libraryLogos, setLibraryLogos] = useState([]);

  useEffect(() => {
    if (isOpen) {
      // document.body.style.overflow = 'hidden';
      fetch(`http://${window.location.hostname}:3001/api/jobs/logos`)
        .then(res => res.json())
        .then(data => setLibraryLogos(data))
        .catch(err => console.error('Error fetching logos:', err));
    } else {
      // document.body.style.overflow = '';
    }
    // return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onSelectLogo({ type: 'upload', file: file, preview: reader.result });
        onClose();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSelectLibraryLogo = (path) => {
    const fullPath = `http://${window.location.hostname}:3001${path}`;
    onSelectLogo({ type: 'library', preview: fullPath });
    onClose();
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-2xl bg-surface border border-white/10 shadow-2xl flex flex-col rounded-2xl overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/5">
            <h2 className="text-xl font-heading font-bold text-white flex items-center gap-2">
              <ImageIcon className="text-accent-blue" />
              Select Company Logo
            </h2>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>

          <div className="flex border-b border-white/10">
            <button 
              onClick={() => setActiveTab('library')}
              className={`flex-1 flex items-center justify-center gap-2 py-4 font-medium transition-colors ${activeTab === 'library' ? 'text-accent-blue border-b-2 border-accent-blue bg-white/5' : 'text-gray-400 hover:text-gray-300 hover:bg-white/5'}`}
            >
              <Library size={18} /> Ignis Library
            </button>
            <button 
              onClick={() => setActiveTab('upload')}
              className={`flex-1 flex items-center justify-center gap-2 py-4 font-medium transition-colors ${activeTab === 'upload' ? 'text-accent-blue border-b-2 border-accent-blue bg-white/5' : 'text-gray-400 hover:text-gray-300 hover:bg-white/5'}`}
            >
              <Upload size={18} /> Upload New
            </button>
          </div>

          <div className="p-8 min-h-[300px]">
            {activeTab === 'library' ? (
              <div>
                {libraryLogos.length > 0 ? (
                  <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-4">
                    {libraryLogos.map((logoPath, idx) => {
                      const fullPath = `http://${window.location.hostname}:3001${logoPath}`;
                      const isSelected = currentLogoPreview === fullPath;
                      return (
                        <div 
                          key={idx} 
                          onClick={() => handleSelectLibraryLogo(logoPath)}
                          className={`aspect-square rounded-2xl cursor-pointer overflow-hidden border-2 transition-all bg-white flex items-center justify-center hover:scale-105 ${isSelected ? 'border-accent-blue shadow-[0_0_20px_rgba(59,130,246,0.4)]' : 'border-transparent opacity-80 hover:opacity-100'}`}
                        >
                          <img src={fullPath} alt="Logo" className="w-full h-full object-contain p-2" />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center h-48 text-gray-500">
                    <Library size={48} className="mb-4 opacity-50" />
                    <p>No logos in your library yet.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-48">
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="w-40 h-40 rounded-2xl bg-white/5 border-2 border-dashed border-white/20 flex flex-col items-center justify-center cursor-pointer hover:border-accent-blue hover:bg-white/10 transition-all group"
                >
                  <Upload size={32} className="text-gray-400 group-hover:text-accent-blue mb-2 transition-colors" />
                  <span className="text-sm font-bold text-gray-500 group-hover:text-accent-blue transition-colors">Select Image</span>
                </div>
                <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageChange} />
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
