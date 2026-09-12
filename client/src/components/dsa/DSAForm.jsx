import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Code2, Layers, BookOpen, Star, Link as LinkIcon, 
  AlignLeft, Calendar, Target, Lightbulb, Eye, Edit3,
  Video, FileText, CheckSquare, Image as ImageIcon, UploadCloud, Timer
} from 'lucide-react';
import Datepicker from 'react-tailwindcss-datepicker';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import useOperationStore from '../../store/useOperationStore';
import useStudyPlanStore from '../../store/useStudyPlanStore';

// ─── Config ───────────────────────────────────────────────────────────────────

const DSA_CATEGORIES = [
  'Arrays', 'Strings', 'Linked List', 'Stack', 'Queue', 'Hash Map',
  'Binary Search', 'Sorting', 'Two Pointers', 'Sliding Window',
  'Trees', 'BST', 'Graphs', 'BFS', 'DFS', 'Backtracking',
  'Dynamic Programming', 'Greedy', 'Recursion', 'Bit Manipulation',
  'Math', 'Heap / Priority Queue', 'Trie', 'Union Find'
];

const SD_CATEGORIES = [
  'Distributed Systems', 'Databases', 'Caching', 'CDN', 'API Design',
  'Messaging Queues', 'Load Balancing', 'Microservices', 'Storage', 'Networking',
  'Authentication', 'Rate Limiting', 'Search Systems', 'Event Streaming'
];

const LEARNING_TAGS = [
  'Algorithms', 'System Design', 'React', 'Node.js', 'JavaScript', 'Python',
  'Cloud', 'DevOps', 'Databases', 'Security', 'Architecture', 'Career'
];

const DSA_PLATFORMS = ['LeetCode', 'HackerRank', 'Codeforces', 'GeeksForGeeks', 'InterviewBit', 'Other'];
const RESOURCE_TYPES = ['Article', 'Video', 'Course', 'Book', 'Podcast', 'Tutorial'];

// ─── Sub-components ───────────────────────────────────────────────────────────

function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map(i => (
        <button
          key={i}
          type="button"
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(0)}
          onClick={() => onChange(i)}
          className="transition-transform hover:scale-125"
        >
          <Star
            size={20}
            className={i <= (hovered || value) ? 'text-amber-400 fill-amber-400' : 'text-gray-600'}
          />
        </button>
      ))}
    </div>
  );
}

function TagPicker({ options, selected, onChange }) {
  const toggle = (tag) => {
    if (selected.includes(tag)) onChange(selected.filter(t => t !== tag));
    else onChange([...selected, tag]);
  };
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {options.map(tag => {
        const active = selected.includes(tag);
        return (
          <motion.button
            key={tag}
            type="button"
            onClick={() => toggle(tag)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all ${
              active
                ? 'bg-accent-blue/20 border-accent-blue/40 text-accent-blue'
                : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20 hover:text-white'
            }`}
          >
            {active && <span className="mr-1">✓</span>}
            {tag}
          </motion.button>
        );
      })}
    </div>
  );
}

function PlanPicker({ options, selected, onChange }) {
  const toggle = (id) => {
    if (selected.includes(id)) onChange(selected.filter(i => i !== id));
    else onChange([...selected, id]);
  };
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {options.map(plan => {
        const active = selected.includes(plan.id);
        return (
          <motion.button
            key={plan.id}
            type="button"
            onClick={() => toggle(plan.id)}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-all ${
              active
                ? 'bg-accent-blue/20 border-accent-blue/40 text-accent-blue'
                : 'bg-white/5 border-white/10 text-gray-400 hover:border-white/20 hover:text-white'
            }`}
          >
            {active && <span className="mr-1">✓</span>}
            {plan.title}
          </motion.button>
        );
      })}
    </div>
  );
}

// ─── Time Picker (HH:MM:SS) ───────────────────────────────────────────────────

