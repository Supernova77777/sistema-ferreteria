// Detecta si estamos usando el dev-server (puerto 4200) o un túnel ngrok para usar el proxy local, de lo contrario accede directo a 8081
export const API_BASE = (window.location.port === '4200' || window.location.hostname.includes('ngrok'))
  ? `${window.location.protocol}//${window.location.hostname}${window.location.port ? ':' + window.location.port : ''}/api`
  : `http://${window.location.hostname}:8081/api`;