import LoginPage from "./_components/LoginPage";

const getSafeRedirectPath = (value) => {
  if (typeof value !== "string" || !value.startsWith("/")) return "/";
  if (value.startsWith("//") || value.includes("\\")) return "/";
  return value;
};

export default async function Page({ searchParams }) {
  const params = await searchParams;

  return <LoginPage redirectTo={getSafeRedirectPath(params?.redirectTo)} />;
}
