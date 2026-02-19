import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArrowLeft, Trophy, TrendingUp, Calendar, Loader2 } from 'lucide-react';
import LeaderboardItem from '@/components/game/LeaderboardItem';

export default function Leaderboard() {
  const [user, setUser] = useState(null);
  const [timeFilter, setTimeFilter] = useState('all');

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (e) {}
    };
    loadUser();
  }, []);

  const { data: players, isLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: async () => {
      const allPlayers = await base44.entities.Player.list('-total_score', 50);
      return allPlayers;
    }
  });

  const { data: currentPlayer } = useQuery({
    queryKey: ['player', user?.email],
    queryFn: async () => {
      if (!user?.email) return null;
      const players = await base44.entities.Player.filter({ user_id: user.email });
      return players[0] || null;
    },
    enabled: !!user?.email
  });

  const currentPlayerRank = players?.findIndex(p => p.id === currentPlayer?.id) + 1 || null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50">
      {/* Header */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-500 to-orange-600" />
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-4 left-10 w-20 h-20 bg-yellow-300 rounded-full blur-3xl" />
          <div className="absolute bottom-4 right-10 w-32 h-32 bg-orange-300 rounded-full blur-3xl" />
        </div>
        
        <div className="relative px-4 py-6">
          <div className="max-w-2xl mx-auto">
            <Link 
              to={createPageUrl('Home')}
              className="flex items-center gap-2 text-white/80 hover:text-white mb-4"
            >
              <ArrowLeft className="w-5 h-5" />
              Back
            </Link>
            
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-sm">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <div className="text-white">
                <h1 className="text-2xl md:text-3xl font-bold">Leaderboard</h1>
                <p className="text-amber-100">Top nutrition experts</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {/* Current player rank */}
        {currentPlayer && currentPlayerRank && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-r from-emerald-500 to-teal-600 text-white rounded-2xl p-4 mb-6 flex items-center justify-between"
          >
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5" />
              <span className="font-medium">Your Rank</span>
            </div>
            <span className="text-2xl font-bold">#{currentPlayerRank}</span>
          </motion.div>
        )}

        {/* Time filter */}
        <Tabs value={timeFilter} onValueChange={setTimeFilter} className="mb-6">
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="all">All Time</TabsTrigger>
            <TabsTrigger value="month">This Month</TabsTrigger>
            <TabsTrigger value="week">This Week</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Leaderboard list */}
        <div className="space-y-3">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
            </div>
          ) : players?.length === 0 ? (
            <div className="text-center py-12">
              <Trophy className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No players yet. Be the first!</p>
              <Link to={createPageUrl('Play')}>
                <Button className="mt-4 bg-amber-500 hover:bg-amber-600">
                  Start Playing
                </Button>
              </Link>
            </div>
          ) : (
            players?.map((player, index) => (
              <LeaderboardItem
                key={player.id}
                player={player}
                rank={index + 1}
                isCurrentUser={player.id === currentPlayer?.id}
                delay={index * 0.05}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}