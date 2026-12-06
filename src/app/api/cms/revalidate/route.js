import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';
import { CMS_TAGS } from '@/lib/cmsDefaults';

const ALLOWED_TAGS = new Set(Object.values(CMS_TAGS));

export async function POST(request) {
  try {
    const body = await request.json().catch(() => ({}));
    const requestedTags = Array.isArray(body?.tags) ? body.tags : [];
    const tagsToRevalidate =
      requestedTags.length > 0
        ? requestedTags.filter((t) => ALLOWED_TAGS.has(t))
        : Object.values(CMS_TAGS);

    for (const tag of tagsToRevalidate) {
      // Next.js 16 immediate expiration so admin edits appear right away
      revalidateTag(tag, { expire: 0 });
    }

    // Revalidate the public layout and all public routes to clear any route-level cache
    revalidatePath('/', 'layout');
    const corePaths = [
      '/',
      '/programs',
      '/our-story',
      '/contact',
      '/donate',
      '/join-us',
      '/projects',
      '/events',
      '/shelters',
      '/privacy-policy',
      '/terms',
    ];
    for (const p of corePaths) {
      revalidatePath(p);
    }

    if (Array.isArray(body?.paths)) {
      for (const p of body.paths) {
        if (typeof p === 'string' && p.startsWith('/')) {
          revalidatePath(p);
        }
      }
    }

    return NextResponse.json({
      revalidated: true,
      tags: tagsToRevalidate,
      now: Date.now(),
    });
  } catch (error) {
    console.error('CMS revalidation failed:', error);
    return NextResponse.json(
      { revalidated: false, error: 'Failed to revalidate CMS cache' },
      { status: 500 }
    );
  }
}
