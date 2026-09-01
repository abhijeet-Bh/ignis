import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Code2, Layers, BookOpen, Star, Link as LinkIcon, 
  AlignLeft, Calendar, Target, Lightbulb, Eye, Edit3
} from 'lucide-react';
import Datepicker from 'react-tailwindcss-datepicker';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import useOperationStore from '../../store/useOperationStore';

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

// ─── Markdown Editor with toggle ─────────────────────────────────────────────

function MarkdownField({ label, value, onChange, placeholder, icon: Icon }) {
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
        <div className="min-h-[7rem] p-3 bg-elevated border border-white/10 rounded-xl text-sm text-gray-200 leading-relaxed overflow-y-auto prose prose-invert prose-sm max-w-none
          prose-headings:text-white prose-headings:font-semibold 
          prose-code:bg-white/10 prose-code:text-emerald-300 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded prose-code:text-xs prose-code:font-mono
          prose-pre:bg-black/40 prose-pre:border prose-pre:border-white/10 prose-pre:rounded-xl prose-pre:text-xs
          prose-strong:text-white prose-a:text-accent-blue prose-li:text-gray-300
          prose-blockquote:border-accent-blue/40 prose-blockquote:text-gray-400
          prose-table:w-full prose-table:border-collapse prose-th:border-b prose-th:border-white/10 prose-th:p-1 prose-td:border-b prose-td:border-white/5 prose-td:p-1">
          {value ? (
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{value}</ReactMarkdown>
          ) : (
            <p className="text-gray-600 italic">Nothing to preview yet...</p>
          )}
        </div>
      ) : (
        <textarea
          className="input-field w-full h-28 resize-none text-sm font-mono leading-relaxed"
          placeholder={placeholder}
          value={value}
          onChange={e => onChange(e.target.value)}
        />
      )}
    </div>
  );
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const DEFAULT_DSA = { title: '', platform: 'LeetCode', difficulty: 'Medium', category: [], status: 'Solved', approach: '', key_learnings: '', time_complexity: '', space_complexity: '', url: '', rating: 3, solved_at: '', operation_id: '' };
const DEFAULT_SD  = { title: '', category: [], status: 'Studied', notes: '', key_learnings: '', url: '', solved_at: '', operation_id: '' };
const DEFAULT_LRN = { title: '', resource_type: 'Article', category: [], status: 'To Read', notes: '', key_learnings: '', url: '', rating: 3, solved_at: '', operation_id: '' };

// ─── Main Form ────────────────────────────────────────────────────────────────

export default function DSAForm({ isOpen, onClose, onSubmit, entry, activeTab }) {
  const { operations, activeOperationId } = useOperationStore();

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
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      if (entry) {
        setForm({
          ...entry,
          category: Array.isArray(entry.category) ? entry.category : [],
          solved_at: entry.solved_at || '',
          key_learnings: entry.key_learnings || '',
          operation_id: entry.operation_id || activeOperationId || ''
        });
      } else {
        setForm(getDefault());
      }
    }
  }, [isOpen, entry, activeTab, activeOperationId]);

  if (!isOpen) return null;

  const set = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit({ ...form, type: activeTab });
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
      <div className="fixed inset-0 z-50 flex justify-end">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          onClick={onClose}
        />

        {/* Drawer — does NOT propagate scroll to backdrop */}
        <motion.div
          initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="relative w-full max-w-md h-full bg-surface border-l border-white/10 shadow-2xl flex flex-col"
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
          <div className="flex-1 overflow-y-auto overscroll-contain p-6 space-y-6 custom-scrollbar">

            {/* Title */}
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

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1.5">Status</label>
              <select className="input-field w-full appearance-none" value={form.status} onChange={e => set('status', e.target.value)}>
                {activeTab === 'DSA'          && ['Solved', 'Attempted', 'Revisit'].map(s => <option key={s} value={s}>{s}</option>)}
                {activeTab === 'SystemDesign' && ['Studied', 'InProgress', 'ToReview'].map(s => <option key={s} value={s}>{s}</option>)}
                {activeTab === 'Learning'     && ['To Read', 'InProgress', 'Completed'].map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Category Tags */}
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-1">Categories / Tags</label>
              <TagPicker
                options={activeTab === 'DSA' ? DSA_CATEGORIES : activeTab === 'SystemDesign' ? SD_CATEGORIES : LEARNING_TAGS}
                selected={form.category}
                onChange={val => set('category', val)}
              />
            </div>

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

            {/* Approach / Notes — plain textarea */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                <AlignLeft size={14} /> {activeTab === 'DSA' ? 'Approach & Notes' : 'Notes'}
              </label>
              <textarea
                className="input-field w-full h-24 resize-none text-sm font-mono leading-relaxed"
                placeholder={activeTab === 'DSA' ? 'Describe your approach, edge cases, key insights...' : 'Key thoughts...'}
                value={activeTab === 'DSA' ? form.approach : form.notes}
                onChange={e => set(activeTab === 'DSA' ? 'approach' : 'notes', e.target.value)}
              />
            </div>

            {/* ── Key Learnings — Markdown field with toggle ── */}
            <MarkdownField
              label="Key Learnings"
              icon={Lightbulb}
              value={form.key_learnings}
              onChange={val => set('key_learnings', val)}
              placeholder={`Paste LLM output or write your own...\n\n**Key insight:** ...\n- Point 1\n- Point 2\n\n\`\`\`\ncode snippet\n\`\`\``}
            />

            {/* Rating */}
            {(activeTab === 'DSA' || activeTab === 'Learning') && (
              <div>
                <label className="block text-sm font-medium text-gray-400 mb-2">
                  {activeTab === 'DSA' ? 'Confidence Level' : 'Usefulness Rating'}
                </label>
                <StarPicker value={form.rating} onChange={val => set('rating', val)} />
              </div>
            )}

            {/* URL */}
            <div>
              <label className="flex items-center gap-1.5 text-sm font-medium text-gray-400 mb-1.5">
                <LinkIcon size={14} /> URL
              </label>
              <input type="url" className="input-field w-full" placeholder="https://..."
                value={form.url} onChange={e => set('url', e.target.value)} />
            </div>

            {/* Date + Operation */}
            <div className="space-y-4">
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

          {/* Footer */}
          <div className="p-6 border-t border-white/5 bg-white/5 flex gap-4 flex-shrink-0">
            <button type="button" onClick={onClose} className="btn-secondary flex-1">Cancel</button>
            <button type="submit" onClick={handleSubmit} className="btn-primary flex-1">
              {entry ? 'Save Changes' : 'Add Entry'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
