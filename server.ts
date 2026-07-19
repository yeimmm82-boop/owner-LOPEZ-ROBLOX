/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

// Load environment variables
dotenv.config();

const app = express();
const PORT = 3000;
const PREFERENCES_FILE = path.join(process.cwd(), 'user_preferences.json');

// Middleware to parse JSON
app.use(express.json());

// Helper to read preferences
const getPreferences = () => {
  try {
    if (fs.existsSync(PREFERENCES_FILE)) {
      const data = fs.readFileSync(PREFERENCES_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error reading preferences database:', error);
  }
  return {};
};

// Helper to save preferences
const savePreferences = (data: any) => {
  try {
    fs.writeFileSync(PREFERENCES_FILE, JSON.stringify(data, null, 2), 'utf-8');
  } catch (error) {
    console.error('Error saving preferences database:', error);
  }
};

// In-memory OAuth state tracker to store PKCE code_verifier and state securely
const oauthStates = new Map<string, { codeVerifier: string; redirectUri: string }>();

// Generates base64url encoded strings for PKCE
const generateBase64Url = (bytes: Buffer) => {
  return bytes.toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=/g, '');
};

const generateCodeVerifier = () => {
  return generateBase64Url(crypto.randomBytes(32));
};

const generateCodeChallenge = (verifier: string) => {
  const hash = crypto.createHash('sha256').update(verifier).digest();
  return generateBase64Url(hash);
};

// ==========================================
// 1. ROBLOX OAUTH 2.0 AUTHENTICATION ROUTES
// ==========================================

// Endpoint to generate and retrieve the Roblox OAuth 2.0 authorization URL
app.get('/api/auth/url', (req, res) => {
  const clientId = process.env.ROBLOX_CLIENT_ID || process.env.CLIENT_ID;
  const clientSecret = process.env.ROBLOX_CLIENT_SECRET || process.env.CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    return res.status(400).json({
      error: 'CREDENTIALS_MISSING',
      message: 'Las credenciales de Roblox OAuth (CLIENT_ID y CLIENT_SECRET) no están configuradas en el servidor.',
      appUrl: process.env.APP_URL || `${req.protocol}://${req.get('host')}`
    });
  }

  // Generate state and PKCE verifier/challenge
  const state = crypto.randomBytes(16).toString('hex');
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = generateCodeChallenge(codeVerifier);

  // Retrieve redirect uri sent by client or use APP_URL env
  const clientRedirectUri = req.query.redirectUri as string;
  const redirectUri = clientRedirectUri || (process.env.APP_URL ? `${process.env.APP_URL}/auth/callback` : `${req.protocol}://${req.get('host')}/auth/callback`);

  // Store PKCE verifier linked to state
  oauthStates.set(state, { codeVerifier, redirectUri });

  // Cleanup old states after 10 minutes
  setTimeout(() => {
    oauthStates.delete(state);
  }, 10 * 60 * 1000);

  // Construct official Roblox OAuth 2.0 URL
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'code',
    scope: 'openid profile',
    state: state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256'
  });

  const authUrl = `https://apis.roblox.com/oauth/v1/authorize?${params.toString()}`;
  res.json({ url: authUrl });
});

