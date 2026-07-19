import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSession } from '@/lib/auth';
import { ok, unauthorized, forbidden, serverError } from '@/lib/api-response';

export async function GET() {
  const user = await getSession();
  if (!user) return unauthorized();
  if (user.role !== 'ADMIN') return forbidden();

  try {
    // Aggregate stats
    const [
      totalUsers,
      activeUsers,
      totalScans,
      totalProjects,
      totalFindings,
      openFindings,
      scanAgg,
      last30DaysScans,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: 'ACTIVE' } }),
      prisma.aiScan.count({ where: { status: 'COMPLETED' } }),
      prisma.project.count(),
      prisma.aiFinding.count(),
      prisma.aiFinding.count({ where: { status: 'OPEN' } }),
      prisma.aiScan.aggregate({ _sum: { tokensUsed: true, cost: true }, _avg: { durationMs: true } }),
      prisma.aiScan.groupBy({
        by: ['scanType'],
        where: { createdAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
        _count: true,
      }),
    ]);

    // Scans by type
    const scansByType = await prisma.aiScan.groupBy({
      by: ['scanType'],
      _count: true,
    });

    // Findings by severity
    const findingsBySeverity = await prisma.aiFinding.groupBy({
      by: ['severity'],
      _count: true,
    });

    // Recent users (last 7 days signups)
    const recentUsers = await prisma.user.count({
      where: { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } },
    });

    // Daily scan counts for last 14 days
    const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
    const recentScans = await prisma.aiScan.findMany({
      where: { createdAt: { gte: fourteenDaysAgo } },
      select: { createdAt: true, scanType: true, cost: true, tokensUsed: true },
    });

    // Group by day
    const dailyScans: Record<string, { count: number; cost: number; tokens: number }> = {};
    for (const s of recentScans) {
      const day = s.createdAt.toISOString().slice(0, 10);
      if (!dailyScans[day]) dailyScans[day] = { count: 0, cost: 0, tokens: 0 };
      dailyScans[day].count++;
      dailyScans[day].cost += s.cost;
      dailyScans[day].tokens += s.tokensUsed;
    }

    return ok({
      totals: {
        users: totalUsers,
        activeUsers,
        recentUsers,
        scans: totalScans,
        projects: totalProjects,
        findings: totalFindings,
        openFindings,
      },
      costs: {
        totalTokens: scanAgg._sum.tokensUsed || 0,
        totalCost: scanAgg._sum.cost || 0,
        avgDurationMs: Math.round(scanAgg._avg.durationMs || 0),
      },
      breakdowns: {
        scansByType,
        findingsBySeverity,
        last30DaysScans,
        dailyScans: Object.entries(dailyScans)
          .sort(([a], [b]) => a.localeCompare(b))
          .map(([date, data]) => ({ date, ...data })),
      },
    });
  } catch (err) {
    console.error('Analytics error:', err);
    return serverError();
  }
}
