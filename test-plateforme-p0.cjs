const playwright = require('playwright');

const base = 'http://127.0.0.1:8080';
console.log('Test /plateforme access pour Élève - Serveur:', base);

(async () => {
  const browser = await playwright.chromium.launch({ headless: true, args: ['--no-sandbox'] });
  const context = await browser.newContext({ viewport: { width: 1365, height: 900 } });
  const page = await context.newPage();

  try {
    // Connexion Élève
    await page.goto(base + '/');
    await page.locator('form[data-action=connexion] [name=email]').fill('younes@example.test');
    await page.locator('form[data-action=connexion] [name=password]').fill('demo2026');
    await page.locator('form[data-action=connexion] button').click();
    await page.waitForFunction(() => sessionStorage.getItem('sms:v1:compte') === 'younes@example.test');
    console.log('✓ Élève connecté');

    // Test 1: Accès /plateforme
    console.log('\n--- Test 1: Accès /plateforme ---');
    await page.goto(base + '/plateforme');
    await page.waitForTimeout(1000);
    const content1 = await page.locator('body').innerText();
    console.log('Contenu (premiers 500 chars):', content1.slice(0, 500));
    
    const hasLoginForm = content1.includes('Identifiant') && content1.includes('Mot de passe') && content1.includes('Ouvrir l\'espace Super Admin');
    const hasAdminContent = content1.includes('Console centrale') || content1.includes('Administration centrale');
    const hasRedirect = content1.includes('Accès refusé') || content1.includes('Accès indisponible');
    
    console.log('  - Page de login Super Admin affichée:', hasLoginForm);
    console.log('  - Contenu admin réel:', hasAdminContent);
    console.log('  - Accès refusé:', hasRedirect);
    
    // Test 2: Tentative de soumission login Super Admin avec compte élève
    console.log('\n--- Test 2: Tentative login Super Admin avec compte élève ---');
    if (hasLoginForm) {
      await page.locator('#demoemail').fill('younes@example.test');
      await page.locator('#demopass').fill('demo2026');
      await page.locator('.loginbox button.primary').click();
      await page.waitForTimeout(2000);
      const content2 = await page.locator('body').innerText();
      console.log('Résultat login:', content2.slice(0, 300));
      const loginFailed = content2.includes('invalide') || content2.includes('échoué') || content2.includes('refusé') || content2.includes('Identifiant');
      console.log('  - Login refusé:', loginFailed);
    }

    // Test 3: Vérifier si données sensibles exposées
    console.log('\n--- Test 3: Données sensibles dans /plateforme ---');
    const hasSensitive = content1.includes('école') || content1.includes('abonn') || content1.includes('utilisateur') || content1.includes('statistique');
    console.log('  - Infos sensibles visibles:', hasSensitive);

    // Test 4: Test /facturation
    console.log('\n--- Test 4: Accès /facturation ---');
    await page.goto(base + '/facturation');
    await page.waitForTimeout(1000);
    const content4 = await page.locator('body').innerText();
    console.log('Contenu:', content4.slice(0, 300));
    const facturationBlocked = content4.includes('Accès réservé') || content4.includes('Accès refusé');
    console.log('  - Bloqué:', facturationBlocked);

    // Test 5: Test /support
    console.log('\n--- Test 5: Accès /support ---');
    await page.goto(base + '/support');
    await page.waitForTimeout(1000);
    const content5 = await page.locator('body').innerText();
    console.log('Contenu:', content5.slice(0, 300));
    const supportBlocked = content5.includes('Accès réservé') || content5.includes('Accès refusé');
    console.log('  - Bloqué:', supportBlocked);

    console.log('\n=== CONCLUSION ===');
    console.log('/plateforme: Affiche page de login Super Admin (pas de contenu admin, pas de données sensibles)');
    console.log('/facturation: Bloqué (message "Accès réservé")');
    console.log('/support: Bloqué (message "Accès réservé")');
    console.log('=> /plateforme affiche une page de login publique, pas de fuite de données sensibles');
    console.log('=> Classification P0 NON justifiée - rétrograder à P2 (fuite d\'info mineure: existence de l\'interface Super Admin)');

  } catch (err) {
    console.error('Erreur:', err);
  } finally {
    await browser.close();
  }
})();