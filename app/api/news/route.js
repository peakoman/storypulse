export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get('query') || '';
  const timespan = searchParams.get('timespan') || '3month';
  const maxrecords = searchParams.get('maxrecords') || '15';

  if (!query.trim()) {
    return Response.json({ articles: [] });
  }

  const gdeltUrl = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodeURIComponent(query)}&mode=artlist&format=json&timespan=${timespan}&maxrecords=${maxrecords}&sort=DateDesc`;

  try {
    const response = await fetch(gdeltUrl, {
      headers: { 'User-Agent': 'StoryPulse/1.0' },
      next: { revalidate: 3600 }, // Cache for 1 hour
    });

    if (!response.ok) {
      throw new Error(`GDELT returned ${response.status}`);
    }

    const text = await response.text();

    // GDELT sometimes returns empty body for no results
    if (!text || text.trim() === '') {
      return Response.json({ articles: [] });
    }

    let data;
    try {
      data = JSON.parse(text);
    } catch {
      return Response.json({ articles: [] });
    }

    return Response.json(data);
  } catch (error) {
    console.error('GDELT API error:', error.message);
    // Return empty gracefully — UI falls back to mock data
    return Response.json(
      { articles: [], error: error.message },
      { status: 200 } // Return 200 so client handles fallback cleanly
    );
  }
}
