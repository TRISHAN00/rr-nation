const BASE_URL = process.env.NEXT_PUBLIC_CMS_API_BASE_URL;

// CMS content changes rarely. Caching it for a minute lets pages be served
// from cache instead of waiting on the CMS on every single visit; edits in
// the CMS appear on the site within a minute.
const CMS_REVALIDATE_SECONDS = 60;

export async function getBlogListApi() {
  const response = await fetch(
    `${BASE_URL}/api/get-req-data/blog-list?image=yes&post=no&file=&specification=&gallery=&variation=&limit=`,
    {
      next: { revalidate: CMS_REVALIDATE_SECONDS },
    }
  );

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return response.json();
}

export async function getBlogDetailApi(param) {
  const response = await fetch(
    `${BASE_URL}/api/get-req-data/blog-data?type=slug&value=${encodeURIComponent(param)}`,
    {
      next: { revalidate: CMS_REVALIDATE_SECONDS },
    }
  );

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }
  return response.json();
}