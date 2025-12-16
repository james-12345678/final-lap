const crypto = require('crypto');

// In-memory store for share tokens (in production, use a database)
const shareTokenStore = new Map();

const TOKEN_EXPIRY_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function generateShareToken() {
  return crypto.randomBytes(16).toString('hex');
}

function getUserIdFromAuth(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }

  const token = authHeader.slice(7);
  // In production, decode JWT and extract user ID
  // For now, we'll extract from localStorage auth_token via frontend
  return token;
}

exports.handler = async (event) => {
  // Only allow POST
  if (event.httpMethod !== 'POST') {
    return {
      statusCode: 405,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    // Get user ID from Authorization header
    const authHeader = event.headers.authorization;
    const userId = getUserIdFromAuth(authHeader);

    if (!userId) {
      return {
        statusCode: 401,
        body: JSON.stringify({ error: 'Unauthorized' }),
      };
    }

    // Generate unique share token
    const shareToken = generateShareToken();
    const now = Date.now();

    // Store token with user ID and expiry
    shareTokenStore.set(shareToken, {
      userId,
      createdAt: now,
      expiresAt: now + TOKEN_EXPIRY_MS,
    });

    // Create share link
    const baseUrl = event.headers.host?.startsWith('localhost')
      ? `http://${event.headers.host}`
      : `https://${event.headers.host}`;

    const shareLink = `${baseUrl}/share/${shareToken}`;

    return {
      statusCode: 200,
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ shareLink }),
    };
  } catch (error) {
    console.error('Error generating share link:', error);
    return {
      statusCode: 500,
      body: JSON.stringify({ error: 'Internal server error' }),
    };
  }
};

// Export for testing
module.exports.shareTokenStore = shareTokenStore;
module.exports.TOKEN_EXPIRY_MS = TOKEN_EXPIRY_MS;
