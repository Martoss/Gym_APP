// Nastavenia diktovania – len v tomto telefóne (localStorage). Malý modul, aby sa SDK načítalo až pri použití.
// Poskytovateľ: 'claude' (Anthropic, platený kľúč) alebo 'gemini' (Google AI Studio, bezplatný kľúč).
const KEYS = { claude: 'td-ai-key', gemini: 'td-gemini-key' }
const PROV_LS = 'td-ai-provider'
const ME_LS = 'td-me'
const get = k => { try { return localStorage.getItem(k) || '' } catch (e) { return '' } }
const set = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k) } catch (e) { } }

export const PROVIDERS = { claude: 'Claude', gemini: 'Gemini (zadarmo)' }
export const getProvider = () => (get(PROV_LS) in KEYS ? get(PROV_LS) : 'claude')
export const setProvider = p => set(PROV_LS, p in KEYS ? p : 'claude')
/** kľúč zvoleného (alebo zadaného) poskytovateľa */
export const getKey = (p = getProvider()) => get(KEYS[p] || KEYS.claude)
export const setKey = (v, p = getProvider()) => set(KEYS[p] || KEYS.claude, v)
export const getMe = () => get(ME_LS)
export const setMe = v => set(ME_LS, v)
