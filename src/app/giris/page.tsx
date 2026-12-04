import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { AuthForm } from "@/components/ui";
import { Logo } from "@/components/site";

export const dynamic = "force-dynamic";
export const metadata = { title: "Giriş — Oyunfit" };

export default async function LoginPage() {
  if (await getCurrentUser()) redirect("/panel");
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 p-4">
      <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-2xl">
        <div className="mb-6 flex justify-center"><Logo /></div>
        <h1 className="mb-1 text-center text-2xl font-black">Xoş gəldiniz!</h1>
        <p className="mb-6 text-center text-sm text-slate-500">Hesabınıza daxil olun və oyuna davam edin</p>
        <AuthForm mode="login" />
        <p className="mt-5 text-center text-sm text-slate-600">
          Hesabınız yoxdur? <Link href="/qeydiyyat" className="font-extrabold text-indigo-600">Qeydiyyatdan keçin</Link>
        </p>
        <p className="mt-2 text-center text-xs text-slate-400"><Link href="/">← Ana səhifə</Link></p>
      </div>
    </div>
  );
}
