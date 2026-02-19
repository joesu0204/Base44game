import React from 'react';
import { cn } from "@/lib/utils";

const SKIN_TONES = {
  light: '#FFDBB4',
  medium_light: '#EDB98A',
  medium: '#D08B5B',
  medium_dark: '#AE5D29',
  dark: '#694D3D'
};

const HAIR_COLORS = {
  black: '#090806',
  brown: '#6A4E42',
  blonde: '#E6BE8A',
  red: '#B55239',
  gray: '#B1A7A1',
  blue: '#4A90D9',
  purple: '#9B59B6',
  green: '#27AE60'
};

const EYE_COLORS = {
  brown: '#634E34',
  blue: '#5D99C6',
  green: '#3D9970',
  hazel: '#8E7618',
  gray: '#7F8C8D'
};

const BACKGROUNDS = {
  green: 'from-emerald-400 to-teal-500',
  orange: 'from-orange-400 to-amber-500',
  purple: 'from-purple-400 to-pink-500',
  blue: 'from-blue-400 to-cyan-500',
  sunset: 'from-rose-400 to-orange-500'
};

export default function AvatarDisplay({ avatar, size = 'md', className }) {
  const sizeClasses = {
    sm: 'w-10 h-10',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
    xl: 'w-32 h-32'
  };

  const fontSizes = {
    sm: 'text-lg',
    md: 'text-2xl',
    lg: 'text-4xl',
    xl: 'text-5xl'
  };

  const defaultAvatar = {
    skin_tone: 'medium',
    hair_style: 'short',
    hair_color: 'brown',
    eye_color: 'brown',
    accessory: 'none',
    background: 'green'
  };

  const a = { ...defaultAvatar, ...avatar };
  const bg = BACKGROUNDS[a.background] || BACKGROUNDS.green;

  // Simple emoji-based avatar with customization
  const getHairEmoji = () => {
    const styles = {
      short: '👨',
      long: '👩',
      curly: '🧑‍🦱',
      bald: '🧑‍🦲',
      spiky: '🧑'
    };
    return styles[a.hair_style] || '🧑';
  };

  const getAccessoryEmoji = () => {
    const accessories = {
      glasses: '🤓',
      sunglasses: '😎',
      crown: '👑',
      chef_hat: '👨‍🍳',
      none: ''
    };
    return accessories[a.accessory] || '';
  };

  return (
    <div 
      className={cn(
        sizeClasses[size],
        `bg-gradient-to-br ${bg} rounded-full flex items-center justify-center shadow-lg ring-2 ring-white/50`,
        className
      )}
    >
      <span className={cn(fontSizes[size], "select-none")}>
        {a.accessory === 'chef_hat' ? '👨‍🍳' : 
         a.accessory === 'crown' ? '🤴' :
         a.accessory === 'glasses' ? '🤓' :
         a.accessory === 'sunglasses' ? '😎' :
         getHairEmoji()}
      </span>
    </div>
  );
}