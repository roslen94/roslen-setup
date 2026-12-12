// Country only: never return or store the visitor's IP address.
export default function handler(request, context) {
  const country = context.geo?.country?.code || null;
  return new Response(JSON.stringify({country}), {
    headers: {"content-type":"application/json; charset=utf-8", "cache-control":"private, no-store"}
  });
}
export const config = {path: "/api/roslen-country"};
