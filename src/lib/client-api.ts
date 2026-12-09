export async function workspaceFetch(path: string, init?: RequestInit) {
  const response = await fetch(path, { ...init, cache: 'no-store' });
  if (response.status === 401) {
    window.location.replace('/login');
    throw new Error('Sign in to continue.');
  }
  return response;
}
