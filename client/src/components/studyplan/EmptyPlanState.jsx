import { motion } from 'framer-motion';
import { Target } from 'lucide-react';

export default function EmptyPlanState({ onCreate, operationName }) {
  return (
    <div className="h-[calc(100vh-12rem)] flex flex-col items-center justify-center max-w-md mx-auto text-center px-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 200, damping: 20 }}
        className="w-24 h-24 rounded-full bg-gradient-to-tr from-orange-500/20 to-red-500/20 flex items-center justify-center mb-8 relative"
      >
        <div className="absolute inset-0 bg-orange-500/10 blur-xl rounded-full" />
        <Target size={48} className="text-orange-500 relative z-10" />
      </motion.div>
      
      <motion.h2 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="text-2xl font-heading font-bold text-white mb-3"
      >
        No Study Plan Yet
      </motion.h2>
      
      <motion.p 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="text-gray-400 mb-8 leading-relaxed"
      >
        Set a goal, commit to it, and track your progress day by day for <strong className="text-white">Operation {operationName}</strong>.
      </motion.p>
      
      <motion.button
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.3 }}
        onClick={onCreate}
        className="btn-primary flex items-center gap-2 px-6 py-3 text-lg"
      >
        <Target size={20} />
        Create Study Plan
      </motion.button>
    </div>
  );
}
