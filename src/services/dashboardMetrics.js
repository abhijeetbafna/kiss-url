const formatDateKey = (date) => date.toISOString().slice(0, 10);

export const getDashboardMetrics = (links, now = new Date()) => {
  const todayKey = formatDateKey(now);
  const activityByDate = new Map();
  const totalsByLink = [];
  let totalClicks = 0;
  let todayClicks = 0;
  let protectedLinks = 0;
  let routedLinks = 0;

  for (const link of links) {
    const clicks = Math.max(0, Number(link.clicks) || 0);
    totalClicks += clicks;
    if (link.protection?.isPasswordProtected) protectedLinks += 1;
    if (link.routing?.enabled) routedLinks += 1;
    totalsByLink.push({ id: link.id, slug: link.slug, title: link.title, clicks });

    for (const entry of link.analytics?.clickHistory || []) {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.date || '')) continue;
      const count = Math.max(0, Number(entry.clicks) || 0);
      activityByDate.set(entry.date, (activityByDate.get(entry.date) || 0) + count);
      if (entry.date === todayKey) todayClicks += count;
    }
  }

  const weeklyActivity = Array.from({ length: 7 }, (_, index) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 6 + index));
    const key = formatDateKey(date);
    return {
      date: key,
      label: date.toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' }),
      clicks: activityByDate.get(key) || 0
    };
  });

  return {
    totalLinks: links.length,
    totalClicks,
    todayClicks,
    protectedLinks,
    routedLinks,
    weeklyActivity,
    topLinks: totalsByLink.sort((left, right) => right.clicks - left.clicks).slice(0, 4)
  };
};
