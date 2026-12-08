import { NextResponse } from 'next/server';
import { dashboardService } from '@/application/dashboard-service';
import { handleApiError, requireAdmin } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(): Promise<NextResponse> {
  try {
    await requireAdmin();
    const stats = dashboardService.getStats();
    return NextResponse.json({ stats });
  } catch (err) {
    return handleApiError(err);
  }
}