// OAuth Callback Handler
app.get(['/auth/callback', '/auth/callback/'], async (req, res) => {
  const { code, state, error, error_description } = req.query;

  if (error) {
    return res.send(`
      <html>
        <body style="font-family: sans-serif; background: #0f172a; color: #f8fafc; text-align: center; padding: 50px;">
          <h1 style="color: #ef4444;">Error de Autenticación</h1>
          <p>${error_description || error}</p>
          <button onclick="window.close()" style="background: #ef4444; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-weight: bold; margin-top: 20px;">Cerrar Ventana</button>
        </body>
      </html>
    `);
  }

  if (!code || !state) {
    return res.status(400).send('Código o Estado faltante en el callback de OAuth.');
  }

  // Retrieve verifier
  const stateData = oauthStates.get(state as string);
  if (!stateData) {
    return res.status(400).send('Estado inválido o caducado en la solicitud de OAuth.');
  }

  oauthStates.delete(state as string);
  const { codeVerifier, redirectUri } = stateData;

  const clientId = process.env.ROBLOX_CLIENT_ID || process.env.CLIENT_ID;
  const clientSecret = process.env.ROBLOX_CLIENT_SECRET || process.env.CLIENT_SECRET;

  try {
    // Exchange Auth Code for tokens
    const tokenResponse = await fetch('https://apis.roblox.com/oauth/v1/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        client_id: clientId!,
        client_secret: clientSecret!,
        grant_type: 'authorization_code',
        code: code as string,
        code_verifier: codeVerifier,
        redirect_uri: redirectUri
      }).toString()
    });

    if (!tokenResponse.ok) {
      const errorText = await tokenResponse.text();
      throw new Error(`Roblox token exchange failed: ${tokenResponse.status} - ${errorText}`);
    }

    const tokens = await tokenResponse.json();

    // Fetch User Information using Access Token
    const userinfoResponse = await fetch('https://apis.roblox.com/oauth/v1/userinfo', {
      headers: {
        'Authorization': `Bearer ${tokens.access_token}`
      }
    });

    if (!userinfoResponse.ok) {
      const errorText = await userinfoResponse.text();
      throw new Error(`Roblox userinfo retrieval failed: ${userinfoResponse.status} - ${errorText}`);
    }

    const userinfo = await userinfoResponse.json();

    // Render Success Page with postMessage to send user info back to app
    res.send(`
      <html>
        <body style="font-family: sans-serif; background: #0f172a; color: #f8fafc; text-align: center; padding: 50px; display: flex; flex-direction: column; align-items: center; justify-content: center; height: 80vh;">
          <div style="background: #1e293b; border: 1px solid #334155; padding: 40px; border-radius: 20px; box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.3); max-width: 400px; width: 100%;">
            <div style="font-size: 50px; margin-bottom: 20px;">🎉</div>
            <h1 style="color: #10b981; font-size: 24px; margin-bottom: 10px; font-weight: 800; letter-spacing: -0.5px;">¡Conexión Exitosa!</h1>
            <p style="color: #94a3b8; font-size: 14px; line-height: 1.5; margin-bottom: 30px;">
              Has iniciado sesión correctamente como <strong style="color: #f1f5f9;">@${userinfo.preferred_username || userinfo.name}</strong> en owner LOPEZ ROBLOX.
            </p>
            <div style="display: inline-block; width: 20px; height: 20px; border: 3px solid #64748b; border-top-color: #10b981; border-radius: 50%; animation: spin 1s linear infinite; margin-bottom: 15px;"></div>
            <p style="color: #64748b; font-size: 11px;">Esta ventana se cerrará automáticamente...</p>
          </div>
          
          <script>
            style = document.createElement('style');
            style.innerHTML = '@keyframes spin { to { transform: rotate(360deg); } }';
            document.head.appendChild(style);

            if (window.opener) {
              window.opener.postMessage({
                type: 'OAUTH_AUTH_SUCCESS',
                user: {
                  id: ${JSON.stringify(userinfo.sub)},
                  username: ${JSON.stringify(userinfo.preferred_username || userinfo.name)},
                  displayName: ${JSON.stringify(userinfo.nickname || userinfo.display_name)},
                  createdAt: ${JSON.stringify(userinfo.created_at)},
                  profileUrl: ${JSON.stringify(userinfo.profile)},
                  accessToken: ${JSON.stringify(tokens.access_token)}
                }
              }, '*');
              setTimeout(() => {
                window.close();
              }, 1000);
            } else {
              window.location.href = '/';
            }
          </script>
        </body>
      </html>
    `);

  } catch (err: any) {
    console.error('OAuth token exchange error:', err);
    res.status(500).send(`
      <html>
        <body style="font-family: sans-serif; background: #0f172a; color: #f8fafc; text-align: center; padding: 50px;">
          <h1 style="color: #ef4444;">Fallo en Intercambio de Tokens</h1>
          <p style="color: #94a3b8; max-width: 600px; margin: 20px auto; font-family: monospace; background: #1e293b; padding: 15px; border-radius: 8px; text-align: left; font-size: 12px; white-space: pre-wrap;">
            ${err.message || err}
          </p>
          <button onclick="window.close()" style="background: #ef4444; color: white; border: none; padding: 10px 20px; border-radius: 8px; cursor: pointer; font-weight: bold; margin-top: 20px;">Cerrar Ventana</button>
        </body>
      </html>
    `);
  }
});

// ==========================================
// 2. USER PREFERENCES DATABASE ENDPOINTS
// ==========================================

app.get('/api/user/preferences/:userId', (req, res) => {
  const { userId } = req.params;
  const prefs = getPreferences();
  const userPrefs = prefs[userId] || {
    theme: 'dark',
    favoriteGames: [],
    customNotes: '',
    customBio: '',
    customStatus: '¡Explorando owner LOPEZ ROBLOX!'
  };
  res.json(userPrefs);
});

