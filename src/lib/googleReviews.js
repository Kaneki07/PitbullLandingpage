const PLACES_ENDPOINT = 'https://places.googleapis.com/v1/places';

const FIELDS = [
  'displayName',
  'rating',
  'userRatingCount',
  'reviews',
  'googleMapsUri',
].join(',');

function getInitials(name) {
  return name
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export async function getGoogleReviews({ placeId, apiKey, language = 'es' } = {}) {
  if (!placeId || !apiKey) return null;

  const url = `${PLACES_ENDPOINT}/${encodeURIComponent(placeId)}?languageCode=${language}&fields=${FIELDS}`;

  try {
    const response = await fetch(url, {
      headers: {
        'X-Goog-Api-Key': apiKey,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      console.warn(
        `[Google Reviews] La Places API respondió con estado ${response.status}.`
      );
      return null;
    }

    const data = await response.json();
    const reviews = Array.isArray(data.reviews) ? data.reviews : [];

    return {
      placeName: data.displayName?.text ?? '',
      rating: typeof data.rating === 'number' ? data.rating : null,
      total: typeof data.userRatingCount === 'number' ? data.userRatingCount : 0,
      mapsUrl: data.googleMapsUri ?? null,
      reviews: reviews
        .filter((review) => review.text?.text)
        .map((review) => {
          const name = review.authorAttribution?.displayName ?? 'Atleta';
          return {
            name,
            initials: getInitials(name),
            photo: review.authorAttribution?.photoUri ?? null,
            rating: review.rating ?? 5,
            quote: review.text.text,
            relativeTime: review.relativePublishTimeDescription ?? '',
          };
        }),
    };
  } catch (error) {
    console.warn('[Google Reviews] No se pudieron cargar las reseñas:', error.message);
    return null;
  }
}
