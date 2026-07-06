import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

const ERROR_MESSAGES: Record<string, string> = {
  auth_failed: "Não foi possível confirmar o login com a Steam. Tente novamente.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await getSession();
  if (session) {
    redirect("/inventory");
  }

  const { error } = await searchParams;
  const errorMessage = error ? (ERROR_MESSAGES[error] ?? "Ocorreu um erro ao entrar.") : null;

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
      <div>
        <h1 className="text-2xl font-semibold">CS Wishlist</h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          Veja seu inventário de CS2 e monte sua wishlist de skins.
        </p>
      </div>

      {errorMessage && (
        <p className="rounded-md bg-red-100 px-4 py-2 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
          {errorMessage}
        </p>
      )}

      <a
        href="/api/auth/steam/login"
        className="flex items-center gap-2 rounded-md bg-[#171a21] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#2a3f5a]"
      >
        Entrar com a Steam
      </a>
    </main>
  );
}
