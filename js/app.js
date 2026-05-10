// ===== APP.JS - Logique globale des pages internes =====

// ===== SESSION =====
function getSession() {
  return JSON.parse(sessionStorage.getItem('cybercare_session') || 'null');
}
function getUsers() {
  return JSON.parse(localStorage.getItem('cybercare_users') || '[]');
}
function saveUsers(users) {
  localStorage.setItem('cybercare_users', JSON.stringify(users));
}
function updateSessionUser(updatedUser) {
  sessionStorage.setItem('cybercare_session', JSON.stringify(updatedUser));
  const users = getUsers();
  const idx = users.findIndex(u => u.id === updatedUser.id);
  if (idx !== -1) { users[idx] = updatedUser; saveUsers(users); }
}
function logout() {
  sessionStorage.removeItem('cybercare_session');
  window.location.href = 'index.html';
}
function requireAuth() {
  const s = getSession();
  if (!s) { window.location.href = 'index.html'; return null; }
  return s;
}

// ===== TOAST =====
function showToast(message, type = 'success') {
  const icon = type === 'success' ? '✅' : type === 'error' ? '❌' : 'ℹ️';
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
  let container = document.querySelector('.toast-container');
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  container.appendChild(toast);
  setTimeout(() => { toast.style.opacity = '0'; toast.style.transform = 'translateX(20px)'; }, 2800);
  setTimeout(() => toast.remove(), 3100);
}

// ===== SIDEBAR & NAV =====
function initSidebar(activePage) {
  const user = requireAuth();
  if (!user) return;

  // Fill user info
  document.querySelectorAll('[data-user-name]').forEach(el =>
    el.textContent = `${user.prenom} ${user.nom}`
  );
  document.querySelectorAll('[data-user-role]').forEach(el =>
    el.textContent = ROLE_LABELS[user.role] || user.role
  );
  document.querySelectorAll('[data-user-avatar]').forEach(el =>
    el.textContent = user.avatar
  );
  document.querySelectorAll('[data-user-service]').forEach(el =>
    el.textContent = user.service
  );

  // Active link
  document.querySelectorAll('.sidebar-link').forEach(link => {
    if (link.dataset.page === activePage) link.classList.add('active');
  });

  // Logout
  document.querySelectorAll('[data-logout]').forEach(btn =>
    btn.addEventListener('click', logout)
  );
}

const ROLE_LABELS = {
  medecin:    '👨‍⚕️ Médecin',
  infirmier:  '🩺 Infirmier(e)',
  technicien: '🔬 Technicien',
  admin:      '🖥️ Administratif',
  cadre:      '📋 Cadre de santé',
  pharmacien: '💊 Pharmacien(ne)',
};

// ===== PROGRESS UTILITIES =====
function calcOverallProgress(progression) {
  const vals = Object.values(progression);
  return Math.round(vals.reduce((a, b) => a + b, 0) / vals.length);
}

function updateProgress(userId, module, value) {
  const users = getUsers();
  const idx = users.findIndex(u => u.id === userId);
  if (idx === -1) return;
  users[idx].progression[module] = Math.min(100, Math.max(0, value));
  saveUsers(users);
  updateSessionUser(users[idx]);
}

