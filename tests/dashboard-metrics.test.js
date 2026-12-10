import test from 'node:test';
import assert from 'node:assert/strict';
import { getDashboardMetrics } from '../src/services/dashboardMetrics.js';

test('aggregates workspace counts and seven days of actual click history', () => {
  const now = new Date('2026-12-10T12:00:00.000Z');
  const links = [
    {
      id: 'one',
      slug: 'launch',
      clicks: 6,
      protection: { isPasswordProtected: true },
      routing: { enabled: true },
      analytics: {
        clickHistory: [
          { date: '2026-12-04', clicks: 3 },
          { date: '2026-12-10', clicks: 2 },
          { date: '2026-12-11', clicks: 8 },
          { date: 'not-a-date', clicks: 100 }
        ]
      }
    },
    {
      id: 'two',
      slug: 'about',
      clicks: 1,
      analytics: { clickHistory: [{ date: '2026-12-10', clicks: 1 }] }
    }
  ];

  const metrics = getDashboardMetrics(links, now);

  assert.equal(metrics.totalLinks, 2);
  assert.equal(metrics.totalClicks, 7);
  assert.equal(metrics.todayClicks, 3);
  assert.equal(metrics.protectedLinks, 1);
  assert.equal(metrics.routedLinks, 1);
  assert.equal(metrics.weeklyActivity.length, 7);
  assert.deepEqual(metrics.weeklyActivity.map(({ date, clicks }) => ({ date, clicks })), [
    { date: '2026-12-04', clicks: 3 },
    { date: '2026-12-05', clicks: 0 },
    { date: '2026-12-06', clicks: 0 },
    { date: '2026-12-07', clicks: 0 },
    { date: '2026-12-08', clicks: 0 },
    { date: '2026-12-09', clicks: 0 },
    { date: '2026-12-10', clicks: 3 }
  ]);
  assert.deepEqual(metrics.topLinks.map(({ slug }) => slug), ['launch', 'about']);
});

test('returns zero activity for an empty workspace without inventing clicks', () => {
  const metrics = getDashboardMetrics([], new Date('2026-12-10T12:00:00.000Z'));

  assert.equal(metrics.totalLinks, 0);
  assert.equal(metrics.totalClicks, 0);
  assert.equal(metrics.todayClicks, 0);
  assert.equal(metrics.topLinks.length, 0);
  assert.equal(metrics.weeklyActivity.every(({ clicks }) => clicks === 0), true);
});
