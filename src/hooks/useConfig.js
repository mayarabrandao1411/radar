import { configSite as configPadrao } from '../data/config'

const CONFIG_KEY = 'radar_config'

export function useConfig() {
  const salvo = localStorage.getItem(CONFIG_KEY)
  return salvo ? JSON.parse(salvo) : configPadrao
}
