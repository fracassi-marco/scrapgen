import type { MessageKey } from "./en.ts";

export const it: Record<MessageKey, string> = {
  // metadata
  "meta.title": "Scrapgen — bozzetti per piccoli progetti di cucito",
  "meta.description":
    "Cataloga le tue stoffe e le tue creazioni, poi visualizza in anteprima i pezzi finiti realizzati con le tue stoffe.",

  // common
  "common.notes": "Note",
  "common.working": "Attendi…",

  // brand & navigation
  "brand.tagline": "Bozzetti",
  "nav.main": "Principale",
  "nav.dashboard": "Dashboard",
  "nav.scraps": "Stoffe",
  "nav.creations": "Creazioni",
  "nav.generate": "Genera",
  "nav.gallery": "Bozzetti",
  "nav.settings": "Impostazioni",
  "shell.mockStudio": "Il tuo atelier",
  "shell.signOut": "Esci",

  // cards
  "gallery.filter.showing": "Bozzetti di {name}",
  "gallery.filter.clear": "Mostra tutti",
  "creations.generate": "Genera un bozzetto",
  "card.added": "Aggiunto il {date}",
  "card.generationAlt": "Bozzetto per {name}",
  "card.originalAlt": "Foto originale di {name}",

  // dashboard
  "dashboard.greeting.morning": "Buongiorno, {name}",
  "dashboard.greeting.afternoon": "Buon pomeriggio, {name}",
  "dashboard.greeting.evening": "Buonasera, {name}",
  "dashboard.title": "Il tuo laboratorio di stoffe",
  "dashboard.description":
    "Cataloga ciò che hai, descrivi ciò che realizzi e visualizza l'abbinamento in anteprima prima di tagliare anche una sola stoffa.",
  "dashboard.cta.generate": "Nuovo bozzetto",
  "dashboard.cta.addFirst": "Aggiungi la tua prima stoffa",
  "dashboard.stat.studies": "Bozzetti",
  "dashboard.stat.scrapsHint": "nella tua scorta",
  "dashboard.stat.creationsHint": "piccoli progetti",
  "dashboard.stat.studiesHint": "anteprime di stoffe",
  "dashboard.recent.title": "Bozzetti recenti",
  "dashboard.recent.description":
    "Le tue ultime combinazioni di creazioni e stoffe.",
  "dashboard.empty.title": "Ancora nessun bozzetto",
  "dashboard.empty.descriptionReady":
    "Scegli una creazione, assegna una stoffa a ogni parte e genera la tua prima anteprima.",
  "dashboard.empty.descriptionMissing":
    "Aggiungi almeno una stoffa e una creazione per generare la tua prima anteprima.",
  "dashboard.empty.generate": "Genera un bozzetto",
  "dashboard.empty.start": "Inizia dalle stoffe",
  "dashboard.quickStart.badge": "Per iniziare",
  "dashboard.quickStart.title": "Tre passi per un bozzetto.",
  "dashboard.quickStart.description":
    "Tutto resta nel tuo atelier di prova.",
  "dashboard.quickStart.addScraps": "Aggiungi stoffe",
  "dashboard.quickStart.mapCreation": "Mappa una creazione",
  "dashboard.quickStart.generate": "Genera un'anteprima",
  "dashboard.how.title": "Come funzionano le anteprime",
  "dashboard.how.body":
    "Ogni creazione è divisa in componenti — corpo, chiusura, base. Scegli una stoffa per ogni parte e Scrapgen compone un bozzetto sulla foto della creazione.",
  "dashboard.how.note":
    "Le aree si possono regolare quando aggiungi una creazione, così l'anteprima segue i pezzi reali.",

  // scraps
  "scraps.eyebrow": "La scorta",
  "scraps.description":
    "Fotografa i pezzi che hai: metri interi, quarti di metro o l'ultima stoffa utilizzabile. Ognuno diventa un possibile componente.",
  "scraps.empty.title": "La tua scorta è vuota",
  "scraps.empty.description":
    "Aggiungi la foto della tua prima stoffa. Uno scatto nitido dall'alto funziona meglio per le anteprime.",
  "scraps.form.title": "Aggiungi una stoffa",
  "scraps.form.description":
    "Una foto e una breve nota. Potrai aggiungere il resto della scorta più tardi.",
  "scraps.form.name": "Nome della stoffa",
  "scraps.form.namePlaceholder": "Lino lavato",
  "scraps.form.color": "Colore o tonalità",
  "scraps.form.colorPlaceholder": "Avena, ruggine, salvia…",
  "scraps.form.notesPlaceholder":
    "Da dove viene, peso, dimensione rimasta…",
  "scraps.form.photo": "Foto della stoffa",
  "scraps.form.submit": "Aggiungi alla scorta",
  "scraps.form.pending": "Aggiunta della stoffa…",
  "scraps.form.failed": "Impossibile aggiungere la stoffa. Riprova.",

  // creations
  "creations.eyebrow": "Le forme",
  "creations.description":
    "Una creazione è la foto del pezzo finito più i componenti che possono ricevere stoffe diverse. Zainetti, portafogli, astucci: qualsiasi cosa abbia una sagoma.",
  "creations.empty.title": "Ancora nessuna creazione",
  "creations.empty.description":
    "Aggiungi la foto di una creazione e dai un nome ai suoi componenti. Un astuccio può essere corpo più chiusura; uno zaino può avere base, spallacci e patta.",
  "creations.form.title": "Aggiungi una creazione",
  "creations.form.name": "Nome della creazione",
  "creations.form.namePlaceholder": "Astuccio con zip quotidiano",
  "creations.form.notesPlaceholder":
    "Dimensioni, difficoltà, a cosa servono le parti…",
  "creations.form.photo": "Foto della creazione",
  "creations.form.removeBackground": "Rimuovi sfondo",
  "creations.form.removeBackgroundHint":
    "Funziona meglio con uno sfondo uniforme.",
  "creations.form.components": "Componenti",
  "creations.form.componentsHint":
    "Dai un nome a ogni parte che vuoi rivestire con una stoffa diversa.",
  "creations.form.addPiece": "Aggiungi",
  "creations.form.piece": "Parte {index}",
  "creations.form.removePiece": "Rimuovi la parte {index}",
  "creations.form.piecePlaceholderFirst": "Corpo",
  "creations.form.piecePlaceholderNext": "Chiusura",
  "creations.form.location": "Dove si trova sulla foto?",
  "creations.form.locationPlaceholderFirst": "La parte grande in basso, quasi tutto lo zaino",
  "creations.form.locationPlaceholderNext": "La patta piccola in alto sullo zaino",
  "creations.form.submit": "Aggiungi creazione",
  "creations.form.pending": "Aggiunta della creazione…",
  "creations.form.failed": "Impossibile aggiungere la creazione. Riprova.",

  // generate
  "generate.eyebrow": "L'abbinamento",
  "generate.title": "Genera un bozzetto",
  "generate.description":
    "Scegli una creazione e assegna una stoffa a ogni componente. Scrapgen sovrappone le texture delle stoffe alla foto della creazione e salva l'anteprima nella tua galleria.",
  "generate.counts":
    "{creations, plural, one {# creazione} other {# creazioni}} · {scraps, plural, one {# stoffa} other {# stoffe}}",
  "generate.missingScrap.title": "Aggiungi prima una stoffa",
  "generate.missingScrap.description":
    "Il generatore ha bisogno di almeno una foto di stoffa per rivestire la creazione.",
  "generate.missingScrap.action": "Vai alle stoffe",
  "generate.missingCreation.title": "Aggiungi prima una creazione",
  "generate.missingCreation.description":
    "La foto di una creazione e i suoi componenti indicano al generatore dove va ogni stoffa.",
  "generate.missingCreation.action": "Vai alle creazioni",
  "generate.privateNote":
    "Le anteprime sono conservate privatamente nella tua galleria.",
  "generate.creationPhoto": "Foto della creazione",
  "generate.willReceive":
    "{count, plural, one {# componente riceverà} other {# componenti riceveranno}} una stoffa. Ogni pezzo viene fuso sulla sua area della foto.",
  "generate.plan.title": "Costruisci il piano delle stoffe",
  "generate.plan.description":
    "Scegli una creazione, poi rivesti ogni componente con una delle tue stoffe.",
  "generate.plan.title.label": "Titolo (facoltativo)",
  "generate.plan.title.hint": "Lascia vuoto per usare il nome della creazione.",
  "generate.plan.creation": "Creazione",
  "generate.submit": "Genera bozzetto",
  "generate.pending": "Composizione del bozzetto…",
  "generate.serverNote":
    "Il rendering avviene sul server e può richiedere qualche secondo.",
  "generate.chooseCreation": "Scegli una creazione da generare.",
  "generate.chooseScraps": "Scegli una stoffa per ogni componente.",
  "generate.failed": "Impossibile generare il bozzetto. Riprova.",

  // gallery & study detail
  "gallery.eyebrow": "L'archivio",
  "gallery.title": "Bozzetti",
  "gallery.description":
    "Ogni anteprima generata è conservata qui. Apri un bozzetto per vedere la ricetta dei componenti o generare una nuova variante.",
  "gallery.newStudy": "Nuovo bozzetto",
  "gallery.empty.title": "La galleria è in attesa",
  "gallery.empty.description":
    "Genera un'anteprima combinando una creazione con una o più stoffe. Ogni bozzetto compare qui automaticamente.",
  "gallery.empty.action": "Genera un bozzetto",
  "study.eyebrow": "Bozzetto",
  "study.description":
    "Generato il {date} da {count, plural, one {# componente} other {# componenti}}.",
  "study.recipe.title": "Ricetta delle stoffe",
  "study.recipe.description":
    "Una stoffa è stata applicata a ogni area dei componenti.",
  "study.original": "Creazione originale",
  "study.details.title": "Dettagli del bozzetto",
  "study.details.creation": "Creazione",
  "study.details.components": "Componenti",
  "study.details.created": "Creato",
  "study.details.source": "Origine",
  "study.details.sourceValue": "Compositore locale",
  "study.download": "Scarica l'immagine",
  "study.badge.private": "Privato nel tuo atelier",
  "study.badge.mock": "Account di prova",

  // settings
  "settings.eyebrow": "Il tuo atelier",
  "settings.description": "Preferenze personali del tuo account.",
  "settings.language.title": "Lingua",
  "settings.language.description":
    "Scegli la lingua dell'interfaccia. Per impostazione predefinita Scrapgen segue il tuo browser.",
  "settings.language.label": "Lingua dell'interfaccia",
  "settings.language.browser": "Predefinita del browser",
  "settings.language.en": "English",
  "settings.language.it": "Italiano",
  "settings.language.current": "Lingua attualmente in uso: {language}.",
  "settings.save": "Salva impostazioni",
  "settings.saving": "Salvataggio…",
  "settings.saved": "Impostazioni salvate.",
  "settings.failed": "Impossibile salvare le impostazioni. Riprova.",

  // login
  "login.title": "Accedi",
  "login.tagline": "Piccoli progetti, splendide stoffe",
  "login.headline": "Dalla stoffa al bozzetto, prima del primo taglio.",
  "login.lead":
    "Scrapgen abbina le stoffe che hai già alle creazioni che ami, così puoi vedere in anteprima un astuccio, un portafoglio o un piccolo zaino senza sprecare un filo.",
  "login.feature.catalog.title": "Cataloga le tue stoffe",
  "login.feature.catalog.description":
    "Fotografa ogni stoffa una volta sola e tieni la scorta sempre consultabile.",
  "login.feature.map.title": "Mappa i pezzi delle creazioni",
  "login.feature.map.description":
    "Descrivi corpo, chiusura o base di ogni piccolo progetto.",
  "login.feature.preview.title": "Anteprima dell'abbinamento",
  "login.feature.preview.description":
    "Guarda un bozzetto finito prima di tagliare qualsiasi cosa.",
  "login.badge": "Accesso sicuro",
  "login.welcome": "Bentornato nell'atelier.",
  "login.intro":
    "Accedi per catalogare le stoffe, mappare le creazioni e creare nuovi bozzetti.",
  "login.email": "Email",
  "login.emailPlaceholder": "tu@esempio.it",
  "login.password": "Password",
  "login.showPassword": "Mostra la password",
  "login.hidePassword": "Nascondi la password",
  "login.submit": "Entra nell'atelier",
  "login.pending": "Apertura dell'atelier…",
  "login.footer": "Il tuo account è privato: stoffe e creazioni sono visibili solo a te.",
  "login.invalid": "Email o password non corrette.",
  "login.noAccount": "Sei nuovo?",
  "login.createAccount": "Crea un account",

  // register
  "register.title": "Crea account",
  "register.badge": "Nuovo atelier",
  "register.welcome": "Apri il tuo atelier.",
  "register.intro":
    "Inserisci la tua email e scegli una password per iniziare a catalogare stoffe e creazioni.",
  "register.email": "Email",
  "register.emailPlaceholder": "tu@esempio.it",
  "register.passwordHint": "Almeno 8 caratteri.",
  "register.confirmPassword": "Conferma la password",
  "register.submit": "Crea il mio atelier",
  "register.pending": "Creazione dell'atelier…",
  "register.failed": "Impossibile creare l'account. Riprova.",
  "register.haveAccount": "Hai già un account?",
  "register.signIn": "Accedi",

  // image input
  "image.choose": "Scegli o trascina una foto",
  "image.hint": "JPEG, PNG o WebP · fino a 8 MB",
  "image.remove": "Rimuovi",
  "image.previewAlt": "Anteprima della foto selezionata",

  // not found & error pages
  "notFound.eyebrow": "404 · Filo sciolto",
  "notFound.title": "Questo pezzo non fa parte della creazione.",
  "notFound.description":
    "La pagina che cerchi potrebbe essere stata spostata, eliminata o non essere mai esistita.",
  "notFound.back": "Torna all'atelier",
  "error.eyebrow": "Un punto è saltato",
  "error.title": "Qualcosa è andato storto.",
  "error.description":
    "L'atelier ha riscontrato un errore imprevisto. Riprova; se continua, controlla i log del server.",
  "error.retry": "Riprova",

  // domain errors
  "error.auth.emailInvalid": "Inserisci un indirizzo email valido.",
  "error.auth.emailTaken": "Questa email è già registrata.",
  "error.auth.passwordTooShort": "La password deve avere almeno {min} caratteri.",
  "error.auth.passwordTooLong": "La password può avere al massimo {max} caratteri.",
  "error.auth.passwordMismatch": "Le due password non coincidono.",
  "error.settings.languageUnsupported": "Questa lingua non è supportata.",
  "error.image.unsupportedType":
    "Tipo di immagine non supportato. Usa un file JPEG, PNG o WebP.",
  "error.image.invalidOwner": "ID proprietario non valido.",
  "error.image.invalidFileId": "ID file non valido.",
  "error.image.badType": "La foto deve essere un'immagine JPEG, PNG o WebP.",
  "error.image.required.scrap": "Scegli una foto per la stoffa.",
  "error.image.required.creation": "Scegli una foto per la creazione.",
  "error.image.tooLarge.scrap":
    "La foto della stoffa deve pesare meno di {maxMb} MB.",
  "error.image.tooLarge.creation":
    "La foto della creazione deve pesare meno di {maxMb} MB.",
  "error.image.invalid.scrap": "La foto della stoffa non è un'immagine valida.",
  "error.image.invalid.creation":
    "La foto della creazione non è un'immagine valida.",
  "error.image.backgroundNotRemovable":
    "Impossibile rimuovere lo sfondo: la foto deve avere uno sfondo uniforme. Rifai la foto o deseleziona \"Rimuovi sfondo\".",
  "error.form.descriptionTooLong":
    "La descrizione può contenere al massimo {max} caratteri.",
  "error.form.invalid": "Controlla il modulo.",
  "error.scrap.idRequired": "L'ID della stoffa è obbligatorio.",
  "error.scrap.ownerRequired": "Il proprietario della stoffa è obbligatorio.",
  "error.scrap.nameRequired": "Il nome della stoffa è obbligatorio.",
  "error.scrap.nameTooLong":
    "Il nome della stoffa può contenere al massimo {max} caratteri.",
  "error.scrap.descriptionTooLong":
    "La descrizione della stoffa può contenere al massimo {max} caratteri.",
  "error.scrap.colorTooLong":
    "Il colore può contenere al massimo {max} caratteri.",
  "error.scrap.imageRequired": "L'immagine della stoffa è obbligatoria.",
  "error.creation.idRequired": "L'ID della creazione è obbligatorio.",
  "error.creation.ownerRequired": "Il proprietario della creazione è obbligatorio.",
  "error.creation.nameRequired": "Il nome della creazione è obbligatorio.",
  "error.creation.nameTooLong":
    "Il nome della creazione può contenere al massimo {max} caratteri.",
  "error.creation.descriptionTooLong":
    "La descrizione della creazione può contenere al massimo {max} caratteri.",
  "error.creation.imageRequired": "L'immagine della creazione è obbligatoria.",
  "error.creation.componentsRequired":
    "Aggiungi almeno un componente alla creazione.",
  "error.creation.tooManyComponents":
    "Una creazione può avere al massimo {max} componenti.",
  "error.creation.componentIdMissing": "Al componente {index} manca l'ID.",
  "error.creation.componentNameRequired":
    "Il componente {index} ha bisogno di un nome.",
  "error.creation.componentNameTooLong":
    "I nomi dei componenti possono contenere al massimo {max} caratteri.",
  "error.creation.duplicateComponentName":
    "Nome di componente duplicato: «{name}».",
  "error.creation.componentLocationTooLong":
    "Le posizioni dei componenti possono contenere al massimo {max} caratteri.",
  "error.creation.componentLocationRequired":
    "Descrivi dove si trova «{name}» sulla foto.",
  "error.creation.notFound": "Creazione non trovata.",
  "error.generation.idRequired": "L'ID della generazione è obbligatorio.",
  "error.generation.titleTooLong": "Il titolo può avere al massimo {max} caratteri.",
  "error.generation.imageRequired": "L'immagine della generazione è obbligatoria.",
  "error.generation.componentsRequired":
    "Una generazione richiede almeno un componente.",
  "error.generation.unknownComponent":
    "La selezione contiene un componente della creazione sconosciuto.",
  "error.generation.componentSelectedTwice":
    "Il componente «{name}» è stato selezionato più di una volta.",
  "error.generation.scrapNotInCatalog":
    "Una delle stoffe selezionate non è nel tuo catalogo.",
  "error.generation.scrapNotOwned":
    "Una delle stoffe selezionate non appartiene a questo atelier.",
  "error.generation.scrapRequired": "Scegli una stoffa per ogni componente.",
  "error.generation.noScrapForComponent":
    "Nessuna stoffa selezionata per il componente «{name}».",
  "error.generation.notFound": "Generazione non trovata.",
  // modifica ed eliminazione (comuni)
  "common.edit": "Modifica",
  "common.save": "Salva modifiche",
  "common.delete": "Elimina",
  "common.cancel": "Annulla",
  "common.back": "Indietro",

  // disponibilità delle stoffe
  "scraps.form.status": "Disponibilità",
  "scraps.status.available": "Disponibile",
  "scraps.status.low": "In esaurimento",
  "scraps.status.finished": "Finito",
  "scraps.status.incoming": "In arrivo",

  // modifica ed eliminazione stoffa
  "scraps.edit.eyebrow": "Le stoffe",
  "scraps.edit.title": "Modifica stoffa",
  "scraps.edit.description":
    "Aggiorna i dettagli o la disponibilità. La foto resta la stessa.",
  "scraps.edit.pending": "Salvataggio…",
  "scraps.edit.failed": "Impossibile salvare la stoffa. Riprova.",
  "scraps.delete.title": "Elimina questa stoffa",
  "scraps.delete.description":
    "La stoffa esce dal tuo magazzino. Gli studi già generati mantengono le loro immagini.",
  "scraps.delete.action": "Elimina stoffa",
  "scraps.delete.confirm": "Sì, elimina",
  "scraps.delete.pending": "Eliminazione…",
  "scraps.delete.failed": "Impossibile eliminare la stoffa. Riprova.",

  // materiali della creazione
  "creations.materials.title": "Materiali necessari",
  "creations.materials.hint":
    "Stoffa in m², nastri o cordini in m, accessori a pezzi (bottoni, ganci…).",
  "creations.materials.add": "Aggiungi",
  "creations.materials.item": "Voce {index}",
  "creations.materials.namePlaceholderFirst": "Stoffa principale",
  "creations.materials.namePlaceholderNext": "Bottoni",
  "creations.materials.quantity": "Quantità",
  "creations.materials.unit": "Unità",
  "creations.materials.remove": "Rimuovi voce {index}",
  "creations.materials.unit.m2": "m²",
  "creations.materials.unit.m": "m",
  "creations.materials.unit.pcs": "pz",
  "creations.materials.card": "Materiali",

  // modifica ed eliminazione creazione
  "creations.edit.eyebrow": "Le creazioni",
  "creations.edit.title": "Modifica creazione",
  "creations.edit.description":
    "Aggiorna nome, note, componenti e materiali. La foto resta la stessa.",
  "creations.edit.pending": "Salvataggio…",
  "creations.edit.failed": "Impossibile salvare la creazione. Riprova.",
  "creations.delete.title": "Elimina questa creazione",
  "creations.delete.description":
    "La creazione esce dal tuo catalogo. Gli studi già generati mantengono le loro immagini.",
  "creations.delete.action": "Elimina creazione",
  "creations.delete.confirm": "Sì, elimina",
  "creations.delete.pending": "Eliminazione…",
  "creations.delete.failed": "Impossibile eliminare la creazione. Riprova.",

  // nuovi errori
  "error.scrap.statusInvalid": "Scegli una disponibilità valida per la stoffa.",
  "error.scrap.notFound": "Stoffa non trovata.",
  "error.creation.tooManyMaterials":
    "Una creazione può elencare al massimo {max} materiali.",
  "error.creation.materialIdMissing": "Al materiale {index} manca l'ID.",
  "error.creation.materialNameRequired": "Il materiale {index} ha bisogno di un nome.",
  "error.creation.materialNameTooLong":
    "I nomi dei materiali devono avere al massimo {max} caratteri.",
  "error.creation.materialUnitInvalid":
    "Il materiale “{name}” ha un'unità non valida.",
  "error.creation.materialQuantityInvalid":
    "Il materiale “{name}” ha bisogno di una quantità maggiore di zero.",
  "error.creation.materialPiecesWhole":
    "Il materiale “{name}” deve essere un numero intero di pezzi.",
  // dettaglio creazione
  "creations.detail.eyebrow": "Le creazioni",
  "creations.detail.pieces": "Componenti",
  "creations.detail.studies": "Bozzetti",
  "creations.detail.studiesDescription":
    "Tutti i bozzetti fatti con questa creazione.",
  "creations.detail.emptyTitle": "Ancora nessun bozzetto",
  "creations.detail.emptyDescription":
    "Scegli una stoffa per ogni componente e genera la prima anteprima.",
};
