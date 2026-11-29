import { ArrowRight, BookOpen, Sparkles, Star } from 'lucide-react';
import { SUBJECT_MAP, SUBJECTS, UI_COPY, pickText } from '../data/subjects';
import { getSpotlightSubject } from '../utils/xpAndStore';
import { QuizSectionKind, SubjectId, UILanguage } from '../types/quiz';

interface SubjectSpotlightCardProps {
  lang: UILanguage;
  onStartSubjectQuiz: (id: SubjectId, kind?: QuizSectionKind) => void;
  onOpenSubjectGuide: (id: SubjectId) => void;
}

export function SubjectSpotlightCard({
  lang,
  onStartSubjectQuiz,
  onOpenSubjectGuide,
}: SubjectSpotlightCardProps) {
  const uz = lang === 'uz';
  const copy = UI_COPY[lang];
  const todayStr = new Date().toISOString().slice(0, 10);
  const spotlightId = getSpotlightSubject(todayStr);
  const subject = SUBJECT_MAP[spotlightId] ?? SUBJECTS[0];

  return (
    <div className="rounded-xl border border-amber-300 bg-gradient-to-r from-amber-50 via-white to-teal-50 p-5 sm:p-6 shadow-xs">
      <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-sm">
            <Sparkles className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-md bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                <Star className="h-3.5 w-3.5 fill-current text-amber-600" aria-hidden="true" />
                {uz ? 'Kunlik Fan Spotlayti' : 'Daily Subject Spotlight'}
              </span>
              <span className="inline-flex items-center rounded-md bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-800">
                ⚡ 1.5x XP Bonus
              </span>
            </div>

            <h2 className="mt-2 font-display text-xl font-extrabold text-slate-900 sm:text-2xl">
              {pickText(subject.title, lang)}
            </h2>

            <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:text-sm">
              {uz
                ? `Bugun ushbu fan bo‘yicha topshirilgan har bir test uchun 1.5 barobar ortiqcha XP bonusiga ega bo‘lasiz! (Har 24 soatda yangilanadi)`
                : `Earn an extra 1.5x XP bonus multiplier for any quiz completed in ${pickText(subject.shortLabel, lang)} today! (Rotates every 24 hours)`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 lg:shrink-0">
          <button
            type="button"
            onClick={() => onOpenSubjectGuide(spotlightId)}
            className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <BookOpen className="h-4 w-4 text-teal-700" aria-hidden="true" />
            <span>{copy.navGuide}</span>
          </button>

          <button
            type="button"
            onClick={() => onStartSubjectQuiz(spotlightId, 'test')}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-amber-600 px-4 text-xs font-bold text-white shadow-xs transition-colors hover:bg-amber-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-600"
          >
            <span>{uz ? 'Spotlayt Testini Boshlash' : 'Start Spotlight Quiz'}</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
