import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Play, Trophy, User, Flame, Target, Zap, Star,
  Apple, Carrot, Salad, Brain
} from 'lucide-react';
import AvatarDisplay from '@/components/game/AvatarDisplay';
import StatsCard from '@/components/game/StatsCard';

export default function Home() {
  const [user, setUser] = useState(null);
  const [showSetup, setShowSetup] = useState(false);
  const [displayName, setDisplayName] = useState('');
  const queryClient = useQueryClient();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
        setDisplayName(userData.full_name || '');
      } catch (e) {
        // Not logged in
      }
    };
    loadUser();
  }, []);

  const { data: player, isLoading: playerLoading } = useQuery({
    queryKey: ['player', user?.email],
    queryFn: async () => {
      if (!user?.email) return null;
      const players = await base44.entities.Player.filter({ user_id: user.email });
      return players[0] || null;
    },
    enabled: !!user?.email
  });

  const createPlayerMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.Player.create(data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['player'] });
      setShowSetup(false);
    }
  });

  useEffect(() => {
    if (user && !playerLoading && !player) {
      setShowSetup(true);
    }
  }, [user, player, playerLoading]);

  const handleCreateProfile = () => {
    createPlayerMutation.mutate({
      user_id: user.email,
      display_name: displayName || user.full_name || 'Player',
      avatar: {
        hair_style: 'short',
        accessory: 'none',
        background: 'green'
      },
      xp: 0,
      level: 1,
      total_score: 0,
      games_played: 0,
      correct_answers: 0,
      streak: 0,
      best_streak: 0,
      achievements: []
    });
  };

  // Setup screen for new players
  if (showSetup) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full"
        >
          <Card className="border-0 shadow-2xl bg-white/80 backdrop-blur-sm">
            <CardContent className="p-8 text-center">
              <motion.div
                initial={{ y: -20 }}
                animate={{ y: 0 }}
                className="mb-6"
              >
                <div className="w-20 h-20 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-full mx-auto flex items-center justify-center mb-4">
                  <Salad className="w-10 h-10 text-white" />
                </div>
                <h1 className="text-2xl font-bold text-gray-800">Welcome to NutriQuest!</h1>
                <p className="text-gray-500 mt-2">Let's set up your player profile</p>
              </motion.div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2 text-left">
                    Your Display Name
                  </label>
                  <Input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Enter your name"
                    className="text-center text-lg"
                  />
                </div>

                <Button
                  onClick={handleCreateProfile}
                  disabled={createPlayerMutation.isPending}
                  className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white py-6 text-lg rounded-xl"
                >
                  {createPlayerMutation.isPending ? 'Creating...' : 'Start Playing! 🎮'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50">
      {/* Header */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-teal-600" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg width=%2260%22 height=%2260%22 viewBox=%220 0 60 60%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cg fill=%22none%22 fill-rule=%22evenodd%22%3E%3Cg fill=%22%23ffffff%22 fill-opacity=%220.1%22%3E%3Cpath d=%22M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z%22/%3E%3C/g%3E%3C/g%3E%3C/svg%3E')] opacity-30" />
        
        <div className="relative px-4 py-8 md:py-12">
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                {player && <AvatarDisplay avatar={player.avatar} size="lg" />}
                <div className="text-white">
                  <h1 className="text-2xl md:text-3xl font-bold">
                    {player?.display_name || 'Welcome!'}
                  </h1>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="flex items-center gap-1 bg-white/20 px-2 py-0.5 rounded-full text-sm">
                      <Star className="w-4 h-4" /> Level {player?.level || 1}
                    </span>
                    {player?.streak > 0 && (
                      <span className="flex items-center gap-1 bg-orange-500/80 px-2 py-0.5 rounded-full text-sm">
                        <Flame className="w-4 h-4" /> {player.streak} day streak
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <Link to={createPageUrl('Profile')}>
                <Button variant="secondary" size="icon" className="rounded-full">
                  <User className="w-5 h-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 -mt-6 pb-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          <StatsCard 
            icon={Zap} 
            label="Total XP" 
            value={player?.xp?.toLocaleString() || 0} 
            color="emerald"
            delay={0}
          />
          <StatsCard 
            icon={Target} 
            label="Games" 
            value={player?.games_played || 0} 
            color="orange"
            delay={0.1}
          />
          <StatsCard 
            icon={Brain} 
            label="Correct" 
            value={player?.correct_answers || 0} 
            color="purple"
            delay={0.2}
          />
          <StatsCard 
            icon={Trophy} 
            label="Score" 
            value={player?.total_score?.toLocaleString() || 0} 
            color="blue"
            delay={0.3}
          />
        </div>

        {/* Play Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Link to={createPageUrl('Play')}>
            <Card className="border-0 shadow-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white overflow-hidden group cursor-pointer hover:shadow-2xl transition-all">
              <CardContent className="p-6 md:p-8">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl md:text-3xl font-bold mb-2">Play Now</h2>
                    <p className="text-emerald-100">Test your nutrition knowledge!</p>
                  </div>
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Play className="w-8 h-8" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </Link>
        </motion.div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 gap-4 mt-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Link to={createPageUrl('Leaderboard')}>
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all cursor-pointer group">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <Trophy className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">Leaderboard</h3>
                      <p className="text-sm text-gray-500">See top players</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Link to={createPageUrl('Profile')}>
              <Card className="border-0 shadow-lg hover:shadow-xl transition-all cursor-pointer group">
                <CardContent className="p-5">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-pink-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                      <User className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-800">My Profile</h3>
                      <p className="text-sm text-gray-500">Customize avatar</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        </div>

        {/* Categories Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="mt-8"
        >
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Categories</h3>
          <div className="flex gap-3 overflow-x-auto pb-2 -mx-4 px-4">
            {[
              { icon: '💊', name: 'Vitamins', color: 'from-rose-400 to-pink-500' },
              { icon: '⚡', name: 'Minerals', color: 'from-blue-400 to-indigo-500' },
              { icon: '🥗', name: 'Macros', color: 'from-green-400 to-emerald-500' },
              { icon: '🍎', name: 'Food Groups', color: 'from-orange-400 to-red-500' },
              { icon: '💪', name: 'Habits', color: 'from-purple-400 to-violet-500' }
            ].map((cat, i) => (
              <div 
                key={cat.name}
                className={`flex-shrink-0 w-28 h-28 bg-gradient-to-br ${cat.color} rounded-2xl flex flex-col items-center justify-center text-white shadow-lg`}
              >
                <span className="text-3xl mb-1">{cat.icon}</span>
                <span className="text-xs font-medium">{cat.name}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </main>
    </div>
  );
}