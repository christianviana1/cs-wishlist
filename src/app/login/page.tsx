import Image from "next/image";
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
    <main
      className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center"
      style={{
        background: "radial-gradient(circle at 50% 20%, var(--steam-bg) 0%, var(--steam-bg-deep) 70%)",
      }}
    >
      <div>
        <Image
          src="/brand/ctap-logo.png"
          alt="ctap"
          width={612}
          height={408}
          className="mx-auto mb-4 h-16 w-auto"
        />
        <h1 className="text-2xl font-semibold text-steam-text-bright">CS Wishlist</h1>
        <p className="mt-2 text-sm text-steam-text-muted">
          Veja seu inventário de CS2 e monte sua wishlist de skins.
        </p>
      </div>

      {errorMessage && (
        <p className="rounded-md bg-red-950 px-4 py-2 text-sm text-red-300">{errorMessage}</p>
      )}

      <a
        href="/api/auth/steam/login"
        className="steam-btn-primary flex items-center gap-2 rounded-md px-6 py-3 text-sm font-semibold shadow-lg transition-transform hover:scale-[1.03]"
      >
        Entrar com a Steam
      </a>
    </main>
  );
}
