export async function changeSession(password?: string) {
  try {
    const response = await fetch(
      password === undefined ? '/session/end' : '/session/start',
      {
        method: 'POST',
        headers: { 'X-Folkledger': 'session' },
        body: password ?? '',
        redirect: 'error',
      },
    );
    return response.status === 204;
  } catch {
    return false;
  }
}
