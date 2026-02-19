import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  ArrowLeft, Save, User, Palette, BarChart3, 
  Trophy, Target, Brain, Flame, Star, Zap,
  LogOut, Loader2
} from 'lucide-react';
import AvatarDisplay from '@/components/game/AvatarDisplay';
import AvatarCustomizer from '@/components/game/AvatarCustomizer';

export default function Profile() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [displayName, setDisplayName] = useState('');
  const [avatar, setAvatar] = useState({});
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const userData = await base44.auth.me();
        setUser(userData);
      } catch (e) {
        navigate(createPageUrl('Home'));
      }
    };
    loadUser();
  }, []);

  const { data: player, isLoading } = useQuery({
    queryKey: ['player', user?.email],
    queryFn: async () => {
      if (!user?.email) return null;
      const players = await base44.entities.Player.filter({ user_id: user.email });
      return players[0] || null;
    },
    enabled: !!user?.email
  });

  useEffect(() => {
    if (player) {
      setDisplayName(player.display_name || '');
      setAvatar(player.avatar || {});
    }
  }, [player]);

  const updatePlayerMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.Player.update(player.id, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['player'] });
      setHasChanges(false);
    }
  });

  const handleAvatarChange = (newAvatar) => {
    setAvatar(newAvatar);
    setHasChanges(true);
  };

  const handleSave = () => {
    updatePlayerMutation.mutate({
      display_name: displayName,
      avatar: avatar
    });
  };

  const handleLogout = async () => {
    await base44.auth.logout();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
      </div>
    );
  }

  const stats = [
    { icon: Star, label: 'Level', value: player?.level || 1, color: 'text-amber-500' },
    { icon: Zap, label: 'Total XP', value: player?.xp?.toLocaleString() || 0, color: 'text-purple-500' },
    { icon: Trophy, label: 'Score', value: player?.total_score?.toLocaleString() || 0, color: 'text-emerald-500' },
    { icon: Target, label: 'Games', value: player?.games_played || 0, color: 'text-blue-500' },
    { icon: Brain, label: 'Correct', value: player?.correct_answers || 0, color: 'text-pink-500' },
    { icon: Flame, label: 'Best Streak', value: player?.best_streak || 0, color: 'text-orange-500' }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-pink-50">
      {/* Header */}
      <header className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500 to-pink-600" />
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-4 left-10 w-24 h-24 bg-purple-300 rounded-full blur-3xl" />
          <div className="absolute bottom-4 right-10 w-32 h-32 bg-pink-300 rounded-full blur-3xl" />
        </div>
        
        <div className="relative px-4 py-6">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-4">
              <Link 
                to={createPageUrl('Home')}
                className="flex items-center gap-2 text-white/80 hover:text-white"
              >
                <ArrowLeft className="w-5 h-5" />
                Back
              </Link>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="text-white/80 hover:text-white hover:bg-white/20"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
              </Button>
            </div>
            
            <div className="flex flex-col items-center text-center">
              <AvatarDisplay avatar={avatar} size="xl" className="mb-4 ring-4 ring-white/30" />
              <h1 className="text-2xl font-bold text-white">{displayName || 'Player'}</h1>
              <p className="text-purple-100">{user?.email}</p>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 -mt-4">
        <Tabs defaultValue="avatar" className="w-full">
          <TabsList className="grid grid-cols-2 w-full mb-6">
            <TabsTrigger value="avatar" className="flex items-center gap-2">
              <Palette className="w-4 h-4" /> Customize
            </TabsTrigger>
            <TabsTrigger value="stats" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" /> Stats
            </TabsTrigger>
          </TabsList>

          <TabsContent value="avatar">
            <Card className="border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5 text-purple-500" />
                  Profile Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-2">
                    Display Name
                  </label>
                  <Input
                    value={displayName}
                    onChange={(e) => {
                      setDisplayName(e.target.value);
                      setHasChanges(true);
                    }}
                    placeholder="Your display name"
                    className="text-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-4">
                    Avatar Style
                  </label>
                  <AvatarCustomizer avatar={avatar} onChange={handleAvatarChange} />
                </div>

                <Button
                  onClick={handleSave}
                  disabled={!hasChanges || updatePlayerMutation.isPending}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white py-5"
                >
                  {updatePlayerMutation.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4 mr-2" />
                  )}
                  Save Changes
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="stats">
            <Card className="border-0 shadow-xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-purple-500" />
                  Your Statistics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {stats.map((stat, index) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="bg-gray-50 rounded-xl p-4 text-center"
                    >
                      <stat.icon className={`w-6 h-6 mx-auto mb-2 ${stat.color}`} />
                      <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                      <p className="text-sm text-gray-500">{stat.label}</p>
                    </motion.div>
                  ))}
                </div>

                {/* Accuracy */}
                {player?.games_played > 0 && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="mt-6 p-4 bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-600">Accuracy Rate</span>
                      <span className="text-lg font-bold text-emerald-600">
                        {Math.round((player.correct_answers / (player.games_played * 10)) * 100)}%
                      </span>
                    </div>
                    <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-emerald-400 to-teal-500 rounded-full"
                        style={{ width: `${Math.min((player.correct_answers / (player.games_played * 10)) * 100, 100)}%` }}
                      />
                    </div>
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}