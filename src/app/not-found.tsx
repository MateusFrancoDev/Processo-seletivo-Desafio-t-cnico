import { ButtonLink } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <main className="grid min-h-dvh content-center justify-items-start gap-6 px-5 lg:px-10">
      <h1 className="display text-4xl lg:text-6xl">Esta página não existe</h1>
      <p className="text-lg">O endereço pode ter mudado ou estar incompleto.</p>
      <ButtonLink href="/">Ver produtos</ButtonLink>
    </main>
  );
}
