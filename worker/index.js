// Sinta Coffee Co. — serves the static site and /api/reviews (Google reviews, cached in KV).
//
// Secrets / vars (Cloudflare → Worker → Settings → Variables and secrets):
//   GOOGLE_PLACES_KEY  secret, Google Places API (New) key            — required
//   PLACE_ID           optional; otherwise looked up once from PLACE_QUERY and remembered
//   PLACE_QUERY        text used to find the listing (default "Sinta Coffee Co.")
//   MIN_RATING         lowest star rating shown on the site (default 4)

const CACHE_KEY = 'reviews:v1';
const PLACE_ID_KEY = 'place-id';
const FRESH_MS = 12 * 60 * 60 * 1000; // refetch from Google at most twice a day
const PLACES = 'https://places.googleapis.com/v1';

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/api/reviews') return reviewsResponse(env, ctx);
    return env.ASSETS.fetch(request);
  },

  // Daily cron keeps KV warm so visitors never wait on Google.
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(refresh(env).catch((err) => console.error('reviews refresh failed:', err.message)));
  },
};

async function reviewsResponse(env, ctx) {
  const cached = await env.REVIEWS.get(CACHE_KEY, 'json');

  if (cached) {
    const age = Date.now() - Date.parse(cached.fetchedAt);
    if (!(age < FRESH_MS)) {
      ctx.waitUntil(refresh(env).catch((err) => console.error('reviews refresh failed:', err.message)));
    }
    return json(publicView(cached, env), 200);
  }

  try {
    const fresh = await refresh(env);
    return json(publicView(fresh, env), 200);
  } catch (err) {
    console.error('reviews unavailable:', err.message);
    return json({ error: 'reviews_unavailable' }, 503, 60);
  }
}

async function refresh(env) {
  if (!env.GOOGLE_PLACES_KEY) throw new Error('GOOGLE_PLACES_KEY is not set');
  const placeId = await resolvePlaceId(env);

  const res = await fetch(`${PLACES}/places/${encodeURIComponent(placeId)}?languageCode=en`, {
    headers: {
      'X-Goog-Api-Key': env.GOOGLE_PLACES_KEY,
      'X-Goog-FieldMask': 'id,displayName,formattedAddress,rating,userRatingCount,googleMapsUri,reviews',
    },
  });
  if (!res.ok) throw new Error(`place details ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const p = await res.json();

  const data = {
    place: { id: p.id, name: p.displayName?.text ?? '', address: p.formattedAddress ?? '' },
    rating: typeof p.rating === 'number' ? p.rating : null,
    count: typeof p.userRatingCount === 'number' ? p.userRatingCount : null,
    mapsUrl: p.googleMapsUri ?? null,
    reviews: (p.reviews ?? []).map((r) => ({
      author: r.authorAttribution?.displayName ?? 'Google user',
      authorUrl: r.authorAttribution?.uri ?? null,
      rating: r.rating ?? null,
      text: (r.originalText?.text ?? r.text?.text ?? '').trim(),
      when: r.relativePublishTimeDescription ?? '',
      publishTime: r.publishTime ?? null,
    })),
    fetchedAt: new Date().toISOString(),
  };

  await env.REVIEWS.put(CACHE_KEY, JSON.stringify(data));
  return data;
}

async function resolvePlaceId(env) {
  if (env.PLACE_ID) return env.PLACE_ID;
  const remembered = await env.REVIEWS.get(PLACE_ID_KEY);
  if (remembered) return remembered;

  const res = await fetch(`${PLACES}/places:searchText`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': env.GOOGLE_PLACES_KEY,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress',
    },
    body: JSON.stringify({ textQuery: env.PLACE_QUERY || 'Sinta Coffee Co.', pageSize: 1 }),
  });
  if (!res.ok) throw new Error(`text search ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const id = (await res.json()).places?.[0]?.id;
  if (!id) throw new Error('no Google listing matched PLACE_QUERY');
  await env.REVIEWS.put(PLACE_ID_KEY, id);
  return id;
}

// What the page receives: only reviews with text, at or above MIN_RATING.
function publicView(data, env) {
  const min = Number(env.MIN_RATING ?? 4);
  return {
    place: data.place,
    rating: data.rating,
    count: data.count,
    mapsUrl: data.mapsUrl,
    reviews: data.reviews.filter((r) => r.text && (r.rating ?? 0) >= min),
    fetchedAt: data.fetchedAt,
  };
}

function json(body, status, maxAge = 900) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': `public, max-age=${maxAge}`,
    },
  });
}
