const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const db = require('./db');

function createWindow() {
  const win = new BrowserWindow({
    width: 1280, height: 800, minWidth: 960, minHeight: 640,
    center: true, title: 'GestiLoc',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true, nodeIntegration: false, sandbox: false
    }
  });
  win.loadFile('renderer/index.html');
  win.webContents.openDevTools();
}

// --- MAISONS ---
ipcMain.handle('db:getMaisons', async () => {
  const maisons = await db.all('SELECT * FROM maisons ORDER BY created_at DESC');
  for (const m of maisons) {
    m.chambres = await db.all('SELECT * FROM appartements WHERE maison_id = ? ORDER BY id', [m.id]);
  }
  return maisons;
});
ipcMain.handle('db:addMaison', async (event, data) => {
  const r = await db.run('INSERT INTO maisons (nom, adresse, ville) VALUES (?, ?, ?)', [data.nom, data.adresse, data.ville]);
  return { id: r.lastID, ...data };
});
ipcMain.handle('db:updateMaison', async (event, id, data) => {
  await db.run('UPDATE maisons SET nom=?, adresse=?, ville=? WHERE id=?', [data.nom, data.adresse, data.ville, id]);
  return { id, ...data };
});
ipcMain.handle('db:deleteMaison', async (event, id) => {
  await db.run('DELETE FROM maisons WHERE id=?', [id]);
  return true;
});

// --- APPARTEMENTS (chambres) ---
ipcMain.handle('db:getAppartements', async () => {
  return await db.all('SELECT a.*, m.nom as maison_nom FROM appartements a JOIN maisons m ON a.maison_id = m.id ORDER BY a.created_at DESC');
});
ipcMain.handle('db:addAppartement', async (event, data) => {
  const r = await db.run('INSERT INTO appartements (maison_id, nom, type, surface, loyer_mensuel, statut, description) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.maison_id, data.nom, data.type, data.surface, data.loyer_mensuel, data.statut, data.description]);
  return { id: r.lastID, ...data };
});
ipcMain.handle('db:updateAppartement', async (event, id, data) => {
  await db.run('UPDATE appartements SET maison_id=?, nom=?, type=?, surface=?, loyer_mensuel=?, statut=?, description=? WHERE id=?',
    [data.maison_id, data.nom, data.type, data.surface, data.loyer_mensuel, data.statut, data.description, id]);
  return { id, ...data };
});
ipcMain.handle('db:deleteAppartement', async (event, id) => {
  await db.run('DELETE FROM appartements WHERE id=?', [id]);
  return true;
});

// --- LOCATAIRES ---
ipcMain.handle('db:getLocataires', async () => {
  return await db.all('SELECT * FROM locataires ORDER BY created_at DESC');
});
ipcMain.handle('db:addLocataire', async (event, data) => {
  const r = await db.run('INSERT INTO locataires (prenom, nom, telephone, email, cni) VALUES (?, ?, ?, ?, ?)', [data.prenom, data.nom, data.telephone, data.email, data.cni]);
  return { id: r.lastID, ...data };
});
ipcMain.handle('db:updateLocataire', async (event, id, data) => {
  await db.run('UPDATE locataires SET prenom=?, nom=?, telephone=?, email=?, cni=? WHERE id=?', [data.prenom, data.nom, data.telephone, data.email, data.cni, id]);
  return { id, ...data };
});
ipcMain.handle('db:deleteLocataire', async (event, id) => {
  await db.run('DELETE FROM locataires WHERE id=?', [id]);
  return true;
});

// --- CONTRATS ---
ipcMain.handle('db:getContrats', async () => {
  return await db.all(`
    SELECT c.*, a.nom as chambre_nom, a.maison_id, m.nom as maison_nom, l.prenom as locataire_prenom, l.nom as locataire_nom
    FROM contrats c
    JOIN appartements a ON c.appartement_id = a.id
    JOIN maisons m ON a.maison_id = m.id
    JOIN locataires l ON c.locataire_id = l.id
    ORDER BY c.created_at DESC
  `);
});
ipcMain.handle('db:addContrat', async (event, data) => {
  const r = await db.run('INSERT INTO contrats (appartement_id, locataire_id, date_debut, date_fin, caution, statut) VALUES (?, ?, ?, ?, ?, ?)',
    [data.appartement_id, data.locataire_id, data.date_debut, data.date_fin, data.caution, data.statut]);
  await db.run("UPDATE appartements SET statut='occupee' WHERE id=?", [data.appartement_id]);
  return { id: r.lastID, ...data };
});
ipcMain.handle('db:updateContrat', async (event, id, data) => {
  await db.run('UPDATE contrats SET appartement_id=?, locataire_id=?, date_debut=?, date_fin=?, caution=?, statut=? WHERE id=?',
    [data.appartement_id, data.locataire_id, data.date_debut, data.date_fin, data.caution, data.statut, id]);
  return { id, ...data };
});
ipcMain.handle('db:deleteContrat', async (event, id) => {
  await db.run('DELETE FROM contrats WHERE id=?', [id]);
  return true;
});

// --- PAIEMENTS ---
ipcMain.handle('db:getPaiements', async () => {
  return await db.all(`
    SELECT p.*, c.appartement_id, c.locataire_id, l.prenom as locataire_prenom, l.nom as locataire_nom
    FROM paiements p
    JOIN contrats c ON p.contrat_id = c.id
    JOIN locataires l ON c.locataire_id = l.id
    ORDER BY p.annee DESC, p.mois DESC
  `);
});
ipcMain.handle('db:addPaiement', async (event, data) => {
  const r = await db.run('INSERT INTO paiements (contrat_id, mois, annee, montant, date_paiement, note, statut) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [data.contrat_id, data.mois, data.annee, data.montant, data.date_paiement, data.note, data.statut]);
  return { id: r.lastID, ...data };
});
ipcMain.handle('db:updatePaiement', async (event, id, data) => {
  await db.run('UPDATE paiements SET contrat_id=?, mois=?, annee=?, montant=?, date_paiement=?, note=?, statut=? WHERE id=?',
    [data.contrat_id, data.mois, data.annee, data.montant, data.date_paiement, data.note, data.statut, id]);
  return { id, ...data };
});
ipcMain.handle('db:deletePaiement', async (event, id) => {
  await db.run('DELETE FROM paiements WHERE id=?', [id]);
  return true;
});

// --- STATS ---
ipcMain.handle('db:getStats', async () => {
  const r1 = await db.get('SELECT COUNT(*) as count FROM locataires');
  const r2 = await db.get("SELECT COUNT(*) as count FROM appartements WHERE statut='occupee'");
  const r3 = await db.get('SELECT COUNT(*) as count FROM appartements');
  const r4 = await db.get('SELECT SUM(loyer_mensuel) as total FROM appartements WHERE statut=\'occupee\'');
  const r5 = await db.get('SELECT SUM(montant) as total FROM paiements WHERE statut=\'paye\'');
  const r6 = await db.get('SELECT SUM(montant) as total FROM paiements');
  return {
    totalLocataires: r1.count,
    appartementsLoues: r2.count,
    totalAppartements: r3.count,
    loyersMensuels: r4.total || 0,
    totalPaiements: r5.total || 0,
    totalPaiementsTous: r6.total || 0
  };
});

app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
