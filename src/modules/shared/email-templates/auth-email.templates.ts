const APP_URL = process.env.BETTER_AUTH_URL || "http://localhost:5001";
const LOGO_URL = `${APP_URL}/drgodly-logo.jpeg`;

const BRAND = "DrGodly";
const TEAL = "#0d9488";
const TEAL_DARK = "#0f766e";
const INK = "#0f172a";
const DANGER = "#dc2626";
const DANGER_DARK = "#b91c1c";

function button(url: string, label: string, color = TEAL, hover = TEAL_DARK): string {
  return `
    <table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0;">
      <tr>
        <td align="center" bgcolor="${color}" style="border-radius:8px;">
          <a href="${url}"
             style="display:inline-block; padding:13px 28px; font-family:Arial, Helvetica, sans-serif; font-size:15px; font-weight:600; color:#ffffff; text-decoration:none; border-radius:8px; background:${color}; border:1px solid ${hover};">
            ${label}
          </a>
        </td>
      </tr>
    </table>`;
}

function baseTemplate(options: {
  title: string;
  preheader: string;
  body: string;
}): string {
  const { title, preheader, body } = options;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0; padding:0; background-color:#f1f5f9; font-family:Arial, Helvetica, sans-serif;">
  <div style="display:none; max-height:0; overflow:hidden; opacity:0;">
    ${preheader}
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f1f5f9; padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="520" cellpadding="0" cellspacing="0" style="width:520px; max-width:100%; background:#ffffff; border-radius:14px; overflow:hidden; border:1px solid #e2e8f0;">

          <!-- Header -->
          <tr>
            <td style="background:${INK}; padding:24px 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="vertical-align:middle; padding-right:10px;">
                    <img src="${LOGO_URL}" width="32" height="32" alt="${BRAND}"
                         style="display:block; width:32px; height:32px; border-radius:8px; object-fit:cover;" />
                  </td>
                  <td style="vertical-align:middle;">
                    <span style="font-size:17px; font-weight:700; color:#ffffff; letter-spacing:-0.01em;">${BRAND}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:36px 32px 8px 32px;">
              <h1 style="margin:0 0 18px 0; font-size:20px; line-height:28px; font-weight:700; color:${INK};">
                ${title}
              </h1>
              ${body}
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="padding:24px 32px 32px 32px;">
              <hr style="border:none; border-top:1px solid #e2e8f0; margin:0 0 20px 0;" />
              <p style="margin:0; font-size:12px; line-height:18px; color:#94a3b8;">
                This is an automated message from ${BRAND} Identity. If you have questions, contact your care team through the ${BRAND} app — please don't reply to this email.
              </p>
              <p style="margin:12px 0 0 0; font-size:12px; color:#cbd5e1;">
                © ${new Date().getFullYear()} ${BRAND}. All rights reserved.
              </p>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

const paragraph = (text: string) =>
  `<p style="margin:0 0 16px 0; font-size:15px; line-height:23px; color:#334155;">${text}</p>`;

const smallNote = (text: string) =>
  `<p style="margin:8px 0 0 0; font-size:13px; line-height:20px; color:#64748b;">${text}</p>`;

export function getPasswordResetTemplate(url: string, name: string): string {
  return baseTemplate({
    title: "Reset your password",
    preheader: "Use this link to reset your DrGodly account password.",
    body: `
      ${paragraph(`Hi ${name},`)}
      ${paragraph("We received a request to reset the password for your DrGodly account. Click the button below to choose a new one — this link expires in 1 hour.")}
      ${button(url, "Reset Password")}
      ${smallNote("If you didn't request a password reset, you can safely ignore this email — your account remains secure.")}
    `,
  });
}

export function getChangeEmailTemplate(url: string, name: string): string {
  return baseTemplate({
    title: "Confirm your new email address",
    preheader: "Confirm the email address change on your DrGodly account.",
    body: `
      ${paragraph(`Hi ${name},`)}
      ${paragraph("Please confirm you'd like to use this address for your DrGodly account. This link expires in 1 hour.")}
      ${button(url, "Confirm Email Change")}
      ${smallNote("If you didn't request this change, please contact support immediately — someone may have accessed your account.")}
    `,
  });
}

export function getDeleteAccountTemplate(url: string, name: string): string {
  return baseTemplate({
    title: "Confirm account deletion",
    preheader: "Confirm you want to permanently delete your DrGodly account.",
    body: `
      ${paragraph(`Hi ${name},`)}
      ${paragraph("We received a request to permanently delete your DrGodly account, including your consultation history and personal data. This action cannot be undone.")}
      ${button(url, "Delete My Account", DANGER, DANGER_DARK)}
      ${smallNote("If you didn't request this, ignore this email — your account is safe and no changes have been made.")}
    `,
  });
}

export function getMagicLinkTemplate(url: string): string {
  return baseTemplate({
    title: "Your sign-in link",
    preheader: "Click to sign in to your DrGodly account.",
    body: `
      ${paragraph("Click the button below to sign in to your DrGodly account. This link expires in 10 minutes and can only be used once.")}
      ${button(url, "Sign In")}
      ${smallNote("If you didn't request this, you can safely ignore this email.")}
    `,
  });
}

export function getOtpTemplate(otp: string, subject: string): string {
  return baseTemplate({
    title: subject,
    preheader: `Your DrGodly verification code is ${otp}.`,
    body: `
      ${paragraph("Use the code below to complete your verification. It expires in 10 minutes.")}
      <table role="presentation" cellpadding="0" cellspacing="0" style="margin:20px 0;">
        <tr>
          <td style="background:#f0fdfa; border:1px solid #99f6e4; border-radius:10px; padding:18px 28px;">
            <span style="font-family:'Courier New', monospace; font-size:30px; font-weight:700; letter-spacing:10px; color:${TEAL_DARK};">${otp}</span>
          </td>
        </tr>
      </table>
      ${smallNote("Do not share this code with anyone — DrGodly staff will never ask for it.")}
    `,
  });
}

export function getExistingEmailSignupTemplate(): string {
  return baseTemplate({
    title: "Sign-in attempt on your account",
    preheader: "Someone tried to create a DrGodly account with your email.",
    body: `
      ${paragraph("Someone tried to create a new DrGodly account using your email address.")}
      ${paragraph("If this was you, try signing in instead. If you've forgotten your password, use the password reset link on the sign-in page.")}
      ${smallNote("If this wasn't you, no action is needed — your account has not been affected.")}
    `,
  });
}

export function getEmailVerificationTemplate(
  link: string,
  name: string,
  companyName: string = BRAND,
): string {
  return baseTemplate({
    title: "Verify your email address",
    preheader: "Confirm your email to finish setting up your DrGodly account.",
    body: `
      ${paragraph(`Hi ${name},`)}
      ${paragraph("Thanks for signing up! To complete your registration and start using your account, please verify your email address.")}
      ${button(link, "Verify Email")}
      ${smallNote("If you didn't create this account, you can safely ignore this message.")}
      ${smallNote(`Thanks,<br />${companyName}`)}
    `,
  });
}
