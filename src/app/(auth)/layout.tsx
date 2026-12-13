import { Logo } from "@/components/Logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center bg-cobalt px-6 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 flex justify-center"><Logo light /></div>
        <div className="rounded-3xl bg-white p-8 shadow-2xl shadow-black/20">{children}</div>
      </div>
    </main>
  );
}
