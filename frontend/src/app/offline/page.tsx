import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function OfflinePage() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-zinc-950 px-4 text-center">
      <h1 className="text-2xl font-bold text-zinc-100 mb-2">Internet aloqasi yo&apos;q</h1>
      <p className="text-zinc-400 mb-6">Iltimos, internetga ulaning va qayta urinib ko&apos;ring.</p>
      <Link href="/">
        <Button>Asosiy sahifaga qaytish</Button>
      </Link>
    </div>
  );
}
