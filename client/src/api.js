// Adresse du serveur + ajout automatique de la session aux appels API
export const API = import.meta.env.VITE_API_URL
  || (window.location.hostname === 'arenalink-client.onrender.com'
      ? 'https://arenalink-server.onrender.com'
      : 'http://localhost:3001');

export const clearSession = () => {
  localStorage.removeItem('user');
  localStorage.removeItem('token');
};

const nativeFetch = window.fetch.bind(window);

window.fetch = async (input, init = {}) => {
  const url   = typeof input === 'string' ? input : input.url;
  const token = localStorage.getItem('token');
  if (!token || !url.startsWith(API)) return nativeFetch(input, init);

  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${token}`);
  const res = await nativeFetch(input, { ...init, headers });
  // Le serveur ne connaît plus cette session : retour à la page de connexion
  if (res.status === 401 && !url.endsWith('/api/login')) {
    clearSession();
    window.location.reload();
  }
  return res;
};
