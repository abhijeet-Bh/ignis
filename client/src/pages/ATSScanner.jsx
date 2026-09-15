import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, Briefcase, ScanSearch, UploadCloud, 
  Trash2, X, Plus, AlertCircle, Target, 
  CheckCircle2, XCircle, Lightbulb, ExternalLink
} from 'lucide-react';
import toast from 'react-hot-toast';
import useATSStore from '../store/useATSStore';
import useJobStore from '../store/useJobStore';
import { RadialBarChart, RadialBar, Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

import * as pdfjsLib from 'pdfjs-dist';

// Configure PDF.js worker for Vite
pdfjsLib.GlobalWorkerOptions.workerSrc = new URL(
  'pdfjs-dist/build/pdf.worker.mjs',
  import.meta.url
).toString();

const getMatchColor = (percent) => {
  if (percent >= 80) return 'text-emerald-400';
  if (percent >= 50) return 'text-amber-400';
  return 'text-rose-400';
};

const getMatchStrokeColor = (percent) => {
  if (percent >= 80) return '#34d399'; // emerald-400
  if (percent >= 50) return '#fbbf24'; // amber-400
  return '#fb7185'; // rose-400
};

export default function ATSScanner() {
  const { scans, currentScan, isScanning, scanResume, fetchScans, deleteScan, attachScanToJob, setCurrentScan, clearCurrentScan } = useATSStore();
  const { jobs, fetchJobs } = useJobStore();
  
  const [activeTab, setActiveTab] = useState('scanner'); // 'scanner' | 'history'
  const [resumeText, setResumeText] = useState('');
  const [jdText, setJdText] = useState('');
  const [fileName, setFileName] = useState('');
  const fileInputRef = useRef(null);
  
  const [isEditResumeModalOpen, setIsEditResumeModalOpen] = useState(false);
  const [isEditJdModalOpen, setIsEditJdModalOpen] = useState(false);
  
  const [isAttachModalOpen, setIsAttachModalOpen] = useState(false);
  const [jobSearch, setJobSearch] = useState('');

  useEffect(() => {
    fetchScans();
    fetchJobs();
  }, [fetchScans, fetchJobs]);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      toast.error('Please upload a PDF file');
      return;
    }

    setFileName(file.name);
    
    try {
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
      
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        const pageText = textContent.items.map(item => item.str).join(' ');
        fullText += pageText + '\n';
      }
      
      setResumeText(fullText);
      setIsEditResumeModalOpen(true); // Automatically open the modal to review
      toast.success('PDF parsed! Please review and edit the text before scanning.');
    } catch (error) {
      console.error('PDF parsing error:', error);
      toast.error('Failed to parse PDF');
    }
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleScan = async () => {
    if (!resumeText.trim() || !jdText.trim()) {
      toast.error('Please provide both resume and job description');
      return;
    }

    const result = await scanResume(resumeText, jdText);
    if (result.success) {
      toast.success('Scan completed successfully');
      // Scroll to top on mobile
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDeleteScan = async (id, e) => {
    e.stopPropagation();
    if (window.confirm('Delete this scan record?')) {
      await deleteScan(id);
      toast.success('Scan deleted');
    }
  };

  const handleAttachJob = async (jobId) => {
    if (!currentScan) return;
    const res = await attachScanToJob(currentScan.id, jobId);
    if (res.success) {
      toast.success('Successfully attached to job');
      setIsAttachModalOpen(false);
    } else {
      toast.error('Failed to attach');
    }
  };

  // Filter out closed jobs for attaching
  const attachableJobs = jobs.filter(j => 
    !['Rejected', 'Offer', 'Accepted', 'Dropped'].includes(j.status) &&
    (j.company.toLowerCase().includes(jobSearch.toLowerCase()) || j.role.toLowerCase().includes(jobSearch.toLowerCase()))
  );

  const renderRadarChart = (scores) => {
    const data = [
      { subject: 'Skills', A: scores?.skills_match || 0, fullMark: 100 },
      { subject: 'Experience', A: scores?.experience_match || 0, fullMark: 100 },
      { subject: 'Education', A: scores?.education_match || 0, fullMark: 100 },
      { subject: 'Keywords', A: scores?.keyword_density || 0, fullMark: 100 },
      { subject: 'Alignment', A: scores?.role_alignment || 0, fullMark: 100 },
    ];

    return (
      <ResponsiveContainer width="100%" height={250} style={{ outline: 'none' }}>
        <RadarChart 
          cx="50%" cy="50%" 
          outerRadius="60%" 
          data={data}
          style={{ outline: 'none' }}
          margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
        >
          <PolarGrid stroke="rgba(255,255,255,0.1)" />
          <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(255,255,255,0.5)', fontSize: 10 }} />
          <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
          <Radar name="Score" dataKey="A" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} isAnimationActive={true} />
        </RadarChart>
      </ResponsiveContainer>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-6"
    >
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-heading font-bold text-white mb-2">ATS Scanner</h1>
          <p className="text-gray-400">Analyze your resume against job descriptions using AI.</p>
        </div>
        
        {/* Tab Switcher */}
        <div className="flex bg-white/5 p-1 rounded-xl border border-white/10">
          <button
            onClick={() => { setActiveTab('scanner'); clearCurrentScan(); }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'scanner' ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30' : 'text-gray-400 hover:text-white'}`}
          >
            <ScanSearch size={16} /> New Scan
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${activeTab === 'history' ? 'bg-accent-blue/20 text-accent-blue border border-accent-blue/30' : 'text-gray-400 hover:text-white'}`}
          >
            <Briefcase size={16} /> History
          </button>
        </div>
      </header>

      {activeTab === 'scanner' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full min-h-[70vh]">
          {/* Left Panel: Inputs */}
          <div className="glass-panel p-6 flex flex-col h-full border border-white/5 bg-[#13151a]">
            
            <div className="flex-1 flex flex-col gap-6">
              {/* JD Input */}
              <div className="flex flex-col flex-1 min-h-[220px]">
                <label className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
                  <span className="flex items-center gap-2"><Target size={14} /> Job Description</span>
                </label>
                <div className="flex-1 flex flex-col items-center justify-center bg-black/20 rounded-xl border border-white/5 border-dashed p-6 text-center hover:border-white/10 transition-colors">
                  {jdText ? (
                    <>
                      <div className="w-12 h-12 bg-blue-500/10 text-blue-400 rounded-full flex items-center justify-center mb-3">
                        <CheckCircle2 size={24} />
                      </div>
                      <h3 className="text-white font-medium mb-1">Job Description Ready</h3>
                      <p className="text-xs text-gray-400 mb-4 line-clamp-2 max-w-xs">{jdText}</p>
                      
                      <button 
                        onClick={() => setIsEditJdModalOpen(true)}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-white font-medium transition-colors"
                      >
                        Edit Job Description
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="w-12 h-12 bg-white/5 text-gray-500 rounded-full flex items-center justify-center mb-3">
                        <Target size={24} />
                      </div>
                      <h3 className="text-gray-300 font-medium mb-1">No Job Description</h3>
                      <p className="text-xs text-gray-500 mb-4">Paste the job description you want to scan against.</p>
                      <button 
                        onClick={() => setIsEditJdModalOpen(true)}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-gray-300 font-medium transition-colors"
                      >
                        Paste JD
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* Resume Input */}
              <div className="flex flex-col flex-1 min-h-[220px]">
                <label className="flex items-center justify-between text-xs font-bold uppercase tracking-widest text-gray-400 mb-2">
                  <span className="flex items-center gap-2"><FileText size={14} /> Tailored Resume</span>
                  
                  <div>
                    <input 
                      type="file" 
                      accept=".pdf" 
                      ref={fileInputRef} 
                      className="hidden" 
                      onChange={handleFileUpload} 
                    />
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="text-xs text-accent-blue hover:text-blue-400 flex items-center gap-1 font-medium capitalize normal-case tracking-normal"
                    >
                      <UploadCloud size={14} /> {fileName ? 'Change PDF' : 'Upload PDF'}
                    </button>
                  </div>
                </label>

                <div className="flex-1 flex flex-col items-center justify-center bg-black/20 rounded-xl border border-white/5 border-dashed p-6 text-center hover:border-white/10 transition-colors">
                  {resumeText ? (
                    <>
                      <div className="w-12 h-12 bg-emerald-500/10 text-emerald-400 rounded-full flex items-center justify-center mb-3">
                        <CheckCircle2 size={24} />
                      </div>
                      <h3 className="text-white font-medium mb-1">Resume Data Ready</h3>
                      <p className="text-xs text-gray-400 mb-4 line-clamp-2 max-w-xs">{resumeText}</p>
                      
                      <button 
                        onClick={() => setIsEditResumeModalOpen(true)}
                        className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-white font-medium transition-colors"
                      >
                        Review & Edit Data
                      </button>
                      {fileName && <p className="text-[10px] text-emerald-400 mt-3 truncate max-w-[200px]">File: {fileName}</p>}
                    </>
                  ) : (
                    <>
                      <div className="w-12 h-12 bg-white/5 text-gray-500 rounded-full flex items-center justify-center mb-3">
                        <FileText size={24} />
                      </div>
                      <h3 className="text-gray-300 font-medium mb-1">No Resume Provided</h3>
                      <p className="text-xs text-gray-500 mb-4">Upload a PDF or paste your text manually.</p>
                      
                      <div className="flex gap-2">
                        <button 
                          onClick={() => fileInputRef.current?.click()}
                          className="px-4 py-2 bg-accent-blue/10 text-accent-blue hover:bg-accent-blue/20 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5"
                        >
                          <UploadCloud size={16} /> Upload PDF
                        </button>
                        <button 
                          onClick={() => setIsEditResumeModalOpen(true)}
                          className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-gray-300 font-medium transition-colors"
                        >
                          Paste Text
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            <button 
              onClick={handleScan}
              disabled={isScanning || !resumeText.trim() || !jdText.trim()}
              className="btn-primary w-full py-4 mt-6 flex justify-center items-center gap-2 text-base shadow-xl"
            >
              {isScanning ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Analyzing Match...
                </>
              ) : (
                <><ScanSearch size={20} /> Scan with AI</>
              )}
            </button>
          </div>

          {/* Right Panel: Results */}
          <div className="flex flex-col h-full">
            <AnimatePresence mode="wait">
              {currentScan ? (
                <motion.div 
                  key="results"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="glass-panel border-white/10 bg-[#1a1d24] h-full flex flex-col overflow-hidden"
                >
                  <div className="flex justify-between items-center p-6 border-b border-white/5">
                    <h2 className="text-xl font-heading font-bold text-white flex items-center gap-2">
                      <Target className="text-accent-blue" /> Scan Results
                    </h2>
                    <button 
                      onClick={() => setIsAttachModalOpen(true)}
                      className="px-3 py-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-sm font-bold flex items-center gap-1 hover:bg-emerald-500/20 transition-colors"
                    >
                      <Plus size={16} /> Attach to Job
                    </button>
                  </div>

                  <div className="p-6 overflow-y-auto flex-1 custom-scrollbar space-y-8">
                    
                    {/* Top Row: Scores */}
                    <div className="grid grid-cols-2 gap-6">
                      
                      {/* Overall Score Circle */}
                      <div className="bg-black/20 rounded-2xl p-6 border border-white/5 flex flex-col items-center justify-center relative">
                        <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest">Match Score</div>
                        <div className="relative w-32 h-32 flex items-center justify-center mt-2">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(0,0,0,0.4)" strokeWidth="8" />
                            <circle 
                              cx="50" cy="50" r="45" fill="none" 
                              stroke={getMatchStrokeColor(currentScan.score || currentScan.overall_score)} 
                              strokeWidth="8" 
                              strokeDasharray="283" 
                              strokeDashoffset={283 - (283 * (currentScan.score || currentScan.overall_score)) / 100} 
                              strokeLinecap="round" 
                              style={{ transition: 'stroke-dashoffset 1.5s ease-out' }} 
                            />
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center">
                            <span className={`text-4xl font-black font-heading ${getMatchColor(currentScan.score || currentScan.overall_score)}`}>
                              {currentScan.score || currentScan.overall_score}%
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Radar Chart */}
                      <div className="bg-black/20 rounded-2xl p-4 border border-white/5 relative">
                         <div className="absolute top-4 left-4 text-[10px] font-bold text-gray-500 uppercase tracking-widest z-10">Breakdown</div>
                         {renderRadarChart(currentScan.section_scores)}
                      </div>
                    </div>

                    {/* Summary */}
                    <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/5 rounded-2xl p-5 border border-blue-500/10">
                      <h3 className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-2">AI Summary</h3>
                      <p className="text-gray-300 text-sm leading-relaxed">{currentScan.llm_summary}</p>
                    </div>

                    {/* Keywords */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-emerald-400 mb-3">
                          <CheckCircle2 size={14} /> Matched Keywords
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {currentScan.keywords_matched?.length > 0 ? (
                            currentScan.keywords_matched.map((kw, i) => (
                              <span key={i} className="px-2 py-1 rounded bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium">
                                {kw}
                              </span>
                            ))
                          ) : (
                            <span className="text-gray-500 text-sm">No significant matches found.</span>
                          )}
                        </div>
                      </div>
                      
                      <div>
                        <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-rose-400 mb-3">
                          <XCircle size={14} /> Missing Keywords
                        </h3>
                        <div className="flex flex-wrap gap-1.5">
                          {currentScan.keywords_missing?.length > 0 ? (
                            currentScan.keywords_missing.map((kw, i) => (
                              <span key={i} className="px-2 py-1 rounded bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs font-medium cursor-help" title="Consider adding this to your resume">
                                {kw}
                              </span>
                            ))
                          ) : (
                            <span className="text-gray-500 text-sm">Great coverage! No major missing keywords.</span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Suggestions */}
                    <div>
                      <h3 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-amber-400 mb-3">
                        <Lightbulb size={14} /> Suggestions for Improvement
                      </h3>
                      <ul className="space-y-2">
                        {currentScan.llm_suggestions?.map((sug, i) => (
                          <li key={i} className="flex items-start gap-3 bg-white/5 p-3 rounded-xl border border-white/5 text-sm text-gray-300">
                            <span className="text-amber-500 font-bold mt-0.5">{i + 1}.</span>
                            {sug}
                          </li>
                        ))}
                      </ul>
                    </div>

                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="glass-panel p-12 h-full flex flex-col items-center justify-center text-center border-dashed border-2 border-white/10 bg-transparent"
                >
                  <div className="w-24 h-24 mb-6 rounded-full bg-white/5 flex items-center justify-center text-gray-600">
                    <ScanSearch size={48} />
                  </div>
                  <h3 className="text-xl font-heading font-bold text-white mb-2">Ready to Scan</h3>
                  <p className="text-gray-400 max-w-sm">
                    Paste your customized resume and the job description on the left, then click Scan with AI to see your match breakdown.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      ) : (
        /* History View */
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {scans.length === 0 ? (
            <div className="col-span-full glass-panel p-12 text-center text-gray-500">
              No scans yet. Switch to the Scanner tab to run your first ATS check.
            </div>
          ) : (
            scans.map(scan => (
              <div key={scan.id} className="glass-panel p-5 relative group hover:border-white/10 transition-colors cursor-pointer" onClick={() => {
                setCurrentScan(scan);
                setActiveTab('scanner');
              }}>
                <button 
                  onClick={(e) => handleDeleteScan(scan.id, e)}
                  className="absolute top-4 right-4 p-1.5 text-gray-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Trash2 size={16} />
                </button>

                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-14 h-14 rounded-full flex items-center justify-center border-4 border-black/40 font-bold text-xl ${getMatchColor(scan.score)} ${getMatchStrokeColor(scan.score).replace('#', 'border-[')} `}
                    style={{ borderColor: getMatchStrokeColor(scan.score) + '40', borderLeftColor: getMatchStrokeColor(scan.score) }}
                  >
                    {scan.score}
                  </div>
                  <div>
                    <div className="text-[10px] uppercase font-bold tracking-widest text-gray-500 mb-0.5">
                      {new Date(scan.created_at).toLocaleDateString()}
                    </div>
                    <div className="flex gap-2 text-xs font-medium">
                      <span className="text-emerald-400">{scan.keywords_matched?.length || 0} Matched</span>
                      <span className="text-gray-600">•</span>
                      <span className="text-rose-400">{scan.keywords_missing?.length || 0} Missing</span>
                    </div>
                  </div>
                </div>

                <div className="bg-black/20 rounded-lg p-3 text-xs text-gray-400 line-clamp-3 font-mono">
                  {scan.jd_snippet}...
                </div>

                {scan.job_id && (
                  <div className="mt-4 flex items-center gap-1.5 text-xs font-bold uppercase text-accent-blue/80">
                    <Target size={12} /> Attached to Job #{scan.job_id}
                  </div>
                )}
              </div>
            ))
          )}
        </motion.div>
      )}

      {/* Attach Modal */}
      <AnimatePresence>
        {isAttachModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsAttachModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-surface border border-white/10 rounded-2xl shadow-2xl p-6 relative z-10 w-full max-w-lg"
            >
              <button 
                onClick={() => setIsAttachModalOpen(false)}
                className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-white rounded-lg transition-colors"
              >
                <X size={20} />
              </button>

              <h2 className="text-xl font-heading font-bold text-white mb-2">Attach Scan to Job</h2>
              <p className="text-sm text-gray-400 mb-6">Link this ATS scan result to an active job application in your tracker.</p>

              <input 
                type="text"
                placeholder="Search active jobs..."
                className="input-field mb-4 w-full"
                value={jobSearch}
                onChange={(e) => setJobSearch(e.target.value)}
              />

              <div className="max-h-[300px] overflow-y-auto custom-scrollbar space-y-2 pr-2">
                {attachableJobs.length === 0 ? (
                  <div className="text-center text-sm text-gray-500 py-8">
                    No matching active jobs found.
                  </div>
                ) : (
                  attachableJobs.map(job => (
                    <button
                      key={job.id}
                      onClick={() => handleAttachJob(job.id)}
                      className="w-full text-left p-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/5 transition-colors flex items-center justify-between group"
                    >
                      <div>
                        <div className="font-bold text-white text-sm mb-1">{job.role}</div>
                        <div className="text-xs text-gray-400 flex items-center gap-2">
                          {job.company} <span className="w-1 h-1 rounded-full bg-gray-600"></span> {job.status}
                        </div>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity text-accent-blue text-sm font-bold bg-accent-blue/10 px-3 py-1 rounded-lg">
                        Attach
                      </div>
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit Resume Modal */}
      <AnimatePresence>
        {isEditResumeModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsEditResumeModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-surface border border-white/10 rounded-2xl shadow-2xl p-6 relative z-10 w-full max-w-3xl flex flex-col h-[80vh]"
            >
              <button 
                onClick={() => setIsEditResumeModalOpen(false)}
                className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-white rounded-lg transition-colors"
              >
                <X size={20} />
              </button>

              <h2 className="text-xl font-heading font-bold text-white mb-2 flex items-center gap-2">
                <FileText className="text-accent-blue" /> Review & Edit Resume Data
              </h2>
              
              <div className="mb-4 p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs flex items-start gap-2 shrink-0">
                <AlertCircle size={14} className="mt-0.5 shrink-0" />
                <p>
                  <strong>Save AI Tokens!</strong><br />
                  Remove any unwanted sections (like cover letters, references, or irrelevant headers) before scanning. The AI only needs your core experience and skills.
                </p>
              </div>

              <textarea
                className="input-field flex-1 resize-none font-mono text-sm w-full custom-scrollbar"
                placeholder="Paste your resume text here..."
                value={resumeText}
                onChange={(e) => setResumeText(e.target.value)}
              />

              <div className="flex justify-end mt-4 shrink-0">
                <button 
                  onClick={() => setIsEditResumeModalOpen(false)}
                  className="btn-primary px-6 py-2"
                >
                  Save & Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Edit JD Modal */}
      <AnimatePresence>
        {isEditJdModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setIsEditJdModalOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-surface border border-white/10 rounded-2xl shadow-2xl p-6 relative z-10 w-full max-w-3xl flex flex-col h-[80vh]"
            >
              <button 
                onClick={() => setIsEditJdModalOpen(false)}
                className="absolute top-4 right-4 p-1.5 text-gray-400 hover:text-white rounded-lg transition-colors"
              >
                <X size={20} />
              </button>

              <h2 className="text-xl font-heading font-bold text-white mb-4 flex items-center gap-2">
                <Target className="text-accent-blue" /> Edit Job Description
              </h2>

              <textarea
                className="input-field flex-1 resize-none font-mono text-sm w-full custom-scrollbar"
                placeholder="Paste the full job description here..."
                value={jdText}
                onChange={(e) => setJdText(e.target.value)}
              />

              <div className="flex justify-end mt-4 shrink-0">
                <button 
                  onClick={() => setIsEditJdModalOpen(false)}
                  className="btn-primary px-6 py-2"
                >
                  Save & Close
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
}
