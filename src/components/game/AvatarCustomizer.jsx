import React from 'react';
import { motion } from 'framer-motion';
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import AvatarDisplay from './AvatarDisplay';

const OPTIONS = {
  hair_style: [
    { value: 'short', label: '👨 Short' },
    { value: 'long', label: '👩 Long' },
    { value: 'curly', label: '🧑‍🦱 Curly' },
    { value: 'bald', label: '🧑‍🦲 Bald' },
    { value: 'spiky', label: '🧑 Spiky' }
  ],
  accessory: [
    { value: 'none', label: '❌ None' },
    { value: 'glasses', label: '🤓 Glasses' },
    { value: 'sunglasses', label: '😎 Sunglasses' },
    { value: 'crown', label: '👑 Crown' },
    { value: 'chef_hat', label: '👨‍🍳 Chef Hat' }
  ],
  background: [
    { value: 'green', label: '🌿 Nature' },
    { value: 'orange', label: '🍊 Citrus' },
    { value: 'purple', label: '🍇 Berry' },
    { value: 'blue', label: '💧 Ocean' },
    { value: 'sunset', label: '🌅 Sunset' }
  ]
};

export default function AvatarCustomizer({ avatar, onChange }) {
  const updateAvatar = (key, value) => {
    onChange({ ...avatar, [key]: value });
  };

  return (
    <div className="space-y-6">
      {/* Preview */}
      <div className="flex justify-center">
        <motion.div
          key={JSON.stringify(avatar)}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 300 }}
        >
          <AvatarDisplay avatar={avatar} size="xl" />
        </motion.div>
      </div>

      {/* Options */}
      <div className="space-y-5">
        {Object.entries(OPTIONS).map(([key, options]) => (
          <div key={key}>
            <label className="block text-sm font-medium text-gray-600 mb-2 capitalize">
              {key.replace('_', ' ')}
            </label>
            <div className="flex flex-wrap gap-2">
              {options.map((opt) => (
                <Button
                  key={opt.value}
                  variant="outline"
                  size="sm"
                  onClick={() => updateAvatar(key, opt.value)}
                  className={cn(
                    "transition-all",
                    avatar?.[key] === opt.value
                      ? "bg-emerald-100 border-emerald-500 text-emerald-700"
                      : "hover:border-emerald-300"
                  )}
                >
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}