import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { getProjectAnalytics } from '../api/analytics';
import Navbar from '../components/Navbar';
import StatCard from '../components/ui/StatCard';

const ACTIVITY_ICON = {
  task_completed: '✓',
  comment_added: '💬',
};

const ProjectAnalytics = () => {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      const res = await getProjectAnalytics(id);
      setData(res.data);
      setLoading(false);
    };
    fetchAnalytics();
  }, [id]);

  if (loading || !data) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="p-8 text-text-secondary text-sm">Loading analytics...</div>
      </div>
    );
  }

  const { summary, weeklyActivity, monthlyActivity, teamContribution, activityFeed } = data;

  // Format weekly data for chart: show short weekday labels
  const weeklyChartData = weeklyActivity.map((d) => ({
    ...d,
    label: new Date(d.date).toLocaleDateString('en-US', { weekday: 'short' }),
  }));

  const monthlyChartData = monthlyActivity.map((m) => ({
    ...m,
    label: new Date(m.month + '-01').toLocaleDateString('en-US', { month: 'short' }),
  }));

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <div className="p-8 max-w-5xl mx-auto">
        <Link
          to={`/projects/${id}`}
          className="text-sm text-text-secondary hover:text-brand transition"
        >
          ← Back to Project
        </Link>

        <div className="eyebrow mt-4">Analytics</div>
        <h1 className="font-display text-3xl font-semibold tracking-tight mb-8">
          Project Overview
        </h1>

        {/* Bento-style summary grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="md:col-span-1 md:row-span-2">
            <StatCard
              label="Productivity Score"
              value={summary.productivityScore}
              suffix="/ 100"
              large
              accent
            />
          </div>
          <StatCard label="Completion Rate" value={summary.completionRate} suffix="%" />
          <StatCard label="Total Tasks" value={summary.totalTasks} />
          <StatCard label="Weekly Growth" value={`${summary.weeklyGrowth >= 0 ? '+' : ''}${summary.weeklyGrowth}`} suffix="%" />
          <StatCard label="Active Days" value={summary.activeDays} />
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
          <div className="bg-surface border border-border rounded-2xl p-5 shadow-sm">
            <div className="eyebrow">Weekly Activity</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weeklyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }}
                  axisLine={false}
                  tickLine={false}
                  width={24}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid var(--color-border)',
                    fontSize: 13,
                  }}
                />
                <Bar dataKey="completed" fill="var(--color-brand)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-surface border border-border rounded-2xl p-5 shadow-sm">
            <div className="eyebrow">Monthly Activity</div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={monthlyChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 12, fill: 'var(--color-text-secondary)' }}
                  axisLine={false}
                  tickLine={false}
                  width={24}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid var(--color-border)',
                    fontSize: 13,
                  }}
                />
                <Bar dataKey="completed" fill="var(--color-brand-dark)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Team contribution + Activity feed */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-surface border border-border rounded-2xl p-5 shadow-sm">
            <div className="eyebrow">Team Contribution</div>
            {teamContribution.length === 0 ? (
              <p className="text-sm text-text-secondary">No assigned tasks yet</p>
            ) : (
              <div className="space-y-4 mt-2">
                {teamContribution.map((member) => {
                  const pct =
                    member.totalAssigned === 0
                      ? 0
                      : Math.round((member.completed / member.totalAssigned) * 100);
                  return (
                    <div key={member._id}>
                      <div className="flex justify-between text-sm mb-1.5">
                        <span className="font-medium">{member.name}</span>
                        <span className="font-mono text-xs text-text-secondary">
                          {member.completed}/{member.totalAssigned}
                        </span>
                      </div>
                      <div className="w-full h-1.5 bg-background rounded-full overflow-hidden">
                        <div
                          className="h-full bg-brand rounded-full transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-surface border border-border rounded-2xl p-5 shadow-sm">
            <div className="eyebrow">Recent Activity</div>
            {activityFeed.length === 0 ? (
              <p className="text-sm text-text-secondary">No activity yet</p>
            ) : (
              <div className="space-y-3 mt-2">
                {activityFeed.map((item, i) => (
                  <div key={i} className="flex gap-3 text-sm">
                    <span className="text-brand">{ACTIVITY_ICON[item.type] || '•'}</span>
                    <div>
                      <p className="text-text-primary">{item.message}</p>
                      <p className="font-mono text-xs text-text-secondary">
                        {new Date(item.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectAnalytics;