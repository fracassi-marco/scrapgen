import type { ErrorCode } from "../../../domain/shared/errors.ts";

type ErrorMessages = { [Code in ErrorCode as `error.${Code}`]: string };

export const en = {
  // metadata
  "meta.title": "Scrapgen — scrap sketches for small sewing projects",
  "meta.description":
    "Catalog your scraps and creations, then preview finished pieces made from your scraps.",

  // common
  "common.notes": "Notes",
  "common.working": "Working…",

  // brand & navigation
  "brand.tagline": "Scrap sketches",
  "nav.main": "Main",
  "nav.dashboard": "Dashboard",
  "nav.scraps": "Scraps",
  "nav.creations": "Creations",
  "nav.generate": "Generate",
  "nav.gallery": "Gallery",
  "nav.settings": "Settings",
  "shell.mockStudio": "Your studio",
  "shell.signOut": "Sign out",

  // cards
  "gallery.filter.showing": "Showing sketches of {name}",
  "gallery.filter.clear": "Show all",
  "creations.generate": "Generate a sketch",
  "card.added": "Added {date}",
  "card.generationAlt": "Scrap sketch for {name}",
  "card.originalAlt": "Original photo of {name}",

  // dashboard
  "dashboard.greeting.morning": "Good morning, {name}",
  "dashboard.greeting.afternoon": "Good afternoon, {name}",
  "dashboard.greeting.evening": "Good evening, {name}",
  "dashboard.title": "Your scrap playground",
  "dashboard.description":
    "Catalog what you have, describe what you make, and preview the combination before cutting into a single scrap.",
  "dashboard.cta.generate": "New scrap sketch",
  "dashboard.cta.addFirst": "Add your first scrap",
  "dashboard.stat.studies": "Sketches",
  "dashboard.stat.scrapsHint": "in your stash",
  "dashboard.stat.creationsHint": "small projects",
  "dashboard.stat.studiesHint": "scrap previews",
  "dashboard.recent.title": "Recent sketches",
  "dashboard.recent.description": "Your latest creation and scrap combinations.",
  "dashboard.empty.title": "No scrap sketches yet",
  "dashboard.empty.descriptionReady":
    "Pick a creation, assign a scrap to each piece, and generate your first preview.",
  "dashboard.empty.descriptionMissing":
    "Add at least one scrap and one creation to generate your first preview.",
  "dashboard.empty.generate": "Generate a sketch",
  "dashboard.empty.start": "Start with scraps",
  "dashboard.quickStart.badge": "Quick start",
  "dashboard.quickStart.title": "Three steps to a sketch.",
  "dashboard.quickStart.description": "Everything stays in your mock studio.",
  "dashboard.quickStart.addScraps": "Add scraps",
  "dashboard.quickStart.mapCreation": "Map a creation",
  "dashboard.quickStart.generate": "Generate a preview",
  "dashboard.how.title": "How previews work",
  "dashboard.how.body":
    "Each creation is split into components — body, closure, base. You choose a scrap for every piece and Scrapgen composes a scrap sketch on top of the creation photo.",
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
  "creations.form.name": "Creation name",
  "creations.form.namePlaceholder": "Everyday zip pouch",
  "creations.form.notesPlaceholder":
    "Size, difficulty, what the pieces are for…",
  "creations.form.photo": "Creation photo",
  "creations.form.removeBackground": "Remove background",
  "creations.form.removeBackgroundHint":
    "Works best on a plain, uniform background.",
  "creations.form.components": "Components",
  "creations.form.componentsHint":
    "Name each piece you want to dress in a different scrap.",
  "creations.form.addPiece": "Add",
  "creations.form.piece": "Piece {index}",
  "creations.form.removePiece": "Remove piece {index}",
  "creations.form.piecePlaceholderFirst": "Body",
  "creations.form.piecePlaceholderNext": "Closure",
  "creations.form.location": "Where is it on the photo?",
  "creations.form.locationPlaceholderFirst": "The large lower part, most of the bag",
  "creations.form.locationPlaceholderNext": "The small flap on top of the bag",
  "creations.form.submit": "Add creation",
  "creations.form.pending": "Adding creation…",
  "creations.form.failed": "Could not add the creation. Please try again.",

  // generate
  "generate.eyebrow": "The combination",
  "generate.title": "Generate a scrap sketch",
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
  "generate.submit": "Generate scrap sketch",
  "generate.pending": "Composing your sketch…",
  "generate.serverNote": "Rendering happens on the server and can take a few seconds.",
  "generate.chooseCreation": "Choose a creation to generate.",
  "generate.chooseScraps": "Choose a scrap for every component.",
  "generate.failed": "Could not generate the sketch. Please try again.",

  // gallery & sketch detail
  "gallery.eyebrow": "The archive",
  "gallery.title": "Scrap sketches",
  "gallery.description":
    "Every generated preview is kept here. Open a sketch to see the component recipe or generate a new variation.",
  "gallery.newStudy": "New sketch",
  "gallery.empty.title": "The gallery is waiting",
  "gallery.empty.description":
    "Generate a preview by combining a creation with one or more scraps. Each sketch appears here automatically.",
  "gallery.empty.action": "Generate a sketch",
  "study.eyebrow": "Scrap sketch",
  "study.description":
    "Generated {date} from {count, plural, one {# component} other {# components}}.",
  "study.recipe.title": "Scrap recipe",
  "study.recipe.description": "One scrap was applied to each component area.",
  "study.original": "Original creation",
  "study.details.title": "Sketch details",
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
    "See a finished scrap sketch before you cut anything.",
  "login.badge": "Secure sign-in",
  "login.welcome": "Welcome back to the studio.",
  "login.intro":
    "Sign in to catalog scraps, map creations and create new scrap sketches.",
  "login.email": "Email",
  "login.emailPlaceholder": "you@example.com",
  "login.password": "Password",
  "login.showPassword": "Show password",
  "login.hidePassword": "Hide password",
  "login.submit": "Enter the studio",
  "login.pending": "Opening your studio…",
  "login.footer": "Your account is private: scraps and creations are only visible to you.",
  "login.invalid": "Incorrect email or password.",
  "login.noAccount": "New here?",
  "login.createAccount": "Create an account",

  // register
  "register.title": "Create account",
  "register.badge": "New studio",
  "register.welcome": "Open your own studio.",
  "register.intro":
    "Enter your email and choose a password to start cataloging scraps and creations.",
  "register.email": "Email",
  "register.emailPlaceholder": "you@example.com",
  "register.passwordHint": "At least 8 characters.",
  "register.confirmPassword": "Confirm password",
  "register.submit": "Create my studio",
  "register.pending": "Creating your studio…",
  "register.failed": "Could not create the account. Please try again.",
  "register.haveAccount": "Already have an account?",
  "register.signIn": "Sign in",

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
  "error.auth.emailInvalid": "Enter a valid email address.",
  "error.auth.emailTaken": "This email is already registered.",
  "error.auth.passwordTooShort": "Password must be at least {min} characters.",
  "error.auth.passwordTooLong": "Password must be at most {max} characters.",
  "error.auth.passwordMismatch": "The two passwords do not match.",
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
  "error.image.backgroundNotRemovable":
    "Could not remove the background: the photo needs a plain, uniform background. Retake it or untick \"Remove background\".",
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
  "error.creation.componentLocationTooLong":
    "Component locations must be {max} characters or fewer.",
  "error.creation.componentLocationRequired":
    "Describe where “{name}” is on the photo.",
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
  // edit & delete (shared)
  "common.edit": "Edit",
  "common.save": "Save changes",
  "common.delete": "Delete",
  "common.cancel": "Cancel",
  "common.back": "Back",

  // scrap availability
  "scraps.form.status": "Availability",
  "scraps.status.available": "Available",
  "scraps.status.low": "Running low",
  "scraps.status.finished": "Used up",
  "scraps.status.incoming": "Incoming",

  // scrap edit & delete
  "scraps.edit.eyebrow": "The stash",
  "scraps.edit.title": "Edit scrap",
  "scraps.edit.description":
    "Update the details or the availability. The photo stays the same.",
  "scraps.edit.pending": "Saving…",
  "scraps.edit.failed": "Could not save the scrap. Please try again.",
  "scraps.delete.title": "Delete this scrap",
  "scraps.delete.description":
    "The scrap leaves your stash. Studies you already generated keep their images.",
  "scraps.delete.action": "Delete scrap",
  "scraps.delete.confirm": "Yes, delete it",
  "scraps.delete.pending": "Deleting…",
  "scraps.delete.failed": "Could not delete the scrap. Please try again.",

  // creation materials
  "creations.materials.title": "Materials needed",
  "creations.materials.hint":
    "Fabric in m², ribbons or cords in m, accessories as pieces (buttons, hooks…).",
  "creations.materials.add": "Add",
  "creations.materials.item": "Item {index}",
  "creations.materials.namePlaceholderFirst": "Main fabric",
  "creations.materials.namePlaceholderNext": "Buttons",
  "creations.materials.quantity": "Quantity",
  "creations.materials.unit": "Unit",
  "creations.materials.remove": "Remove item {index}",
  "creations.materials.unit.m2": "m²",
  "creations.materials.unit.m": "m",
  "creations.materials.unit.pcs": "pcs",
  "creations.materials.card": "Materials",

  // creation edit & delete
  "creations.edit.eyebrow": "The shapes",
  "creations.edit.title": "Edit creation",
  "creations.edit.description":
    "Update the name, notes, pieces and materials. The photo stays the same.",
  "creations.edit.pending": "Saving…",
  "creations.edit.failed": "Could not save the creation. Please try again.",
  "creations.delete.title": "Delete this creation",
  "creations.delete.description":
    "The creation leaves your catalog. Studies you already generated keep their images.",
  "creations.delete.action": "Delete creation",
  "creations.delete.confirm": "Yes, delete it",
  "creations.delete.pending": "Deleting…",
  "creations.delete.failed": "Could not delete the creation. Please try again.",

  // new errors
  "error.scrap.statusInvalid":
    "Choose a valid availability for the scrap.",
  "error.scrap.notFound": "Scrap not found.",
  "error.creation.tooManyMaterials":
    "A creation can list at most {max} materials.",
  "error.creation.materialIdMissing": "Material {index} is missing its id.",
  "error.creation.materialNameRequired": "Material {index} needs a name.",
  "error.creation.materialNameTooLong":
    "Material names must be {max} characters or fewer.",
  "error.creation.materialUnitInvalid":
    "Material “{name}” has an invalid unit.",
  "error.creation.materialQuantityInvalid":
    "Material “{name}” needs a quantity greater than zero.",
  "error.creation.materialPiecesWhole":
    "Material “{name}” must be a whole number of pieces.",
  // creation detail
  "creations.detail.eyebrow": "The shapes",
  "creations.detail.pieces": "Pieces",
  "creations.detail.studies": "Sketches",
  "creations.detail.studiesDescription":
    "Every scrap sketch made from this creation.",
  "creations.detail.emptyTitle": "No sketches yet",
  "creations.detail.emptyDescription":
    "Pick a scrap for each piece and generate the first preview.",
} satisfies ErrorMessages & Record<string, string>;

export type MessageKey = keyof typeof en;
