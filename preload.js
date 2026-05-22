const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('api', {
  // Maisons
  getMaisons: () => ipcRenderer.invoke('db:getMaisons'),
  addMaison: (data) => ipcRenderer.invoke('db:addMaison', data),
  updateMaison: (id, data) => ipcRenderer.invoke('db:updateMaison', id, data),
  deleteMaison: (id) => ipcRenderer.invoke('db:deleteMaison', id),

  // Appartements (chambres)
  getAppartements: () => ipcRenderer.invoke('db:getAppartements'),
  addAppartement: (data) => ipcRenderer.invoke('db:addAppartement', data),
  updateAppartement: (id, data) => ipcRenderer.invoke('db:updateAppartement', id, data),
  deleteAppartement: (id) => ipcRenderer.invoke('db:deleteAppartement', id),

  // Locataires
  getLocataires: () => ipcRenderer.invoke('db:getLocataires'),
  addLocataire: (data) => ipcRenderer.invoke('db:addLocataire', data),
  updateLocataire: (id, data) => ipcRenderer.invoke('db:updateLocataire', id, data),
  deleteLocataire: (id) => ipcRenderer.invoke('db:deleteLocataire', id),

  // Contrats
  getContrats: () => ipcRenderer.invoke('db:getContrats'),
  addContrat: (data) => ipcRenderer.invoke('db:addContrat', data),
  updateContrat: (id, data) => ipcRenderer.invoke('db:updateContrat', id, data),
  deleteContrat: (id) => ipcRenderer.invoke('db:deleteContrat', id),

  // Paiements
  getPaiements: () => ipcRenderer.invoke('db:getPaiements'),
  addPaiement: (data) => ipcRenderer.invoke('db:addPaiement', data),
  updatePaiement: (id, data) => ipcRenderer.invoke('db:updatePaiement', id, data),
  deletePaiement: (id) => ipcRenderer.invoke('db:deletePaiement', id),

  // Stats
  getStats: () => ipcRenderer.invoke('db:getStats'),
});
