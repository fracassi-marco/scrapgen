/**
 * Stable identifiers for user-facing failures. The UI translates them; the
 * English message carried by the error is only meant for logs and tests.
 */
export type ErrorCode =
  | "auth.emailInvalid"
  | "auth.emailTaken"
  | "auth.passwordTooShort"
  | "auth.passwordTooLong"
  | "auth.passwordMismatch"
  | "settings.languageUnsupported"
  | "image.unsupportedType"
  | "image.invalidOwner"
  | "image.invalidFileId"
  | "image.badType"
  | "image.required.scrap"
  | "image.required.creation"
  | "image.tooLarge.scrap"
  | "image.tooLarge.creation"
  | "image.invalid.scrap"
  | "image.invalid.creation"
  | "image.backgroundNotRemovable"
  | "form.descriptionTooLong"
  | "form.invalid"
  | "scrap.idRequired"
  | "scrap.ownerRequired"
  | "scrap.nameRequired"
  | "scrap.nameTooLong"
  | "scrap.descriptionTooLong"
  | "scrap.colorTooLong"
  | "scrap.imageRequired"
  | "scrap.statusInvalid"
  | "scrap.notFound"
  | "creation.idRequired"
  | "creation.ownerRequired"
  | "creation.nameRequired"
  | "creation.nameTooLong"
  | "creation.descriptionTooLong"
  | "creation.imageRequired"
  | "creation.componentsRequired"
  | "creation.tooManyComponents"
  | "creation.componentIdMissing"
  | "creation.componentNameRequired"
  | "creation.componentNameTooLong"
  | "creation.duplicateComponentName"
  | "creation.componentLocationTooLong"
  | "creation.componentLocationRequired"
  | "creation.tooManyMaterials"
  | "creation.materialIdMissing"
  | "creation.materialNameRequired"
  | "creation.materialNameTooLong"
  | "creation.materialUnitInvalid"
  | "creation.materialQuantityInvalid"
  | "creation.materialPiecesWhole"
  | "creation.notFound"
  | "generation.idRequired"
  | "generation.imageRequired"
  | "generation.titleTooLong"
  | "generation.componentsRequired"
  | "generation.unknownComponent"
  | "generation.componentSelectedTwice"
  | "generation.scrapNotInCatalog"
  | "generation.scrapNotOwned"
  | "generation.scrapRequired"
  | "generation.noScrapForComponent"
  | "generation.notFound";

export type ErrorParams = Readonly<Record<string, string | number>>;

export class DomainError extends Error {
  readonly code: ErrorCode;
  readonly params: ErrorParams;

  constructor(code: ErrorCode, message: string, params: ErrorParams = {}) {
    super(message);
    this.name = "DomainError";
    this.code = code;
    this.params = params;
  }
}

export class ValidationError extends DomainError {
  constructor(code: ErrorCode, message: string, params: ErrorParams = {}) {
    super(code, message, params);
    this.name = "ValidationError";
  }
}

export class NotFoundError extends DomainError {
  constructor(code: ErrorCode, message: string, params: ErrorParams = {}) {
    super(code, message, params);
    this.name = "NotFoundError";
  }
}
