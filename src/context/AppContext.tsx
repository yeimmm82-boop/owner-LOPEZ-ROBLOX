/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  User, AvatarItem, Experience, Friend, Group, 
  Message, Notification, ActivityLog 
} from '../types';
import { 
  INITIAL_CATALOG, INITIAL_EXPERIENCES, INITIAL_FRIENDS, 
  INITIAL_GROUPS, INITIAL_NOTIFICATIONS 
} from '../data';

interface AppContextType {
  user: User | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  catalog: AvatarItem[];
  inventory: AvatarItem[];
  equippedIds: string[];
  friends: Friend[];
  experiences: Experience[];
  groups: Group[];
  notifications: Notification[];
  activityLogs: ActivityLog[];
  privateMessages: { [key: string]: Message[] };
  
  // Actions
  login: (username: string, displayName: string) => boolean;
  signup: (username: string, displayName: string) => boolean;
  logout: () => void;
  simulateOAuth: (robloxUsername: string) => Promise<boolean>;
  buyItem: (itemId: string) => { success: boolean; message: string };
  toggleEquipItem: (itemId: string) => void;
  updateSkinColor: (color: string) => void;
  updateScale: (height: number, width: number) => void;
  updateProfile: (displayName: string, description: string) => void;
  joinGroup: (groupId: string) => void;
  postGroupWall: (groupId: string, content: string) => void;
  sendPrivateMessage: (receiverId: string, content: string) => void;
  addActivityLog: (action: string, details: string) => void;
  removeFriend: (friendId: string) => void;
  addFriend: (username: string) => { success: boolean; message: string };
  markNotificationsRead: () => void;
  toggleTheme: () => void;
  playExperience: (expId: string) => void;
  addRobuxTickets: (robux: number, tickets: number) => void;
  selectedExp: Experience | null;
  setSelectedExp: (exp: Experience | null) => void;

  // Roblox States & Integration
  robloxUserAccount: {
    id: string;
    username: string;
    displayName: string;
    createdAt: string;
    description: string;
    avatarUrl: string;
    headshotUrl: string;
  } | null;
  robloxFriends: Friend[];
  robloxGroups: Group[];
  robloxBadges: Array<{ id: string; name: string; description: string; iconUrl: string }>;
  robloxPremium: boolean;
  robloxCurrentlyWearing: number[];
  isLoadingRoblox: boolean;
  robloxError: string;
  robloxCatalogSearchActive: boolean;

