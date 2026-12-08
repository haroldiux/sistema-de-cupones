import { NextResponse } from 'next/server';
import { rewardService } from '@/application/reward-service';
import { handleApiError, requireSession } from '@/app/api/_utils';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  try {
    const session = await requireSession();
    const { id } = await context.params;
    let notes: string | null = null;
    try {
      const body = (await request.json()) as { notes?: string | null };
      notes = body.notes ?? null;
    } catch {
      // Optional JSON body
    }

    const result = rewardService.redeemRewardItem({
      userId: session.userId,
      rewardItemId: id,
      notes,
    });

    return NextResponse.json(result, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
