import { CalendarClock, CalendarDays, LayoutDashboard, LogOut, UserRound, Users, Wallet, type LucideIcon } from 'lucide-react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import Logo from '../../components/Logo'
import Avatar from '../../components/ui/Avatar'
import { getMentor } from '../../data/mentors'
import { DEMO_MENTOR_ID } from '../../lib/mentorSession'

const mentorNav: { to: string; label: string; short: string; Icon: LucideIcon; end?: boolean }[] = [
  { to: '/mentor-area', label: 'Beranda', short: 'Beranda', Icon: LayoutDashboard, end: true },
  { to: '/mentor-area/sesi', label: 'Sesi', short: 'Sesi', Icon: CalendarDays },
  { to: '/mentor-area/klien', label: 'Klien', short: 'Klien', Icon: Users },
  { to: '/mentor-area/ketersediaan', label: 'Ketersediaan', short: 'Jadwal', Icon: CalendarClock },
  { to: '/mentor-area/pendapatan', label: 'Pendapatan', short: 'Pendapatan', Icon: Wallet },
  { to: '/mentor-area/profil', label: 'Profil', short: 'Profil', Icon: UserRound },
]

/** Dashboard mentor: sidebar kiri (desktop), tab bawah (HP), header dengan identitas mentor di kanan atas. */
export default function MentorAreaLayout() {
  const mentor = getMentor(DEMO_MENTOR_ID)!

  return (
    <div className="min-h-dvh bg-muted/40 lg:grid lg:grid-cols-[240px_1fr]">
      {/* Sidebar desktop */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-border bg-card px-4 py-6 lg:flex">
        <Link to="/mentor-area" aria-label="Sorota Mentor, ke beranda" className="flex items-center gap-2 px-2">
          <Logo height={20} />
          <span className="rounded-md bg-primary-subtle px-1.5 py-0.5 text-caption font-semibold text-primary-darker">Mentor</span>
        </Link>
        <nav aria-label="Menu mentor" className="mt-8 flex flex-col gap-1">
          {mentorNav.map(({ to, label, Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex min-h-11 items-center gap-3 rounded-xl px-3 text-small transition-colors ${isActive ? 'bg-primary-subtle font-semibold text-primary-darker' : 'font-medium text-ink hover:bg-muted'}`
              }
            >
              <Icon size={18} aria-hidden /> {label}
            </NavLink>
          ))}
        </nav>
        <Link to="/" className="mt-auto flex min-h-11 items-center gap-3 rounded-xl px-3 text-small font-medium text-muted-foreground hover:bg-muted">
          <LogOut size={18} aria-hidden /> Keluar ke situs
        </Link>
      </aside>

      <div className="flex min-w-0 flex-col">
        {/* Header: judul area + identitas mentor di kanan atas */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-card/95 px-4 backdrop-blur sm:px-6">
          <Link to="/mentor-area" className="flex items-center gap-2 lg:hidden" aria-label="Sorota Mentor, ke beranda">
            <Logo height={18} />
            <span className="rounded-md bg-primary-subtle px-1.5 py-0.5 text-caption font-semibold text-primary-darker">Mentor</span>
          </Link>
          <p className="hidden text-small text-muted-foreground lg:block">Dashboard mentor</p>
          <Link to="/mentor-area/profil" className="flex items-center gap-2 rounded-full py-1 pr-1 pl-3 hover:bg-muted">
            <span className="hidden text-right sm:block">
              <span className="block text-small font-semibold text-ink">{mentor.name}</span>
              <span className="block text-caption text-muted-foreground">Mentor</span>
            </span>
            <Avatar name={mentor.name} size={36} tone={mentor.index} src={mentor.photo} pos={mentor.photoPos} />
          </Link>
        </header>

        <main id="konten" className="flex-1 px-4 pt-6 pb-28 sm:px-6 lg:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Tab bawah di HP */}
      <nav aria-label="Menu mentor" className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-6 border-t border-border bg-card/95 backdrop-blur lg:hidden">
        {mentorNav.map(({ to, short, Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium ${isActive ? 'text-primary-darker' : 'text-muted-foreground'}`}
          >
            <Icon size={20} aria-hidden />
            {short}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
