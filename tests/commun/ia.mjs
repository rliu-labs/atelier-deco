// Gestes communs aux tests de l'IA : allumer un service par l'écran d'information, puis valider l'aperçu avant envoi.
export const activerIA = async (page, service = 'gemini') => {
  await page.evaluate(s => document.querySelector(`#aiCard [data-aiinfo="${s}"]`).click(), service);
  await page.click(`[data-aiyes="${service}"]`);
};
// Répond « Personne n'est visible » pour chaque photo (réglage « Données limitées »), puis envoie.
export const validerApercu = async page => {
  await page.waitForSelector('[data-apgo]');
  for (let n = await page.locator('[data-apwho$=":non"]').count(), i = 0; i < n; i++) await page.locator('[data-apwho$=":non"]').nth(i).click();
  await page.click('[data-apgo]:not([disabled])');
};
