import {
  BarChart3,
  BookOpen,
  ClipboardCheck,
  Eye,
  FileCheck2,
  GraduationCap,
  Layers,
  LayoutDashboard,
  MessageCircle,
  MessageSquarePlus,
  PanelLeftClose,
  School,
  Shield,
  ShieldCheck,
  ShoppingBag,
  User,
  UserCheck,
  UserCog,
  UserX,
  Users,
  X,
} from 'lucide-react';
import { formatSchoolLocation } from '../data/schools';
import { UI_COPY } from '../data/subjects';
import { UserProfile } from '../firebase';
import { UILanguage } from '../types/quiz';
import { getGradeLabel } from '../utils/quizEngine';
import { AppView, TeacherScope } from './TopBar';
import { UserAvatarFrame, UserTitleLabel } from './UserAvatarFrame';

interface SideMenuProps {
  lang: UILanguage;
  activeView: AppView;
  teacherScope: TeacherScope;
  userProfile: UserProfile;
  desktopOpen: boolean;
  mobileOpen: boolean;
  onCloseDesktop: () => void;
  onCloseMobile: () => void;
  onSelectView: (view: AppView) => void;
  equippedTitle?: string;
  equippedFrame?: string;
  unreadMessagesCount?: number;
  newFeedbackCount?: number;
  pendingXpOrdersCount?: number;
  onRequestDeleteOwnAccount?: () => void;
}