// ===== DATE FORMAT =====
function formatDate(dateStr) {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ===== MODULES DATA =====
const MODULES = [
  {
    id: 'phishing',
    titre: 'Reconnaître le Phishing',
    icon: '🎣',
    color: '#3B82F6',
    gradient: 'linear-gradient(135deg,#1D4ED8,#3B82F6)',
    categorie: 'Menaces',
    niveau: 'Débutant',
    duree: '25 min',
    questions: 10,
    description: 'Apprenez à identifier les e-mails frauduleux, liens malveillants et tentatives d\'usurpation d\'identité dans le secteur médical.',
    tags: ['badge-blue', 'badge-amber'],
    tagLabels: ['Menaces', 'Essentiel'],
    contenu: [
      {
        titre: '1. Qu\'est-ce que le phishing ?',
        texte: `Le phishing (hameçonnage) est une technique d'escroquerie visant à obtenir des informations sensibles en se faisant passer pour une entité de confiance. Dans le secteur médical, les attaques ciblent fréquemment les systèmes de gestion des patients (DPI), les messageries professionnelles et les accès VPN hospitaliers.`,
      },
      {
        titre: '2. Signes d\'alerte typiques',
        texte: `— L'expéditeur ne correspond pas au domaine officiel (ex : admin@h0pital.com au lieu de @hopital.fr)\n— Urgence exagérée : "Votre compte sera désactivé dans 2h"\n— Liens suspects (survolez sans cliquer pour voir la vraie URL)\n— Pièces jointes non sollicitées (.exe, .zip, .docm)\n— Fautes d'orthographe ou mise en page inhabituelle`,
      },
      {
        titre: '3. Cas réels en milieu hospitalier',
        texte: `En 2021, le CH de Dax a été victime d'un ransomware initié par un e-mail de phishing. Le système informatique de l'hôpital a été paralysé pendant plusieurs semaines, affectant directement les soins aux patients. Ce type d'incident est devenu l'une des menaces les plus fréquentes pour les établissements de santé.`,
      },
      {
        titre: '4. Bonnes pratiques',
        texte: `✅ Vérifiez toujours l'adresse e-mail complète de l'expéditeur\n✅ Ne cliquez jamais sur un lien sans vérifier l'URL\n✅ Signalez immédiatement tout e-mail suspect à votre DSI\n✅ Ne fournissez jamais vos identifiants par e-mail\n✅ Activez la double authentification (2FA) sur vos comptes`,
      },
    ],
  },
  {
    id: 'mdp',
    titre: 'Mots de Passe Sécurisés',
    icon: '🔐',
    color: '#22C55E',
    gradient: 'linear-gradient(135deg,#15803D,#22C55E)',
    categorie: 'Bonnes pratiques',
    niveau: 'Débutant',
    duree: '20 min',
    questions: 8,
    description: 'Maîtrisez les règles de création, gestion et protection des mots de passe pour sécuriser l\'accès aux systèmes de santé.',
    tags: ['badge-green', 'badge-blue'],
    tagLabels: ['Pratiques', 'Essentiel'],
    contenu: [
      {
        titre: '1. Pourquoi c\'est critique en santé ?',
        texte: `Les dossiers médicaux sont parmi les données les plus sensibles et les plus convoitées. Un mot de passe compromis peut donner accès aux dossiers patients, aux prescriptions, aux systèmes de facturation et à l'ensemble du réseau hospitalier.`,
      },
      {
        titre: '2. Caractéristiques d\'un bon mot de passe',
        texte: `— Minimum 12 caractères (idéalement 16+)\n— Mélange de majuscules, minuscules, chiffres et symboles\n— Ne contient pas votre prénom, date de naissance ou "123456"\n— Différent pour chaque service\n— Exemple fort : P@ti3nt$S0in2024!`,
      },
      {
        titre: '3. Les gestionnaires de mots de passe',
        texte: `Un gestionnaire de mots de passe (Bitwarden, KeePass) vous permet de générer et stocker des mots de passe complexes uniques pour chaque service. Vous n'avez besoin de mémoriser qu'un seul mot de passe maître très sécurisé.`,
      },
      {
        titre: '4. La double authentification (2FA)',
        texte: `Même avec un mot de passe fort, activez le 2FA dès que possible. Il s'agit d'un second facteur de vérification (code SMS, application TOTP, clé physique) qui protège votre compte même si votre mot de passe est volé.`,
      },
    ],
  },
  {
    id: 'rgpd',
    titre: 'RGPD & Données de Santé',
    icon: '⚖️',
    color: '#A78BFA',
    gradient: 'linear-gradient(135deg,#7C3AED,#A78BFA)',
    categorie: 'Réglementation',
    niveau: 'Intermédiaire',
    duree: '35 min',
    questions: 12,
    description: 'Comprenez vos obligations légales concernant la protection des données patients et les sanctions encourues en cas de manquement.',
    tags: ['badge-purple', 'badge-amber'],
    tagLabels: ['Réglementation', 'Obligatoire'],
    contenu: [
      {
        titre: '1. Le RGPD en 30 secondes',
        texte: `Le Règlement Général sur la Protection des Données (2018) impose à tout organisme traitant des données personnelles de respecter des règles strictes. Les données de santé sont qualifiées de "catégorie spéciale" et bénéficient d'une protection renforcée.`,
      },
      {
        titre: '2. Vos obligations quotidiennes',
        texte: `— N'accédez qu'aux dossiers de vos propres patients\n— Ne photographiez jamais un écran affichant des données patients\n— Ne discutez pas de cas patients dans des lieux publics\n— Verrouillez votre poste en vous éloignant\n— Signalez toute violation à votre DPO sous 72h`,
      },
      {
        titre: '3. Les sanctions',
        texte: `Les infractions au RGPD peuvent entraîner des amendes jusqu'à 20 millions € ou 4% du CA mondial. Sur le plan pénal, la divulgation d'informations couvertes par le secret médical est passible de 1 an d'emprisonnement et 15 000 € d'amende.`,
      },
      {
        titre: '4. Le droit des patients',
        texte: `Chaque patient dispose du droit d'accès, de rectification, d'effacement et de portabilité de ses données. Ils peuvent également s'opposer à certains traitements. Votre établissement doit être en mesure de répondre à ces demandes dans un délai d'un mois.`,
      },
    ],
  },
  {
    id: 'incident',
    titre: 'Gestion des Incidents',
    icon: '🚨',
    color: '#F59E0B',
    gradient: 'linear-gradient(135deg,#B45309,#F59E0B)',
    categorie: 'Procédures',
    niveau: 'Avancé',
    duree: '30 min',
    questions: 10,
    description: 'Apprenez les procédures de signalement et de réponse aux incidents de sécurité informatique dans votre établissement.',
    tags: ['badge-amber', 'badge-red'],
    tagLabels: ['Procédures', 'Avancé'],
    contenu: [
      {
        titre: '1. Qu\'est-ce qu\'un incident de sécurité ?',
        texte: `Un incident de sécurité est tout événement compromettant la confidentialité, l'intégrité ou la disponibilité des systèmes ou données. Exemples : ordinateur infecté, données envoyées au mauvais destinataire, accès non autorisé, vol de matériel.`,
      },
      {
        titre: '2. Que faire en cas d\'incident ?',
        texte: `STOP : Ne tentez pas de régler le problème seul\n1. Déconnectez le poste du réseau (sans l'éteindre)\n2. Notez l'heure et ce que vous avez observé\n3. Contactez immédiatement la DSI / RSSI\n4. N'utilisez plus le poste compromis\n5. Ne communiquez pas sur l'incident sur des canaux non sécurisés`,
      },
      {
        titre: '3. Les contacts d\'urgence',
        texte: `Chaque établissement dispose d'un RSSI (Responsable Sécurité des Systèmes d'Information) et d'une DSI (Direction des Systèmes d'Information). Ces contacts doivent être affichés dans chaque service. Le CERT Santé (cert-sante.fr) est le centre national de réponse aux incidents pour le secteur.`,
      },
      {
        titre: '4. L\'obligation de déclaration',
        texte: `Les incidents graves affectant des données de santé doivent être déclarés à la CNIL dans les 72h. Les incidents critiques impactant la continuité des soins doivent également être signalés à l'ANS (Agence du Numérique en Santé).`,
      },
    ],
  },
  {
    id: 'ransomware',
    titre: 'Ransomware & Malwares',
    icon: '💀',
    color: '#EF4444',
    gradient: 'linear-gradient(135deg,#991B1B,#EF4444)',
    categorie: 'Menaces',
    niveau: 'Intermédiaire',
    duree: '28 min',
    questions: 10,
    description: 'Comprendre le fonctionnement des ransomwares et les mesures préventives pour protéger les systèmes hospitaliers.',
    tags: ['badge-red', 'badge-blue'],
    tagLabels: ['Menaces', 'Critique'],
    contenu: [
      { titre: '1. Qu\'est-ce qu\'un ransomware ?', texte: `Un ransomware est un logiciel malveillant qui chiffre vos données et réclame une rançon pour les restituer. En 2023, plus de 80 établissements de santé français ont subi ce type d'attaque.` },
      { titre: '2. Comment ça arrive ?', texte: `— Ouverture d'une pièce jointe infectée\n— Clic sur un lien de phishing\n— Utilisation d'une clé USB inconnue\n— Logiciel non mis à jour exploité\n— Connexion RDP non sécurisée` },
      { titre: '3. Prévention', texte: `✅ Maintenez vos logiciels à jour\n✅ N'utilisez jamais de clés USB non vérifiées\n✅ Sauvegardez régulièrement (règle 3-2-1)\n✅ Méfiez-vous des macros dans les documents Office` },
      { titre: '4. En cas d\'attaque', texte: `Ne payez jamais la rançon. Isolez immédiatement le poste infecté. Contactez la DSI et le RSSI. Préservez les preuves pour l'enquête.` },
    ],
  },
  {
    id: 'social',
    titre: 'Ingénierie Sociale',
    icon: '🎭',
    color: '#2DD4BF',
    gradient: 'linear-gradient(135deg,#0D9488,#2DD4BF)',
    categorie: 'Menaces',
    niveau: 'Intermédiaire',
    duree: '22 min',
    questions: 8,
    description: 'Apprenez à reconnaître les manipulations psychologiques utilisées par les cybercriminels pour obtenir des accès ou des informations.',
    tags: ['badge-teal', 'badge-amber'],
    tagLabels: ['Menaces', 'Vigilance'],
    contenu: [
      { titre: '1. L\'ingénierie sociale, c\'est quoi ?', texte: `C'est l'art de manipuler les personnes pour qu'elles divulguent des informations confidentielles ou effectuent des actions nuisibles. L'attaquant exploite la confiance, l'autorité, l'urgence ou la peur.` },
      { titre: '2. Scénarios fréquents en milieu médical', texte: `— "Je suis le technicien informatique, j'ai besoin de votre mot de passe"\n— Appel se faisant passer pour un médecin urgent\n— Visite physique non autorisée (tailgating)\n— Fouille des poubelles (dumpster diving)` },
      { titre: '3. Comment se protéger', texte: `✅ Vérifiez l'identité de tout demandeur\n✅ Ne communiquez jamais de mots de passe, même à la DSI\n✅ Respectez les procédures même sous pression\n✅ Signalez les comportements suspects` },
      { titre: '4. Exercice de réflexion', texte: `Un inconnu en blouse blanche vous demande son badge d'accès oublié et vous prie de le laisser entrer. Que faites-vous ? La bonne réponse : refusez poliment et orientez-le vers l'accueil.` },
    ],
  },
];

// ===== QUIZ DATA =====
const QUIZ_QUESTIONS = {
  phishing: [
    { q: "Un e-mail de votre banque vous demande de cliquer sur un lien pour vérifier votre compte. Que faites-vous ?", options: ["Je clique sur le lien, c'est urgent", "Je vérifie l'adresse de l'expéditeur et contacte ma banque directement", "Je réponds à l'e-mail pour demander confirmation", "J'ignore et supprime l'e-mail sans vérifier"], correct: 1, expl: "Toujours vérifier l'adresse de l'expéditeur et contacter l'organisme via ses coordonnées officielles, jamais via les liens de l'e-mail." },
    { q: "Quel est le signe le plus fiable qu'un e-mail est du phishing ?", options: ["L'e-mail contient une pièce jointe", "L'URL dans le lien ne correspond pas au domaine officiel de l'expéditeur", "L'e-mail est mal écrit", "L'e-mail vous demande de vous connecter"], correct: 1, expl: "L'URL frauduleuse est le signe le plus technique et fiable. Les autres éléments peuvent exister dans des e-mails légitimes." },
    { q: "Votre collègue reçoit un e-mail urgent du 'Directeur général' demandant un virement. C'est probablement :", options: ["Une urgence légitime", "Une erreur de destinataire", "Une attaque de type BEC (Business Email Compromise)", "Une notification de paie"], correct: 2, expl: "Les attaques BEC ciblent les entreprises en usurpant des identités de dirigeants pour obtenir des virements frauduleux. Vérifiez toujours par téléphone." },
    { q: "Vous recevez un e-mail avec un fichier 'résultats-analyses.docm'. Sans l'avoir demandé, vous :", options: ["L'ouvrez, c'est lié à votre travail", "L'envoyez à la DSI pour vérification", "L'ouvrez et désactivez les macros si demandé", "Le supprimez et signalez à votre RSSI"], correct: 3, expl: "Les fichiers .docm contiennent des macros potentiellement malveillantes. Tout fichier non sollicité doit être traité avec suspicion." },
    { q: "Quelle action réduit le plus le risque de phishing réussi ?", options: ["Utiliser un antivirus", "Former régulièrement le personnel à reconnaître le phishing", "Changer de fournisseur de messagerie", "Bloquer tous les e-mails externes"], correct: 1, expl: "La formation humaine est la défense la plus efficace contre le phishing, car l'humain est la principale cible de ces attaques." },
    { q: "Un lien dans un e-mail affiche 'www.chu-paris.fr' mais au survol l'URL est 'www.chu-par1s.fr'. C'est :", options: ["Normal, les sous-domaines diffèrent", "Un lien sécurisé HTTPS", "Du typosquatting, un site frauduleux", "Une redirection légitime"], correct: 2, expl: "Le typosquatting consiste à créer des domaines très proches des originaux (remplacement de 'i' par '1'). Vérifiez toujours l'URL complète." },
    { q: "Votre hôpital a subi une cyberattaque. Dans un e-mail d'un 'technicien', on vous demande votre mot de passe pour 'restaurer l'accès'. Vous :", options: ["Donnez votre mot de passe, c'est urgent", "Demandez son badge avant de donner quoi que ce soit", "Refusez catégoriquement et signalez à votre RSSI", "Donnez un vieux mot de passe"], correct: 2, expl: "Un technicien légitime ne demande JAMAIS votre mot de passe. Cette demande est une tentative d'ingénierie sociale." },
    { q: "L'authentification à deux facteurs (2FA) protège contre le phishing car :", options: ["Elle rend l'e-mail indéchiffrable", "Même avec votre mot de passe volé, l'attaquant ne peut pas accéder à votre compte", "Elle bloque les e-mails malveillants", "Elle chiffre vos données"], correct: 1, expl: "Le 2FA ajoute une couche de sécurité : même si votre mot de passe est compromis, l'attaquant a besoin du second facteur (code SMS, app)." },
    { q: "Quel type de phishing cible spécifiquement une personne ou organisation ?", options: ["Whaling", "Vishing", "Spear phishing", "Smishing"], correct: 2, expl: "Le spear phishing est un phishing ciblé et personnalisé, bien plus difficile à détecter que les e-mails de masse." },
    { q: "Comment signaler un e-mail suspect dans votre établissement ?", options: ["Le supprimer discrètement", "Le transférer à tous les collègues pour les prévenir", "Le signaler à la DSI/RSSI selon la procédure de l'établissement", "Répondre à l'expéditeur pour l'avertir"], correct: 2, expl: "Chaque établissement a une procédure de signalement. Alerter la DSI/RSSI permet d'analyser la menace et de protéger l'ensemble de l'organisation." },
  ],
  mdp: [
    { q: "Quel mot de passe est le plus sécurisé ?", options: ["Jean1985!", "P@ti3nt$S0in2024!", "Hopital123", "MotDePasse"], correct: 1, expl: "Un bon mot de passe combine longueur, majuscules, chiffres et caractères spéciaux, sans information personnelle." },
    { q: "Combien de temps faut-il pour craquer 'jean1234' par force brute ?", options: ["Des années", "Quelques mois", "Quelques minutes à quelques heures", "Il est impossible à craquer"], correct: 2, expl: "Les mots de passe courts et prévisibles (prénom + chiffres) peuvent être craqués très rapidement avec des outils modernes." },
    { q: "Vous devez mémoriser plusieurs mots de passe complexes. Quelle est la meilleure approche ?", options: ["Utiliser le même mot de passe partout", "Les noter sur un post-it sous le clavier", "Utiliser un gestionnaire de mots de passe", "Les enregistrer dans un fichier texte sur le bureau"], correct: 2, expl: "Un gestionnaire de mots de passe (Bitwarden, KeePass) stocke vos mots de passe de façon chiffrée et sécurisée." },
    { q: "Que faire si vous pensez que votre mot de passe a été compromis ?", options: ["Attendre de voir si quelque chose se passe", "Changer immédiatement le mot de passe et alerter la DSI", "En créer un légèrement différent", "Ne rien faire si vous ne voyez pas d'activité suspecte"], correct: 1, expl: "En cas de compromission suspectée, changez immédiatement le mot de passe et informez la DSI pour analyser une éventuelle intrusion." },
    { q: "Un collègue vous demande votre mot de passe pour accéder au DPI en urgence. Vous :", options: ["Le donnez, c'est une urgence médicale", "Refusez et aidez-le à récupérer ses propres accès", "Le donnez mais changez-le après", "Le donnez uniquement si vous le connaissez bien"], correct: 1, expl: "Les mots de passe sont strictement personnels et non transmissibles, même en urgence. Des procédures d'urgence existent pour les accès." },
    { q: "La règle 'un service = un mot de passe unique' est importante car :", options: ["C'est une obligation légale", "Si un service est piraté, les autres restent protégés", "Ça facilite la mémorisation", "Ça réduit les temps de connexion"], correct: 1, expl: "Si vous réutilisez un mot de passe et qu'une base de données est piratée, tous vos comptes utilisant ce mot de passe sont compromis." },
    { q: "Quelle est la longueur minimale recommandée pour un mot de passe professionnel ?", options: ["6 caractères", "8 caractères", "12 caractères", "20 caractères"], correct: 2, expl: "12 caractères est le minimum recommandé par l'ANSSI pour les usages professionnels, idéalement 16+ pour les accès critiques." },
    { q: "Qu'est-ce qu'une attaque par dictionnaire ?", options: ["Une attaque physique avec un annuaire", "Un test automatique de milliers de mots courants comme mot de passe", "Une attaque ciblant les bibliothèques", "Une technique de phishing utilisant des livres"], correct: 1, expl: "Les attaques par dictionnaire testent des milliers de mots courants. C'est pourquoi les mots du dictionnaire, même modifiés, sont dangereux." },
  ],
  rgpd: [
    { q: "Selon le RGPD, les données de santé sont classées comme :", options: ["Données publiques", "Données de catégorie standard", "Données de catégorie spéciale (sensibles)", "Données confidentielles simples"], correct: 2, expl: "Les données de santé sont des données 'de catégorie spéciale' au sens du RGPD, bénéficiant du niveau de protection le plus élevé." },
    { q: "Vous avez accidentellement envoyé un e-mail contenant des données patients au mauvais destinataire. Que faites-vous ?", options: ["Vous espérez que personne ne l'a remarqué", "Vous le signalez à votre DPO dans les 72h", "Vous envoyez un e-mail de rappel au destinataire", "Vous attendez de voir si la CNIL contacte l'établissement"], correct: 1, expl: "Toute violation de données personnelles doit être signalée au DPO. Si elle est grave, l'établissement a 72h pour notifier la CNIL." },
    { q: "Un patient vous demande de voir son dossier médical. Vous devez répondre dans :", options: ["48 heures", "2 semaines", "1 mois (avec extension possible à 3 mois)", "6 mois"], correct: 2, expl: "Le RGPD impose un délai de réponse d'1 mois, extensible à 3 mois pour les demandes complexes, avec information du demandeur." },
    { q: "Vous quittez votre poste de travail pour 10 minutes. Que faites-vous ?", options: ["Rien, vous revenez vite", "Fermez juste le dossier en cours", "Verrouillez la session (Windows+L)", "Éteignez l'ordinateur"], correct: 2, expl: "Verrouiller la session est le réflexe essentiel. Un poste déverrouillé avec des données patients est une violation du RGPD." },
    { q: "La pseudonymisation des données consiste à :", options: ["Supprimer définitivement les données", "Remplacer les identifiants directs par des pseudonymes", "Chiffrer toutes les données", "Anonymiser complètement les données"], correct: 1, expl: "La pseudonymisation remplace les identifiants (nom, prénom) par un code, rendant les données moins directement identifiables mais réversibles." },
    { q: "Qui est le DPO (Délégué à la Protection des Données) ?", options: ["Le directeur informatique", "Le responsable de la sécurité physique", "La personne chargée de veiller au respect du RGPD", "Le médecin chef"], correct: 2, expl: "Le DPO supervise la conformité RGPD de l'établissement. Les hôpitaux sont obligatoirement tenus d'en désigner un." },
    { q: "Quelle est la sanction maximale du RGPD pour les infractions les plus graves ?", options: ["10 000 €", "500 000 €", "20 millions € ou 4% du CA mondial", "1 milliard €"], correct: 2, expl: "Le RGPD prévoit des amendes jusqu'à 20M€ ou 4% du chiffre d'affaires annuel mondial pour les violations les plus graves." },
    { q: "Peut-on utiliser des données de santé à des fins de recherche sans consentement ?", options: ["Non, jamais", "Oui, toujours", "Oui, sous conditions strictes (pseudonymisation, avis CNIL/CPP)", "Uniquement avec l'accord du médecin traitant"], correct: 2, expl: "La recherche médicale peut utiliser des données sous conditions : pseudonymisation, avis favorable d'un comité d'éthique et autorisation CNIL." },
    { q: "Que signifie le 'droit à l'effacement' pour un patient ?", options: ["Le droit de supprimer ses propres données médicales à tout moment", "Le droit de demander la suppression de certaines données dans les cas prévus par la loi", "Le droit de corriger des erreurs dans son dossier", "Le droit d'accéder à toutes ses données"], correct: 1, expl: "Le droit à l'effacement est encadré : il ne s'applique pas aux données médicales nécessaires à des fins de santé ou légales." },
    { q: "La durée de conservation des dossiers médicaux en France est de :", options: ["5 ans", "10 ans après la dernière consultation", "20 ans à compter du dernier séjour / ou jusqu'aux 28 ans du patient", "Illimitée"], correct: 2, expl: "La réglementation française impose 20 ans de conservation à compter de la dernière venue, avec des règles spécifiques pour les mineurs." },
    { q: "Vous recevez une demande d'accès aux données d'un patient décédé par sa famille. Vous :", options: ["Refusez catégoriquement", "Transmettez tout le dossier", "Appliquez la procédure légale permettant un accès limité aux ayants droit", "Demandez uniquement l'accord du médecin"], correct: 2, expl: "La loi prévoit un accès restreint pour les ayants droit aux informations nécessaires à leurs droits (succession, assurance). Une procédure spécifique s'applique." },
    { q: "La 'minimisation des données' signifie :", options: ["Réduire la taille des fichiers", "Ne collecter que les données strictement nécessaires à la finalité", "Supprimer les données après 1 mois", "Regrouper les données sur un seul serveur"], correct: 1, expl: "Le principe de minimisation impose de ne collecter et traiter que les données strictement utiles à l'objectif défini. Tout excédent est interdit." },
  ],
  incident: [
    { q: "Vous remarquez que votre ordinateur agit de façon bizarre (lenteur extrême, fichiers modifiés). Première action ?", options: ["Redémarrez l'ordinateur", "Continuez à travailler en espérant que ça passe", "Déconnectez le câble réseau et appelez la DSI", "Installez un antivirus en urgence"], correct: 2, expl: "Isoler le poste du réseau empêche la propagation d'un éventuel malware. N'éteignez pas : les traces en mémoire peuvent être utiles à l'enquête." },
    { q: "Quel est le délai légal pour notifier la CNIL d'une violation de données ?", options: ["24 heures", "72 heures", "1 semaine", "1 mois"], correct: 1, expl: "Le RGPD impose une notification à la CNIL dans les 72h suivant la découverte d'une violation de données, si elle présente un risque." },
    { q: "Vous trouvez une clé USB dans le couloir de l'hôpital. Vous :", options: ["La branchez sur votre poste pour identifier son propriétaire", "La déposez au bureau des objets trouvés sans la brancher", "La gardez au cas où", "La donnez à un collègue informatique pour qu'il vérifie"], correct: 1, expl: "Ne branchez JAMAIS une clé USB inconnue. Les 'clés appâts' sont une technique d'intrusion réelle. Déposez-la sans la connecter." },
    { q: "Qu'est-ce qu'un RSSI ?", options: ["Responsable des Soins et Services Infirmiers", "Responsable de la Sécurité des Systèmes d'Information", "Réseau de Soins et de Sécurité Informatique", "Registre des Systèmes de Santé Informatisés"], correct: 1, expl: "Le RSSI pilote la politique de sécurité informatique de l'établissement. C'est votre interlocuteur principal en cas d'incident cyber." },
    { q: "Lors d'un ransomware, faut-il payer la rançon ?", options: ["Oui, c'est le moyen le plus rapide de récupérer les données", "Parfois, si les données sont vitales pour les patients", "Non, jamais — payer finance les criminels et ne garantit pas la récupération", "Oui, si l'assurance couvre la rançon"], correct: 2, expl: "Les autorités (ANSSI, gendarmerie) déconseillent formellement le paiement. Il finance les criminels et 40% des victimes ne récupèrent pas leurs données." },
    { q: "La règle de sauvegarde 3-2-1 signifie :", options: ["3 antivirus, 2 pare-feux, 1 chiffrement", "3 copies des données, sur 2 supports différents, dont 1 hors site", "3 sauvegardes par jour, 2 par semaine, 1 par mois", "3 facteurs d'auth, 2 étapes, 1 validation"], correct: 1, expl: "La règle 3-2-1 est la norme de sauvegarde : 3 copies, sur 2 types de supports différents, dont 1 copie stockée hors site (cloud ou distant)." },
    { q: "Quelle organisation nationale répond aux incidents cyber des établissements de santé ?", options: ["La CNIL", "L'ANSSI et le CERT Santé", "Le Ministère de la Santé uniquement", "Interpol"], correct: 1, expl: "L'ANSSI est l'autorité nationale de cybersécurité. Le CERT Santé (cert-sante.fr) est spécialisé pour le secteur santé." },
    { q: "Pourquoi ne pas éteindre un ordinateur potentiellement compromis ?", options: ["Pour économiser l'énergie", "Pour conserver les traces en mémoire vive utiles à l'investigation", "Car l'extinction peut aggraver l'infection", "Pour que la DSI puisse s'y connecter à distance"], correct: 1, expl: "La mémoire vive (RAM) contient des preuves précieuses (processus malveillants, clés de chiffrement). L'extinction les efface définitivement." },
    { q: "Un inconnu vous appelle en se présentant comme technicien Microsoft pour 'corriger une erreur sur votre PC'. C'est :", options: ["Un service légitime de Microsoft", "Un support de votre établissement", "Une arnaque au support technique (vishing)", "Une mise à jour obligatoire"], correct: 2, expl: "Microsoft ne contacte jamais spontanément les utilisateurs. Ce type d'appel est une arnaque visant à prendre le contrôle de votre PC." },
    { q: "Après un incident résolu, quelle étape est souvent négligée mais cruciale ?", options: ["Changer tous les mots de passe", "Faire un rapport post-incident et mettre à jour les procédures", "Remercier la DSI", "Prévenir les patients"], correct: 1, expl: "Le rapport post-incident (bilan, causes, actions correctives) est essentiel pour améliorer la posture de sécurité et éviter la récurrence." },
  ],
  ransomware: [
    { q: "Comment les ransomwares se propagent-ils le plus souvent ?", options: ["Via le Wi-Fi public uniquement", "Par e-mails de phishing et téléchargements malveillants", "Uniquement via des clés USB", "Par les mises à jour Windows"], correct: 1, expl: "Le phishing par e-mail est le vecteur d'infection numéro 1 des ransomwares, suivi des téléchargements malveillants et des vulnérabilités non patchées." },
    { q: "Un ransomware chiffre vos fichiers. Quel fichier trouverez-vous souvent ?", options: ["Un fichier système corrompu", "Un fichier README avec les instructions de paiement", "Un e-mail automatique", "Rien de visible"], correct: 1, expl: "Les ransomwares laissent typiquement un fichier README.txt ou similaire avec les instructions pour payer la rançon en cryptomonnaie." },
    { q: "Quelle mesure réduit le plus l'impact d'un ransomware ?", options: ["Un antivirus à jour", "Des sauvegardes régulières hors ligne testées", "Un pare-feu puissant", "Chiffrer soi-même ses données"], correct: 1, expl: "Des sauvegardes récentes hors ligne permettent de restaurer les données sans payer la rançon. C'est la défense la plus efficace." },
    { q: "Que signifie 'patcher' ses logiciels ?", options: ["Les désinstaller et réinstaller", "Appliquer les mises à jour de sécurité", "Les sauvegarder", "Les chiffrer"], correct: 1, expl: "Les ransomwares exploitent souvent des vulnérabilités connues. Appliquer les correctifs de sécurité (patches) ferme ces failles." },
    { q: "Quel secteur est le plus ciblé par les ransomwares en France ?", options: ["Le secteur bancaire", "Le secteur de la santé", "Le secteur automobile", "Le secteur agricole"], correct: 1, expl: "La santé est un secteur prioritairement ciblé car les données médicales ont une haute valeur et les établissements sont sous pression de rétablir rapidement les services." },
    { q: "Qu'est-ce que le 'double extorsion' dans les ransomwares ?", options: ["Chiffrer les données deux fois", "Chiffrer les données ET menacer de les publier", "Demander deux rançons différentes", "Infecter deux systèmes simultanément"], correct: 1, expl: "Le double extorsion est une technique récente : les cybercriminels chiffrent les données ET les exfiltrent pour menacer de les publier si la rançon n'est pas payée." },
    { q: "Peut-on décrypter des fichiers ransomware sans payer ?", options: ["Jamais", "Toujours avec un bon antivirus", "Parfois, grâce aux outils de No More Ransom (nomoreransom.org)", "Uniquement les forces de police le peuvent"], correct: 2, expl: "Le projet No More Ransom (nomoreransom.org) propose des outils gratuits de déchiffrement pour certaines familles de ransomwares." },
    { q: "Quelle est la première action à faire si votre écran affiche une demande de rançon ?", options: ["Payer rapidement pour limiter les dégâts", "Redémarrer l'ordinateur", "Déconnecter immédiatement du réseau et alerter la DSI", "Prendre une photo et continuer à travailler"], correct: 2, expl: "Isoler du réseau immédiatement empêche la propagation aux autres postes et serveurs. C'est la priorité absolue." },
    { q: "Les sauvegardes connectées en permanence au réseau protègent-elles contre les ransomwares ?", options: ["Oui, parfaitement", "Non, elles peuvent aussi être chiffrées par le ransomware", "Seulement si elles sont chiffrées", "Oui, si elles sont en cloud"], correct: 1, expl: "Les ransomwares modernes ciblent aussi les sauvegardes connectées. Les sauvegardes hors ligne (offline) ou immuables sont indispensables." },
    { q: "Qu'est-ce que la 'résilience' face aux ransomwares ?", options: ["La capacité à payer rapidement la rançon", "La capacité à détecter, résister et se remettre d'une attaque", "Un logiciel anti-ransomware", "La résistance physique des serveurs"], correct: 1, expl: "La résilience combine prévention (patch, formation), détection rapide, plan de continuité et capacité de restauration. C'est l'objectif global de la cybersécurité." },
  ],
  social: [
    { q: "Un inconnu en uniforme vous suit dans un couloir sécurisé en profitant que vous avez ouvert la porte. C'est :", options: ["Normal si l'uniforme est correct", "Du tailgating (filature), une technique d'intrusion physique", "Une inspection de sécurité", "Un livreur autorisé"], correct: 1, expl: "Le tailgating consiste à suivre une personne autorisée pour accéder à une zone sécurisée. Interpellez toujours les inconnus ou alertez la sécurité." },
    { q: "Quelqu'un vous appelle en prétendant être de votre banque et demande votre code carte. Vous :", options: ["Le donnez, c'est votre banque", "Raccrochez et rappelez la banque via le numéro officiel", "Donnez un faux code", "Demandez son nom et donnez le code"], correct: 1, expl: "Une banque légitime ne demande jamais votre code PIN ou mot de passe par téléphone. Raccrochez et rappelez via le numéro au dos de votre carte." },
    { q: "L'ingénierie sociale exploite principalement :", options: ["Les failles techniques des logiciels", "La psychologie humaine (confiance, peur, urgence)", "Les réseaux Wi-Fi non sécurisés", "Les vulnérabilités hardware"], correct: 1, expl: "L'ingénierie sociale cible l'humain, le maillon le plus vulnérable. Elle exploite des biais psychologiques : confiance, peur, urgence, autorité." },
    { q: "Un 'prétexting' consiste à :", options: ["Envoyer un faux e-mail", "Créer un scénario fictif crédible pour obtenir des informations", "Intercepter des communications", "Installer un keylogger"], correct: 1, expl: "Le prétexting crée une histoire inventée crédible pour mettre la victime en confiance et lui soutirer des informations ou accès." },
    { q: "Quelle information ne devrait jamais être partagée sur les réseaux sociaux professionnels ?", options: ["Votre poste actuel", "Les détails techniques des systèmes informatiques de votre établissement", "Votre parcours professionnel", "Vos certifications"], correct: 1, expl: "Les détails sur les systèmes (logiciels utilisés, infrastructure) sont exploités par les attaquants pour préparer des attaques ciblées." },
    { q: "Un mail d'un 'collègue' demande de valider une transaction urgente avant la fin de journée. Vous :", options: ["Validez, il a l'air d'avoir besoin", "Vérifiez par téléphone avec votre collègue réel avant tout", "Transférez à votre supérieur", "Attendez demain"], correct: 1, expl: "L'urgence est une technique classique. Toujours vérifier par un autre canal (téléphone) une demande financière ou d'accès urgente." },
    { q: "Qu'est-ce que le 'vishing' ?", options: ["Un phishing par SMS", "Une fraude par e-mail", "Une fraude par appel téléphonique", "Une attaque sur les réseaux sociaux"], correct: 2, expl: "Le vishing (voice phishing) utilise les appels téléphoniques pour escroquer les victimes, souvent en se faisant passer pour des institutions." },
    { q: "La meilleure défense contre l'ingénierie sociale est :", options: ["Un meilleur antivirus", "La sensibilisation et la formation continue des employés", "Désactiver tous les téléphones au bureau", "Chiffrer toutes les communications"], correct: 1, expl: "Comme l'ingénierie sociale cible l'humain, seule la sensibilisation et la formation permettent de développer le réflexe de vérification systématique." },
  ],
};

window.CyberCare = { getSession, getUsers, saveUsers, updateSessionUser, logout, requireAuth, showToast, initSidebar, ROLE_LABELS, MODULES, QUIZ_QUESTIONS, calcOverallProgress, updateProgress, formatDate };
