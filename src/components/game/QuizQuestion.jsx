import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { CheckCircle2, XCircle, Lightbulb } from 'lucide-react';
import { cn } from "@/lib/utils";

export default function QuizQuestion({ question, onAnswer, questionNumber, totalQuestions }) {
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showResult, setShowResult] = useState(false);

  const handleSelect = (index) => {
    if (showResult) return;
    setSelectedAnswer(index);
    setShowResult(true);
    
    setTimeout(() => {
      onAnswer(index === question.correctIndex);
      setSelectedAnswer(null);
      setShowResult(false);
    }, 1500);
  };

  const isCorrect = selectedAnswer === question.correctIndex;

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="w-full"
    >
      {/* Progress indicator */}
      <div className="flex items-center gap-2 mb-6">
        <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
          <motion.div 
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-500"
            initial={{ width: 0 }}
            animate={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
            transition={{ duration: 0.5 }}
          />
        </div>
        <span className="text-sm font-medium text-gray-500">
          {questionNumber}/{totalQuestions}
        </span>
      </div>

      {/* Category badge */}
      <div className="flex items-center gap-2 mb-4">
        <span className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-xs font-medium uppercase tracking-wide">
          {question.category}
        </span>
      </div>

      {/* Question */}
      <h2 className="text-xl md:text-2xl font-bold text-gray-800 mb-8 leading-relaxed">
        {question.question}
      </h2>

      {/* Answer options */}
      <div className="grid gap-3">
        {question.options.map((option, index) => {
          const isSelected = selectedAnswer === index;
          const isCorrectAnswer = index === question.correctIndex;
          
          let buttonStyle = "bg-white border-2 border-gray-200 hover:border-emerald-400 hover:bg-emerald-50";
          
          if (showResult) {
            if (isCorrectAnswer) {
              buttonStyle = "bg-emerald-100 border-2 border-emerald-500 text-emerald-800";
            } else if (isSelected && !isCorrectAnswer) {
              buttonStyle = "bg-red-100 border-2 border-red-500 text-red-800";
            } else {
              buttonStyle = "bg-gray-100 border-2 border-gray-200 opacity-50";
            }
          }

          return (
            <motion.button
              key={index}
              whileHover={!showResult ? { scale: 1.02 } : {}}
              whileTap={!showResult ? { scale: 0.98 } : {}}
              onClick={() => handleSelect(index)}
              disabled={showResult}
              className={cn(
                "w-full p-4 rounded-xl text-left font-medium transition-all duration-200 flex items-center justify-between",
                buttonStyle
              )}
            >
              <span className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-lg bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600">
                  {String.fromCharCode(65 + index)}
                </span>
                <span>{option}</span>
              </span>
              
              {showResult && isCorrectAnswer && (
                <CheckCircle2 className="w-6 h-6 text-emerald-600" />
              )}
              {showResult && isSelected && !isCorrectAnswer && (
                <XCircle className="w-6 h-6 text-red-600" />
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Result feedback */}
      <AnimatePresence>
        {showResult && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className={cn(
              "mt-6 p-4 rounded-xl flex items-start gap-3",
              isCorrect ? "bg-emerald-50 border border-emerald-200" : "bg-orange-50 border border-orange-200"
            )}
          >
            <Lightbulb className={cn(
              "w-5 h-5 mt-0.5 flex-shrink-0",
              isCorrect ? "text-emerald-600" : "text-orange-600"
            )} />
            <div>
              <p className={cn(
                "font-semibold mb-1",
                isCorrect ? "text-emerald-800" : "text-orange-800"
              )}>
                {isCorrect ? "Excellent! 🎉" : "Not quite! 🤔"}
              </p>
              <p className="text-sm text-gray-600">{question.explanation}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}