const BASE_URL = process.env.NEXT_PUBLIC_CMS_API_BASE_URL;

// CMS content changes rarely. Caching it for a minute lets pages be served
// from cache instead of waiting on the CMS on every single visit; edits in
// the CMS appear on the site within a minute.
const CMS_REVALIDATE_SECONDS = 60;

export async function getApi(param) {
  const response = await fetch(
    `${BASE_URL}/api/get-req-data/sections?type=slug&value=${param}&get_section=yes&image=yes&post=yes&file=no&gallery=no`,
    { next: { revalidate: CMS_REVALIDATE_SECONDS } }
  );
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}

export async function getChildApi(param) {
  const response = await fetch(
    `${BASE_URL}/api/get-req-data/child-pages?page_id=${param}&image=yes&post=yes&file=no&gallery=no&sections=yes`,
    { next: { revalidate: CMS_REVALIDATE_SECONDS } }
  );
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}

export async function getSettingApi() {
  const response = await fetch(
    // Runs in the browser; caching is set by the /api/cms route's headers.
    `/api/cms/get-req-data/settings-data`,
  );
  if (!response.ok) {
    let message = `HTTP error! status: ${response.status}`;
    try {
      const body = await response.json();
      message = body?.error || body?.message || message;
    } catch {
      // Keep the status-based message when the error body is not JSON.
    }
    throw new Error(message);
  }
  return response.json();
}
