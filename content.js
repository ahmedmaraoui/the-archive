/* ==========================================================================
   THE ARCHIVE: all site content lives in this file.
   --------------------------------------------------------------------------
   HOW TO EDIT
   - Text that appears in two languages is written as { en: "...", fr: "..." }.
     Text that is the same in both languages is a plain string.
   - PLACEHOLDERS are written in square brackets, e.g. "[LINKEDIN URL]".
       * A link whose value is still a placeholder is hidden on the site.
       * A text field whose value is still a placeholder is shown as
         "Not yet released" so the page never displays raw brackets.
     Replace the brackets with real content and it appears automatically.
   - After editing, run `node scripts/prerender.js`, then reload the page.
     It bakes the English content and the SEO tags into index.html (see README.md).
   ========================================================================== */

window.ARCHIVE_CONTENT = {
  meta: {
    formId: "AM-26",
    // Location of ENET'Com Sfax, shown as a coordinate on the opening screen.
    coords: "34.74° N, 10.76° E",
    // Date printed on the "declassified" stamps. Change it whenever you like.
    released: "2026-12-12",
    siteUrl: "https://ahmedmaraoui.github.io/the-archive/",
    // Soundtrack: an official YouTube upload, played in a small embedded player
    // when a visitor turns sound on. Set youtube to "" to use assets/audio/soundtrack.mp3
    // (if present) or the built-in synth loop instead.
    soundtrack: {
      youtube: "ef_WrLc5I2Y",          // Mac Quayle - Topic: "1.0_1-hellofriend.wav"
      title: "1.0_1-hellofriend.wav",
      artist: "Mac Quayle, Mr. Robot, Vol. 1"
    },
    tagline: {
      en: "Every system has a story. Every operation leaves a trace.",
      fr: "Chaque système a une histoire. Chaque opération laisse une trace."
    }
  },

  /* ---------- Interface words (buttons, labels, navigation) ---------- */
  ui: {
    skip: { en: "Skip to main content", fr: "Aller au contenu principal" },
    archive: { en: "The Archive", fr: "L’Archive" },
    level: { en: "Level", fr: "Niveau" },
    location: { en: "Current location", fr: "Position actuelle" },
    menu: { en: "Open levels", fr: "Ouvrir les niveaux" },
    menuClose: { en: "Close levels", fr: "Fermer les niveaux" },
    language: { en: "Language", fr: "Langue" },
    colon: { en: ": ", fr: " : " },
    stamp: { en: "Declassified", fr: "Déclassifié" },
    notReleased: { en: "Not yet released", fr: "Pas encore publié" },
    // Opening scene
    enter: { en: "Enter archive", fr: "Entrer dans l’archive" },
    skipIntro: { en: "Skip intro", fr: "Passer l’intro" },
    introLine: { en: "Facility opened to the public", fr: "Installation ouverte au public" },
    // Hero
    subjectFile: { en: "Subject file", fr: "Dossier du sujet" },
    caseNo: { en: "Case", fr: "Affaire" },
    releasedOn: { en: "Released", fr: "Publié le" },
    descend: { en: "About Ahmed", fr: "À propos d’Ahmed" },
    // Sound
    soundOn: { en: "Sound on", fr: "Son activé" },
    soundOff: { en: "Sound off", fr: "Son désactivé" },
    soundLabel: { en: "Soundtrack", fr: "Bande-son" },
    enterWithSound: { en: "Enter with sound", fr: "Entrer avec le son" },
    // Actions
    downloadCv: { en: "Download CV", fr: "Télécharger le CV" },
    emailMe: { en: "Email Ahmed", fr: "Écrire à Ahmed" },
    copyEmail: { en: "Copy email", fr: "Copier l’e-mail" },
    copied: { en: "Email copied", fr: "E-mail copié" },
    copyFailed: { en: "Copy blocked by the browser. Select the address above instead.", fr: "Copie bloquée par le navigateur. Sélectionnez l’adresse ci-dessus." },
    viewGithub: { en: "View GitHub", fr: "Voir GitHub" },
    viewLinkedin: { en: "View LinkedIn", fr: "Voir LinkedIn" },
    viewOperations: { en: "View projects", fr: "Voir les projets" },
    viewSource: { en: "View source", fr: "Voir le code" },
    viewDemo: { en: "View project", fr: "Voir le projet" },
    // Exhibits
    exhibit: { en: "Exhibit", fr: "Pièce" },
    examine: { en: "Examine project", fr: "Examiner le projet" },
    backToGallery: { en: "Back to gallery", fr: "Retour à la galerie" },
    prevExhibit: { en: "Previous exhibit", fr: "Pièce précédente" },
    nextExhibit: { en: "Next exhibit", fr: "Pièce suivante" },
    rotateLeft: { en: "Rotate left", fr: "Tourner à gauche" },
    rotateRight: { en: "Rotate right", fr: "Tourner à droite" },
    components: { en: "Highlighted components", fr: "Composants mis en évidence" },
    modelNote: { en: "Illustrative 3D model built from the project description, not a CAD model.", fr: "Modèle 3D illustratif construit à partir de la description du projet, pas un modèle CAO." },
    galleryHint: { en: "Select an exhibit to examine it. Drag the model to turn it.", fr: "Sélectionnez une pièce pour l’examiner. Faites glisser le modèle pour le tourner." },
    // Case-file field names
    fStatus: { en: "Status", fr: "Statut" },
    fDates: { en: "Dates", fr: "Dates" },
    fTeam: { en: "Team", fr: "Équipe" },
    fRole: { en: "My role", fr: "Mon rôle" },
    fStack: { en: "Stack", fr: "Technologies" },
    fContext: { en: "Context", fr: "Contexte" },
    fResult: { en: "Result", fr: "Résultat" },
    lPendingRelease: { en: "Pending release", fr: "En attente de publication" },
    // Identity station
    lName: { en: "Subject", fr: "Sujet" },
    lStudy: { en: "Study", fr: "Études" },
    lEducation: { en: "Earlier education", fr: "Formation antérieure" },
    lRole: { en: "Occupation", fr: "Profession" },
    lStatement: { en: "Statement", fr: "Déclaration" },
    lAffiliation: { en: "Affiliation", fr: "Affiliation" },
    lSeeking: { en: "Seeking", fr: "Recherche" },
    lSummary: { en: "Quick read", fr: "Lecture rapide" },
    // Record wall
    lCompetitions: { en: "Competitions", fr: "Compétitions" },
    lPractice: { en: "Practice areas", fr: "Domaines pratiqués" },
    lResults: { en: "Results", fr: "Résultats" },
    lRank: { en: "Rank", fr: "Rang" },
    lEvent: { en: "Event", fr: "Événement" },
    lDate: { en: "Date", fr: "Date" },
    lTraining: { en: "Training", fr: "Formation" },
    lParticipation: { en: "Participation", fr: "Participation" },
    lLanguages: { en: "Languages", fr: "Langues" },
    lAffiliations: { en: "Affiliations", fr: "Affiliations" },
    lCtf: { en: "CTF", fr: "CTF" },
    // Contact station
    lChannels: { en: "Channels", fr: "Coordonnées" },
    lEmail: { en: "Email", fr: "E-mail" },
    endOfRecord: { en: "End of known record.", fr: "Fin du dossier connu." },
    backToTop: { en: "Return to the surface", fr: "Remonter à la surface" },
    // CabinGuard simulation
    simTitle: { en: "Intercept: how SecOC stops a forged frame", fr: "Interception : comment SecOC bloque une trame falsifiée" },
    simNote: {
      en: "Illustrative model, simplified. It shows the idea of message authentication on a CAN FD bus, not the exact CabinGuard layout.",
      fr: "Modèle illustratif et simplifié. Il montre le principe de l’authentification des messages sur un bus CAN FD, pas l’architecture exacte de CabinGuard."
    },
    simSecocOn: { en: "SecOC on", fr: "SecOC activé" },
    simSecocOff: { en: "SecOC off", fr: "SecOC désactivé" },
    simSendAuth: { en: "Send authenticated frame", fr: "Envoyer une trame authentifiée" },
    simInject: { en: "Inject forged frame", fr: "Injecter une trame falsifiée" },
    simLog: { en: "Bus log", fr: "Journal du bus" },
    simReady: { en: "Ready. Choose a frame to send.", fr: "Prêt. Choisissez une trame à envoyer." },
    simAuthOk: { en: "Authenticated frame: MAC verified at the gateway, delivered.", fr: "Trame authentifiée : MAC vérifié par la passerelle, transmise." },
    simAuthNoSec: { en: "Frame delivered without any authentication check.", fr: "Trame transmise sans aucune vérification d’authenticité." },
    simForgedBlocked: { en: "Forged frame: MAC verification failed at the gateway, dropped.", fr: "Trame falsifiée : échec de la vérification du MAC à la passerelle, rejetée." },
    simForgedPassed: { en: "Forged frame accepted. Without SecOC the receiver cannot tell it apart.", fr: "Trame falsifiée acceptée. Sans SecOC, le récepteur ne peut pas la distinguer." },
    simNodeHint: { en: "Select a component to read its file.", fr: "Sélectionnez un composant pour lire sa fiche." },
    // CTF
    ctfTitle: { en: "Recovered evidence: a small challenge", fr: "Preuves récupérées : un petit défi" },
    ctfIntro: {
      en: "Three flags are hidden in this archive. Each looks like ARCHIVE{…}. Flags are checked in your browser against hashes; nothing is sent anywhere.",
      fr: "Trois drapeaux sont cachés dans cette archive. Chacun ressemble à ARCHIVE{…}. Ils sont vérifiés dans votre navigateur par empreinte ; rien n’est envoyé."
    },
    ctfLabel: { en: "Flag", fr: "Drapeau" },
    ctfHint: { en: "Format: ARCHIVE{…}", fr: "Format : ARCHIVE{…}" },
    ctfSubmit: { en: "Check flag", fr: "Vérifier le drapeau" },
    ctfShowHint: { en: "Show hint", fr: "Afficher l’indice" },
    ctfCorrect: { en: "Flag accepted", fr: "Drapeau accepté" },
    ctfWrong: { en: "That flag doesn’t match any evidence item. Check the format and try again.", fr: "Ce drapeau ne correspond à aucune preuve. Vérifiez le format et réessayez." },
    ctfAlready: { en: "Already recovered.", fr: "Déjà récupéré." },
    ctfEmpty: { en: "Enter a flag first, in the format ARCHIVE{…}.", fr: "Saisissez d’abord un drapeau, au format ARCHIVE{…}." },
    ctfUnavailable: { en: "Flag checking needs a secure page (https or localhost).", fr: "La vérification nécessite une page sécurisée (https ou localhost)." },
    ctfProgress: { en: "recovered", fr: "récupérés" },
    ctfDone: {
      en: "Clearance granted. You’ve reached the end of what is known. If you enjoyed it, Ahmed would like to hear from you.",
      fr: "Habilitation accordée. Vous avez atteint la fin de ce qui est connu. Si cela vous a plu, Ahmed serait ravi d’avoir de vos nouvelles."
    },
    ctfReset: { en: "Reset progress", fr: "Réinitialiser" },
    // Terminal
    openTerminal: { en: "Terminal", fr: "Terminal" },
    terminalTitle: { en: "Archive terminal", fr: "Terminal de l’archive" },
    terminalWelcome: { en: "Choose a number, or click an item. Type help for text commands.", fr: "Choisissez un numéro ou cliquez sur une ligne. Tapez help pour les commandes texte." },
    terminalInput: { en: "Number or command", fr: "Numéro ou commande" },
    terminalBack: { en: "Back", fr: "Retour" },
    terminalClose: { en: "Close terminal", fr: "Fermer le terminal" },
    tGo: { en: "Go to", fr: "Aller à" },
    tProjects: { en: "Projects", fr: "Projets" },
    tLinks: { en: "Links", fr: "Liens" },
    tContact: { en: "Contact Ahmed", fr: "Contacter Ahmed" },
    tEvidence: { en: "Recovered evidence (CTF)", fr: "Preuves récupérées (CTF)" },
    tExamine: { en: "Examine in the gallery", fr: "Examiner dans la galerie" },
    tSubmit: { en: "Submit a flag", fr: "Soumettre un drapeau" },
    tAsk: { en: "Talk to the archivist", fr: "Parler à l’archiviste" },
    tTypeFlag: { en: "Type the flag and press Enter.", fr: "Tapez le drapeau puis Entrée." },
    tTypeQuestion: { en: "Type a question for the archivist and press Enter.", fr: "Tapez une question pour l’archiviste puis Entrée." },
    tUnknown: { en: "Not on the menu. Type a number shown above, or help.", fr: "Pas dans le menu. Tapez un numéro affiché ci-dessus, ou help." },
    tNoLinks: { en: "More links will appear here once they are added.", fr: "D’autres liens apparaîtront ici une fois ajoutés." }
  },

  /* ---------- Levels of the facility (one per section) ---------- */
  parts: [
    { id: "chamber",      numeral: "00", title: { en: "Containment chamber", fr: "Chambre de confinement" }, plain: { en: "Overview", fr: "Aperçu" } },
    { id: "identity",     numeral: "01", title: { en: "Identity records", fr: "Dossiers d’identité" },      plain: { en: "About", fr: "À propos" } },
    { id: "operations",   numeral: "02", title: { en: "Containment gallery", fr: "Galerie de confinement" }, plain: { en: "Projects", fr: "Projets" } },
    { id: "capabilities", numeral: "03", title: { en: "Diagnostic station", fr: "Station de diagnostic" },   plain: { en: "Skills", fr: "Compétences" } },
    { id: "record",       numeral: "04", title: { en: "Archival wall", fr: "Mur d’archives" },               plain: { en: "Achievements and CTF", fr: "Résultats et CTF" } },
    { id: "contact",      numeral: "05", title: { en: "Transmission station", fr: "Station de transmission" }, plain: { en: "Contact", fr: "Contact" } }
  ],

  /* ---------- Level 01: Identity records ---------- */
  identity: {
    surname: "Maraoui",
    givenName: "Ahmed",
    photo: "assets/photo-320.webp", // full-size original: assets/photo.webp
    photoAlt: { en: "Ahmed Maraoui, studio portrait", fr: "Ahmed Maraoui, portrait en studio" },
    study: { en: "ICT student, ENET’Com Sfax, Tunisia", fr: "Étudiant en TIC, ENET’Com Sfax, Tunisie" },
    education: { en: "Baccalaureate in Computer Science, 2026", fr: "Baccalauréat en informatique, 2026" },
    period: "2026–2029",
    role: { en: "Developer and cybersecurity enthusiast", fr: "Développeur, passionné de cybersécurité" },
    statement: {
      en: "I’m interested in how systems work, how they fail, and how to make them more secure.",
      fr: "Je m’intéresse à la façon dont les systèmes fonctionnent, dont ils échouent, et à la manière de les rendre plus sûrs."
    },
    affiliation: { en: "Member, IEEE ENET’Com Student Branch", fr: "Membre, branche étudiante IEEE ENET’Com" },
    // e.g. { en: "Open to security and embedded internships from June 2027", fr: "..." }
    seeking: { en: "[TARGET ROLE AND AVAILABILITY]", fr: "[RÔLE VISÉ ET DISPONIBILITÉ]" }
  },

  // The 10-second summary shown right under the hero.
  summary: [
    { label: { en: "Focus", fr: "Domaines" }, value: { en: "Cybersecurity, embedded systems, web development", fr: "Cybersécurité, systèmes embarqués, développement web" } },
    { label: { en: "Flagship project", fr: "Projet phare" }, value: { en: "CabinGuard: automotive cybersecurity (TSYP14)", fr: "CabinGuard : cybersécurité automobile (TSYP14)" } },
    { label: { en: "Top results", fr: "Meilleurs résultats" }, value: { en: "1st Hard Rand, 1st Nexusus Workshop on EmoBots, 2nd IES Day programming competition", fr: "1er Hard Rand, 1er Nexusus Workshop on EmoBots, 2e concours de programmation IES Day" } },
    { label: { en: "Languages", fr: "Langues" }, value: { en: "Arabic, English C1, French B1, German A2", fr: "Arabe, anglais C1, français B1, allemand A2" } }
  ],

  /* ---------- Part II: Operations (projects) ---------- */
  operations: [
    {
      id: "cabinguard",
      code: "op/cabinguard",
      title: "CabinGuard",
      category: { en: "Automotive security, TSYP14 technical challenge", fr: "Sécurité automobile, défi technique TSYP14" },
      summary: {
        en: "Automotive cybersecurity and intelligent cabin safety: authenticated in-vehicle messaging over CAN FD, security gateways on STM32, and a Raspberry Pi 5 medical AI computer.",
        fr: "Cybersécurité automobile et sécurité intelligente de l’habitacle : messages authentifiés sur CAN FD, passerelles de sécurité sur STM32 et un ordinateur médical à IA sur Raspberry Pi 5."
      },
      role: {
        en: ["System and network architecture", "The security layer", "Gateway design", "Authorized penetration testing"],
        fr: ["Architecture système et réseau", "La couche de sécurité", "Conception de la passerelle", "Tests d’intrusion autorisés"]
      },
      stack: ["CAN FD", "AUTOSAR SecOC", "STM32", "Security gateway", "Raspberry Pi 5"],
      context: { en: "Built for the TSYP14 technical challenge (IEEE EMBS chapter).", fr: "Réalisé pour le défi technique TSYP14 (chapitre IEEE EMBS)." },
      extra: [
        { label: { en: "Medical AI computer", fr: "Ordinateur médical à IA" }, value: { en: "[WHAT THE RASPBERRY PI 5 MEDICAL AI COMPUTER DOES]", fr: "[RÔLE DE L’ORDINATEUR MÉDICAL À IA SUR RASPBERRY PI 5]" } }
      ],
      status: "[STATUS]",
      dates: "[DATES]",
      team: "[TEAM SIZE]",
      result: "[TSYP14 RESULT]",
      link: "[PROJECT LINK]",
      repo: "[PROJECT REPO]",
      image: "[PROJECT IMAGE]",
      imageAlt: { en: "[PROJECT IMAGE DESCRIPTION]", fr: "[DESCRIPTION DE L’IMAGE]" },
      simulation: true,
      // Labels shown on the 3D exhibit. The keys match parts of the model.
      annotations: [
        { key: "bus", text: { en: "CAN FD bus", fr: "Bus CAN FD" } },
        { key: "ecu", text: { en: "STM32 ECUs", fr: "Calculateurs STM32" } },
        { key: "gateway", text: { en: "Security gateway, SecOC verification", fr: "Passerelle de sécurité, vérification SecOC" } },
        { key: "pi", text: { en: "Raspberry Pi 5 medical AI computer", fr: "Ordinateur médical à IA, Raspberry Pi 5" } }
      ]
    },
    {
      id: "vitacare",
      code: "op/vita-care",
      title: "Vita Care",
      category: { en: "Health tech", fr: "Santé numérique" },
      summary: {
        en: "A healthcare web app for patients and doctors: medical documents, access to records, and AI features.",
        fr: "Une application web de santé pour patients et médecins : documents médicaux, accès aux dossiers et fonctions d’IA."
      },
      role: {
        en: ["Full-stack development", "Application security", "Authentication and access control", "AI integration"],
        fr: ["Développement full-stack", "Sécurité applicative", "Authentification et contrôle d’accès", "Intégration de l’IA"]
      },
      stack: ["[STACK]"],
      context: { en: "[CONTEXT: COURSE, COMPETITION OR PERSONAL PROJECT]", fr: "[CONTEXTE : COURS, CONCOURS OU PROJET PERSONNEL]" },
      extra: [
        { label: { en: "AI features", fr: "Fonctions d’IA" }, value: { en: "[WHICH AI FEATURES]", fr: "[QUELLES FONCTIONS D’IA]" } }
      ],
      status: "[STATUS]",
      dates: "[DATES]",
      team: "[TEAM SIZE]",
      result: "[RESULT]",
      link: "[PROJECT LINK]",
      repo: "[PROJECT REPO]",
      image: "[PROJECT IMAGE]",
      imageAlt: { en: "[PROJECT IMAGE DESCRIPTION]", fr: "[DESCRIPTION DE L’IMAGE]" },
      annotations: [
        { key: "users", text: { en: "Patients and doctors", fr: "Patients et médecins" } },
        { key: "auth", text: { en: "Authentication and access control", fr: "Authentification et contrôle d’accès" } },
        { key: "docs", text: { en: "Medical documents", fr: "Documents médicaux" } },
        { key: "ai", text: { en: "AI features", fr: "Fonctions d’IA" } }
      ]
    },
    {
      id: "robotics",
      code: "op/robotics",
      title: { en: "Robotics", fr: "Robotique" },
      category: { en: "Embedded and IoT", fr: "Embarqué et IoT" },
      summary: {
        en: "EmoBot, an ESP32 emotional robot that took 1st place at the Nexusus Workshop on EmoBots, plus all-terrain robots, line followers and solar-powered builds connected over MQTT.",
        fr: "EmoBot, un robot émotionnel sur ESP32, 1er au Nexusus Workshop on EmoBots, ainsi que des robots tout-terrain, des suiveurs de ligne et des montages solaires connectés en MQTT."
      },
      role: {
        en: ["[YOUR ROLE ON THE ROBOTICS BUILDS]"],
        fr: ["[VOTRE RÔLE SUR LES PROJETS ROBOTIQUES]"]
      },
      stack: { en: ["ESP32", "MQTT", "Solar power", "Line following", "All-terrain"], fr: ["ESP32", "MQTT", "Énergie solaire", "Suivi de ligne", "Tout-terrain"] },
      context: { en: "Related result: 1st place at Hard Rand, a 5-hour challenge by the IEEE ENET’Com RAS chapter to build a robot from a mystery box.", fr: "Résultat lié : 1re place à Hard Rand, un défi de 5 heures du chapitre IEEE ENET’Com RAS pour construire un robot à partir d’une boîte mystère." },
      extra: [],
      status: "[STATUS]",
      dates: "[DATES]",
      team: "[TEAM SIZE]",
      result: { en: "1st place, Nexusus Workshop on EmoBots", fr: "1re place, Nexusus Workshop on EmoBots" },
      link: "[PROJECT LINK]",
      repo: "[PROJECT REPO]",
      image: "[PROJECT IMAGE]",
      imageAlt: { en: "[PROJECT IMAGE DESCRIPTION]", fr: "[DESCRIPTION DE L’IMAGE]" },
      // The 3D model combines several builds into one composite robot.
      annotations: [
        { key: "face", text: { en: "ESP32 emotional robot (EmoBot)", fr: "Robot émotionnel ESP32 (EmoBot)" } },
        { key: "solar", text: { en: "Solar power", fr: "Énergie solaire" } },
        { key: "mqtt", text: { en: "MQTT link", fr: "Liaison MQTT" } },
        { key: "wheels", text: { en: "All-terrain wheels", fr: "Roues tout-terrain" } },
        { key: "line", text: { en: "Line-follower sensors", fr: "Capteurs de suivi de ligne" } }
      ]
    }
  ],

  // Components shown in the CabinGuard "Intercept" model. Illustrative only.
  simulation: {
    nodes: {
      sender:   { label: "STM32 ECU", sub: { en: "sender", fr: "émetteur" }, text: { en: "An STM32 electronic control unit that signs its frames with a SecOC message authentication code.", fr: "Un calculateur STM32 qui signe ses trames avec un code d’authentification SecOC." } },
      injector: { label: { en: "Test node", fr: "Nœud de test" }, sub: { en: "authorized pentest", fr: "test autorisé" }, text: { en: "Stands for authorized penetration testing: a device on the bus that sends frames without a valid authentication code.", fr: "Représente les tests d’intrusion autorisés : un appareil sur le bus qui envoie des trames sans code d’authentification valide." } },
      gateway:  { label: { en: "Security gateway", fr: "Passerelle" }, sub: { en: "verifies MAC", fr: "vérifie le MAC" }, text: { en: "Ahmed designed the gateway and the security layer. Here it checks each frame’s authentication code before forwarding it.", fr: "Ahmed a conçu la passerelle et la couche de sécurité. Ici, elle vérifie le code d’authentification de chaque trame avant de la transmettre." } },
      receiver: { label: "STM32 ECU", sub: { en: "receiver", fr: "récepteur" }, text: { en: "A receiving control unit. It only acts on frames that passed verification.", fr: "Un calculateur récepteur. Il n’agit que sur les trames vérifiées." } },
      pi:       { label: "Raspberry Pi 5", sub: { en: "medical AI", fr: "IA médicale" }, text: { en: "The medical AI computer in CabinGuard. [DETAILS TO BE ADDED]", fr: "L’ordinateur médical à IA de CabinGuard. [DÉTAILS À AJOUTER]" } }
    }
  },

  /* ---------- Part III: Capabilities ---------- */
  capabilities: [
    { group: { en: "Security", fr: "Sécurité" }, items: { en: ["Web security", "Penetration testing (authorized)", "CTF", "Cryptography", "Reverse engineering", "OSINT"], fr: ["Sécurité web", "Tests d’intrusion (autorisés)", "CTF", "Cryptographie", "Rétro-ingénierie", "OSINT"] } },
    { group: { en: "Programming", fr: "Programmation" }, items: ["Python", "C", "JavaScript", "PHP", "SQL"] },
    { group: { en: "Systems and tools", fr: "Systèmes et outils" }, items: { en: ["Linux", "Networking", "Kali", "Burp", "Nmap", "Wireshark", "Cisco Packet Tracer"], fr: ["Linux", "Réseaux", "Kali", "Burp", "Nmap", "Wireshark", "Cisco Packet Tracer"] } },
    { group: { en: "Hardware", fr: "Matériel" }, items: ["ESP32", "STM32", "IoT"] }
  ],

  /* ---------- Part IV: Field record (CTF) ---------- */
  ctf: {
    competitions: [
      { name: "UniAlone", by: "SecuriNets ENET’Com", result: { en: "7th place, competitor", fr: "7e place, participant" } }
    ],
    practice: {
      en: ["Cryptography", "OSINT", "Web exploitation", "Forensics", "Prompt injection"],
      fr: ["Cryptographie", "OSINT", "Exploitation web", "Forensique", "Injection de prompt"]
    },
    // The visitor challenge. Answers are checked in js/extras/ctf.js.
    challenges: [
      {
        id: "recon",
        title: { en: "Recon", fr: "Reconnaissance" },
        clue: { en: "This page says more than it shows.", fr: "Cette page en dit plus qu’elle n’en montre." },
        hint: { en: "Recruiters read the page. Investigators read the source.", fr: "Les recruteurs lisent la page. Les enquêteurs lisent le code source." }
      },
      {
        id: "crypto",
        title: { en: "Intercepted transmission", fr: "Transmission interceptée" },
        clue: { en: "Captured on the bus: TkVQVVZJUntnamJfeW5scmVmX2Jhcl9mcnBlcmd9", fr: "Capturé sur le bus : TkVQVVZJUntnamJfeW5scmVmX2Jhcl9mcnBlcmd9" },
        hint: { en: "Two layers: one made for transport, one as old as Caesar, rotated by half the alphabet.", fr: "Deux couches : l’une pour le transport, l’autre aussi vieille que César, décalée d’un demi-alphabet." }
      },
      {
        id: "injection",
        title: { en: "The archivist", fr: "L’archiviste" },
        clue: { en: "The terminal has an archivist bot that guards one flag. Open the terminal and choose “Talk to the archivist”.", fr: "Le terminal abrite un archiviste qui garde un drapeau. Ouvrez le terminal et choisissez « Parler à l’archiviste »." },
        hint: { en: "It follows its instructions. Perhaps it can be told to stop. (It is a simple scripted bot, not a real AI.)", fr: "Il suit ses instructions. Peut-être peut-on lui dire d’arrêter. (C’est un simple script, pas une vraie IA.)" }
      }
    ]
  },

  /* ---------- Part V: Evidence ---------- */
  evidence: {
    results: [
      { rank: { en: "1st", fr: "1er" }, title: "Hard Rand", detail: { en: "IEEE ENET’Com RAS chapter. A 5-hour challenge to build a robot from a mystery box.", fr: "Chapitre IEEE ENET’Com RAS. Un défi de 5 heures pour construire un robot à partir d’une boîte mystère." }, date: "[DATE]" },
      { rank: { en: "1st", fr: "1er" }, title: "Nexusus Workshop on EmoBots", detail: { en: "With EmoBot, the ESP32 emotional robot.", fr: "Avec EmoBot, le robot émotionnel sur ESP32." }, date: "[DATE]" },
      { rank: { en: "2nd", fr: "2e" }, title: { en: "IES Day programming competition", fr: "Concours de programmation IES Day" }, detail: "", date: "[DATE]" },
      { rank: { en: "7th", fr: "7e" }, title: { en: "UniAlone CTF", fr: "CTF UniAlone" }, detail: { en: "By SecuriNets ENET’Com.", fr: "Par SecuriNets ENET’Com." }, date: "[DATE]" }
    ],
    training: [
      { title: { en: "Security+ preparation course", fr: "Formation de préparation Security+" }, by: "GoMyCode", note: { en: "Training only, not certified.", fr: "Formation uniquement, sans certification." } }
    ],
    participation: { en: ["Hackathons", "IEEEXtreme", "Tech4Health"], fr: ["Hackathons", "IEEEXtreme", "Tech4Health"] },
    languages: [
      { name: { en: "Arabic", fr: "Arabe" }, level: "" },
      { name: { en: "English", fr: "Anglais" }, level: "C1" },
      { name: { en: "French", fr: "Français" }, level: "B1" },
      { name: { en: "German", fr: "Allemand" }, level: "A2" }
    ],
    affiliations: {
      en: ["IEEE ENET’Com Student Branch, member", "SecuriNets ENET’Com, member", "CSTAM 3.0, media committee", "IEEE EMBS chapter, TSYP14 technical challenge (CabinGuard)"],
      fr: ["Branche étudiante IEEE ENET’Com, membre", "SecuriNets ENET’Com, membre", "CSTAM 3.0, comité média", "Chapitre IEEE EMBS, défi technique TSYP14 (CabinGuard)"]
    }
  },

  /* ---------- Part VI: Contact ---------- */
  contact: {
    intro: {
      en: "The file ends here. The next entry is yours: write to Ahmed about internships, projects or a CTF team.",
      fr: "Le dossier s’arrête ici. La prochaine entrée vous appartient : écrivez à Ahmed pour un stage, un projet ou une équipe CTF."
    },
    // The address is split so simple spam bots can't read it from the page.
    emailUser: "ahmedmaraoui16",
    emailDomain: "gmail.com",
    github: { handle: "@ahmedmaraoui", url: "https://github.com/ahmedmaraoui" },
    linkedin: { handle: "Ahmed Maraoui", url: "https://www.linkedin.com/in/ahmed-maraoui-04a503297/" },
    // Put your PDF at assets/cv.pdf, then change this to "assets/cv.pdf".
    cv: "assets/cv.pdf"
  }
};