app.post('/api/user/preferences/:userId', (req, res) => {
  const { userId } = req.params;
  const newPrefs = req.body;
  const prefs = getPreferences();
  
  prefs[userId] = {
    ...(prefs[userId] || {}),
    ...newPrefs
  };
  
  savePreferences(prefs);
  res.json({ success: true, preferences: prefs[userId] });
});

// ==========================================
// 3. ROBLOX PUBLIC APIS PROXY ROUTERS
// ==========================================

// Wrapper helper to fetch from Roblox and handle errors gracefully
const fetchRoblox = async (url: string, options: RequestInit = {}) => {
  try {
    const res = await fetch(url, options);
    if (!res.ok) {
      const errorText = await res.text();
      return { 
        success: false, 
        status: res.status, 
        error: errorText || `HTTP error ${res.status}` 
      };
    }
    const data = await res.json();
    return { success: true, data };
  } catch (error: any) {
    return { 
      success: false, 
      error: error.message || String(error) 
    };
  }
};

// Users API - Search
app.get('/api/roblox/users/search', async (req, res) => {
  const { keyword } = req.query;
  if (!keyword) return res.status(400).json({ error: 'Keyword required' });
  
  const result = await fetchRoblox(`https://users.roblox.com/v1/users/search?keyword=${encodeURIComponent(keyword as string)}&limit=10`);
  if (!result.success) return res.status(result.status || 500).json({ error: result.error });
  res.json(result.data);
});

// Users API - Get Info
app.get('/api/roblox/users/:userId', async (req, res) => {
  const { userId } = req.params;
  const result = await fetchRoblox(`https://users.roblox.com/v1/users/${userId}`);
  if (!result.success) return res.status(result.status || 500).json({ error: result.error });
  res.json(result.data);
});

// Avatar API - Currently wearing
app.get('/api/roblox/avatar/:userId/currently-wearing', async (req, res) => {
  const { userId } = req.params;
  const result = await fetchRoblox(`https://avatar.roblox.com/v1/users/${userId}/currently-wearing`);
  if (!result.success) return res.status(result.status || 500).json({ error: result.error });
  res.json(result.data);
});

// Avatar API - Avatar details
app.get('/api/roblox/avatar/:userId', async (req, res) => {
  const { userId } = req.params;
  const result = await fetchRoblox(`https://avatar.roblox.com/v1/users/${userId}/avatar`);
  if (!result.success) return res.status(result.status || 500).json({ error: result.error });
  res.json(result.data);
});

// Friends API
app.get('/api/roblox/friends/:userId', async (req, res) => {
  const { userId } = req.params;
  const result = await fetchRoblox(`https://friends.roblox.com/v1/users/${userId}/friends`);
  if (!result.success) return res.status(result.status || 500).json({ error: result.error });
  res.json(result.data);
});

// Groups API
app.get('/api/roblox/groups/:userId', async (req, res) => {
  const { userId } = req.params;
  const result = await fetchRoblox(`https://groups.roblox.com/v1/users/${userId}/groups/roles`);
  if (!result.success) return res.status(result.status || 500).json({ error: result.error });
  res.json(result.data);
});

// Badges API
app.get('/api/roblox/badges/:userId', async (req, res) => {
  const { userId } = req.params;
  const limit = req.query.limit || '10';
  const result = await fetchRoblox(`https://badges.roblox.com/v1/users/${userId}/badges?limit=${limit}&sortOrder=Desc`);
  if (!result.success) return res.status(result.status || 500).json({ error: result.error });
  res.json(result.data);
});

// Premium Features API
app.get('/api/roblox/premium/:userId', async (req, res) => {
  const { userId } = req.params;
  const result = await fetchRoblox(`https://premiumfeatures.roblox.com/v1/users/${userId}/validate-membership`);
  if (!result.success) return res.status(result.status || 500).json({ error: result.error });
  res.json(result.data);
});

// Economy API Placeholder - Explains privacy restrictions
app.get('/api/roblox/economy/:userId', (req, res) => {
  res.json({
    success: false,
    message: "El saldo de Robux e historial de transacciones de Roblox no están disponibles mediante las APIs públicas externas por estrictos motivos de seguridad y privacidad oficial de la plataforma Roblox."
  });
});

// Localization API - Mock/Fallback translation details
app.get('/api/roblox/localization/status', (req, res) => {
  res.json({
    languages: ['es', 'en', 'pt', 'fr'],
    default: 'es',
    apiStatus: 'Online (Doblaje e internacionalización integrada mediante owner LOPEZ)'
  });
});

// Notifications API Placeholder - Notice explaining restrictions
app.get('/api/roblox/notifications', (req, res) => {
  res.json({
    success: false,
    message: "La recepción de notificaciones en tiempo real del sistema oficial requiere la aplicación nativa o cookie de sesión autorizada, por lo cual no está disponible mediante las APIs públicas externas de Roblox."
  });
});