function TimePicker({ value, onChange }) {
  // value is total seconds (integer) or null
  const toHMS = (secs) => {
    if (!secs && secs !== 0) return { h: '', m: '', s: '' };
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    return { h: String(h), m: String(m).padStart(2, '0'), s: String(s).padStart(2, '0') };
  };

  const { h, m, s } = toHMS(value);
  const [hours, setHours] = useState(h);
  const [mins, setMins] = useState(m);
  const [secs, setSecs] = useState(s);

  const mRef = useRef();
  const sRef = useRef();

  useEffect(() => {
    const { h, m, s } = toHMS(value);
    setHours(h); setMins(m); setSecs(s);
  }, [value]);

  const commit = (newH, newM, newS) => {
    const hv = parseInt(newH, 10) || 0;
    const mv = parseInt(newM, 10) || 0;
    const sv = parseInt(newS, 10) || 0;
    if (hv === 0 && mv === 0 && sv === 0) { onChange(null); return; }
    onChange(hv * 3600 + mv * 60 + sv);
  };

  const handleH = (v) => {
    const clamped = Math.min(99, Math.max(0, parseInt(v, 10) || 0));
    setHours(String(clamped));
    if (v.length >= 2) mRef.current?.focus();
    commit(clamped, mins, secs);
  };
  const handleM = (v) => {
    const clamped = Math.min(59, Math.max(0, parseInt(v, 10) || 0));
    setMins(String(clamped).padStart(2, '0'));
    if (v.length >= 2) sRef.current?.focus();
    commit(hours, clamped, secs);
  };
  const handleS = (v) => {
    const clamped = Math.min(59, Math.max(0, parseInt(v, 10) || 0));
    setSecs(String(clamped).padStart(2, '0'));
    commit(hours, mins, clamped);
  };

  const inputCls = 'w-14 text-center bg-white/5 border border-white/10 rounded-xl px-2 py-2 text-white text-lg font-mono font-bold focus:outline-none focus:border-accent-blue/50 focus:bg-white/10 transition-all';

  return (
    <div className="flex items-center gap-1">
      <input className={inputCls} type="number" min="0" max="99" value={hours}
        placeholder="00" onChange={e => handleH(e.target.value)} />
      <span className="text-gray-500 font-bold text-xl">:</span>
      <input className={inputCls} type="number" min="0" max="59" value={mins}
        placeholder="00" ref={mRef} onChange={e => handleM(e.target.value)} />
      <span className="text-gray-500 font-bold text-xl">:</span>
      <input className={inputCls} type="number" min="0" max="59" value={secs}
        placeholder="00" ref={sRef} onChange={e => handleS(e.target.value)} />
      <span className="text-gray-400 text-xs ml-2">hr : min : sec</span>
    </div>
  );
}

// ─── Markdown Editor with toggle ─────────────────────────────────────────────

