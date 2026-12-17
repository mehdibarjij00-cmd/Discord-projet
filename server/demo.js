// =====================================================
// Compte de démonstration public, remis à neuf à chaque démarrage
// =====================================================
const bcrypt = require('bcryptjs');

const DEMO_ID       = 'demo';
const DEMO_EMAIL    = 'demo@arenalink.demo';
const DEMO_PASSWORD = 'demo123'; // public : affiché sur la page de connexion
const GROUP_ID      = 'demo-salon';

const avatar = (seed) => `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}`;

const prepareDemo = async ({ state, persist }) => {
  const session = state.users[DEMO_EMAIL]?.session; // garde les sessions ouvertes
  state.users[DEMO_EMAIL] = {
    id: DEMO_ID, username: 'Demo', email: DEMO_EMAIL,
    password: await bcrypt.hash(DEMO_PASSWORD, 10),
    avatar: avatar('Demo'), avatarStyle: 'avataaars', avatarSeed: 'Demo',
    bio: 'Compte de démonstration', elo: 1000, wins: 0, losses: 0, session,
  };

  const message = (id, text) => ({
    id, userId: DEMO_ID, username: 'Demo', avatar: avatar('Demo'),
    text, media: null, time: new Date().toISOString(),
  });
  state.groups[GROUP_ID] = {
    id: GROUP_ID, name: 'Salon démo', type: 'public', initials: 'SD', logo: null,
    ownerId: DEMO_ID, admins: [DEMO_ID],
    members: [{ id: DEMO_ID, username: 'Demo', avatar: avatar('Demo') }],
    inviteCode: 'DEMO24', chatLocked: false, bannedUsers: [], createdAt: Date.now(),
    messages: [
      message('demo-1', 'Bienvenue sur ArenaLink ! Ce salon sert à tester le chat en direct.'),
      message('demo-2', 'Pour jouer, clique sur Mini-Jeux en haut à droite.'),
    ],
  };

  for (const key of Object.keys(state.dms)) {
    if (key.split('_').includes(DEMO_ID)) delete state.dms[key];
  }
  for (const c of ['users', 'groups', 'dms']) persist(c);
};

module.exports = { prepareDemo };
