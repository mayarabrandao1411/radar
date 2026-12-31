// Hook legado mantido para compatibilidade — lê do SiteContext
// Componentes públicos (Header, BlocoRedes, etc.) usam useSite() diretamente
export { useSite as useConfig } from '../context/SiteContext'
