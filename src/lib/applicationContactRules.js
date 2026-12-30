export function normalizePhoneContacts(value, multiple = false) {
  if (typeof value !== "string") {
    return value == null ? "" : null;
  }

  const text = value.trim();
  if (!text) return "";

  const parts = text
    .split(/[,;\n]/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (
    !parts.length ||
    (!multiple && parts.length !== 1)
  ) {
    return null;
  }

  const normalized = [];

  for (const part of parts) {
    if (!/^[+\d\s().-]+$/.test(part)) return null;

    let phone = part.replace(/[\s().-]/g, "");

    if (phone.startsWith("00")) {
      phone = "+" + phone.slice(2);
    }

    if (/^0\d{10}$/.test(phone)) {
      phone = "+234" + phone.slice(1);
    } else if (/^234\d{10}$/.test(phone)) {
      phone = "+" + phone;
    }

    if (!/^\+[1-9]\d{6,14}$/.test(phone)) {
      return null;
    }

    if (
      phone.startsWith("+234") &&
      !/^\+234[1-9]\d{9}$/.test(phone)
    ) {
      return null;
    }

    normalized.push(phone);
  }

  const result = normalized.join(", ");

  return result.length <= (multiple ? 120 : 40)
    ? result
    : null;
}

export function phoneIssue(
  value,
  label,
  required = false,
  multiple = false
) {
  const normalized = normalizePhoneContacts(
    value,
    multiple
  );

  if (
    normalized === null ||
    (required && !normalized)
  ) {
    return `${label}: enter a Nigerian 11-digit number, such as 08031234567, or an international number such as +2348031234567.${
      multiple
        ? " Separate multiple numbers with commas."
        : " Enter one number only."
    }`;
  }

  return "";
}

export function validatePersonalContactDetails(
  personal,
  requireConnection = true
) {
  const phoneError =
    phoneIssue(
      personal.whatsapp,
      "WhatsApp number",
      true
    ) ||
    phoneIssue(
      personal.other_phones,
      "Other phone contacts",
      false,
      true
    );

  if (phoneError) return phoneError;
  if (!requireConnection) return "";

  if (
    !["yes", "no"].includes(
      personal.has_ltc_connection
    )
  ) {
    return "Tell us whether you have relatives or know anyone working at Nigeria Light Training Center.";
  }

  if (
    personal.has_ltc_connection === "yes" &&
    (
      typeof personal.ltc_connection_names !== "string" ||
      !personal.ltc_connection_names.trim() ||
      personal.ltc_connection_names.length > 500
    )
  ) {
    return "Provide the full names of the people you know working at Nigeria Light Training Center (maximum 500 characters).";
  }

  return "";
}

export function validateChurchContacts(church) {
  return (
    phoneIssue(
      church.president_phone,
      "Stake / District President phone contacts",
      false,
      true
    ) ||
    phoneIssue(
      church.local_leader_phone,
      "Bishop / Branch President phone contacts",
      false,
      true
    )
  );
}

export function displayPhoneContacts(value) {
  return normalizePhoneContacts(value, true) ?? value;
}
