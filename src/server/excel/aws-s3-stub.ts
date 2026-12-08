// Stub for the optional S3 entry point of unzipper (>=0.12.4).
// Elferdos only extracts local Excel files, never S3 objects, so this
// code path is never reached. It exists only so the bundler can resolve
// the optional `@aws-sdk/client-s3` require inside unzipper without
// pulling the whole AWS SDK into the server bundle.
export class GetObjectCommand {
  constructor() {
    throw new Error("S3 extraction is not supported by this app");
  }
}

export class HeadObjectCommand {
  constructor() {
    throw new Error("S3 extraction is not supported by this app");
  }
}