function MarkdownField({ label, value, onChange, placeholder, icon: Icon, heightClass = 'h-28' }) {
  const [isPreview, setIsPreview] = useState(false);

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400">
          {Icon && <Icon size={14} />} {label}
        </label>
        <button
          type="button"
          onClick={() => setIsPreview(p => !p)}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all ${
            isPreview
              ? 'bg-accent-blue/20 border-accent-blue/30 text-accent-blue'
              : 'bg-white/5 border-white/10 text-gray-400 hover:text-white hover:border-white/20'
          }`}
        >
          {isPreview ? <><Edit3 size={11} /> Edit</> : <><Eye size={11} /> Preview</>}
        </button>
      </div>

      {isPreview ? (
        <div className={`min-h-[7rem] p-3 bg-elevated border border-white/10 rounded-xl text-sm text-gray-200 leading-relaxed overflow-y-auto prose prose-invert prose-sm max-w-none
          prose-headings:text-white prose-headings:font-semibold 
          prose-strong:text-white prose-a:text-accent-blue prose-li:text-gray-300
          prose-blockquote:border-accent-blue/40 prose-blockquote:text-gray-400
          prose-table:w-full prose-table:border-collapse prose-th:border-b prose-th:border-white/10 prose-th:p-1 prose-td:border-b prose-td:border-white/5 prose-td:p-1 ${heightClass}`}>
          {value ? (
            <ReactMarkdown 
              remarkPlugins={[remarkGfm]}
              components={{
                pre: ({ children }) => <>{children}</>,
                code({node, inline, className, children, ...props}) {
                  const match = /language-(\w+)/.exec(className || '');
                  const isBlock = match || String(children).includes('\n');
                  return isBlock ? (
                    <SyntaxHighlighter
                      style={vscDarkPlus}
                      language={match ? match[1] : 'text'}
                      PreTag="div"
                      className="my-3 rounded-xl border border-white/10 shadow-lg !bg-[#1e1e1e]"
                      customStyle={{
                        margin: '1rem 0',
                        padding: '1rem',
                        fontSize: '0.85rem',
                      }}
                      {...props}
                    >
                      {String(children).replace(/\n$/, '')}
                    </SyntaxHighlighter>
                  ) : (
                    <code className="bg-white/10 text-emerald-300 px-1.5 py-1 rounded-md text-sm font-mono border border-white/5" {...props}>
                      {children}
                    </code>
                  );
                }
              }}
            >
              {value}
            </ReactMarkdown>
          ) : (
            <p className="text-gray-600 italic">Nothing to preview yet...</p>
          )}
        </div>
      ) : (
        <textarea
          className={`input-field w-full resize-y text-sm font-mono leading-relaxed ${heightClass}`}
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const DEFAULT_DSA = { title: '', platform: 'LeetCode', difficulty: 'Medium', category: [], plan_ids: [], status: 'Solved', approach: '', key_learnings: '', time_complexity: '', space_complexity: '', url: '', video_url: '', problem_description: '', test_cases: '', rating: 3, solved_at: '', operation_id: '', time_taken: null };
const DEFAULT_SD  = { title: '', category: [], plan_ids: [], status: 'Studied', notes: '', key_learnings: '', url: '', video_url: '', problem_description: '', solved_at: '', operation_id: '' };
const DEFAULT_LRN = { title: '', resource_type: 'Article', category: [], plan_ids: [], status: 'To Read', notes: '', key_learnings: '', url: '', video_url: '', rating: 3, solved_at: '', operation_id: '' };

// ─── Main Form ────────────────────────────────────────────────────────────────

export default function DSAForm({ isOpen, onClose, onSubmit, entry, activeTab }) {
  const { operations, activeOperationId } = useOperationStore();
  const { plans, fetchPlansForOperation } = useStudyPlanStore();
  const fileInputRef = useRef(null);
  
  const [solutionPicFile, setSolutionPicFile] = useState(null);
  const [solutionPicPreview, setSolutionPicPreview] = useState(null);

  const getDefault = () => {
    if (activeTab === 'DSA')          return { ...DEFAULT_DSA, operation_id: activeOperationId || '' };
    if (activeTab === 'SystemDesign') return { ...DEFAULT_SD,  operation_id: activeOperationId || '' };
    return { ...DEFAULT_LRN, operation_id: activeOperationId || '' };
  };

  const [form, setForm] = useState(getDefault());

  // 1. Lock body scroll when drawer is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      if (activeOperationId) {
        fetchPlansForOperation(activeOperationId);
      }
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen, activeOperationId, fetchPlansForOperation]);

  useEffect(() => {
    if (isOpen) {
      if (entry) {
        setForm({
          ...entry,
          category: Array.isArray(entry.category) ? entry.category : [],
          plan_ids: Array.isArray(entry.plan_ids) ? entry.plan_ids : [],
          solved_at: entry.solved_at || '',
          key_learnings: entry.key_learnings || '',
          video_url: entry.video_url || '',
          problem_description: entry.problem_description || '',
          test_cases: entry.test_cases || '',
          time_taken: entry.time_taken || null,
          operation_id: entry.operation_id || activeOperationId || ''
        });
        setSolutionPicPreview(entry.solution_pic ? `http://${window.location.hostname}:3001${entry.solution_pic}` : null);
      } else {
        setForm(getDefault());
        setSolutionPicPreview(null);
      }
      setSolutionPicFile(null);
    }
  }, [isOpen, entry, activeTab, activeOperationId]);

  if (!isOpen) return null;

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Always use FormData to support potential file uploads
    if (solutionPicFile || (entry && entry.solution_pic)) {
      const formData = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'type' || k === 'solution_pic') return; // Handled manually below
        if (k === 'category' || k === 'plan_ids') formData.append(k, JSON.stringify(v));
        else if (v !== null && v !== undefined) formData.append(k, v);
      });
      formData.append('type', activeTab);
      
      if (solutionPicFile) {
        formData.append('solution_pic', solutionPicFile);
      } else if (entry && entry.solution_pic) {
        formData.append('solution_pic', entry.solution_pic); // Pass back existing URL
      }
      
      onSubmit(formData);
    } else {
      onSubmit({ ...form, type: activeTab });
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSolutionPicFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setSolutionPicPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const tabConfig = {
    DSA:          { label: 'DSA Problem',   icon: Code2,    color: 'text-blue-400',    accent: 'from-blue-500 to-cyan-500' },
    SystemDesign: { label: 'System Design', icon: Layers,   color: 'text-purple-400',  accent: 'from-purple-500 to-indigo-600' },
    Learning:     { label: 'Learning Log',  icon: BookOpen, color: 'text-emerald-400', accent: 'from-emerald-500 to-teal-500' },
  };
  const tab = tabConfig[activeTab] || tabConfig.DSA;
  const TabIcon = tab.icon;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="relative w-full max-w-4xl max-h-full bg-surface border border-white/10 shadow-2xl flex flex-col rounded-2xl overflow-hidden"
          onClick={e => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-white/5 bg-white/5 flex-shrink-0">
            <h2 className="text-xl font-heading font-bold text-white flex items-center gap-2">
              <TabIcon className={tab.color} size={22} />
              {entry ? `Edit ${tab.label}` : `New ${tab.label}`}
            </h2>
            <button onClick={onClose} className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-full transition-colors">
              <X size={20} />
            </button>
          </div>

          {/* Scrollable body — only this panel scrolls */}
          <form id="dsa-form" onSubmit={handleSubmit} className="flex-1 overflow-y-auto overscroll-contain p-6 space-y-8 custom-scrollbar">

            {/* 1. Core Info */}
            <div className="space-y-4">
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <Target size={15} />
                  {activeTab === 'DSA' ? 'Problem Title' : activeTab === 'SystemDesign' ? 'Topic' : 'Resource Title'} *
                </label>
                <input
                  required type="text"
                  className="input-field w-full"
                  placeholder={
                    activeTab === 'DSA' ? 'e.g. Two Sum' :
                    activeTab === 'SystemDesign' ? 'e.g. Design Twitter Feed' :
                    'e.g. Clean Code by Robert Martin'
                  }
                  value={form.title}
                  onChange={e => set('title', e.target.value)}
                />
              </div>

              {/* DSA: Platform + Difficulty */}
              {activeTab === 'DSA' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1.5">Platform</label>
                    <select className="input-field w-full appearance-none" value={form.platform} onChange={e => set('platform', e.target.value)}>
                      {DSA_PLATFORMS.map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-1.5">Difficulty</label>
                    <select className="input-field w-full appearance-none" value={form.difficulty} onChange={e => set('difficulty', e.target.value)}>
                      {['Easy', 'Medium', 'Hard'].map(d => <option key={d} value={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
              )}

              {/* Learning: Resource Type */}
              {activeTab === 'Learning' && (
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1.5">Resource Type</label>
                  <select className="input-field w-full appearance-none" value={form.resource_type} onChange={e => set('resource_type', e.target.value)}>
                    {RESOURCE_TYPES.map(rt => <option key={rt} value={rt}>{rt}</option>)}
                  </select>
                </div>
              )}

              {/* Study Plans Linking */}
              {plans.filter(p => p.status === 'ACTIVE' || p.status === 'PAUSED').length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-1">Link to Study Plans</label>
                  <PlanPicker
                    options={plans.filter(p => p.status === 'ACTIVE' || p.status === 'PAUSED')}
                    selected={form.plan_ids}
                    onChange={val => set('plan_ids', val)}
                  />
                </div>
              )}

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1.5">Status</label>
                <select className="input-field w-full appearance-none" value={form.status} onChange={e => set('status', e.target.value)}>
                  {activeTab === 'DSA'          && ['Solved', 'Attempted', 'Revisit'].map(s => <option key={s} value={s}>{s}</option>)}
                  {activeTab === 'SystemDesign' && ['Studied', 'InProgress', 'ToReview'].map(s => <option key={s} value={s}>{s}</option>)}
                  {activeTab === 'Learning'     && ['To Read', 'InProgress', 'Completed'].map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              {/* Time Taken — DSA only */}
              {activeTab === 'DSA' && (
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-2">
                    <Timer size={14} /> Time Taken
                  </label>
                  <TimePicker value={form.time_taken} onChange={val => set('time_taken', val)} />
                </div>
              )}

              {/* Category Tags */}
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-1">Categories / Tags</label>
                <TagPicker
                  options={activeTab === 'DSA' ? DSA_CATEGORIES : activeTab === 'SystemDesign' ? SD_CATEGORIES : LEARNING_TAGS}
                  selected={form.category}
                  onChange={val => set('category', val)}
                />
              </div>
            </div>

            <hr className="border-white/5" />

            {/* 2. Problem Deep Dive (DSA/SD only) */}
            {(activeTab === 'DSA' || activeTab === 'SystemDesign') && (
              <div className="space-y-5">
                <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Problem Details</h3>
                
                <MarkdownField
                  label={activeTab === 'DSA' ? 'Problem Description' : 'Requirements'}
                  icon={FileText}
                  heightClass="min-h-[150px]"
                  value={form.problem_description}
                  onChange={val => set('problem_description', val)}
                  placeholder="Paste problem description here..."
                />

                {activeTab === 'DSA' && (
                  <MarkdownField
                    label="Test Cases"
                    icon={CheckSquare}
                    heightClass="min-h-[100px]"
                    value={form.test_cases}
                    onChange={val => set('test_cases', val)}
                    placeholder="Input: ...\nOutput: ..."
                  />
                )}
              </div>
            )}

            <hr className="border-white/5" />

            {/* 3. Solution & Learnings */}
            <div className="space-y-5">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Solution</h3>

              {/* DSA: Complexity */}
              {activeTab === 'DSA' && (
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                      <Code2 size={14} /> Time Complexity
                    </label>
                    <input type="text" className="input-field w-full font-mono text-sm" placeholder="O(n log n)"
                      value={form.time_complexity} onChange={e => set('time_complexity', e.target.value)} />
                  </div>
                  <div>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                      <Code2 size={14} /> Space Complexity
                    </label>
                    <input type="text" className="input-field w-full font-mono text-sm" placeholder="O(n)"
                      value={form.space_complexity} onChange={e => set('space_complexity', e.target.value)} />
                  </div>
                </div>
              )}

              {/* Approach / Notes */}
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <AlignLeft size={14} /> {activeTab === 'DSA' ? 'Approach & Notes' : 'Notes'}
                </label>
                <textarea
                  className="input-field w-full min-h-[100px] resize-y text-sm font-mono leading-relaxed"
                  placeholder={activeTab === 'DSA' ? 'Describe your approach, edge cases, key insights...' : 'Key thoughts...'}
                  value={activeTab === 'DSA' ? form.approach : form.notes}
                  onChange={e => set(activeTab === 'DSA' ? 'approach' : 'notes', e.target.value)}
                />
              </div>

              {/* Key Learnings — Markdown field */}
              <MarkdownField
                label="Key Learnings"
                icon={Lightbulb}
                heightClass="min-h-[150px]"
                value={form.key_learnings}
                onChange={val => set('key_learnings', val)}
                placeholder={`Paste LLM output or write your own...\n\n**Key insight:** ...\n- Point 1\n- Point 2`}
              />

              {/* Solution Picture Upload (DSA/SD only) */}
              {(activeTab === 'DSA' || activeTab === 'SystemDesign') && (
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <ImageIcon size={14} /> Solution Picture / Diagram
                  </label>
                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-white/10 hover:border-white/20 hover:bg-white/5 rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-colors"
                  >
                    {solutionPicPreview ? (
                      <div className="relative w-full max-h-48 overflow-hidden rounded-lg flex justify-center bg-black/40">
                        <img src={solutionPicPreview} alt="Preview" className="object-contain h-48 max-w-full" />
                        <button 
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSolutionPicFile(null);
                            setSolutionPicPreview(null);
                            if (entry) entry.solution_pic = null; // Clear existing if any
                            if (fileInputRef.current) fileInputRef.current.value = '';
                          }}
                          className="absolute top-2 right-2 p-1.5 bg-black/60 text-white rounded-lg hover:bg-rose-500 transition-colors backdrop-blur-md"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center gap-2 py-4 text-gray-500">
                        <UploadCloud size={24} />
                        <span className="text-sm font-medium">Click to upload image</span>
                        <span className="text-[10px] text-gray-600">PNG, JPG, GIF up to 10MB</span>
                      </div>
                    )}
                    <input 
                      ref={fileInputRef}
                      type="file" 
                      accept="image/*" 
                      className="hidden" 
                      onChange={handleFileChange}
                    />
                  </div>
                </div>
              )}
            </div>

            <hr className="border-white/5" />

            {/* 4. Links & Meta */}
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">Meta & Links</h3>
              
              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <LinkIcon size={14} /> Problem URL
                </label>
                <input type="url" className="input-field w-full" placeholder="https://..."
                  value={form.url} onChange={e => set('url', e.target.value)} />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                  <Video size={14} /> Video URL (YouTube, etc)
                </label>
                <input type="url" className="input-field w-full" placeholder="https://youtube.com/watch?v=..."
                  value={form.video_url} onChange={e => set('video_url', e.target.value)} />
              </div>

              {/* Rating */}
              {(activeTab === 'DSA' || activeTab === 'Learning') && (
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    {activeTab === 'DSA' ? 'Confidence Level' : 'Usefulness Rating'}
                  </label>
                  <StarPicker value={form.rating} onChange={val => set('rating', val)} />
                </div>
              )}

              {/* Date + Operation */}
              <div className="space-y-4 pt-2">
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <Calendar size={14} /> {activeTab === 'DSA' ? 'Solved Date' : 'Date'}
                  </label>
                  <Datepicker
                    useRange={false}
                    asSingle={true}
                    value={{ startDate: form.solved_at, endDate: form.solved_at }}
                    onChange={val => set('solved_at', val?.startDate || '')}
                    inputClassName="input-field w-full text-sm"
                    displayFormat="DD/MM/YYYY"
                    primaryColor="blue"
                  />
                </div>
                <div>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                    <Target size={14} /> Operation
                  </label>
                  <select className="input-field w-full appearance-none" value={form.operation_id}
                    onChange={e => set('operation_id', e.target.value)}>
                    <option value="">No Operation</option>
                    {operations.map(op => (
                      <option key={op.id} value={op.id}>{op.name}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

          </form>

          {/* Footer */}
          <div className="p-6 border-t border-white/5 bg-white/5 flex gap-4 flex-shrink-0">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" form="dsa-form" className="btn-primary flex-1">
              {entry ? 'Save Changes' : 'Add Entry'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
