/**
 * Place ID & Google Maps URL Utilities
 */
export interface ExtractedMapData {
  placeName: string;
  latitude: number | null;
  longitude: number | null;
  directPlaceId: string | null;
}

export function parseGoogleMapsUrl(urlStr: string): ExtractedMapData {
  const result: ExtractedMapData = {
    placeName: '',
    latitude: null,
    longitude: null,
    directPlaceId: null,
  };

  try {
    const decodedUrl = decodeURIComponent(urlStr);

    // 1. Check for direct ChIJ Place ID in URL query or path
    const chijMatch = decodedUrl.match(/(ChIJ[a-zA-Z0-9_-]{20,})/);
    if (chijMatch && chijMatch[1]) {
      result.directPlaceId = chijMatch[1];
    }

    // 2. Extract Place Name from /maps/place/Name
    const placeNameMatch = decodedUrl.match(/\/maps\/place\/([^/@?]+)/);
    if (placeNameMatch && placeNameMatch[1]) {
      result.placeName = placeNameMatch[1].replace(/\+/g, ' ').trim();
    }

    // 3. Extract Coordinates from !3d{lat}!4d{lng}
    const dataCoordsMatch = decodedUrl.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/);
    if (dataCoordsMatch && dataCoordsMatch[1] && dataCoordsMatch[2]) {
      result.latitude = parseFloat(dataCoordsMatch[1]);
      result.longitude = parseFloat(dataCoordsMatch[2]);
    } else {
      // Fallback coordinate match @lat,lng
      const urlCoordsMatch = decodedUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
      if (urlCoordsMatch && urlCoordsMatch[1] && urlCoordsMatch[2]) {
        result.latitude = parseFloat(urlCoordsMatch[1]);
        result.longitude = parseFloat(urlCoordsMatch[2]);
      }
    }
  } catch (err) {
    // Ignore parse errors
  }

  return result;
}

/**
 * Format Google Maps Review URL from Place ID or direct review URL
 */
export function formatGoogleReviewUrl(input: string): { placeId: string; destinationUrl: string; isValid: boolean } {
  if (!input) return { placeId: '', destinationUrl: '', isValid: false };
  const trimmed = input.trim();

  // 1. Direct ChIJ... Place ID
  const chijMatch = trimmed.match(/(ChIJ[a-zA-Z0-9_-]{20,})/);
  if (chijMatch && chijMatch[1]) {
    const pid = chijMatch[1];
    return {
      placeId: pid,
      destinationUrl: `https://search.google.com/local/writereview?placeid=${pid}`,
      isValid: true,
    };
  }

  // 2. placeid= query parameter
  const placeIdParam = trimmed.match(/placeid=([a-zA-Z0-9_-]+)/i);
  if (placeIdParam && placeIdParam[1]) {
    const pid = placeIdParam[1];
    return {
      placeId: pid,
      destinationUrl: `https://search.google.com/local/writereview?placeid=${pid}`,
      isValid: true,
    };
  }

  // 3. Valid HTTP/HTTPS URL
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
    try {
      new URL(trimmed);
      return {
        placeId: '',
        destinationUrl: trimmed,
        isValid: true,
      };
    } catch {
      return { placeId: '', destinationUrl: '', isValid: false };
    }
  }

  return { placeId: '', destinationUrl: trimmed, isValid: false };
}
