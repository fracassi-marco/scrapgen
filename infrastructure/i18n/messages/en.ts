import type { ErrorCode } from "../../../domain/shared/errors.ts";

type ErrorMessages = { [Code in ErrorCode as `error.${Code}`]: string };

export const en = {
  // metadata
  "meta.title": "Scrapgen — scrap studies for small sewing projects",
  "meta.description":
    "Catalog your scraps and creations, then preview finished pieces made from your scraps.",

  // common
  "common.notes": "Notes",
  "common.working": "Working…",

  // brand & navigation
  "brand.tagline": "Scrap studies",
  "nav.main": "Main",
  "nav.dashboard": "Dashboard",
  "nav.scraps": "Scraps",
  "nav.creations": "Creations",
  "nav.generate": "Generate",
  "nav.gallery": "Gallery",
  "nav.settings": "Settings",
  "shell.mockStudio": "Mock studio",
  "shell.signOut": "Sign out",

  // cards
  "gallery.filter.showing": "Showing studies of {name}",
  "gallery.filter.clear": "Show all",
  "creations.viewStudies": "View studies",
  "creations.generate": "Generate a study",
  "card.added": "Added {date}",
  "card.generationAlt": "Scrap study for {name}",
  "card.originalAlt": "Original photo of {name}",

  // dashboard
  "dashboard.greeting.morning": "Good morning, {name}",
  "dashboard.greeting.afternoon": "Good afternoon, {name}",
  "dashboard.greeting.evening": "Good evening, {name}",
  "dashboard.title": "Your scrap playground",
  "dashboard.description":
    "Catalog what you have, describe what you make, and preview the combination before cutting into a single scrap.",
  "dashboard.cta.generate": "New scrap study",
  "dashboard.cta.addFirst": "Add your first scrap",
  "dashboard.stat.studies": "Studies",
  "dashboard.stat.scrapsHint": "in your stash",
  "dashboard.stat.creationsHint": "small projects",
  "dashboard.stat.studiesHint": "scrap previews",
  "dashboard.recent.title": "Recent studies",
  "dashboard.recent.description": "Your latest creation and scrap combinations.",
  "dashboard.empty.title": "No scrap studies yet",
  "dashboard.empty.descriptionReady":
    "Pick a creation, assign a scrap to each piece, and generate your first preview.",
  "dashboard.empty.descriptionMissing":
    "Add at least one scrap and one creation to generate your first preview.",
  "dashboard.empty.generate": "Generate a study",
  "dashboard.empty.start": "Start with scraps",
  "dashboard.quickStart.badge": "Quick start",
  "dashboard.quickStart.title": "Three steps to a study.",
  "dashboard.quickStart.description": "Everything stays in your mock studio.",
  "dashboard.quickStart.addScraps": "Add scraps",
  "dashboard.quickStart.mapCreation": "Map a creation",
  "dashboard.quickStart.generate": "Generate a preview",
  "dashboard.how.title": "How previews work",
  "dashboard.how.body":
    "Each creation is split into components — body, closure, base. You choose a scrap for every piece and Scrapgen composes a scrap study on top of the creation photo.",
  "dashboard.how.note":
    "Areas can be fine-tuned when you add a creation, so the preview follows the actual pieces.",

  // scraps
  "scraps.eyebrow": "The stash",
  "scraps.description":
    "Photograph the pieces you have — full metres, fat quarters or the last usable scrap. Each one becomes a possible component.",
  "scraps.empty.title": "Your stash is empty",
  "scraps.empty.description":
    "Add your first scrap photo. A clear, top-down shot works best for previews.",
  "scraps.form.title": "Add a scrap",
  "scraps.form.description":
    "One photo and a short note. You can keep adding the rest of the stash later.",
  "scraps.form.name": "Scrap name",
  "scraps.form.namePlaceholder": "Washed linen",
  "scraps.form.color": "Color or tone",
  "scraps.form.colorPlaceholder": "Oat, rust, sage…",
  "scraps.form.notesPlaceholder": "Where it came from, weight, leftover size…",
  "scraps.form.photo": "Scrap photo",
  "scraps.form.submit": "Add to stash",
  "scraps.form.pending": "Adding scrap…",
  "scraps.form.failed": "Could not add the scrap. Please try again.",

  // creations
  "creations.eyebrow": "The shapes",
  "creations.description":
    "A creation is a photo of the finished piece plus the components that can receive different scraps. Small backpacks, wallets, pouches — anything with a silhouette.",
  "creations.empty.title": "No creations yet",
  "creations.empty.description":
    "Add a creation photo and name its components. A pouch might be a body plus a closure; a backpack can have a base, straps and a flap.",
  "creations.form.title": "Add a creation",
  "creations.form.description":
    "Start with one component for a single-scrap project, or add pieces when the item mixes scraps.",
  "creations.form.name": "Creation name",
  "creations.form.namePlaceholder": "Everyday zip pouch",
  "creations.form.notesPlaceholder":
    "Size, difficulty, what the pieces are for…",
  "creations.form.photo": "Creation photo",
  "creations.form.components": "Components",
  "creations.form.componentsHint":
    "Name each piece you want to dress in a different scrap.",
  "creations.form.addPiece": "Add",
  "creations.form.piece": "Piece {index}",
  "creations.form.removePiece": "Remove piece {index}",
  "creations.form.piecePlaceholderFirst": "Body",
  "creations.form.piecePlaceholderNext": "Closure",
  "creations.form.area": "Area on the photo (optional)",
  "creations.form.regionX": "X %",
  "creations.form.regionY": "Y %",
  "creations.form.regionWidth": "Width %",
  "creations.form.regionHeight": "Height %",
  "creations.form.regionAuto": "auto",
  "creations.form.areaHelp":
    "Leave blank to split the photo into equal horizontal bands. Set all four values to target a specific piece.",
  "creations.form.submit": "Add creation",
  "creations.form.pending": "Adding creation…",
  "creations.form.failed": "Could not add the creation. Please try again.",

  // generate
  "generate.eyebrow": "The combination",
  "generate.title": "Generate a scrap study",
  "generate.description":
    "Choose a creation and assign one scrap to each component. Scrapgen blends the scrap textures over the creation photo, then saves the preview to your gallery.",
  "generate.counts":
    "{creations, plural, one {# creation} other {# creations}} · {scraps, plural, one {# scrap} other {# scraps}}",
  "generate.missingScrap.title": "Add a scrap first",
  "generate.missingScrap.description":
    "The generator needs at least one scrap photo to dress the creation.",
  "generate.missingScrap.action": "Go to scraps",
  "generate.missingCreation.title": "Add a creation first",
  "generate.missingCreation.description":
    "A creation photo and its components tell the generator where each scrap goes.",
  "generate.missingCreation.action": "Go to creations",
  "generate.privateNote": "Previews are stored privately in your gallery.",
  "generate.creationPhoto": "Creation photo",
  "generate.willReceive":
    "{count, plural, one {# component} other {# components}} will receive a scrap. Each patch is blended over its area of the photo.",
  "generate.plan.title": "Build the scrap plan",
  "generate.plan.description":
    "Pick a creation, then dress each component with one of your scraps.",
  "generate.plan.title.label": "Title (optional)",
  "generate.plan.title.hint": "Leave empty to use the creation name.",
  "generate.plan.creation": "Creation",
  "generate.submit": "Generate scrap study",
  "generate.pending": "Composing your study…",
  "generate.serverNote": "Rendering happens on the server and can take a few seconds.",
  "generate.chooseCreation": "Choose a creation to generate.",
  "generate.chooseScraps": "Choose a scrap for every component.",
  "generate.failed": "Could not generate the study. Please try again.",

  // gallery & study detail
  "gallery.eyebrow": "The archive",
  "gallery.title": "Scrap studies",
  "gallery.description":
    "Every generated preview is kept here. Open a study to see the component recipe or generate a new variation.",
  "gallery.newStudy": "New study",
  "gallery.empty.title": "The gallery is waiting",
  "gallery.empty.description":
    "Generate a preview by combining a creation with one or more scraps. Each study appears here automatically.",
  "gallery.empty.action": "Generate a study",
  "study.eyebrow": "Scrap study",
  "study.description":
    "Generated {date} from {count, plural, one {# component} other {# components}}.",
  "study.recipe.title": "Scrap recipe",
  "study.recipe.description": "One scrap was applied to each component area.",
  "study.original": "Original creation",
  "study.details.title": "Study details",
  "study.details.creation": "Creation",
  "study.details.components": "Components",
  "study.details.created": "Created",
  "study.details.source": "Source",
  "study.details.sourceValue": "Local compositor",
  "study.download": "Download image",
  "study.badge.private": "Private to your studio",
  "study.badge.mock": "Mock account",

  // settings
  "settings.eyebrow": "Your studio",
  "settings.description": "Personal preferences for your account.",
  "settings.language.title": "Language",
  "settings.language.description":
    "Choose the language of the interface. By default Scrapgen follows your browser.",
  "settings.language.label": "Interface language",
  "settings.language.browser": "Browser default",
  "settings.language.en": "English",
  "settings.language.it": "Italiano",
  "settings.language.current": "Currently showing: {language}.",
  "settings.save": "Save settings",
  "settings.saving": "Saving…",
  "settings.saved": "Settings saved.",
  "settings.failed": "Could not save the settings. Please try again.",

  // login
  "login.title": "Sign in",
  "login.tagline": "Small projects, beautiful scraps",
  "login.headline": "From scrap to sketch, before the first cut.",
  "login.lead":
    "Scrapgen combines the scraps you already have with the creations you love, so you can preview a pouch, a wallet or a small backpack without wasting a thread.",
  "login.feature.catalog.title": "Catalog your scraps",
  "login.feature.catalog.description":
    "Photograph every scrap once and keep the stash searchable.",
  "login.feature.map.title": "Map creation pieces",
  "login.feature.map.description":
    "Describe the body, closure or base of each small project.",
  "login.feature.preview.title": "Preview the combination",
  "login.feature.preview.description":
    "See a finished scrap study before you cut anything.",
  "login.badge": "Placeholder authentication",
  "login.welcome": "Welcome back to the studio.",
  "login.intro":
    "Sign in to catalog scraps, map creations and create new scrap studies.",
  "login.username": "Username",
  "login.usernamePlaceholder": "Your studio handle",
  "login.password": "Password",
  "login.showPassword": "Show password",
  "login.hidePassword": "Hide password",
  "login.submit": "Enter the studio",
  "login.pending": "Opening your studio…",
  "login.demo.title": "Demo access",
  "login.demo.use": "Use",
  "login.demo.fill": "Fill in",
  "login.footer": "This MVP uses a mock account. No real user data is stored.",
  "login.invalid":
    "Incorrect username or password. Use the demo credentials below.",

  // image input
  "image.choose": "Choose or drop a photo",
  "image.hint": "JPEG, PNG or WebP · up to 8 MB",
  "image.remove": "Remove",
  "image.previewAlt": "Selected photo preview",

  // not found & error pages
  "notFound.eyebrow": "404 · Loose thread",
  "notFound.title": "This piece is not in the creation.",
  "notFound.description":
    "The page you are looking for may have been moved, deleted or never existed.",
  "notFound.back": "Back to the studio",
  "error.eyebrow": "A stitch slipped",
  "error.title": "Something went wrong.",
  "error.description":
    "The studio hit an unexpected error. Try again; if it keeps happening, check the server logs.",
  "error.retry": "Try again",

  // domain errors
  "error.generic": "Something went wrong. Please try again.",
  "error.settings.languageUnsupported": "That language is not supported.",
  "error.image.unsupportedType":
    "Unsupported image type. Use a JPEG, PNG or WebP file.",
  "error.image.invalidOwner": "Invalid owner id.",
  "error.image.invalidFileId": "Invalid file id.",
  "error.image.badType": "The photo must be a JPEG, PNG or WebP image.",
  "error.image.required.scrap": "Choose a photo for the scrap.",
  "error.image.required.creation": "Choose a photo for the creation.",
  "error.image.tooLarge.scrap": "The scrap photo must be smaller than {maxMb} MB.",
  "error.image.tooLarge.creation":
    "The creation photo must be smaller than {maxMb} MB.",
  "error.image.invalid.scrap": "The scrap photo is not a valid image.",
  "error.image.invalid.creation": "The creation photo is not a valid image.",
  "error.form.descriptionTooLong":
    "Description must be {max} characters or fewer.",
  "error.form.invalid": "Please check the form.",
  "error.scrap.idRequired": "Scrap id is required.",
  "error.scrap.ownerRequired": "Scrap owner is required.",
  "error.scrap.nameRequired": "Scrap name is required.",
  "error.scrap.nameTooLong": "Scrap name must be {max} characters or fewer.",
  "error.scrap.descriptionTooLong":
    "Scrap description must be {max} characters or fewer.",
  "error.scrap.colorTooLong": "Color must be {max} characters or fewer.",
  "error.scrap.imageRequired": "A scrap image is required.",
  "error.creation.idRequired": "Creation id is required.",
  "error.creation.ownerRequired": "Creation owner is required.",
  "error.creation.nameRequired": "Creation name is required.",
  "error.creation.nameTooLong":
    "Creation name must be {max} characters or fewer.",
  "error.creation.descriptionTooLong":
    "Creation description must be {max} characters or fewer.",
  "error.creation.imageRequired": "A creation image is required.",
  "error.creation.componentsRequired":
    "Add at least one component to the creation.",
  "error.creation.tooManyComponents":
    "A creation can have at most {max} components.",
  "error.creation.componentIdMissing": "Component {index} is missing its id.",
  "error.creation.componentNameRequired": "Component {index} needs a name.",
  "error.creation.componentNameTooLong":
    "Component names must be {max} characters or fewer.",
  "error.creation.duplicateComponentName": "Duplicate component name: “{name}”.",
  "error.creation.regionIncomplete":
    "Component “{name}” needs a complete area (X, Y, width and height).",
  "error.creation.regionOutside":
    "Component “{name}” area must fit inside the creation image.",
  "error.creation.notFound": "Creation not found.",
  "error.generation.idRequired": "Generation id is required.",
  "error.generation.titleTooLong": "The title must be at most {max} characters.",
  "error.generation.imageRequired": "A generation image is required.",
  "error.generation.componentsRequired":
    "A generation needs at least one component.",
  "error.generation.unknownComponent":
    "The selection contains an unknown creation component.",
  "error.generation.componentSelectedTwice":
    "Component “{name}” was selected more than once.",
  "error.generation.scrapNotInCatalog":
    "One of the selected scraps is not in your catalog.",
  "error.generation.scrapNotOwned":
    "One of the selected scraps does not belong to this workshop.",
  "error.generation.scrapRequired": "Choose a scrap for every component.",
  "error.generation.noScrapForComponent":
    "No scrap selected for component “{name}”.",
  "error.generation.notFound": "Generation not found.",
} satisfies ErrorMessages & Record<string, string>;

export type MessageKey = keyof typeof en;
