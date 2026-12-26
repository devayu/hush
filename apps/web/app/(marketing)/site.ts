import { getAuthConfig } from "@/lib/auth-config";

/** Who runs this copy of hush. Shown on the legal pages and in the footer. */
export const operator = "Offspace Studio";
export const operatorUrl = "https://www.offspace.studio";

/** A public address for privacy and security questions. */
export const contact = "hello@offspace.studio";

/**
 * Where people can read the code. Set it when the repository is public: the footer and the security page then
 * say so. The licence (FSL) is not open source, so never call it that.
 */
export const sourceUrl: string | null = "https://github.com/devayu/hush";

export const updated = "26 December 2026";

/** Whether visits to the public pages are counted, and crashes reported. A copy without these settings does neither. */
export const countsVisits = Boolean(process.env.HUSH_VISITS_URL && process.env.HUSH_VISITS_SITE);
export const reportsCrashes = Boolean(process.env.HUSH_ERRORS_DSN);

/** What has shipped. Turn one on in the same commit that ships it: the text is already written. */
const live = {
  passkeys: true,
  kms: true,
  recoveryCopy: true,
  accountLimits: true,
  accountDeletion: true,
};

/**
 * What the pages may describe. While sign-up is closed they show hush as it will be at launch. Once anyone can create an
 * account, only what is `live`, because people decide what to store here from these pages.
 */
export async function features() {
  const { signup } = await getAuthConfig();
  return (feature: keyof typeof live) => !signup || live[feature];
}
