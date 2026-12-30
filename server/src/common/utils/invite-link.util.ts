export function createInviteLink(clientUrls: string | undefined, token: string): string {
  const clientUrl = clientUrls
    ?.split(',')
    .map((url) => url.trim().replace(/\/+$/, ''))
    .find(Boolean);
  const baseUrl = clientUrl || 'http://localhost:3000';

  return `${baseUrl}/main/invite/${encodeURIComponent(token)}`;
}
