// Next.js API route to proxy authentication requests and bypass CORS
export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    console.log('🔗 Proxying auth request to Keycloak...');
    
    // Forward the request to the actual Keycloak server
    const response = await fetch('http://192.168.254.36:8080/realms/intelli-claim/protocol/openid-connect/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(req.body),
    });

    const data = await response.json();
    
    if (!response.ok) {
      console.error('❌ Keycloak error:', data);
      return res.status(response.status).json(data);
    }

    console.log('✅ Authentication successful');
    res.status(200).json(data);
    
  } catch (error) {
    console.error('❌ Proxy error:', error);
    res.status(500).json({ 
      error: 'Authentication server unavailable',
      details: error.message 
    });
  }
}
