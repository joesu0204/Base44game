import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { createPageUrl } from '@/utils';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { 
  ArrowLeft, Play, Trophy, Star, Zap, Target,
  CheckCircle2, XCircle, Home
} from 'lucide-react';
import QuizQuestion from '@/components/game/QuizQuestion';
import { getRandomQuestions, calculateXP, calculateLevel } from '@/components/game/nutritionQuestions.jsx';

export default function PlayPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [gameState, setGameState] = useState('setup'); // setup, playing, finished
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState('mixed');
  const [difficulty, setDifficulty] = useState('medium');
  const [startTime, setStartTime] = useState(null);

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

  const { data: player } = useQuery({
    queryKey: ['player', user?.email],
    queryFn: async () => {
      if (!user?.email) return null;
      const players = await base44.entities.Player.filter({ user_id: user.email });
      return players[0] || null;
    },
    enabled: !!user?.email
  });

  const updatePlayerMutation = useMutation({
    mutationFn: async ({ playerId, data }) => {
      return await base44.entities.Player.update(playerId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['player'] });
    }
  });

  const createSessionMutation = useMutation({
    mutationFn: async (data) => {
      return await base44.entities.GameSession.create(data);
    }
  });

  const startGame = () => {
    const gameQuestions = getRandomQuestions(10, selectedCategory);
    setQuestions(gameQuestions);
    setCurrentQuestion(0);
    setScore(0);
    setCorrectCount(0);
    setStartTime(Date.now());
    setGameState('playing');
  };

  const handleAnswer = (isCorrect) => {
    if (isCorrect) {
      setCorrectCount(prev => prev + 1);
      const points = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 15 : 20;
      setScore(prev => prev + points);
    }

    if (currentQuestion < questions.length - 1) {
      setTimeout(() => {
        setCurrentQuestion(prev => prev + 1);
      }, 100);
    } else {
      // Game finished
      finishGame();
    }
  };

  const finishGame = async () => {
    const timeTaken = Math.round((Date.now() - startTime) / 1000);
    const earnedXP = calculateXP(correctCount + (questions[currentQuestion] ? 0 : 0), questions.length, difficulty);
    
    setGameState('finished');

    if (player) {
      const newTotalXP = (player.xp || 0) + earnedXP;
      const newLevel = calculateLevel(newTotalXP);
      const today = new Date().toISOString().split('T')[0];
      const lastPlayed = player.last_played;
      
      // Check streak
      let newStreak = 1;
      if (lastPlayed) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];
        
        if (lastPlayed === yesterdayStr) {
          newStreak = (player.streak || 0) + 1;
        } else if (lastPlayed === today) {
          newStreak = player.streak || 1;
        }
      }

      await updatePlayerMutation.mutateAsync({
        playerId: player.id,
        data: {
          xp: newTotalXP,
          level: newLevel,
          total_score: (player.total_score || 0) + score,
          games_played: (player.games_played || 0) + 1,
          correct_answers: (player.correct_answers || 0) + correctCount,
          streak: newStreak,
          best_streak: Math.max(player.best_streak || 0, newStreak),
          last_played: today
        }
      });

      await createSessionMutation.mutateAsync({
        player_id: player.id,
        score: score,
        questions_answered: questions.length,
        correct_answers: correctCount,
        time_taken: timeTaken,
        difficulty: difficulty,
        category: selectedCategory
      });
    }
  };

  const categories = [
    { id: 'mixed', label: '🎲 Mixed', color: 'from-purple-400 to-pink-500' },
    { id: 'vitamins', label: '💊 Vitamins', color: 'from-rose-400 to-pink-500' },
    { id: 'minerals', label: '⚡ Minerals', color: 'from-blue-400 to-indigo-500' },
    { id: 'macros', label: '🥗 Macros', color: 'from-green-400 to-emerald-500' },
    { id: 'food_groups', label: '🍎 Food Groups', color: 'from-orange-400 to-red-500' },
    { id: 'healthy_habits', label: '💪 Habits', color: 'from-teal-400 to-cyan-500' }
  ];

  // Setup Screen
  if (gameState === 'setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4">
        <div className="max-w-2xl mx-auto">
          <button
            onClick={() => navigate(createPageUrl('Home'))}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-800 mb-6"
          >
            <ArrowLeft className="w-5 h-5" />
            Back
          </button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-3xl font-bold text-gray-800 mb-2">Start a Game</h1>
            <p className="text-gray-500 mb-8">Choose your challenge settings</p>

            {/* Category Selection */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-700 mb-3">Category</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`p-4 rounded-xl text-left transition-all ${
                      selectedCategory === cat.id
                        ? `bg-gradient-to-br ${cat.color} text-white shadow-lg scale-105`
                        : 'bg-white border-2 border-gray-100 hover:border-emerald-200'
                    }`}
                  >
                    <span className="text-lg font-medium">{cat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Difficulty Selection */}
            <div className="mb-8">
              <h2 className="text-lg font-semibold text-gray-700 mb-3">Difficulty</h2>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { id: 'easy', label: 'Easy', points: '10pts', color: 'emerald' },
                  { id: 'medium', label: 'Medium', points: '15pts', color: 'amber' },
                  { id: 'hard', label: 'Hard', points: '20pts', color: 'rose' }
                ].map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setDifficulty(d.id)}
                    className={`p-4 rounded-xl text-center transition-all ${
                      difficulty === d.id
                        ? `bg-${d.color}-100 border-2 border-${d.color}-400 text-${d.color}-700`
                        : 'bg-white border-2 border-gray-100 hover:border-gray-200'
                    }`}
                  >
                    <p className="font-semibold">{d.label}</p>
                    <p className="text-sm text-gray-500">{d.points}/question</p>
                  </button>
                ))}
              </div>
            </div>

            <Button
              onClick={startGame}
              className="w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white py-6 text-lg rounded-xl"
            >
              <Play className="w-6 h-6 mr-2" />
              Start Game
            </Button>
          </motion.div>
        </div>
      </div>
    );
  }

  // Playing Screen
  if (gameState === 'playing') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4">
        <div className="max-w-2xl mx-auto">
          {/* Score Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-500" />
              <span className="text-xl font-bold text-gray-800">{score}</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1 text-emerald-600">
                <CheckCircle2 className="w-4 h-4" /> {correctCount}
              </span>
              <span className="flex items-center gap-1 text-rose-500">
                <XCircle className="w-4 h-4" /> {currentQuestion - correctCount}
              </span>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {questions[currentQuestion] && (
              <QuizQuestion
                key={currentQuestion}
                question={questions[currentQuestion]}
                onAnswer={handleAnswer}
                questionNumber={currentQuestion + 1}
                totalQuestions={questions.length}
              />
            )}
          </AnimatePresence>
        </div>
      </div>
    );
  }

  // Finished Screen
  if (gameState === 'finished') {
    const percentage = Math.round((correctCount / questions.length) * 100);
    const earnedXP = calculateXP(correctCount, questions.length, difficulty);

    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-teal-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="max-w-md w-full"
        >
          <Card className="border-0 shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 text-center text-white">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
              >
                <Trophy className="w-16 h-16 mx-auto mb-4" />
              </motion.div>
              <h2 className="text-2xl font-bold">Game Complete!</h2>
            </div>
            
            <CardContent className="p-6">
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="text-center p-4 bg-emerald-50 rounded-xl">
                  <Target className="w-6 h-6 text-emerald-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-800">{correctCount}/{questions.length}</p>
                  <p className="text-sm text-gray-500">Correct</p>
                </div>
                <div className="text-center p-4 bg-amber-50 rounded-xl">
                  <Star className="w-6 h-6 text-amber-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-800">{score}</p>
                  <p className="text-sm text-gray-500">Points</p>
                </div>
              </div>

              <div className="bg-purple-50 rounded-xl p-4 mb-6 text-center">
                <div className="flex items-center justify-center gap-2 mb-1">
                  <Zap className="w-5 h-5 text-purple-600" />
                  <span className="text-xl font-bold text-purple-700">+{earnedXP} XP</span>
                </div>
                <p className="text-sm text-purple-600">
                  {percentage === 100 ? '🎉 Perfect score bonus!' : `${percentage}% accuracy`}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  onClick={() => navigate(createPageUrl('Home'))}
                  className="py-5"
                >
                  <Home className="w-4 h-4 mr-2" />
                  Home
                </Button>
                <Button
                  onClick={() => setGameState('setup')}
                  className="py-5 bg-gradient-to-r from-emerald-500 to-teal-600 text-white"
                >
                  <Play className="w-4 h-4 mr-2" />
                  Play Again
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return null;
}