// Presence API
app.post('/api/roblox/presence', async (req, res) => {
  const { userIds } = req.body;
  if (!userIds || !Array.isArray(userIds)) {
    return res.status(400).json({ error: 'Array of userIds required' });
  }

  try {
    const response = await fetch('https://presence.roblox.com/v1/presence/users', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ userIds })
    });
    if (!response.ok) {
      const text = await response.text();
      return res.status(response.status).json({ error: text || 'Roblox Presence API failed' });
    }
    const data = await response.json();
    res.json(data);
  } catch (error: any) {
    res.status(500).json({ error: error.message || String(error) });
  }
});

// Inventory API
app.get('/api/roblox/inventory/:userId', async (req, res) => {
  const { userId } = req.params;
  const assetTypeId = req.query.assetTypeId || '8'; // 8 = Hats by default
  const limit = req.query.limit || '15';
  
  // Note: Inventory API in Roblox requires the user inventory to be PUBLIC to view via API.
  // Otherwise, it returns 403. We'll handle this beautifully.
  const result = await fetchRoblox(`https://inventory.roblox.com/v1/users/${userId}/assets/profile?assetTypeId=${assetTypeId}&limit=${limit}`);
  if (!result.success) {
    if (result.status === 403) {
      return res.status(403).json({
        error: 'INVENTORY_PRIVATE',
        message: 'El inventario de este usuario es privado. Configura tu inventario como público en Roblox para poder visualizarlo.'
      });
    }
    return res.status(result.status || 500).json({ error: result.error });
  }
  res.json(result.data);
});

// Catalog API - Search official Roblox catalog items
app.get('/api/roblox/catalog/search', async (req, res) => {
  const { keyword, category, limit } = req.query;
  const queryLimit = limit || '24';
  const queryCategory = category || '1'; // 1 = Apparel/Clothing, etc.

  // Base parameters for Roblox Catalog Search API
  const params = new URLSearchParams({
    limit: queryLimit as string,
    category: queryCategory as string,
  });

  if (keyword) {
    params.append('keyword', keyword as string);
  }

  const result = await fetchRoblox(`https://catalog.roblox.com/v1/search/items?${params.toString()}`);
  if (!result.success) return res.status(result.status || 500).json({ error: result.error });
  res.json(result.data);
});

// Games API - Get Live game statistics
app.get('/api/roblox/games', async (req, res) => {
  const { universeIds } = req.query;
  if (!universeIds) return res.status(400).json({ error: 'universeIds required' });
  
  const result = await fetchRoblox(`https://games.roblox.com/v1/games?universeIds=${universeIds}`);
  if (!result.success) return res.status(result.status || 500).json({ error: result.error });
  res.json(result.data);
});

// Thumbnails API - Dynamic generic thumbnails router for all types
app.get('/api/roblox/thumbnails', async (req, res) => {
  const { type, ids, size, isCircular, format } = req.query;
  if (!type || !ids) return res.status(400).json({ error: 'type and ids are required' });

  const querySize = size || '150x150';
  const queryFormat = format || 'Png';
  const queryCircular = isCircular || 'false';

  let targetUrl = '';
  if (type === 'avatar') {
    targetUrl = `https://thumbnails.roblox.com/v1/users/avatar?userIds=${ids}&size=${querySize}&format=${queryFormat}&isCircular=${queryCircular}`;
  } else if (type === 'headshot') {
    targetUrl = `https://thumbnails.roblox.com/v1/users/avatar-headshot?userIds=${ids}&size=${querySize}&format=${queryFormat}&isCircular=${queryCircular}`;
  } else if (type === 'gameicon') {
    targetUrl = `https://thumbnails.roblox.com/v1/places/gameicons?placeIds=${ids}&size=${querySize}&format=${queryFormat}`;
  } else if (type === 'groupicon') {
    targetUrl = `https://thumbnails.roblox.com/v1/groups/icons?groupIds=${ids}&size=${querySize}&format=${queryFormat}`;
  } else if (type === 'asset') {
    targetUrl = `https://thumbnails.roblox.com/v1/assets?assetIds=${ids}&size=${querySize}&format=${queryFormat}`;
  } else {
    return res.status(400).json({ error: 'Invalid thumbnail type' });
  }

  const result = await fetchRoblox(targetUrl);
  if (!result.success) return res.status(result.status || 500).json({ error: result.error });
  res.json(result.data);
});


// ==========================================
// 4. VITE DEV SERVER & STATIC MIDDLEWARES
// ==========================================

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
