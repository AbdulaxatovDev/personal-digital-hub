"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      toast.success("Muvaffaqiyatli kirdingiz!");
      router.push("/");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Kirish muvaffaqiyatsiz");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-zinc-950 dot-pattern px-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-zinc-100">Shaxsiy Raqamli Markaz</h1>
          <p className="text-sm text-zinc-400 mt-2">Hisobingizga kiring</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-zinc-400 mb-1 block">Email</label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="email@example.com"
            />
          </div>
          <div>
            <label className="text-sm text-zinc-400 mb-1 block">Parol</label>
            <Input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Parolingiz"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Kirish..." : "Kirish"}
          </Button>
        </form>

        <p className="text-center text-sm text-zinc-400 mt-6">
          Hisobingiz yo&apos;qmi?{" "}
          <Link href="/register" className="text-indigo-400 hover:text-indigo-300">
            Ro&apos;yxatdan o&apos;tish
          </Link>
        </p>
      </Card>
    </div>
  );
}
