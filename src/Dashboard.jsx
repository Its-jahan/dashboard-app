import React, { useEffect, useMemo, useState } from 'react';
import { supabase } from './lib/supabaseClient.js';
import './dashboard.css';

const MENU_ITEMS = [
  { label: 'Overview', icon: 'home' },
  { label: 'Projects', icon: 'grid' },
  { label: 'Team', icon: 'users' },
  { label: 'Calendar', icon: 'calendar' },
  { label: 'Tasks', icon: 'check' },
  { label: 'Files', icon: 'folder' },
  { label: 'Settings', icon: 'settings' },
];

const quickActions = [
  { label: 'New Project', description: 'Kick off a new initiative', accent: 'var(--accent-red)' },
  { label: 'Schedule Sync', description: 'Align the team this week', accent: 'var(--accent-purple)' },
  { label: 'Invite Member', description: 'Grow your workspace', accent: 'var(--accent-cyan)' },
];

const fallbackMetrics = {
  stats: [
    { label: 'Active Projects', value: 24, trend: '+12.5%', trendType: 'up' },
    { label: 'Tasks Completed', value: 356, trend: '+8.2%', trendType: 'up' },
    { label: 'Upcoming Meetings', value: 12, trend: '-3.1%', trendType: 'down' },
    { label: 'Team Satisfaction', value: '92%', trend: '+4.0%', trendType: 'up' },
  ],
  timeline: [
    { title: 'Design Review', time: '09:30 AM', status: 'In 45 min', color: 'var(--accent-purple)' },
    { title: 'Weekly Stand-up', time: '11:00 AM', status: 'Today', color: 'var(--accent-cyan)' },
    { title: 'Client Sync', time: '03:15 PM', status: 'Prep deck', color: 'var(--accent-red)' },
  ],
  tasks: [
    { title: 'Finalize onboarding flow', owner: 'Alex Johnson', progress: 82 },
    { title: 'QA payment integration', owner: 'Maria Garcia', progress: 64 },
    { title: 'Publish release notes', owner: 'Daniel Cho', progress: 48 },
  ],
  team: [
    { name: 'Alex Johnson', role: 'Product Manager' },
    { name: 'Maria Garcia', role: 'Lead Engineer' },
    { name: 'Daniel Cho', role: 'UX Designer' },
    { name: 'Priya Patel', role: 'QA Analyst' },
  ],
};

