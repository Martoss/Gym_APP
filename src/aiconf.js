// Nastavenia diktovania – len v tomto telefóne (localStorage). Malý modul, aby sa SDK načítalo až pri použití.
const KEY_LS = 'td-ai-key'
const ME_LS = 'td-me'
const get = k => { try { return localStorage.getItem(k) || '' } catch (e) { return '' } }
const set = (k, v) => { try { v ? localStorage.setItem(k, v) : localStorage.removeItem(k) } catch (e) { } }

export const getKey = () => get(KEY_LS)
export const setKey = v => set(KEY_LS, v)
export const getMe = () => get(ME_LS)
export const setMe = v => set(ME_LS, v)