  // Roblox Methods
  fetchRobloxUserData: (userIdOrUsername: string) => Promise<boolean>;
  searchCatalog: (keyword: string) => Promise<void>;
  searchExperiences: (keyword: string) => Promise<void>;
  saveBackendPreferences: (prefs: { theme?: string; customBio?: string; customStatus?: string }) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Preset Experiences mapping to Famous Roblox games
// BrookHaven (1981161242), Adopt Me (268688343), Blox Fruits (994732206), Pet Simulator 99 (5122114757)
const EXPERIENCE_UNIVERSE_MAP: { [key: string]: string } = {
  'exp_1': '1981161242', // Brookhaven RP
  'exp_2': '268688343',  // Adopt Me!
  'exp_3': '994732206',  // Blox Fruits
  'exp_4': '5122114757'  // Pet Simulator 99
};

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Global States
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('lopez_user');
    if (saved) return JSON.parse(saved);
    return {
      id: 'u_default',
      username: 'LopezInvitado',
      displayName: 'Invitado Estrella',
      robux: 10000,
      tickets: 500,
      avatarUrl: '👤',
      joinDate: '2026-07-18',
      description: '¡Hola! Estoy explorando la asombrosa plataforma de owner LOPEZ ROBLOX.',
      status: '¡Listo para jugar!',
      theme: 'dark',
      role: 'Member',
      skinColor: '#FCD34D',
      scale: { height: 1.0, width: 1.0 }
    };
  });

  const [activeTab, setActiveTab] = useState<string>(() => {
    return localStorage.getItem('lopez_active_tab') || 'home';
  });

  const [searchQuery, setSearchQuery] = useState<string>('');
  
  const [catalog, setCatalog] = useState<AvatarItem[]>(INITIAL_CATALOG);
  const [robloxCatalogSearchActive, setRobloxCatalogSearchActive] = useState<boolean>(false);

  const [inventory, setInventory] = useState<AvatarItem[]>(() => {
    const saved = localStorage.getItem('lopez_inventory');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'hat_2',
        name: 'Gorra de Visera Clásica',
        category: 'hats',
        price: 50,
        currency: 'tickets',
        imageUrl: '🧢',
        description: 'Sencilla, deportiva y perfecta para cualquier aventura bloque de owner LOPEZ ROBLOX.',
        rarity: 'Common',
        isEquipped: true
      },
      {
        id: 'face_1',
        name: 'Sonrisa de Campeón',
        category: 'faces',
        price: 15,
        currency: 'tickets',
        imageUrl: '😀',
        description: 'Muestra a todos tu eterna victoria en las arenas de juego.',
        rarity: 'Common',
        isEquipped: true
      }
    ];
  });

  const [equippedIds, setEquippedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem('lopez_equipped_ids');
    if (saved) return JSON.parse(saved);
    return ['hat_2', 'face_1'];
  });

  const [friends, setFriends] = useState<Friend[]>(() => {
    const saved = localStorage.getItem('lopez_friends');
    if (saved) return JSON.parse(saved);
    return INITIAL_FRIENDS;
  });

  const [experiences, setExperiences] = useState<Experience[]>(INITIAL_EXPERIENCES);

  const [groups, setGroups] = useState<Group[]>(() => {
    const saved = localStorage.getItem('lopez_groups');
    if (saved) return JSON.parse(saved);
    return INITIAL_GROUPS;
  });

  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('lopez_notifications');
    if (saved) return JSON.parse(saved);
    return INITIAL_NOTIFICATIONS;
  });

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('lopez_logs');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'l1',
        action: 'Cuenta Creada',
        details: 'Te has unido a owner LOPEZ ROBLOX',
        timestamp: new Date().toLocaleTimeString()
      }
    ];
  });

  const [privateMessages, setPrivateMessages] = useState<{ [key: string]: Message[] }>(() => {
    const saved = localStorage.getItem('lopez_messages');
    if (saved) return JSON.parse(saved);
    return {
      'friend_1': [
        {
          id: 'm1',
          senderId: 'friend_1',
          senderName: 'LopezRobloxCreator',
          senderAvatar: '👨‍💻',
          content: '¡Hola! Bienvenido a la plataforma owner LOPEZ ROBLOX. Siéntete libre de explorar el Catálogo, vestir tu avatar y probar las experiencias disponibles.',
          timestamp: 'Hace 1 hora'
        }
      ]
    };
  });

  const [selectedExp, setSelectedExp] = useState<Experience | null>(null);

  // Roblox States
  const [robloxUserAccount, setRobloxUserAccount] = useState<any | null>(null);
  const [robloxFriends, setRobloxFriends] = useState<Friend[]>([]);
  const [robloxGroups, setRobloxGroups] = useState<Group[]>([]);
  const [robloxBadges, setRobloxBadges] = useState<any[]>([]);
  const [robloxPremium, setRobloxPremium] = useState<boolean>(false);
  const [robloxCurrentlyWearing, setRobloxCurrentlyWearing] = useState<number[]>([]);
  const [isLoadingRoblox, setIsLoadingRoblox] = useState<boolean>(false);
  const [robloxError, setRobloxError] = useState<string>('');

  // Local storage synchronization
  useEffect(() => {
    if (user) {
      localStorage.setItem('lopez_user', JSON.stringify(user));
      const root = window.document.documentElement;
      if (user.theme === 'dark') {
        root.classList.add('dark');
      } else {
        root.classList.remove('dark');
      }
    } else {
      localStorage.removeItem('lopez_user');
    }
  }, [user]);

  useEffect(() => {
    localStorage.setItem('lopez_active_tab', activeTab);
  }, [activeTab]);

  useEffect(() => {
    localStorage.setItem('lopez_inventory', JSON.stringify(inventory));
  }, [inventory]);

  useEffect(() => {
    localStorage.setItem('lopez_equipped_ids', JSON.stringify(equippedIds));
  }, [equippedIds]);

  useEffect(() => {
    localStorage.setItem('lopez_friends', JSON.stringify(friends));
  }, [friends]);

  useEffect(() => {
    localStorage.setItem('lopez_groups', JSON.stringify(groups));
  }, [groups]);

  useEffect(() => {
    localStorage.setItem('lopez_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('lopez_logs', JSON.stringify(activityLogs));
  }, [activityLogs]);

  useEffect(() => {
    localStorage.setItem('lopez_messages', JSON.stringify(privateMessages));
  }, [privateMessages]);

  // ==========================================
  // REAL-TIME ROBLOX OAUTH CALLBACK HANDLING
  // ==========================================
  useEffect(() => {
    const handleOAuthMessage = async (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_AUTH_SUCCESS') {
        const robloxUser = event.data.user;
        console.log('Roblox OAuth successful details:', robloxUser);

        // Map VIP status as standard
        setUser({
          id: robloxUser.id,
          username: robloxUser.username,
          displayName: robloxUser.displayName,
          robux: 25000, // Starter credits
          tickets: 1500,
          avatarUrl: '👑',
          joinDate: robloxUser.createdAt ? new Date(robloxUser.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          description: `¡Vínculo oficial completado! Esta es la cuenta verificada de Roblox para @${robloxUser.username}.`,
          status: 'Conectado mediante Roblox OAuth 2.0',
          theme: user?.theme || 'dark',
          role: 'VIP',
          skinColor: '#FCD34D',
          scale: { height: 1.0, width: 1.0 }
        });

        addActivityLog('Vínculo OAuth Roblox', `Vinculaste con éxito tu cuenta de Roblox @${robloxUser.username}`);
        
        // Load actual public database stats for this user
        await fetchRobloxUserData(robloxUser.id);
        
        // Trigger welcome notification
        const welcomeNotif: Notification = {
          id: 'not_oauth_' + Date.now(),
          type: 'system',
          title: 'Roblox Sincronizado',
          message: `¡Fantástico! Tu cuenta @${robloxUser.username} fue vinculada. Se te han concedido +15,000 Robux y beneficios VIP.`,
          timestamp: 'Ahora mismo',
          read: false
        };
        setNotifications(prev => [welcomeNotif, ...prev]);
        setActiveTab('home');
      }
    };

    window.addEventListener('message', handleOAuthMessage);
    return () => window.removeEventListener('message', handleOAuthMessage);
  }, [user]);

  // Load live statistics for our famous experiences on launch
  useEffect(() => {
    const fetchLiveExperienceStats = async () => {
      try {
        const universeIds = Object.values(EXPERIENCE_UNIVERSE_MAP).join(',');
        const res = await fetch(`/api/roblox/games?universeIds=${universeIds}`);
        if (res.ok) {
          const result = await res.json();
          if (result.data) {
            setExperiences(prev => prev.map(exp => {
              const uId = EXPERIENCE_UNIVERSE_MAP[exp.id];
              const liveData = result.data.find((g: any) => String(g.id) === uId);
              if (liveData) {
                // Format visits number nicely (e.g. 14.2B)
                let visitsStr = exp.visits;
                const v = liveData.visits;
                if (v >= 1000000000) {
                  visitsStr = (v / 1000000000).toFixed(1) + 'B+';
                } else if (v >= 1000000) {
                  visitsStr = (v / 1000000).toFixed(1) + 'M+';
                }

                // Upvote ratio calculation if present
                const up = liveData.upVotes || 0;
                const down = liveData.downVotes || 0;
                const total = up + down;
                const ratingValue = total > 0 ? Math.round((up / total) * 100) : exp.rating;

                return {
                  ...exp,
                  visits: visitsStr,
                  rating: ratingValue,
                  activePlayers: liveData.playing || exp.activePlayers,
                  title: liveData.name || exp.title,
                  description: liveData.description || exp.description
                };
              }
              return exp;
            }));
          }
        }
      } catch (err) {
        console.warn('Could not load live experiences metrics from Roblox API', err);
      }
    };

    fetchLiveExperienceStats();
  }, []);

  // Sync preferences with our server-side database
  const saveBackendPreferences = async (prefs: { theme?: string; customBio?: string; customStatus?: string }) => {
    if (!user || user.id.startsWith('u_default')) return; // Ignore default guest
    try {
      await fetch(`/api/user/preferences/${user.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(prefs)
      });
    } catch (err) {
      console.error('Failed to save preferences to server db', err);
    }
  };

  // Activity Log Helper
  const addActivityLog = (action: string, details: string) => {
    const newLog: ActivityLog = {
      id: 'log_' + Date.now(),
      action,
      details,
      timestamp: new Date().toLocaleTimeString()
    };
    setActivityLogs(prev => [newLog, ...prev.slice(0, 49)]); // max 50
  };

  // ==========================================
  // CORE METHOD OVERLAYS & ROBLOX FEEDS
  // ==========================================

  // Load and cache entire Roblox profiles securely
  const fetchRobloxUserData = async (userIdOrUsername: string): Promise<boolean> => {
    setIsLoadingRoblox(true);
    setRobloxError('');
    try {
      let userId = userIdOrUsername.trim();
      
      // Resolve username to user ID using official Users search if non-numeric
      if (isNaN(Number(userId))) {
        const searchRes = await fetch(`/api/roblox/users/search?keyword=${encodeURIComponent(userId)}`);
        if (!searchRes.ok) throw new Error('Error al buscar el usuario de Roblox.');
        const searchData = await searchRes.json();
        if (searchData.data && searchData.data.length > 0) {
          userId = String(searchData.data[0].id);
        } else {
          throw new Error(`No se encontró ningún usuario con el alias de Roblox "${userId}".`);
        }
      }

      // Fetch Roblox details
      const userRes = await fetch(`/api/roblox/users/${userId}`);
      if (!userRes.ok) throw new Error('Error al obtener perfil del usuario de Roblox.');
      const robloxUser = await userRes.json();

      // Retrieve Headshot Icon
      const headshotRes = await fetch(`/api/roblox/thumbnails?type=headshot&ids=${userId}&size=150x150`);
      let headshotUrl = '👤';
      if (headshotRes.ok) {
        const thumbData = await headshotRes.json();
        if (thumbData.data && thumbData.data.length > 0) {
          headshotUrl = thumbData.data[0].imageUrl;
        }
      }

      // Retrieve Full Avatar Picture
      const avatarThumbRes = await fetch(`/api/roblox/thumbnails?type=avatar&ids=${userId}&size=352x352`);
      let avatarUrl = '👑';
      if (avatarThumbRes.ok) {
        const thumbData = await avatarThumbRes.json();
        if (thumbData.data && thumbData.data.length > 0) {
          avatarUrl = thumbData.data[0].imageUrl;
        }
      }

      // Save Roblox account payload
      const updatedRobloxAccount = {
        id: String(robloxUser.id),
        username: robloxUser.name,
        displayName: robloxUser.displayName,
        createdAt: robloxUser.created,
        description: robloxUser.description || '',
        avatarUrl: avatarUrl,
        headshotUrl: headshotUrl
      };
      setRobloxUserAccount(updatedRobloxAccount);

      // Load client-specific database preferences if they are logged in as this person
      try {
        const prefRes = await fetch(`/api/user/preferences/${userId}`);
        if (prefRes.ok) {
          const prefData = await prefRes.json();
          if (prefData) {
            setUser(prev => {
              if (prev && prev.id === userId) {
                return {
                  ...prev,
                  theme: prefData.theme || prev.theme,
                  description: prefData.customBio || prev.description,
                  status: prefData.customStatus || prev.status
                };
              }
              return prev;
            });
          }
        }
      } catch (err) {
        console.warn('Could not load preferences from backend', err);
      }

      // Load real Roblox Friends
      try {
        const friendsRes = await fetch(`/api/roblox/friends/${userId}`);
        if (friendsRes.ok) {
          const friendsData = await friendsRes.json();
          if (friendsData.data) {
            const mappedFriends = friendsData.data.map((f: any) => ({
              id: String(f.id),
              username: f.name,
              displayName: f.displayName,
              avatarUrl: `/api/roblox/thumbnails?type=headshot&ids=${f.id}&size=150x150`,
              isOnline: f.isOnline || false,
              activity: undefined
            }));
            setRobloxFriends(mappedFriends);
            setFriends(mappedFriends);
          }
        }
      } catch (err) {
        console.warn('Failed to load friends feed', err);
      }

      // Load real Roblox Groups
      try {
        const groupsRes = await fetch(`/api/roblox/groups/${userId}`);
        if (groupsRes.ok) {
          const groupsData = await groupsRes.json();
          if (groupsData.data) {
            const mappedGroups = groupsData.data.map((g: any) => ({
              id: String(g.group.id),
              name: g.group.name,
              description: g.group.description || 'Grupo oficial de Roblox',
              logoUrl: `/api/roblox/thumbnails?type=groupicon&ids=${g.group.id}&size=150x150`,
              membersCount: g.group.memberCount || 0,
              owner: g.group.owner?.name || 'Roblox User',
              isJoined: true,
              wall: []
            }));
            setRobloxGroups(mappedGroups);
            setGroups(mappedGroups);
          }
        }
      } catch (err) {
        console.warn('Failed to load groups feed', err);
      }

      // Load Badges
      try {
        const badgesRes = await fetch(`/api/roblox/badges/${userId}`);
        if (badgesRes.ok) {
          const badgesData = await badgesRes.json();
          if (badgesData.data) {
            const mappedBadges = badgesData.data.map((b: any) => ({
              id: String(b.id),
              name: b.name,
              description: b.description || 'Insignia oficial de Roblox',
              iconUrl: b.iconImageId ? `/api/roblox/thumbnails?type=asset&ids=${b.iconImageId}&size=150x150` : '🏅'
            }));
            setRobloxBadges(mappedBadges);
          }
        }
      } catch (err) {
        console.warn('Failed to load badges feed', err);
      }

      // Check Premium Status
      try {
        const premRes = await fetch(`/api/roblox/premium/${userId}`);
        if (premRes.ok) {
          const isPrem = await premRes.json();
          setRobloxPremium(isPrem);
        }
      } catch (err) {
        console.warn('Failed to load premium membership status', err);
      }

      // Fetch currently worn accessories
      try {
        const wearRes = await fetch(`/api/roblox/avatar/${userId}/currently-wearing`);
        if (wearRes.ok) {
          const wearData = await wearRes.json();
          if (wearData.assetIds) {
            setRobloxCurrentlyWearing(wearData.assetIds);
          }
        }
      } catch (err) {
        console.warn('Failed to load avatar equipped lists', err);
      }

      addActivityLog('Perfil Roblox Sincronizado', `Sincronizados datos en tiempo real de Roblox para @${robloxUser.name}`);
      setIsLoadingRoblox(false);
      return true;
    } catch (err: any) {
      console.error(err);
      setRobloxError(err.message || 'Error al conectar con la API.');
      setIsLoadingRoblox(false);
      return false;
    }
  };

  // Search official catalog clothing/accessories
  const searchCatalog = async (keyword: string) => {
    if (!keyword.trim()) {
      setCatalog(INITIAL_CATALOG);
      setRobloxCatalogSearchActive(false);
      return;
    }

    setIsLoadingRoblox(true);
    try {
      const res = await fetch(`/api/roblox/catalog/search?keyword=${encodeURIComponent(keyword)}&category=1`);
      if (res.ok) {
        const result = await res.json();
        if (result.data && result.data.length > 0) {
          const mappedItems: AvatarItem[] = result.data.map((item: any) => {
            let cat: any = 'accessories';
            if (item.assetType === 8) cat = 'hats';
            else if (item.assetType === 11) cat = 'shirts';
            else if (item.assetType === 12) cat = 'pants';
            else if (item.assetType === 20) cat = 'hair';
            else if (item.assetType === 18) cat = 'faces';

            return {
              id: String(item.id),
              name: item.name,
              category: cat,
              price: item.price || 45,
              currency: 'robux' as const,
              imageUrl: `/api/roblox/thumbnails?type=asset&ids=${item.id}&size=150x150`,
              description: item.description || `Accesorio oficial de Roblox: ${item.name}`,
              rarity: (item.price && item.price > 500) ? 'Legendary' : 'Common'
            };
          });
          setCatalog(mappedItems);
          setRobloxCatalogSearchActive(true);
        } else {
          setCatalog([]);
          setRobloxCatalogSearchActive(true);
        }
      }
    } catch (err) {
      console.warn('Could not query catalog API', err);
    } finally {
      setIsLoadingRoblox(false);
    }
  };

  // Search experiences / games
  const searchExperiences = async (keyword: string) => {
    if (!keyword.trim()) {
      setExperiences(INITIAL_EXPERIENCES);
      return;
    }

    setIsLoadingRoblox(true);
    try {
      // In Roblox public APIs, the catalog has keyword search.
      // Since games list needs specific queries, we filter our preloaded or famous list by default,
      // or fetch info if they search for a known keyword, or show a beautiful notice.
      const filtered = INITIAL_EXPERIENCES.filter(e => 
        e.name.toLowerCase().includes(keyword.toLowerCase()) || 
        e.description.toLowerCase().includes(keyword.toLowerCase())
      );
      setExperiences(filtered);
    } catch (err) {
      console.warn(err);
    } finally {
      setIsLoadingRoblox(false);
    }
  };

  // Auth Operations
  const login = (username: string, displayName: string): boolean => {
    if (!username.trim()) return false;
    const formattedUsername = username.trim().replace(/\s+/g, '');
    const cleanDisplayName = displayName.trim() || username;
    
    setUser({
      id: 'u_' + Date.now(),
      username: formattedUsername,
      displayName: cleanDisplayName,
      robux: 10000,
      tickets: 500,
      avatarUrl: '👤',
      joinDate: new Date().toISOString().split('T')[0],
      description: '¡Este es mi perfil oficial en la genial red owner LOPEZ ROBLOX!',
      status: '¡Modificando mi avatar!',
      theme: user?.theme || 'dark',
      role: 'Member',
      skinColor: '#FCD34D',
      scale: { height: 1.0, width: 1.0 }
    });
    
    addActivityLog('Inicio de Sesión', `Iniciaste sesión como @${formattedUsername}`);
    setActiveTab('home');
    return true;
  };

  const signup = (username: string, displayName: string): boolean => {
    return login(username, displayName);
  };

  const logout = () => {
    setUser(null);
    setRobloxUserAccount(null);
    localStorage.removeItem('lopez_user');
    addActivityLog('Cierre de Sesión', 'Cerraste la sesión de tu cuenta');
    setActiveTab('login');
  };

  // Simulated Roblox OAuth 2.0 Connection fallback
  const simulateOAuth = async (robloxUsername: string): Promise<boolean> => {
    if (!robloxUsername.trim()) return false;
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    const cleanUsername = robloxUsername.trim();
    
    setUser({
      id: 'roblox_sim_' + Math.floor(Math.random() * 10000000),
      username: cleanUsername,
      displayName: cleanUsername,
      robux: 25000,
      tickets: 1500,
      avatarUrl: '👑',
      joinDate: new Date().toISOString().split('T')[0],
      description: `¡Sincronización simulada completada! Cuenta asociada: @${cleanUsername}.`,
      status: 'Conectado mediante Simulación de Roblox',
      theme: user?.theme || 'dark',
      role: 'VIP',
      skinColor: '#FCD34D',
      scale: { height: 1.0, width: 1.0 }
    });

    addActivityLog('Vínculo OAuth Roblox (Simulado)', `Vinculaste con éxito tu cuenta de Roblox @${cleanUsername}`);
    
    const oauthNotif: Notification = {
      id: 'not_oauth_' + Date.now(),
      type: 'system',
      title: 'Roblox Sincronizado (Simulado)',
      message: `¡Increíble! Tu cuenta de Roblox @${cleanUsername} se ha conectado de manera simulada. Se te otorgaron +15,000 Robux y beneficios VIP.`,
      timestamp: 'Ahora mismo',
      read: false
    };
    setNotifications(prev => [oauthNotif, ...prev]);
    setActiveTab('home');
    return true;
  };

  // Buy Catalog Item
  const buyItem = (itemId: string): { success: boolean; message: string } => {
    if (!user) return { success: false, message: 'Debes iniciar sesión.' };
    
    const alreadyOwned = inventory.some(i => i.id === itemId);
    if (alreadyOwned) {
      return { success: false, message: 'Ya posees este accesorio en tu inventario.' };
    }

    const item = catalog.find(i => i.id === itemId);
    if (!item) {
      return { success: false, message: 'El accesorio no existe.' };
    }

    // Check currencies
    if (item.currency === 'robux') {
      if (user.robux < item.price) {
        return { success: false, message: `Robux insuficientes. Necesitas ${item.price} R$ pero tienes ${user.robux} R$.` };
      }
      setUser(prev => prev ? { ...prev, robux: prev.robux - item.price } : null);
    } else {
      if (user.tickets < item.price) {
        return { success: false, message: `Tickets insuficientes. Necesitas ${item.price} T$ pero tienes ${user.tickets} T$.` };
      }
      setUser(prev => prev ? { ...prev, tickets: prev.tickets - item.price } : null);
    }

    const newInventoryItem = { ...item, isEquipped: false };
    setInventory(prev => [...prev, newInventoryItem]);
    addActivityLog('Compra en Catálogo', `Compraste "${item.name}" por ${item.price} ${item.currency.toUpperCase()}`);
    
    return { success: true, message: `¡Felicidades! Compraste "${item.name}" con éxito.` };
  };

  // Toggle Equip / Unequip Accessory
  const toggleEquipItem = (itemId: string) => {
    const itemInInv = inventory.find(i => i.id === itemId);
    if (!itemInInv) return;

    const isCurrentlyEquipped = equippedIds.includes(itemId);
    
    if (isCurrentlyEquipped) {
      setEquippedIds(prev => prev.filter(id => id !== itemId));
      setInventory(prev => prev.map(item => item.id === itemId ? { ...item, isEquipped: false } : item));
      addActivityLog('Avatar Actualizado', `Te quitaste "${itemInInv.name}"`);
    } else {
      const itemCategory = itemInInv.category;
      const itemsInSameCategory = inventory.filter(i => i.category === itemCategory && equippedIds.includes(i.id));
      const idsToRemove = itemsInSameCategory.map(i => i.id);

      setEquippedIds(prev => {
        const filtered = prev.filter(id => !idsToRemove.includes(id));
        return [...filtered, itemId];
      });

      setInventory(prev => prev.map(item => {
        if (idsToRemove.includes(item.id)) {
          return { ...item, isEquipped: false };
        }
        if (item.id === itemId) {
          return { ...item, isEquipped: true };
        }
        return item;
      }));

      addActivityLog('Avatar Actualizado', `Te equipaste "${itemInInv.name}"`);
    }
  };

  // Skin color
  const updateSkinColor = (color: string) => {
    setUser(prev => prev ? { ...prev, skinColor: color } : null);
    addActivityLog('Avatar Actualizado', 'Cambiaste el color de tu piel');
  };

  // Avatar Scaling
  const updateScale = (height: number, width: number) => {
    setUser(prev => prev ? { ...prev, scale: { height, width } } : null);
    addActivityLog('Avatar Actualizado', `Modificaste el tamaño corporal: Altura ${height}x, Ancho ${width}x`);
  };

  // Profile Settings
  const updateProfile = (displayName: string, description: string) => {
    setUser(prev => {
      if (!prev) return null;
      const nextUser = { 
        ...prev, 
        displayName: displayName.trim() || prev.username,
        description: description.trim() 
      };
      
      // Save changes persistently in Express Preferences database too!
      saveBackendPreferences({
        customBio: nextUser.description,
        customStatus: nextUser.status
      });

      return nextUser;
    });
    addActivityLog('Perfil Editado', 'Actualizaste la información pública de tu cuenta');
  };

  // Join/Leave Groups
  const joinGroup = (groupId: string) => {
    setGroups(prev => prev.map(grp => {
      if (grp.id === groupId) {
        const currentlyJoined = grp.isJoined;
        if (currentlyJoined) {
          addActivityLog('Grupo Abandonado', `Saliste del grupo "${grp.name}"`);
          return { ...grp, isJoined: false, membersCount: grp.membersCount - 1 };
        } else {
          addActivityLog('Grupo Unido', `Te uniste al grupo "${grp.name}"`);
          return { ...grp, isJoined: true, membersCount: grp.membersCount + 1 };
        }
      }
      return grp;
    }));
  };

  // Group Wall Writing
  const postGroupWall = (groupId: string, content: string) => {
    if (!user || !content.trim()) return;

    setGroups(prev => prev.map(grp => {
      if (grp.id === groupId) {
        const newPost = {
          id: 'post_' + Date.now(),
          author: user.displayName,
          avatarUrl: user.avatarUrl,
          content: content.trim(),
          timestamp: 'Ahora mismo'
        };
        return {
          ...grp,
          wall: [newPost, ...grp.wall]
        };
      }
      return grp;
    }));
    addActivityLog('Publicación de Grupo', `Publicaste en el muro del grupo`);
  };

  // Private Messages
  const sendPrivateMessage = (receiverId: string, content: string) => {
    if (!user || !content.trim()) return;

    const friend = friends.find(f => f.id === receiverId);
    const receiverName = friend ? friend.displayName : 'Usuario';

    const newMessage: Message = {
      id: 'msg_' + Date.now(),
      senderId: user.id,
      senderName: user.displayName,
      senderAvatar: user.avatarUrl,
      content: content.trim(),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setPrivateMessages(prev => {
      const chatHistory = prev[receiverId] || [];
      return {
        ...prev,
        [receiverId]: [...chatHistory, newMessage]
      };
    });

    addActivityLog('Mensaje Privado', `Enviaste un mensaje a @${friend?.username || receiverName}`);

    // Simulation of friend reply after a delay
    setTimeout(() => {
      const replyMessage: Message = {
        id: 'msg_reply_' + Date.now(),
        senderId: receiverId,
        senderName: friend?.displayName || 'Amigo',
        senderAvatar: friend?.avatarUrl || '👤',
        content: `¡Oye! Recibí tu mensaje: "${content.substring(0, 15)}...". ¡Me parece genial! Nos vemos luego en las experiencias de owner LOPEZ ROBLOX.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setPrivateMessages(current => {
        const chats = current[receiverId] || [];
        return {
          ...current,
          [receiverId]: [...chats, replyMessage]
        };
      });

      const repNotif: Notification = {
        id: 'not_reply_' + Date.now(),
        type: 'message',
        title: `Mensaje de ${friend?.displayName}`,
        message: replyMessage.content,
        timestamp: 'Ahora mismo',
        read: false
      };
      setNotifications(nprev => [repNotif, ...nprev]);
    }, 3000);
  };

  // Friends Actions
  const removeFriend = (friendId: string) => {
    const friend = friends.find(f => f.id === friendId);
    setFriends(prev => prev.filter(f => f.id !== friendId));
    addActivityLog('Amigo Eliminado', `Eliminaste a @${friend?.username || friendId} de tus amigos`);
  };

  const addFriend = (username: string): { success: boolean; message: string } => {
    if (!username.trim()) return { success: false, message: 'Introduce un usuario válido.' };
    const cleanU = username.trim();
    
    if (friends.some(f => f.username.toLowerCase() === cleanU.toLowerCase())) {
      return { success: false, message: `Ya eres amigo de @${cleanU}` };
    }

    const newFriend: Friend = {
      id: 'f_' + Date.now(),
      username: cleanU,
      displayName: cleanU,
      avatarUrl: '👦',
      isOnline: Math.random() > 0.3,
      activity: Math.random() > 0.5 ? 'Jugando a Super Blox Tycoon' : undefined
    };

    setFriends(prev => [...prev, newFriend]);
    addActivityLog('Amigo Agregado', `Agregaste a @${cleanU} como amigo`);
    return { success: true, message: `¡@${cleanU} ha sido agregado a tu lista de amigos!` };
  };

  const markNotificationsRead = () => {
    setNotifications(prev => prev.map(not => ({ ...not, read: true })));
  };

  // Theme Toggle
  const toggleTheme = () => {
    setUser(prev => {
      if (!prev) return null;
      const nextTheme = prev.theme === 'light' ? 'dark' : 'light';
      saveBackendPreferences({ theme: nextTheme });
      return { ...prev, theme: nextTheme };
    });
  };

  // Play Experience & earn Tickets
  const playExperience = (expId: string) => {
    const exp = experiences.find(e => e.id === expId);
    if (!exp) return;

    const rewardTickets = 150;
    setUser(prev => prev ? { ...prev, tickets: prev.tickets + rewardTickets } : null);
    addActivityLog('Juego Iniciado', `Jugaste a "${exp.name}" y ganaste +${rewardTickets} Tickets LOPEZ!`);

    const awardNotif: Notification = {
      id: 'not_reward_' + Date.now(),
      type: 'system',
      title: 'Premio por Jugar',
      message: `¡Gracias por jugar a "${exp.name}"! Has recibido +${rewardTickets} Tickets LOPEZ de recompensa.`,
      timestamp: 'Ahora mismo',
      read: false
    };
    setNotifications(prev => [awardNotif, ...prev]);
  };

  const addRobuxTickets = (robux: number, tickets: number) => {
    setUser(prev => prev ? {
      ...prev,
      robux: prev.robux + robux,
      tickets: prev.tickets + tickets
    } : null);
    addActivityLog('Reclamar Regalo', `Reclamaste un paquete diario de +${robux} R$ y +${tickets} T$`);
  };

  return (
    <AppContext.Provider value={{
      user, activeTab, setActiveTab, searchQuery, setSearchQuery,
      catalog, inventory, equippedIds, friends,
      experiences, groups, notifications, activityLogs,
      privateMessages, login, signup, logout, simulateOAuth,
      buyItem, toggleEquipItem, updateSkinColor, updateScale, updateProfile,
      joinGroup, postGroupWall, sendPrivateMessage, addActivityLog,
      removeFriend, addFriend, markNotificationsRead, toggleTheme,
      playExperience, addRobuxTickets, selectedExp, setSelectedExp,

      // Roblox States & Integration
      robloxUserAccount,
      robloxFriends,
      robloxGroups,
      robloxBadges,
      robloxPremium,
      robloxCurrentlyWearing,
      isLoadingRoblox,
      robloxError,
      robloxCatalogSearchActive,

      // Roblox Methods
      fetchRobloxUserData,
      searchCatalog,
      searchExperiences,
      saveBackendPreferences
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
};
