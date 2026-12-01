const BASE_URL = process.env.NEXT_PUBLIC_CMS_API_BASE_URL;

export async function getApi(param) {
  const response = await fetch(
    `${BASE_URL}/api/get-req-data/sections?type=slug&value=${param}&get_section=yes&image=yes&post=yes&file=no&gallery=no`,
    { cache: "no-store" }
  );
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}

export async function getChildApi(param) {
  const response = await fetch(
    `${BASE_URL}/api/get-req-data/child-pages?page_id=${param}&image=yes&post=yes&file=no&gallery=no&sections=yes`,
    { cache: "no-store" }
  );
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}

export async function getSettingApi() {
  const response = await fetch(
    `/api/cms/get-req-data/settings-data`,
    { cache: "no-store" }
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
