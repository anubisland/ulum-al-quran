import { lessons, quizzes } from '../data/index.js';

// أوسمة الإتقان تُحسب من التقدّم المحفوظ، فلا تحتاج إلى تخزين مستقل
export function badgesFor({ lessons: done, quiz, streak, bookmarks }) {
  const correct = Object.values(quiz).filter(Boolean).length;
  return [
    { id: 'first', icon: '🌱', title: 'أول الطريق', hint: 'أتمّ أول درس', earned: done.length >= 1 },
    { id: 'lessons', icon: '📜', title: 'طالب العلم', hint: 'أتمّ جميع الدروس', earned: done.length >= lessons.length },
    { id: 'quiz5', icon: '🎯', title: 'الرامي', hint: 'تدريب اختياري: 5 إجابات', earned: correct >= 5 },
    { id: 'quizAll', icon: '🏆', title: 'المتقن', hint: 'تدريب اختياري: كل الأسئلة', earned: correct >= quizzes.length },
    { id: 'streak', icon: '🔥', title: 'المثابر', hint: '3 أيام متتالية', earned: streak.count >= 3 },
    { id: 'bookmark', icon: '🔖', title: 'المتدبّر', hint: 'احفظ 3 آيات', earned: bookmarks.length >= 3 },
  ];
}
