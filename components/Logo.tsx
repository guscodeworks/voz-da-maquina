import Image from "next/image";

export function Logo() {
  return (
    <span className="inline-flex items-center gap-2.5">
      <Image src="/logo.svg" alt="" width={36} height={36} priority />
      <span className="text-xl font-extrabold tracking-tight text-marca">
        Voz da Máquina
      </span>
    </span>
  );
}
