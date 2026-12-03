let token = null
let onUnauthorized = () => {}

export const setSessionToken = (value) => { token = value }
export const getSessionToken = () => token
export const clearSessionToken = () => { token = null }
export const onSessionExpired = (handler) => { onUnauthorized = handler }
export const notifySessionExpired = () => onUnauthorized()
