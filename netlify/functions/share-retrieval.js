const { shareTokenStore, TOKEN_EXPIRY_MS } = require('./share-twin');

exports.handler = async (event) => {
  // Only allow GET
  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    const token = event.path.split('/').pop();

    if (!token) {
      return {
        statusCode: 400,
        body: JSON.stringify({ error: 'Invalid token' }),
      };
    }

    // Retrieve token data from store
    const tokenData = shareTokenStore.get(token);

    if (!tokenData) {
      return {
        statusCode: 404,
        body: JSON.stringify({ error: 'Share link not found' }),
      };
    }

    // Check if token has expired
    if (Date.now() > tokenData.expiresAt) {
      shareTokenStore.delete(token);
      return {
        statusCode: 410,
        body: JSON.stringify({ error: 'Share link has expired' }),
      };
    }

    // In production, fetch user's reflection/twin data from the backend using userId
    // For now, return mock data structure that matches the Share page expectations
    // The actual implementation would call the backend API to get real user data
    const sharedData = {
      name: 'User Twin',
      personality:
        'A thoughtful and innovative professional who enjoys solving complex problems and collaborating with others. Passionate about learning and continuous self-improvement.',
      skills: [
        'Problem Solving',
        'Team Leadership',
        'Strategic Planning',
        'Communication',
        'Project Management',
        'Data Analysis',
      ],
      mood: 'Inspired',
      description:
        'This is my AI Twin - a digital representation of my personality, skills, and values trained on my personal knowledge and experiences.',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=400&fit=crop',
    };

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(sharedData),
    };
  } catch (error) {
    console.error('Error retrieving shared data:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};
