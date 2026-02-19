import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Medal, Award, Flame } from 'lucide-react';
import AvatarDisplay from './AvatarDisplay';
import { cn } from "@/lib/utils";

export default function LeaderboardItem({ player, rank, isCurrentUser, delay = 0 }) {
  const getRankIcon = () => {
    if (rank === 1) return <Trophy className="w-5 h-5 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-gray-400" />;
    if (rank === 3) return <Award className="w-5 h-5 text-amber-600" />;
    return null;
  };

  const getRankStyle = () => {
    if (rank === 1) return 'bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200 ring-2 ring-yellow-300';
    if (rank === 2) return 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200';
    if (rank === 3) return 'bg-gradient-to-r from-orange-50 to-amber-50 border-orange-200';
    return 'bg-white border-gray-100';
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay, duration: 0.3 }}
      className={cn(
        "flex items-center gap-4 p-4 rounded-2xl border transition-all hover:shadow-md",
        getRankStyle(),
        isCurrentUser && "ring-2 ring-emerald-400"
      )}
    >
      {/* Rank */}
      <div className="w-10 h-10 flex items-center justify-center">
        {getRankIcon() || (
          <span className="text-lg font-bold text-gray-400">#{rank}</span>
        )}
      </div>

      {/* Avatar */}
      <AvatarDisplay avatar={player.avatar} size="sm" />

      {/* Player info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="font-semibold text-gray-800 truncate">
            {player.display_name}
            {isCurrentUser && <span className="text-emerald-600 ml-1">(You)</span>}
          </p>
          {player.streak >= 3 && (
            <div className="flex items-center gap-1 px-2 py-0.5 bg-orange-100 rounded-full">
              <Flame className="w-3 h-3 text-orange-500" />
              <span className="text-xs font-medium text-orange-600">{player.streak}</span>
            </div>
          )}
        </div>
        <p className="text-sm text-gray-500">Level {player.level || 1}</p>
      </div>

      {/* Score */}
      <div className="text-right">
        <p className="text-xl font-bold text-gray-800">{player.total_score?.toLocaleString() || 0}</p>
        <p className="text-xs text-gray-400">points</p>
      </div>
    </motion.div>
  );
}