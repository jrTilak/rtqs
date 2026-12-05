export function loginDestination(after: string | undefined, origin: string) {
  const home = new URL('/', origin)
  if (!after?.startsWith('/') || after.startsWith('//') || /[\\\t\r\n]/.test(after)) return home

  const destination = new URL(after, home)
  if (destination.pathname.startsWith('//') || /^\/auth\/login\/?$/i.test(destination.pathname)) {
    return home
  }
  return destination
}
