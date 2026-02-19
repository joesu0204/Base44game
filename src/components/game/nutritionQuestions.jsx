export const NUTRITION_QUESTIONS = [
  {
    category: "Vitamins",
    question: "Which vitamin is known as the 'sunshine vitamin' because your body produces it when exposed to sunlight?",
    options: ["Vitamin A", "Vitamin C", "Vitamin D", "Vitamin E"],
    correctIndex: 2,
    explanation: "Vitamin D is produced by your skin when exposed to UVB rays from sunlight. It's essential for bone health and immune function."
  },
  {
    category: "Vitamins",
    question: "Which fruit is famous for being extremely high in Vitamin C?",
    options: ["Apple", "Banana", "Orange", "Grape"],
    correctIndex: 2,
    explanation: "Oranges are well-known for their high Vitamin C content. One medium orange provides about 70mg of Vitamin C!"
  },
  {
    category: "Minerals",
    question: "What mineral is essential for healthy bones and teeth?",
    options: ["Iron", "Calcium", "Zinc", "Magnesium"],
    correctIndex: 1,
    explanation: "Calcium is the main mineral found in bones and teeth. About 99% of your body's calcium is stored in these structures."
  },
  {
    category: "Minerals",
    question: "Which mineral helps carry oxygen in your blood?",
    options: ["Potassium", "Calcium", "Iron", "Sodium"],
    correctIndex: 2,
    explanation: "Iron is a key component of hemoglobin, the protein in red blood cells that carries oxygen throughout your body."
  },
  {
    category: "Macros",
    question: "Which macronutrient provides the most energy per gram?",
    options: ["Carbohydrates", "Protein", "Fat", "Fiber"],
    correctIndex: 2,
    explanation: "Fat provides 9 calories per gram, while carbohydrates and protein provide only 4 calories per gram."
  },
  {
    category: "Macros",
    question: "What is the main role of protein in your body?",
    options: ["Quick energy", "Building & repairing tissues", "Storing vitamins", "Regulating temperature"],
    correctIndex: 1,
    explanation: "Protein is essential for building and repairing muscles, skin, hair, and all body tissues. It also makes enzymes and hormones."
  },
  {
    category: "Food Groups",
    question: "Which food group should make up the largest portion of a healthy plate?",
    options: ["Proteins", "Grains", "Vegetables", "Dairy"],
    correctIndex: 2,
    explanation: "According to nutrition guidelines, vegetables (and fruits) should fill half your plate for a balanced diet."
  },
  {
    category: "Food Groups",
    question: "Salmon, sardines, and mackerel are excellent sources of which nutrient?",
    options: ["Vitamin C", "Omega-3 fatty acids", "Calcium", "Vitamin A"],
    correctIndex: 1,
    explanation: "Fatty fish like salmon are rich in omega-3 fatty acids, which support heart and brain health."
  },
  {
    category: "Healthy Habits",
    question: "How many glasses of water (8oz each) are generally recommended per day?",
    options: ["4 glasses", "6 glasses", "8 glasses", "12 glasses"],
    correctIndex: 2,
    explanation: "The '8x8 rule' suggests drinking eight 8-ounce glasses of water daily, though individual needs may vary."
  },
  {
    category: "Healthy Habits",
    question: "What is the recommended daily intake of fiber for adults?",
    options: ["10-15 grams", "15-20 grams", "25-30 grams", "40-50 grams"],
    correctIndex: 2,
    explanation: "Adults should aim for 25-30 grams of fiber daily for digestive health and disease prevention."
  },
  {
    category: "Vitamins",
    question: "Which vitamin is important for blood clotting?",
    options: ["Vitamin K", "Vitamin B12", "Vitamin C", "Vitamin E"],
    correctIndex: 0,
    explanation: "Vitamin K is essential for blood clotting. It's found in leafy greens like kale, spinach, and broccoli."
  },
  {
    category: "Minerals",
    question: "Which mineral helps regulate fluid balance and muscle contractions?",
    options: ["Calcium", "Iron", "Potassium", "Zinc"],
    correctIndex: 2,
    explanation: "Potassium is crucial for fluid balance, nerve signals, and muscle contractions. Bananas are a famous source!"
  },
  {
    category: "Food Groups",
    question: "Which of these is considered a complete protein source?",
    options: ["Rice", "Beans", "Quinoa", "Corn"],
    correctIndex: 2,
    explanation: "Quinoa contains all nine essential amino acids, making it one of the few plant-based complete proteins."
  },
  {
    category: "Macros",
    question: "What type of carbohydrate provides sustained energy?",
    options: ["Simple carbs", "Complex carbs", "Sugar", "Glucose"],
    correctIndex: 1,
    explanation: "Complex carbohydrates (like whole grains and vegetables) are digested slowly, providing steady, sustained energy."
  },
  {
    category: "Healthy Habits",
    question: "What percentage of your daily calories should come from added sugars according to health guidelines?",
    options: ["Less than 5%", "Less than 10%", "Less than 20%", "Less than 30%"],
    correctIndex: 1,
    explanation: "Health organizations recommend that added sugars should be less than 10% of daily calories for optimal health."
  }
];

export const getRandomQuestions = (count = 10, category = 'mixed') => {
  let questions = [...NUTRITION_QUESTIONS];
  
  if (category !== 'mixed') {
    questions = questions.filter(q => 
      q.category.toLowerCase().replace(' ', '_') === category.toLowerCase()
    );
  }
  
  // Shuffle and take requested count
  const shuffled = questions.sort(() => Math.random() - 0.5);
  return shuffled.slice(0, Math.min(count, shuffled.length));
};

export const calculateXP = (correctAnswers, totalQuestions, difficulty) => {
  const baseXP = correctAnswers * 10;
  const difficultyMultiplier = { easy: 1, medium: 1.5, hard: 2 }[difficulty] || 1;
  const bonusXP = correctAnswers === totalQuestions ? 50 : 0; // Perfect score bonus
  
  return Math.round((baseXP * difficultyMultiplier) + bonusXP);
};

export const calculateLevel = (totalXP) => {
  // Each level requires progressively more XP
  return Math.floor(Math.sqrt(totalXP / 100)) + 1;
};