function Dashboard({ session }) {
  const [metrics, setMetrics] = useState(fallbackMetrics);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const loadMetrics = async () => {
      try {
        const [statsResponse, timelineResponse, tasksResponse, teamResponse] = await Promise.all([
          supabase.from('stats').select('*').order('order', { ascending: true }),
          supabase.from('timeline').select('*').order('position', { ascending: true }),
          supabase.from('tasks').select('*').order('progress', { ascending: false }),
          supabase.from('team_members').select('*').order('name', { ascending: true }),
        ]);

        if (!ignore) {
          setMetrics({
            stats: statsResponse.data?.map((item) => ({
              label: item.label,
              value: item.value,
              trend: item.trend,
              trendType: item.trend_type,
            })) ?? fallbackMetrics.stats,
            timeline: timelineResponse.data?.map((item) => ({
              title: item.title,
              time: item.event_time,
              status: item.status,
              color: item.color,
            })) ?? fallbackMetrics.timeline,
            tasks: tasksResponse.data?.map((item) => ({
              title: item.title,
              owner: item.owner,
              progress: item.progress,
            })) ?? fallbackMetrics.tasks,
            team: teamResponse.data?.map((item) => ({
              name: item.name,
              role: item.role,
            })) ?? fallbackMetrics.team,
          });
        }
      } catch (error) {
        console.error('Failed to load metrics from Supabase', error);
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    loadMetrics();

    return () => {
      ignore = true;
    };
  }, []);

  const initials = useMemo(() => {
    const email = session?.user?.email ?? '';
    const [first = '', second = ''] = email.replace(/@.*/, '').split(/[._-]/);
    return `${first?.[0] ?? 'U'}${second?.[0] ?? ''}`.toUpperCase();
  }, [session]);

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="sidebar__logo">
          <span className="sidebar__badge">✶</span>
          <div>
            <p className="sidebar__brand">StudioFlow</p>
            <p className="sidebar__plan">Product Ops</p>
          </div>
        </div>
        <nav className="sidebar__menu">
          {MENU_ITEMS.map((item, index) => (
            <button
              key={item.label}
              type="button"
              className={`sidebar__menu-item ${index === 0 ? 'is-active' : ''}`}
            >
              <span className={`icon icon--${item.icon}`} aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="sidebar__help">
          <div className="sidebar__help-icon">?</div>
          <div>
            <p className="sidebar__help-title">Need help?</p>
            <p className="sidebar__help-text">We’re here to guide you</p>
          </div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div>
            <h1>Good morning, {session?.user?.user_metadata?.full_name ?? 'Product Team'}</h1>
            <p>Stay on top of your projects with today’s overview.</p>
          </div>
          <div className="topbar__actions">
            <button className="topbar__cta" type="button">Create Report</button>
            <div className="topbar__profile">
              <span className="topbar__initials">{initials}</span>
              <button
                type="button"
                className="topbar__logout"
                onClick={() => supabase.auth.signOut()}
              >
                Sign out
              </button>
            </div>
          </div>
        </header>

        <section className="quick-actions">
          {quickActions.map((action) => (
            <article key={action.label} className="quick-card" style={{ '--accent': action.accent }}>
              <div className="quick-card__icon" aria-hidden="true">✺</div>
              <div>
                <h2>{action.label}</h2>
                <p>{action.description}</p>
              </div>
              <button type="button">Start</button>
            </article>
          ))}
        </section>

        <section className="stats-grid">
          {metrics.stats.map((stat) => (
            <article key={stat.label} className="stat-card">
              <p>{stat.label}</p>
              <h3>{stat.value}</h3>
              <span className={`trend trend--${stat.trendType}`}>{stat.trend}</span>
            </article>
          ))}
        </section>

        <section className="content-grid">
          <article className="panel">
            <header>
              <h2>Team pulse</h2>
              <span className="badge">Today</span>
            </header>
            <div className="pulse-chart">
              {[52, 64, 58, 76, 88, 72, 94, 86].map((value, index) => (
                <div key={value + index} className="pulse-bar">
                  <span style={{ height: `${value}%` }} />
                </div>
              ))}
            </div>
            <div className="pulse-footer">
              <div>
                <span className="dot dot--up" />
                <p>
                  Momentum
                  <strong> +12.2%</strong>
                </p>
              </div>
              <div>
                <span className="dot dot--down" />
                <p>
                  Workload
                  <strong> -3.8%</strong>
                </p>
              </div>
            </div>
          </article>

          <article className="panel">
            <header>
              <h2>Today’s schedule</h2>
              <button type="button">View calendar</button>
            </header>
            <ul className="timeline">
              {metrics.timeline.map((item) => (
                <li key={item.title}>
                  <span className="timeline__bullet" style={{ backgroundColor: item.color }} />
                  <div>
                    <p className="timeline__title">{item.title}</p>
                    <p className="timeline__meta">{item.time}</p>
                  </div>
                  <span className="timeline__status">{item.status}</span>
                </li>
              ))}
            </ul>
          </article>
        </section>

        <section className="content-grid">
          <article className="panel">
            <header>
              <h2>Tasks in progress</h2>
              <button type="button">See all</button>
            </header>
            <ul className="task-list">
              {metrics.tasks.map((task) => (
                <li key={task.title}>
                  <div>
                    <p className="task-title">{task.title}</p>
                    <p className="task-owner">{task.owner}</p>
                  </div>
                  <div className="task-progress">
                    <div className="task-progress__bar">
                      <span style={{ width: `${task.progress}%` }} />
                    </div>
                    <span className="task-progress__value">{task.progress}%</span>
                  </div>
                </li>
              ))}
            </ul>
          </article>

          <article className="panel">
            <header>
              <h2>Team</h2>
              <button type="button">Manage</button>
            </header>
            <ul className="team-list">
              {metrics.team.map((member) => (
                <li key={member.name}>
                  <div className="avatar" aria-hidden="true">
                    {member.name
                      .split(' ')
                      .map((chunk) => chunk[0])
                      .join('')}
                  </div>
                  <div>
                    <p className="member-name">{member.name}</p>
                    <p className="member-role">{member.role}</p>
                  </div>
                  <button type="button" className="member-action">
                    <span className="icon icon--chat" aria-hidden="true" />
                    Message
                  </button>
                </li>
              ))}
            </ul>
          </article>
        </section>

        <footer className="footer">
          <p>Synced securely with Supabase.</p>
          <p className="footer__timestamp">Last updated {loading ? 'just now…' : 'a moment ago'}</p>
        </footer>
      </main>
    </div>
  );
}

export default Dashboard;
