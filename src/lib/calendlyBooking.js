const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function buildCalendlyBookingUrl(invitation) {
  if (
    invitation?.link_type !== "calendly" ||
    typeof invitation.booking_reference !== "string" ||
    !UUID_PATTERN.test(invitation.booking_reference) ||
    typeof invitation.invitation_url !== "string"
  ) {
    return "";
  }

  const raw = invitation.invitation_url.trim();

  if (!raw || raw.length > 2048 || /\s/.test(raw)) {
    return "";
  }

  try {
    const url = new URL(raw);

    if (
      url.protocol !== "https:" ||
      url.hostname !== "calendly.com" ||
      url.username ||
      url.password ||
      url.port ||
      url.hash ||
      !/^\/[A-Za-z0-9_-]+\/[A-Za-z0-9_-]+\/?$/.test(
        url.pathname
      )
    ) {
      return "";
    }

    url.searchParams.set(
      "utm_source",
      "ltc_application"
    );

    url.searchParams.set(
      "utm_medium",
      "candidate_portal"
    );

    url.searchParams.set(
      "utm_content",
      invitation.booking_reference
    );

    const result = url.toString();

    return result.length <= 2048 ? result : "";
  } catch {
    return "";
  }
}