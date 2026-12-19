const GOOGLE_MAPS_LINK =
  /^https:\/\/(?:maps\.app\.goo\.gl\/[a-zA-Z0-9]+|(?:www\.|maps\.)?google\.com\/maps(?:[/?].*)?)$/;
const GOOGLE_MAPS_EMBED = /^https:\/\/www\.google\.com\/maps\/embed\?pb=/;

export function getMapLocation(
  address: string,
  pin?: { mapUrl?: string; mapEmbedUrl?: string },
) {
  const query = address.trim();
  if (!query) return null;

  const embed = new URL("https://maps.google.com/maps");
  embed.search = new URLSearchParams({
    q: query,
    hl: "vi",
    z: "18",
    iwloc: "A",
    output: "embed",
  }).toString();
  const search = new URL("https://www.google.com/maps/search/");
  search.search = new URLSearchParams({ api: "1", query }).toString();
  const customEmbed = pin?.mapEmbedUrl?.trim() || "";
  const customSearch = pin?.mapUrl?.trim() || "";
  return {
    address: query,
    embedUrl: GOOGLE_MAPS_EMBED.test(customEmbed) ? customEmbed : embed.href,
    searchUrl: GOOGLE_MAPS_LINK.test(customSearch) ? customSearch : search.href,
  };
}