export function SideMenu({
  lang,
  activeView,
  teacherScope,
  userProfile,
  desktopOpen,
  mobileOpen,
  onCloseDesktop,
  onCloseMobile,
  onSelectView,
  equippedTitle = '',
  equippedFrame = '',
  unreadMessagesCount = 0,
  newFeedbackCount = 0,
  pendingXpOrdersCount = 0,
  onRequestDeleteOwnAccount,
}: SideMenuProps) {
  const copy = UI_COPY[lang];
  const isAnyTeacher = teacherScope !== 'none';

  const navItems: {
    id: AppView;
    label: string;
    icon: typeof LayoutDashboard;
  }[] = [
    { id: 'dashboard', label: copy.navHome, icon: LayoutDashboard },
    { id: 'subjects', label: copy.navSubjects, icon: Layers },
    { id: 'test', label: copy.navTest, icon: ClipboardCheck },
    { id: 'exam', label: copy.navExam, icon: FileCheck2 },
    { id: 'guide', label: copy.navGuide, icon: BookOpen },
    { id: 'results', label: copy.navResults, icon: BarChart3 },
    { id: 'messenger', label: copy.navMessenger, icon: MessageCircle },
    { id: 'store', label: copy.navStore, icon: ShoppingBag },
    { id: 'profile', label: copy.navProfile, icon: User },
    { id: 'people', label: copy.navPeople, icon: Users },
    { id: 'feedback', label: copy.navFeedback, icon: MessageSquarePlus },
    ...(isAnyTeacher
      ? [
          { id: 'preview' as AppView, label: copy.navPreview, icon: Eye },
          { id: 'assign' as AppView, label: copy.navAssign, icon: UserCheck },
          { id: 'permission' as AppView, label: copy.navPermission, icon: ShieldCheck },
        ]
      : []),
    ...(userProfile.role === 'owner'
      ? [{ id: 'users' as AppView, label: copy.navUsers, icon: UserCog }]
      : []),
  ];

  const badgeText =
    teacherScope === 'all'
      ? copy.ownerBadge
      : teacherScope === 'computing'
        ? copy.computingTeacherBadge
        : teacherScope === 'math'
          ? copy.mathTeacherBadge
          : teacherScope === 'science'
            ? copy.scienceTeacherBadge
            : teacherScope === 'english'
              ? copy.englishTeacherBadge
              : teacherScope === 'history'
                ? copy.historyTeacherBadge
                : teacherScope === 'uzbek'
                  ? copy.uzbekTeacherBadge
                  : `@${userProfile.username}`;

  const renderLinks = (closeOnSelect: boolean, showDesktopCollapse: boolean) => (
    <nav aria-label={lang === 'uz' ? 'Asosiy menyu' : 'Main menu'} className="space-y-1">
      <div className="flex items-center justify-between px-3 pb-1.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {lang === 'uz' ? 'Bo‘limlar' : 'Menu'}
        </p>
        {showDesktopCollapse && (
          <button
            type="button"
            onClick={onCloseDesktop}
            title={lang === 'uz' ? 'Menyuni yopish' : 'Collapse menu'}
            aria-label={lang === 'uz' ? 'Menyuni yopish' : 'Collapse menu'}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
          >
            <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = activeView === item.id;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              onSelectView(item.id);
              if (closeOnSelect) onCloseMobile();
            }}
            aria-current={isActive ? 'page' : undefined}
            className={`flex min-h-[42px] w-full items-center gap-3 rounded-lg px-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 ${
              isActive
                ? 'bg-teal-50 font-bold text-teal-800 ring-1 ring-teal-200/80'
                : 'font-semibold text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
            }`}
          >
            <Icon
              className={`h-4 w-4 shrink-0 ${isActive ? 'text-teal-700' : 'text-slate-400'}`}
              aria-hidden="true"
            />
            <span className="flex-1 truncate">{item.label}</span>
            {item.id === 'messenger' && unreadMessagesCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-rose-600 px-1.5 text-[10px] font-extrabold text-white">
                {unreadMessagesCount > 9 ? '9+' : unreadMessagesCount}
              </span>
            )}
            {item.id === 'feedback' && newFeedbackCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-violet-600 px-1.5 text-[10px] font-extrabold text-white">
                {newFeedbackCount > 9 ? '9+' : newFeedbackCount}
              </span>
            )}
            {item.id === 'store' && pendingXpOrdersCount > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-amber-600 px-1.5 text-[10px] font-extrabold text-white">
                {pendingXpOrdersCount > 9 ? '9+' : pendingXpOrdersCount}
              </span>
            )}
          </button>
        );
      })}
      <div className="pt-2 space-y-1">
        <a
          href="/privacy"
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-slate-100/70 hover:text-slate-800 transition"
        >
          <Shield className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <span className="truncate">{lang === 'uz' ? 'Maxfiylik siyosati' : 'Privacy Policy'}</span>
        </a>

        {userProfile.role !== 'owner' && onRequestDeleteOwnAccount && (
          <button
            type="button"
            onClick={() => {
              if (closeOnSelect) onCloseMobile();
              onRequestDeleteOwnAccount();
            }}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
          >
            <UserX className="h-4 w-4 shrink-0 text-rose-500" aria-hidden="true" />
            <span className="truncate">
              {lang === 'uz' ? 'Hisobimni o‘chirish' : 'Delete My Account'}
            </span>
          </button>
        )}
      </div>
    </nav>
  );

  const userSummary = (
    <div className="mt-auto border-t border-slate-200/80 pt-4">
      <button
        type="button"
        onClick={() => {
          onSelectView('profile');
          onCloseMobile();
        }}
        className="flex w-full items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2.5 text-left transition-colors hover:bg-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
      >
        <UserAvatarFrame
          name={userProfile.displayName}
          isTeacher={isAnyTeacher}
          frameId={equippedFrame}
          photoUrl={userProfile.photoUrl}
          size="sm"
        />
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold text-slate-900">
            {userProfile.displayName}
          </p>
          {equippedTitle ? (
            <UserTitleLabel titleId={equippedTitle} lang={lang} className="text-[11px]" />
          ) : (
            <p className="truncate text-[11px] font-medium text-teal-700">{badgeText}</p>
          )}
          {(userProfile.school || (!isAnyTeacher && userProfile.gradeLevel)) && (
            <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] font-semibold text-slate-600">
              {!isAnyTeacher && userProfile.gradeLevel && (
                <span className="rounded bg-teal-100 px-1.5 py-0.5 font-bold text-teal-800">
                  {getGradeLabel(userProfile.gradeLevel, lang)}
                </span>
              )}
              {userProfile.school && (
                <span className="inline-flex max-w-[180px] items-center gap-1 truncate">
                  <School className="h-2.5 w-2.5 shrink-0 text-slate-500" aria-hidden="true" />
                  <span className="truncate">{formatSchoolLocation(userProfile, lang)}</span>
                </span>
              )}
            </div>
          )}
        </div>
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Vertical Sidebar Menu */}
      {desktopOpen && (
        <aside className="hidden w-60 shrink-0 flex-col border-r border-slate-200 bg-white p-4 lg:flex">
          <div className="sticky top-20 flex flex-1 flex-col">
            {renderLinks(false, true)}
          </div>
        </aside>
      )}

      {/* Mobile Vertical Drawer Menu */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-slate-900/40"
            aria-hidden="true"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-teal-700 text-white shadow-xs">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                </div>
                <span className="font-display text-base font-bold text-slate-900">
                  {copy.brand}
                </span>
              </div>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label={lang === 'uz' ? 'Menyuni yopish' : 'Close menu'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            {renderLinks(true, false)}
            {userSummary}
          </aside>
        </div>
      )}
    </>
  );
}
