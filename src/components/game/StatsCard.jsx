import React from 'react';
import { motion } from 'framer-motion';
import { cn } from "@/lib/utils";

export default function StatsCard({ icon: Icon, label, value, color = 'emerald', delay = 0 }) {
  const colorClasses = {
    emerald: 'from-emerald-500 to-teal-600 text-emerald-50',
    orange: 'from-orange-500 to-amber-600 text-orange-50',
    purple: 'from-purple-500 to-pink-600 text-purple-50',
    blue: 'from-blue-500 to-cyan-600 text-blue-50'
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
      className={cn(
        "bg-gradient-to-br rounded-2xl p-4 shadow-lg",
        colorClasses[color]
      )}
    >
      <div className="flex items-center gap-3">
        <div className="p-2 bg-white/20 rounded-xl backdrop-blur-sm">
          <Icon className="w-5 h-5" />
        </div>
        <div>
          <p className="text-xs opacity-80 uppercase tracking-wide">{label}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </div>
    </motion.div>
  );
}