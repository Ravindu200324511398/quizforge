require('dotenv').config();
const path = require('path');
const fs = require('fs');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = require('./db/database');

const quizzes = [
  {
    title: 'Basic Arithmetic & Fractions',
    description: 'Test your skills on addition, subtraction, multiplication, division and working with fractions.',
    topic: 'Arithmetic',
    difficulty: 'easy',
    timeLimit: 15,
    questions: [
      {
        question: 'What is 156 + 247?',
        options: ['393', '403', '413', '383'],
        correct: 1,
        explanation: '156 + 247 = 403. Add units: 6+7=13, carry 1. Tens: 5+4+1=10, carry 1. Hundreds: 1+2+1=4. Result: 403.'
      },
      {
        question: 'What is 1/2 + 1/3?',
        options: ['2/5', '2/6', '5/6', '3/5'],
        correct: 2,
        explanation: 'Find common denominator (6): 1/2 = 3/6, 1/3 = 2/6. So 3/6 + 2/6 = 5/6.'
      },
      {
        question: 'What is 3/4 × 8?',
        options: ['5', '6', '7', '8'],
        correct: 1,
        explanation: '3/4 × 8 = (3 × 8) / 4 = 24 / 4 = 6.'
      },
      {
        question: 'Simplify the fraction 18/24.',
        options: ['3/4', '2/3', '6/8', '9/12'],
        correct: 0,
        explanation: 'GCD of 18 and 24 is 6. 18÷6 = 3, 24÷6 = 4. Simplified: 3/4.'
      },
      {
        question: 'What is 15 × 12?',
        options: ['160', '170', '180', '190'],
        correct: 2,
        explanation: '15 × 12 = 15 × 10 + 15 × 2 = 150 + 30 = 180.'
      },
      {
        question: 'What is 2/5 ÷ 4?',
        options: ['8/5', '1/10', '2/20', '4/10'],
        correct: 1,
        explanation: 'Dividing by 4 is the same as multiplying by 1/4. So 2/5 × 1/4 = 2/20 = 1/10.'
      },
      {
        question: 'What is 5/8 − 1/4?',
        options: ['4/4', '3/8', '1/2', '4/8'],
        correct: 1,
        explanation: 'Convert 1/4 to 2/8. Then 5/8 − 2/8 = 3/8.'
      },
      {
        question: 'What is 144 ÷ 12?',
        options: ['11', '12', '13', '14'],
        correct: 1,
        explanation: '12 × 12 = 144, so 144 ÷ 12 = 12.'
      },
      {
        question: 'Which is the largest fraction? 3/4, 2/3, 5/8, 7/12',
        options: ['2/3', '5/8', '3/4', '7/12'],
        correct: 2,
        explanation: 'Convert all to 24ths: 3/4=18/24, 2/3=16/24, 5/8=15/24, 7/12=14/24. Largest is 18/24 = 3/4.'
      },
      {
        question: 'What is 25% of 240?',
        options: ['50', '55', '60', '65'],
        correct: 2,
        explanation: '25% = 1/4. So 240 ÷ 4 = 60.'
      }
    ]
  },
  {
    title: 'Geometry — Area & Perimeter',
    description: 'Calculate areas and perimeters of common 2D shapes including rectangles, triangles, and circles.',
    topic: 'Geometry',
    difficulty: 'easy',
    timeLimit: 15,
    questions: [
      {
        question: 'What is the area of a rectangle with length 9 cm and width 5 cm?',
        options: ['28 cm²', '40 cm²', '45 cm²', '50 cm²'],
        correct: 2,
        explanation: 'Area of rectangle = length × width = 9 × 5 = 45 cm².'
      },
      {
        question: 'What is the perimeter of a square with side length 7 cm?',
        options: ['21 cm', '28 cm', '49 cm', '14 cm'],
        correct: 1,
        explanation: 'Perimeter of square = 4 × side = 4 × 7 = 28 cm.'
      },
      {
        question: 'What is the area of a triangle with base 10 cm and height 6 cm?',
        options: ['60 cm²', '16 cm²', '30 cm²', '20 cm²'],
        correct: 2,
        explanation: 'Area of triangle = ½ × base × height = ½ × 10 × 6 = 30 cm².'
      },
      {
        question: 'What is the circumference of a circle with radius 7 cm? (Use π ≈ 22/7)',
        options: ['44 cm', '22 cm', '154 cm', '49 cm'],
        correct: 0,
        explanation: 'Circumference = 2πr = 2 × (22/7) × 7 = 2 × 22 = 44 cm.'
      },
      {
        question: 'What is the area of a circle with radius 5 cm? (Use π ≈ 3.14)',
        options: ['31.4 cm²', '78.5 cm²', '15.7 cm²', '25 cm²'],
        correct: 1,
        explanation: 'Area = πr² = 3.14 × 5² = 3.14 × 25 = 78.5 cm².'
      },
      {
        question: 'A rectangle has perimeter 36 cm and width 6 cm. What is its length?',
        options: ['12 cm', '24 cm', '18 cm', '30 cm'],
        correct: 0,
        explanation: 'Perimeter = 2(l + w). So 36 = 2(l + 6), l + 6 = 18, l = 12 cm.'
      },
      {
        question: 'What is the area of a parallelogram with base 8 cm and height 5 cm?',
        options: ['13 cm²', '26 cm²', '40 cm²', '80 cm²'],
        correct: 2,
        explanation: 'Area of parallelogram = base × height = 8 × 5 = 40 cm².'
      },
      {
        question: 'A circle has diameter 14 cm. What is its area? (Use π ≈ 22/7)',
        options: ['44 cm²', '154 cm²', '308 cm²', '616 cm²'],
        correct: 1,
        explanation: 'Radius = 14/2 = 7 cm. Area = πr² = (22/7) × 49 = 22 × 7 = 154 cm².'
      },
      {
        question: 'What is the perimeter of a triangle with sides 5 cm, 12 cm and 13 cm?',
        options: ['25 cm', '30 cm', '60 cm', '20 cm'],
        correct: 1,
        explanation: 'Perimeter = sum of all sides = 5 + 12 + 13 = 30 cm.'
      },
      {
        question: 'What is the area of a trapezium with parallel sides 6 cm and 10 cm, and height 4 cm?',
        options: ['32 cm²', '24 cm²', '40 cm²', '16 cm²'],
        correct: 0,
        explanation: 'Area of trapezium = ½ × (sum of parallel sides) × height = ½ × (6+10) × 4 = ½ × 16 × 4 = 32 cm².'
      }
    ]
  },
  {
    title: 'Trigonometry — Sin, Cos & Tan',
    description: 'Explore trigonometric ratios, angles and applications in right-angled triangles.',
    topic: 'Trigonometry',
    difficulty: 'medium',
    timeLimit: 20,
    questions: [
      {
        question: 'In a right triangle, sin(θ) is defined as:',
        options: ['Adjacent / Hypotenuse', 'Opposite / Hypotenuse', 'Opposite / Adjacent', 'Hypotenuse / Opposite'],
        correct: 1,
        explanation: 'SOH-CAH-TOA: Sin = Opposite / Hypotenuse.'
      },
      {
        question: 'What is sin(30°)?',
        options: ['√3/2', '1/2', '1/√2', '√3'],
        correct: 1,
        explanation: 'sin(30°) = 1/2. This is one of the standard angle values to memorise.'
      },
      {
        question: 'What is cos(60°)?',
        options: ['√3/2', '1', '1/2', '0'],
        correct: 2,
        explanation: 'cos(60°) = 1/2. Note that cos(60°) = sin(30°) due to complementary angle relationship.'
      },
      {
        question: 'What is tan(45°)?',
        options: ['0', '√3', '1/√2', '1'],
        correct: 3,
        explanation: 'tan(45°) = sin(45°)/cos(45°) = (1/√2)/(1/√2) = 1.'
      },
      {
        question: 'In a right triangle with hypotenuse 10 cm and opposite side 6 cm, what is sin(θ)?',
        options: ['0.8', '0.6', '0.75', '1.67'],
        correct: 1,
        explanation: 'sin(θ) = opposite/hypotenuse = 6/10 = 0.6.'
      },
      {
        question: 'If cos(θ) = 0.5, what is θ?',
        options: ['30°', '45°', '60°', '90°'],
        correct: 2,
        explanation: 'cos(60°) = 0.5, so θ = 60°.'
      },
      {
        question: 'A ladder leans against a wall making 60° with the ground. If the ladder is 8 m long, how high does it reach?',
        options: ['4 m', '4√3 m', '8√3 m', '8/√3 m'],
        correct: 1,
        explanation: 'Height = 8 × sin(60°) = 8 × (√3/2) = 4√3 m ≈ 6.93 m.'
      },
      {
        question: 'What is the value of sin²(θ) + cos²(θ)?',
        options: ['0', '2', '1', 'tan²(θ)'],
        correct: 2,
        explanation: 'sin²(θ) + cos²(θ) = 1 is the Pythagorean identity — true for all values of θ.'
      },
      {
        question: 'tan(θ) can also be expressed as:',
        options: ['cos(θ)/sin(θ)', 'sin(θ) × cos(θ)', 'sin(θ)/cos(θ)', '1/sin(θ)'],
        correct: 2,
        explanation: 'tan(θ) = sin(θ)/cos(θ). This follows directly from the SOH-CAH-TOA definitions.'
      },
      {
        question: 'What is sin(90°)?',
        options: ['0', '1/2', '√3/2', '1'],
        correct: 3,
        explanation: 'sin(90°) = 1. At 90°, the opposite side equals the hypotenuse in length.'
      }
    ]
  },
  {
    title: 'Quadratic Equations',
    description: 'Solve quadratic equations by factoring, completing the square and using the quadratic formula.',
    topic: 'Algebra',
    difficulty: 'medium',
    timeLimit: 20,
    questions: [
      {
        question: 'What are the roots of x² − 5x + 6 = 0?',
        options: ['x = 2, x = 3', 'x = −2, x = −3', 'x = 1, x = 6', 'x = −1, x = −6'],
        correct: 0,
        explanation: 'Factorising: (x − 2)(x − 3) = 0, so x = 2 or x = 3.'
      },
      {
        question: 'The quadratic formula is:',
        options: ['x = (b ± √(b²+4ac)) / 2a', 'x = (−b ± √(b²−4ac)) / 2a', 'x = (−b ± √(b²+4ac)) / a', 'x = (b ± √(b²−4ac)) / 2a'],
        correct: 1,
        explanation: 'The quadratic formula is x = (−b ± √(b²−4ac)) / 2a for ax² + bx + c = 0.'
      },
      {
        question: 'What is the discriminant of 2x² + 3x − 2 = 0?',
        options: ['9', '16', '25', '7'],
        correct: 2,
        explanation: 'Discriminant = b² − 4ac = 3² − 4(2)(−2) = 9 + 16 = 25.'
      },
      {
        question: 'Solve x² − 9 = 0.',
        options: ['x = 9', 'x = ±3', 'x = 3 only', 'x = ±9'],
        correct: 1,
        explanation: 'x² = 9, so x = ±√9 = ±3. Both +3 and −3 satisfy the equation.'
      },
      {
        question: 'Which of the following correctly factors x² + 7x + 12?',
        options: ['(x + 3)(x + 4)', '(x + 2)(x + 6)', '(x + 1)(x + 12)', '(x − 3)(x − 4)'],
        correct: 0,
        explanation: 'We need two numbers that multiply to 12 and add to 7: those are 3 and 4. So (x+3)(x+4).'
      },
      {
        question: 'If the discriminant b²−4ac < 0, the quadratic has:',
        options: ['Two real roots', 'One repeated real root', 'No real roots', 'Infinite roots'],
        correct: 2,
        explanation: 'A negative discriminant means the square root is imaginary, so there are no real roots.'
      },
      {
        question: 'What is the vertex x-coordinate of y = x² − 4x + 7?',
        options: ['x = −4', 'x = 4', 'x = 2', 'x = −2'],
        correct: 2,
        explanation: 'Vertex x = −b/2a = −(−4)/(2×1) = 4/2 = 2.'
      },
      {
        question: 'Solve 2x² − 8 = 0.',
        options: ['x = ±4', 'x = ±2', 'x = 2 only', 'x = 4 only'],
        correct: 1,
        explanation: '2x² = 8 → x² = 4 → x = ±2.'
      },
      {
        question: 'What are the roots of x² + 2x − 15 = 0?',
        options: ['x = 3, x = −5', 'x = −3, x = 5', 'x = 5, x = 3', 'x = −5, x = −3'],
        correct: 0,
        explanation: 'Factorising: (x + 5)(x − 3) = 0, so x = −5 or x = 3. Wait — that gives x = 3 and x = −5, which is option A.'
      },
      {
        question: 'A ball is thrown upward with height h = −5t² + 20t. When does it return to the ground?',
        options: ['t = 4 seconds', 't = 2 seconds', 't = 5 seconds', 't = 20 seconds'],
        correct: 0,
        explanation: 'Set h = 0: −5t² + 20t = 0 → −5t(t − 4) = 0 → t = 0 or t = 4. It returns at t = 4 seconds.'
      }
    ]
  },
  {
    title: 'Statistics & Probability',
    description: 'Understand mean, median, mode, range and basic probability concepts.',
    topic: 'Statistics',
    difficulty: 'medium',
    timeLimit: 15,
    questions: [
      {
        question: 'What is the mean of 4, 7, 13, 2, 9?',
        options: ['6', '7', '8', '9'],
        correct: 1,
        explanation: 'Mean = sum ÷ count = (4+7+13+2+9) ÷ 5 = 35 ÷ 5 = 7.'
      },
      {
        question: 'What is the median of 3, 7, 1, 9, 4?',
        options: ['3', '4', '7', '1'],
        correct: 1,
        explanation: 'Sort: 1, 3, 4, 7, 9. The middle value (3rd) is 4.'
      },
      {
        question: 'What is the mode of 2, 5, 3, 5, 8, 5, 1?',
        options: ['2', '3', '5', '8'],
        correct: 2,
        explanation: 'Mode is the most frequent value. 5 appears 3 times, more than any other number.'
      },
      {
        question: 'What is the range of 12, 7, 25, 3, 18?',
        options: ['18', '22', '25', '21'],
        correct: 1,
        explanation: 'Range = highest − lowest = 25 − 3 = 22.'
      },
      {
        question: 'A bag has 3 red, 5 blue and 2 green balls. What is the probability of picking a blue ball?',
        options: ['1/2', '3/10', '5/10', '1/5'],
        correct: 2,
        explanation: 'P(blue) = 5/(3+5+2) = 5/10 = 1/2.'
      },
      {
        question: 'A fair coin is flipped twice. What is the probability of getting two heads?',
        options: ['1/2', '1/3', '1/4', '1/8'],
        correct: 2,
        explanation: 'P(H) × P(H) = 1/2 × 1/2 = 1/4.'
      },
      {
        question: 'What is the probability of rolling a number greater than 4 on a fair die?',
        options: ['1/6', '1/3', '1/2', '2/3'],
        correct: 1,
        explanation: 'Numbers greater than 4 on a die: 5 and 6. That is 2 outcomes out of 6. P = 2/6 = 1/3.'
      },
      {
        question: 'The mean of 5 numbers is 12. What is their sum?',
        options: ['17', '60', '24', '2.4'],
        correct: 1,
        explanation: 'Sum = mean × count = 12 × 5 = 60.'
      },
      {
        question: 'Which measure of average is most affected by an extreme outlier?',
        options: ['Mode', 'Median', 'Mean', 'Range'],
        correct: 2,
        explanation: 'The mean uses all values in its calculation, so one very large or small value pulls it significantly.'
      },
      {
        question: 'Two events A and B are mutually exclusive. P(A) = 0.3, P(B) = 0.4. What is P(A or B)?',
        options: ['0.12', '0.1', '0.7', '1'],
        correct: 2,
        explanation: 'For mutually exclusive events, P(A or B) = P(A) + P(B) = 0.3 + 0.4 = 0.7.'
      }
    ]
  },
  {
    title: 'Calculus — Derivatives',
    description: 'Master the rules of differentiation including power rule, product rule and chain rule.',
    topic: 'Calculus',
    difficulty: 'hard',
    timeLimit: 25,
    questions: [
      {
        question: 'What is the derivative of f(x) = x³?',
        options: ['x²', '3x²', '3x³', '2x³'],
        correct: 1,
        explanation: 'Using the power rule: d/dx(xⁿ) = nxⁿ⁻¹. So d/dx(x³) = 3x².'
      },
      {
        question: 'What is the derivative of f(x) = 5x² + 3x − 7?',
        options: ['10x + 3', '5x + 3', '10x − 7', '10x'],
        correct: 0,
        explanation: 'd/dx(5x²) = 10x, d/dx(3x) = 3, d/dx(−7) = 0. Total: 10x + 3.'
      },
      {
        question: 'What is the derivative of a constant, f(x) = 8?',
        options: ['8', '1', '0', '8x'],
        correct: 2,
        explanation: 'The derivative of any constant is 0, since constants have no rate of change.'
      },
      {
        question: 'What is d/dx(sin x)?',
        options: ['−sin x', 'cos x', '−cos x', 'tan x'],
        correct: 1,
        explanation: 'd/dx(sin x) = cos x. This is a standard derivative to memorise.'
      },
      {
        question: 'What is d/dx(eˣ)?',
        options: ['xeˣ⁻¹', 'eˣ', 'eˣ⁻¹', '1/eˣ'],
        correct: 1,
        explanation: 'The exponential function eˣ is its own derivative: d/dx(eˣ) = eˣ.'
      },
      {
        question: 'Using the power rule, what is d/dx(x⁻²)?',
        options: ['−x⁻³', '2x⁻³', '−2x⁻³', '−2x³'],
        correct: 2,
        explanation: 'd/dx(x⁻²) = −2x⁻²⁻¹ = −2x⁻³.'
      },
      {
        question: 'What is the derivative of f(x) = ln(x)?',
        options: ['x', 'eˣ', '1/x', 'ln(x)/x'],
        correct: 2,
        explanation: 'd/dx(ln x) = 1/x for x > 0.'
      },
      {
        question: 'Find the derivative of f(x) = (2x + 1)⁴ using the chain rule.',
        options: ['4(2x+1)³', '8(2x+1)³', '4(2x+1)⁴', '2(2x+1)³'],
        correct: 1,
        explanation: 'Chain rule: d/dx[(2x+1)⁴] = 4(2x+1)³ × d/dx(2x+1) = 4(2x+1)³ × 2 = 8(2x+1)³.'
      },
      {
        question: 'If f(x) = x² · sin(x), what is f\'(x) using the product rule?',
        options: ['2x · sin(x)', 'x² · cos(x)', '2x · sin(x) + x² · cos(x)', '2x · cos(x)'],
        correct: 2,
        explanation: 'Product rule: (uv)\' = u\'v + uv\'. Here u=x², v=sin(x). So f\'(x) = 2x·sin(x) + x²·cos(x).'
      },
      {
        question: 'At what x-value does f(x) = x² − 4x + 1 have a minimum?',
        options: ['x = 1', 'x = 4', 'x = 2', 'x = −2'],
        correct: 2,
        explanation: 'f\'(x) = 2x − 4. Set to zero: 2x − 4 = 0, x = 2. Since f\'\'(x) = 2 > 0, it\'s a minimum.'
      }
    ]
  }
];

async function seed() {
  console.log('🌱 Seeding maths quizzes...\n');

  for (const quiz of quizzes) {
    const existing = await db.quizzes.findOne({ title: quiz.title });
    if (existing) {
      console.log(`⏭  Skipped (already exists): ${quiz.title}`);
      continue;
    }
    await db.quizzes.insert({ ...quiz, createdBy: 'seed', createdAt: new Date().toISOString() });
    console.log(`✅ Added: ${quiz.title} (${quiz.questions.length} questions)`);
  }

  console.log('\n🎉 Done! All 6 maths quizzes are ready.');
  process.exit(0);
}

seed().catch(e => { console.error(e); process.exit(1); });
